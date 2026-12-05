#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cli = path.join(projectRoot, "工具与模板", "douyin-open-cli", "douyin-open-cli.ps1");
const snapshotId = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());
const runId = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
const reportRoot = path.join(projectRoot, "reports", "douyin", snapshotId);
const cacheRoot = path.join(projectRoot, ".local", "douyin-analysis", `collect-${runId}`);
const rawRoot = path.join(cacheRoot, "raw");
const sanitizedRoot = path.join(reportRoot, "raw", "pages");

for (const directory of [rawRoot, sanitizedRoot, path.join(reportRoot, "raw")]) {
  mkdirSync(directory, { recursive: true });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function runProcess(command, args, options = {}) {
  return execFileSync(command, args, {
    cwd: projectRoot,
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
    windowsHide: true,
    ...options,
  }).trim();
}

async function runCli(args) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      return runProcess("pwsh", ["-NoProfile", "-File", cli, ...args]);
    } catch (error) {
      lastError = error;
      const details = `${error.stdout ?? ""}\n${error.stderr ?? ""}\n${error.message ?? ""}`;
      if (/AUTH_REQUIRED|AUTH_DEVICE_UNAVAILABLE|AUTH_REFRESH_FAILED/.test(details)) {
        throw error;
      }
      if (attempt < 3) {
        const delay = attempt === 1 ? 2_000 : 5_000;
        console.error(`REQUEST_RETRY page attempt=${attempt} delay_ms=${delay}`);
        await sleep(delay);
      }
    }
  }
  throw lastError;
}

function runJq(filter, file) {
  return runProcess("jq", ["-c", filter, file]);
}

const summaryFilter = `{
  ok,
  error,
  has_more: (.data.data.HasMore // false),
  cursor: (.data.data.Cursor // 0),
  filter_reason: (.data.data.FilterReason // null),
  items: [
    (.data.data.AwemeList // [])[]
    | {
        item_id: (.ItemInfo.BaseInfo.Id | tostring),
        group_id: (.ItemInfo.BaseInfo.GroupId | tostring),
        create_time: (.ItemInfo.BaseInfo.CreateTime // 0),
        title: (.ItemInfo.BaseInfo.ItemTitle // ""),
        desc: (.ItemInfo.BaseInfo.Desc // ""),
        caption: (.ItemInfo.BaseInfo.Caption // ""),
        stats: {
          digg: (.ItemInfo.StatisticsInfo.DiggCountI64 // 0),
          comment: (.ItemInfo.StatisticsInfo.CommentCountI64 // 0),
          share: (.ItemInfo.StatisticsInfo.ShareCountI64 // 0),
          collect: (.ItemInfo.StatisticsInfo.CollectCount // 0)
        },
        cover: {
          width: (.ItemInfo.VideoInfo.Cover.Width // 0),
          height: (.ItemInfo.VideoInfo.Cover.Height // 0),
          uri: (.ItemInfo.VideoInfo.Cover.Uri // "")
        },
        share_url: ((.ItemInfo.ShareInfo.Url // "") | split("?")[0]),
        is_user_digged: (.ItemInfo.StatusInfo.IsUserDigged // null),
        is_collected: (.ItemInfo.MarkerInfo.IsCollected // null),
        related_user_count: ((.RelatedUserInfo // {}) | length)
      }
  ]
}`;

const sanitizeFilter = `walk(
  if type == "string" and test("^https?://")
  then split("?")[0]
  else .
  end
) | (.data.data.AwemeList[]?.ItemInfo.BaseInfo.OpenUserId) = "[REDACTED]"
  | (.data.data.AwemeList[]?.RelatedUserInfo[]?.BaseInfo.OpenUniqueId) = "[REDACTED]"
  | (.data.data.AwemeList[]?.RelatedUserInfo) |= (
      if type == "object"
      then (
        to_entries
        | to_entries
        | map({
            key: ("related-user-" + ((.key + 1) | tostring)),
            value: .value.value
          })
        | from_entries
      )
      else .
      end
    )`;

const worksById = new Map();
const pageMetadata = [];
const seenCursors = new Set();
const duplicateItemIds = [];
let maxTime;
let pageNumber = 0;
let reachedEnd = false;

while (pageNumber < 500) {
  pageNumber += 1;
  const args = ["video", "list", "--count", "30"];
  if (maxTime) {
    args.push("--max-time", String(maxTime));
  }

  const raw = await runCli(args);
  const rawFile = path.join(rawRoot, `page-${String(pageNumber).padStart(3, "0")}.json`);
  writeFileSync(rawFile, `${raw}\n`, "utf8");

  let page;
  try {
    page = JSON.parse(runJq(summaryFilter, rawFile));
  } catch (error) {
    writeFileSync(
      path.join(cacheRoot, `page-${String(pageNumber).padStart(3, "0")}-parse-error.json`),
      JSON.stringify({ raw, error: String(error) }, null, 2),
      "utf8",
    );
    throw error;
  }

  if (!page.ok) {
    writeFileSync(
      path.join(cacheRoot, `page-${String(pageNumber).padStart(3, "0")}-api-error.json`),
      JSON.stringify(page, null, 2),
      "utf8",
    );
    throw new Error(`VIDEO_LIST_API_ERROR page=${pageNumber}`);
  }

  const sanitized = runProcess("jq", ["--indent", "2", sanitizeFilter, rawFile]);
  writeFileSync(
    path.join(sanitizedRoot, `page-${String(pageNumber).padStart(3, "0")}.json`),
    `${sanitized}\n`,
    "utf8",
  );

  for (const item of page.items) {
    if (worksById.has(item.item_id)) {
      duplicateItemIds.push(item.item_id);
      continue;
    }
    worksById.set(item.item_id, {
      ...item,
      collected_page: pageNumber,
      collected_at: new Date().toISOString(),
    });
  }

  pageMetadata.push({
    page: pageNumber,
    requested_max_time: maxTime ?? null,
    returned_count: page.items.length,
    has_more: page.has_more,
    cursor: String(page.cursor),
    filter_reason: page.filter_reason,
    sanitized_file: `raw/pages/page-${String(pageNumber).padStart(3, "0")}.json`,
  });

  console.log(
    `PAGE ${pageNumber} count=${page.items.length} has_more=${page.has_more} cursor=${page.cursor} total_unique=${worksById.size}`,
  );

  if (!page.has_more) {
    reachedEnd = true;
    break;
  }

  const nextCursor = String(page.cursor);
  if (!nextCursor || nextCursor === "0" || seenCursors.has(nextCursor)) {
    throw new Error(`PAGINATION_CURSOR_INVALID page=${pageNumber} cursor=${nextCursor}`);
  }
  seenCursors.add(nextCursor);
  maxTime = nextCursor;
  await sleep(500);
}

if (!reachedEnd) {
  throw new Error("PAGINATION_PAGE_LIMIT_REACHED");
}

const works = [...worksById.values()].sort(
  (a, b) => Number(b.create_time) - Number(a.create_time),
);
const result = {
  snapshot_id: snapshotId,
  collected_at: new Date().toISOString(),
  source: "douyin-open-cli video list",
  page_count: pageMetadata.length,
  returned_records: pageMetadata.reduce((sum, page) => sum + page.returned_count, 0),
  unique_work_count: works.length,
  duplicate_records: duplicateItemIds,
  pages: pageMetadata,
  works,
};

writeFileSync(path.join(cacheRoot, "works-base.json"), `${JSON.stringify(result, null, 2)}\n`, "utf8");
writeFileSync(path.join(cacheRoot, "collection-summary.json"), `${JSON.stringify({
  snapshot_id: snapshotId,
  collected_at: result.collected_at,
  page_count: result.page_count,
  returned_records: result.returned_records,
  unique_work_count: result.unique_work_count,
  duplicate_records: result.duplicate_records,
}, null, 2)}\n`, "utf8");

console.log(JSON.stringify({
  snapshot_id: snapshotId,
  page_count: result.page_count,
  returned_records: result.returned_records,
  unique_work_count: result.unique_work_count,
  duplicate_count: result.duplicate_records.length,
  cache_root: cacheRoot,
  report_root: reportRoot,
}));
