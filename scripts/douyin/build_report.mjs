#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const analysisRoot = path.join(projectRoot, ".local", "douyin-analysis");
const runDirectories = readdirSync(analysisRoot)
  .filter((name) => name.startsWith("collect-"))
  .map((name) => path.join(analysisRoot, name))
  .sort((a, b) => statSync(a).mtimeMs - statSync(b).mtimeMs);

if (runDirectories.length === 0) {
  throw new Error("COLLECTION_RUN_NOT_FOUND");
}

const cacheRoot = runDirectories.at(-1);
const enrichedFile = path.join(cacheRoot, "works-enriched.json");
if (!existsSync(enrichedFile)) {
  throw new Error("WORKS_ENRICHED_NOT_FOUND");
}

const source = JSON.parse(readFileSync(enrichedFile, "utf8"));
const snapshotId = source.snapshot_id;
const reportRoot = path.join(projectRoot, "reports", "douyin", snapshotId);
const rawOutputRoot = path.join(reportRoot, "raw", "pages");
mkdirSync(rawOutputRoot, { recursive: true });

function runProcess(command, args, options = {}) {
  return execFileSync(command, args, {
    cwd: projectRoot,
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
    windowsHide: true,
    ...options,
  }).trim();
}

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

for (const page of source.pages) {
  const pageName = `page-${String(page.page).padStart(3, "0")}.json`;
  const sourceFile = path.join(cacheRoot, "raw", pageName);
  const targetFile = path.join(rawOutputRoot, pageName);
  if (!existsSync(sourceFile)) {
    throw new Error(`RAW_PAGE_MISSING:${pageName}`);
  }
  const sanitized = runProcess("jq", ["--indent", "2", sanitizeFilter, sourceFile]);
  writeFileSync(targetFile, `${sanitized}\n`, "utf8");
}

const firstRawPage = path.join(cacheRoot, "raw", "page-001.json");
const accountFilter = `(
  [
    .data.data.AwemeList[]?
    | .RelatedUserInfo[]?.BaseInfo
    | select(.Nickname != null)
  ]
  | first
) // {}
| {
    nickname: (.Nickname // ""),
    short_id: (.ShortId // null),
    signature: (.Signature // "")
  }`;
const account = JSON.parse(runProcess("jq", ["-c", accountFilter, firstRawPage]));

const timezoneOffsetMs = 8 * 60 * 60 * 1000;
const formatter = new Intl.NumberFormat("zh-CN");
const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

function pad(value) {
  return String(value).padStart(2, "0");
}

function localParts(unixSeconds) {
  const date = new Date(Number(unixSeconds) * 1000 + timezoneOffsetMs);
  return {
    year: date.getUTCFullYear(),
    month: pad(date.getUTCMonth() + 1),
    day: pad(date.getUTCDate()),
    hour: pad(date.getUTCHours()),
    minute: pad(date.getUTCMinutes()),
    second: pad(date.getUTCSeconds()),
    weekdayIndex: date.getUTCDay(),
  };
}

function localIso(unixSeconds) {
  const parts = localParts(unixSeconds);
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}+08:00`;
}

function localDate(unixSeconds) {
  const parts = localParts(unixSeconds);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function formatIsoUtc(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

function number(value) {
  return formatter.format(Number(value ?? 0));
}

function fixed(value, digits = 2) {
  return Number.isFinite(value) ? value.toFixed(digits) : "—";
}

function percent(value) {
  return Number.isFinite(value) ? `${value.toFixed(2)}%` : "—";
}

function ratioPercent(numerator, denominator) {
  return Number(denominator) > 0 ? (Number(numerator) / Number(denominator)) * 100 : null;
}

function median(values) {
  if (values.length === 0) {
    return null;
  }
  const sorted = [...values].map(Number).sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}

function summarize(values) {
  const numeric = values.map(Number);
  const total = numeric.reduce((sum, value) => sum + value, 0);
  return {
    total,
    mean: numeric.length ? total / numeric.length : null,
    median: median(numeric),
    min: numeric.length ? Math.min(...numeric) : null,
    max: numeric.length ? Math.max(...numeric) : null,
  };
}

function firstLine(text) {
  return String(text ?? "")
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .find(Boolean) ?? "";
}

function sanitizeEmbeddedUrls(text) {
  return String(text ?? "")
    .replace(/https?:\/\/[^\s<>"'`]+/giu, (url) => url.split(/[?#]/u)[0])
    .replace(/\r\n?/gu, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/u, ""))
    .join("\n");
}

function displayTitle(work) {
  return work.title?.trim() || firstLine(work.desc) || `作品 ${work.item_id}`;
}

function escapeMarkdown(value) {
  return String(value ?? "").replace(/\|/gu, "\\|").replace(/\r?\n/gu, "<br>");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/gu, "&amp;")
    .replace(/</gu, "&lt;")
    .replace(/>/gu, "&gt;");
}

function fenced(text, language = "text") {
  const value = String(text ?? "").replace(/\r\n/gu, "\n");
  let fence = "```";
  while (value.includes(fence)) {
    fence += "`";
  }
  return `${fence}${language}\n${value || "（无）"}\n${fence}`;
}

function csvCell(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/gu, "\"\"")}"`;
}

function writeCsv(file, headers, rows) {
  const content = [
    headers.map(csvCell).join(","),
    ...rows.map((row) => row.map(csvCell).join(",")),
  ].join("\r\n");
  writeFileSync(file, `\ufeff${content}\r\n`, "utf8");
}

if (source.works.length !== source.unique_work_count || source.duplicate_records.length !== 0) {
  throw new Error("WORK_COUNT_ASSERTION_FAILED");
}
if (source.pages.at(-1)?.has_more !== false) {
  throw new Error("PAGINATION_NOT_COMPLETE");
}

const sortedWorks = [...source.works].sort(
  (a, b) => Number(b.create_time) - Number(a.create_time),
);

for (const work of sortedWorks) {
  work.title = sanitizeEmbeddedUrls(work.title);
  work.desc = sanitizeEmbeddedUrls(work.desc);
  work.caption = sanitizeEmbeddedUrls(work.caption);
  if (work.video_text) {
    work.video_text.text = sanitizeEmbeddedUrls(work.video_text.text);
  }
  const stats = {
    digg: Number(work.stats?.digg ?? 0),
    comment: Number(work.stats?.comment ?? 0),
    share: Number(work.stats?.share ?? 0),
    collect: Number(work.stats?.collect ?? 0),
  };
  const published = localParts(work.create_time);
  work.stats = stats;
  work.published = {
    unix_seconds: Number(work.create_time),
    local_time: localIso(work.create_time),
    date: localDate(work.create_time),
    month: `${published.year}-${published.month}`,
    weekday: weekdays[published.weekdayIndex],
    hour: Number(published.hour),
  };
  work.title_display = displayTitle(work);
  work.derived = {
    interaction_total: stats.digg + stats.comment + stats.share + stats.collect,
  };
}

const metricKeys = ["digg", "comment", "share", "collect"];
const metricLabels = {
  digg: "点赞",
  comment: "评论",
  share: "分享",
  collect: "收藏",
  interaction_total: "总互动",
};
const rankMaps = {};
for (const metric of [...metricKeys, "interaction_total"]) {
  const ranked = [...sortedWorks].sort((a, b) => {
    const av = metric === "interaction_total" ? a.derived.interaction_total : a.stats[metric];
    const bv = metric === "interaction_total" ? b.derived.interaction_total : b.stats[metric];
    return bv - av;
  });
  rankMaps[metric] = new Map(ranked.map((work, index) => [work.item_id, index + 1]));
}

const metricSummaries = {};
for (const metric of metricKeys) {
  metricSummaries[metric] = summarize(sortedWorks.map((work) => work.stats[metric]));
}
metricSummaries.interaction_total = summarize(
  sortedWorks.map((work) => work.derived.interaction_total),
);

for (const work of sortedWorks) {
  work.derived = {
    ...work.derived,
    comment_per_1000_likes:
      work.stats.digg > 0 ? (work.stats.comment / work.stats.digg) * 1000 : null,
    share_per_1000_likes:
      work.stats.digg > 0 ? (work.stats.share / work.stats.digg) * 1000 : null,
    collect_per_1000_likes:
      work.stats.digg > 0 ? (work.stats.collect / work.stats.digg) * 1000 : null,
    account_share: Object.fromEntries(
      [...metricKeys, "interaction_total"].map((metric) => {
        const value =
          metric === "interaction_total" ? work.derived.interaction_total : work.stats[metric];
        return [
          metric,
          ratioPercent(value, metricSummaries[metric].total),
        ];
      }),
    ),
    ranks: Object.fromEntries(
      [...metricKeys, "interaction_total"].map((metric) => [
        metric,
        rankMaps[metric].get(work.item_id) ?? null,
      ]),
    ),
  };
}

const monthly = new Map();
const weekdayCounts = new Map(weekdays.map((day) => [day, 0]));
const hourlyCounts = new Map(Array.from({ length: 24 }, (_, hour) => [hour, 0]));
for (const work of sortedWorks) {
  if (!monthly.has(work.published.month)) {
    monthly.set(work.published.month, {
      month: work.published.month,
      count: 0,
      interaction_total: 0,
      digg: 0,
      comment: 0,
      share: 0,
      collect: 0,
    });
  }
  const row = monthly.get(work.published.month);
  row.count += 1;
  row.interaction_total += work.derived.interaction_total;
  row.digg += work.stats.digg;
  row.comment += work.stats.comment;
  row.share += work.stats.share;
  row.collect += work.stats.collect;
  weekdayCounts.set(work.published.weekday, weekdayCounts.get(work.published.weekday) + 1);
  hourlyCounts.set(work.published.hour, hourlyCounts.get(work.published.hour) + 1);
}
const monthlyRows = [...monthly.values()].sort((a, b) => a.month.localeCompare(b.month));
const hourlyRows = [...hourlyCounts.entries()]
  .map(([hour, count]) => ({ hour, count }))
  .sort((a, b) => b.count - a.count || a.hour - b.hour);

const ascendingWorks = [...sortedWorks].sort(
  (a, b) => Number(a.create_time) - Number(b.create_time),
);
const postingGapsDays = [];
for (let index = 1; index < ascendingWorks.length; index += 1) {
  postingGapsDays.push(
    (Number(ascendingWorks[index].create_time) -
      Number(ascendingWorks[index - 1].create_time)) /
      86_400,
  );
}
const postingGapSummary = summarize(postingGapsDays);

const tagMap = new Map();
for (const work of sortedWorks) {
  const text = [work.title_display, work.desc, work.caption].join("\n");
  const tags = new Set(
    [...text.matchAll(/#([^\s#，。！？!?,.;；:：【】（）()<>《》“”]+)/gu)].map(
      (match) => match[1],
    ),
  );
  for (const tag of tags) {
    if (!tagMap.has(tag)) {
      tagMap.set(tag, { tag, work_count: 0, item_ids: [] });
    }
    const row = tagMap.get(tag);
    row.work_count += 1;
    row.item_ids.push(work.item_id);
  }
}
const tagRows = [...tagMap.values()].sort(
  (a, b) => b.work_count - a.work_count || a.tag.localeCompare(b.tag, "zh-CN"),
);

const signalKeywords = ["Vibe知识大赏", "动物打工人", "新物种", "超级士兵", "脑洞", "科普"];
const signalRows = signalKeywords.map((keyword) => ({
  keyword,
  work_count: sortedWorks.filter((work) =>
    [work.title_display, work.desc, work.caption].join("\n").includes(keyword),
  ).length,
}));

const transcriptLengths = sortedWorks
  .filter((work) => work.video_text?.status === "ok")
  .map((work) => [...String(work.video_text.text ?? "")].length);
const titleLengths = sortedWorks.map((work) => [...work.title_display].length);
const descriptionLengths = sortedWorks.map((work) => [...String(work.desc ?? "")].length);
const transcriptSummary = summarize(transcriptLengths);

const failedTextWorks = sortedWorks.filter((work) => work.video_text?.status === "failed");
const emptyTextWorks = sortedWorks.filter((work) => work.video_text?.status === "empty");
const missingTitleWorks = sortedWorks.filter((work) => !work.title?.trim());
const zeroInteractionWorks = sortedWorks.filter((work) => work.derived.interaction_total === 0);

const topBy = (metric, limit = 15) =>
  [...sortedWorks]
    .sort((a, b) => {
      const av = metric === "interaction_total" ? a.derived.interaction_total : a.stats[metric];
      const bv = metric === "interaction_total" ? b.derived.interaction_total : b.stats[metric];
      return bv - av;
    })
    .slice(0, limit);

function topTable(metric, limit = 15) {
  const rows = topBy(metric, limit);
  return [
    "| 排名 | 发布时间 | 标题 | 点赞 | 评论 | 分享 | 收藏 | 总互动 |",
    "| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: |",
    ...rows.map(
      (work) =>
        `| ${rankMaps.interaction_total.get(work.item_id) ?? ""} | ${work.published.date} | ${escapeMarkdown(work.title_display)} | ${number(work.stats.digg)} | ${number(work.stats.comment)} | ${number(work.stats.share)} | ${number(work.stats.collect)} | ${number(work.derived.interaction_total)} |`,
    ),
  ].join("\n");
}

function workSection(work, index) {
  const text = work.video_text ?? {};
  const textStatus =
    text.status === "ok"
      ? `${number([...String(text.text ?? "")].length)} 字符`
      : text.status === "empty"
        ? "接口返回空文本"
        : `暂不可用（${text.error?.message ?? text.error?.code ?? "未知原因"}）`;

  return `## ${String(index).padStart(3, "0")}. ${escapeMarkdown(work.title_display)}

- 作品 ID：\`${work.item_id}\`
- 发布时间：${work.published.local_time}
- 作品链接：${work.share_url || "—"}
- 封面：${number(work.cover?.width)} × ${number(work.cover?.height)}；资源标识：\`${work.cover?.uri || "—"}\`
- 视频文本：${textStatus}
- 视频文本 Log ID：\`${text.log_id || "—"}\`
- 已点赞 / 已收藏状态：${String(work.is_user_digged)} / ${String(work.is_collected)}

| 点赞 | 评论 | 分享 | 收藏 | 总互动 |
| ---: | ---: | ---: | ---: | ---: |
| ${number(work.stats.digg)} | ${number(work.stats.comment)} | ${number(work.stats.share)} | ${number(work.stats.collect)} | ${number(work.derived.interaction_total)} |

| 每千赞评论 | 每千赞分享 | 每千赞收藏 | 占总互动 | 互动排名 |
| ---: | ---: | ---: | ---: | ---: |
| ${fixed(work.derived.comment_per_1000_likes)} | ${fixed(work.derived.share_per_1000_likes)} | ${fixed(work.derived.collect_per_1000_likes)} | ${percent(work.derived.account_share.interaction_total)} | ${work.derived.ranks.interaction_total} |

### 标题字段

${fenced(work.title_display)}

### 描述字段

${fenced(work.desc)}

### Caption 字段

${fenced(work.caption)}

### 视频文本

${fenced(text.text)}
`;
}

const generatedAt = formatIsoUtc(new Date().toISOString());
const collectedAt = formatIsoUtc(source.collected_at);
const textFetchedAt = formatIsoUtc(source.text_fetched_at);
const oldestWork = ascendingWorks.at(0);
const newestWork = ascendingWorks.at(-1);

const availability = [
  {
    requested: "全部作品列表",
    status: "available",
    detail: `${sortedWorks.length} 条唯一作品，分页已到 HasMore=false`,
  },
  {
    requested: "作品标题、完整描述、Caption",
    status: "available",
    detail: "逐篇写入 works.json、works-content.csv 和 WORKS.md",
  },
  {
    requested: "作品视频文本",
    status: "partial",
    detail: "74 条成功、1 条为空、1 条 item_id not available",
  },
  {
    requested: "发布时间、封面、公开分享链接",
    status: "available",
    detail: "分享链接与图片 URL 已移除查询参数，避免保留签名参数",
  },
  {
    requested: "点赞、评论、分享、收藏",
    status: "available",
    detail: "均为采集时点的作品累计值",
  },
  {
    requested: "播放量、曝光量、完播率、互动率",
    status: "unavailable",
    detail: "当前授权 CLI 的 video list 响应不含曝光/播放分母，无法计算平台互动率",
  },
  {
    requested: "粉丝总量、新增关注、取消关注、净增粉",
    status: "unavailable",
    detail: "当前 CLI 没有粉丝时间序列或账号分析命令",
  },
  {
    requested: "涨粉率、掉粉率",
    status: "unavailable",
    detail: "缺少期初/期末粉丝数和关注/取关分子，不能可靠计算",
  },
  {
    requested: "粉丝来源渠道",
    status: "unavailable",
    detail: "当前 CLI 不返回推荐页、搜索、主页、关注页等来源拆分",
  },
  {
    requested: "互动用户明细与粉丝画像",
    status: "unavailable",
    detail: "接口只返回聚合计数，不返回用户级互动名单或画像",
  },
];

const readme = `# 抖音账号作品与互动数据全量报告

> 快照：${snapshotId}
>
> 作品列表采集：${collectedAt}（Asia/Shanghai）
>
> 视频文本补抓完成：${textFetchedAt}（Asia/Shanghai）
>
> 报告生成：${generatedAt}（Asia/Shanghai）
>
> 账号公开名称：${account.nickname || "未返回"}
>
> 抖音号：${account.short_id ?? "未返回"}

## 执行摘要

- 共检索到 **${sortedWorks.length} 篇唯一作品**，3 页完整分页，0 条重复记录。
- 发布日期范围为 **${oldestWork.published.date} 至 ${newestWork.published.date}**。
- 快照累计：${number(metricSummaries.digg.total)} 点赞、${number(metricSummaries.comment.total)} 评论、${number(metricSummaries.share.total)} 分享、${number(metricSummaries.collect.total)} 收藏。
- 四项累计互动合计 **${number(metricSummaries.interaction_total.total)}**；单篇平均 ${fixed(metricSummaries.interaction_total.mean)}，中位数 ${fixed(metricSummaries.interaction_total.median)}。
- 74 篇成功返回视频文本，1 篇返回空文本，1 篇服务端返回 \`item_id not available\`。
- 粉丝涨跌、粉丝来源和播放/曝光数据不在当前授权 CLI 返回范围内，因此未伪造这些指标。

## 粉丝与互动数据边界

当前 CLI 实测公开命令只有账号登录、作品列表/文本和收藏查询。作品列表里的互动字段只有点赞、评论、分享、收藏四个累计计数；没有粉丝总量、每日新增/取关、净增粉、粉丝来源、播放量、曝光量或互动用户明细。

因此本报告可以给出：

- 每篇作品的互动计数；
- 账号内每篇作品对总点赞、总评论、总分享、总收藏和总互动的贡献占比；
- 每千赞评论、分享、收藏等派生比值；
- 发布时间、内容文本和标签层面的横向比较。

本报告不能可靠给出：

- 平台定义的作品互动率或粉丝互动率；
- 涨粉率、掉粉率、粉丝净增；
- 粉丝来自推荐、搜索、主页、关注页或其他渠道的比例；
- 某篇作品具体带来多少新增粉丝；
- 互动用户身份、地域、性别、年龄等画像。

这属于数据源缺口，不是计算结果为零。

## 账号总体指标

| 指标 | 总计 | 单篇平均 | 单篇中位数 | 单篇最小 | 单篇最大 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 点赞 | ${number(metricSummaries.digg.total)} | ${fixed(metricSummaries.digg.mean)} | ${fixed(metricSummaries.digg.median)} | ${number(metricSummaries.digg.min)} | ${number(metricSummaries.digg.max)} |
| 评论 | ${number(metricSummaries.comment.total)} | ${fixed(metricSummaries.comment.mean)} | ${fixed(metricSummaries.comment.median)} | ${number(metricSummaries.comment.min)} | ${number(metricSummaries.comment.max)} |
| 分享 | ${number(metricSummaries.share.total)} | ${fixed(metricSummaries.share.mean)} | ${fixed(metricSummaries.share.median)} | ${number(metricSummaries.share.min)} | ${number(metricSummaries.share.max)} |
| 收藏 | ${number(metricSummaries.collect.total)} | ${fixed(metricSummaries.collect.mean)} | ${fixed(metricSummaries.collect.median)} | ${number(metricSummaries.collect.min)} | ${number(metricSummaries.collect.max)} |
| 总互动 | ${number(metricSummaries.interaction_total.total)} | ${fixed(metricSummaries.interaction_total.mean)} | ${fixed(metricSummaries.interaction_total.median)} | ${number(metricSummaries.interaction_total.min)} | ${number(metricSummaries.interaction_total.max)} |

账号累计比值：每 ${number(metricSummaries.digg.total)} 次点赞对应 ${number(metricSummaries.comment.total)} 次评论、${number(metricSummaries.share.total)} 次分享、${number(metricSummaries.collect.total)} 次收藏；评论/点赞 ${percent(ratioPercent(metricSummaries.comment.total, metricSummaries.digg.total))}，分享/点赞 ${percent(ratioPercent(metricSummaries.share.total, metricSummaries.digg.total))}，收藏/点赞 ${percent(ratioPercent(metricSummaries.collect.total, metricSummaries.digg.total))}。这些是计数比值，不是曝光或粉丝互动率。

## 作品表现前 15 名

${topTable("interaction_total", 15)}

完整排行见 [works-summary.csv](./works-summary.csv)。

## 发布时间与发布节奏

| 月份 | 作品数 | 点赞 | 评论 | 分享 | 收藏 | 总互动 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
${monthlyRows
  .map(
    (row) =>
      `| ${row.month} | ${row.count} | ${number(row.digg)} | ${number(row.comment)} | ${number(row.share)} | ${number(row.collect)} | ${number(row.interaction_total)} |`,
  )
  .join("\n")}

- 相邻作品发布间隔：平均 ${fixed(postingGapSummary.mean)} 天，中位数 ${fixed(postingGapSummary.median)} 天，最短 ${fixed(postingGapSummary.min)} 天，最长 ${fixed(postingGapSummary.max)} 天。
- 发布最多的星期：${[...weekdayCounts.entries()]
  .sort((a, b) => b[1] - a[1])
  .slice(0, 3)
  .map(([day, count]) => `${day} ${count} 篇`)
  .join("、")}。
- 发布最多的时段：${hourlyRows
  .slice(0, 5)
  .map(({ hour, count }) => `${pad(hour)}:00-${pad(hour)}:59 ${count} 篇`)
  .join("、")}。

## 内容与标签信号

- 成功视频文本共 ${number(transcriptLengths.reduce((sum, value) => sum + value, 0))} 字符；单篇平均 ${fixed(transcriptSummary.mean)} 字符，中位数 ${fixed(transcriptSummary.median)}，最长 ${number(transcriptSummary.max)}。
- 标题平均 ${fixed(summarize(titleLengths).mean)} 字符；完整描述平均 ${fixed(summarize(descriptionLengths).mean)} 字符。
- 标题字段缺失 ${missingTitleWorks.length} 篇；报告显示时已用描述首行兜底。

按作品数统计的高频话题标签（标签不等于粉丝来源）：

| 标签 | 作品数 |
| --- | ---: |
${tagRows
  .slice(0, 30)
  .map((row) => `| #${escapeMarkdown(row.tag)} | ${row.work_count} |`)
  .join("\n")}

保留关键词信号：

| 关键词 | 命中作品数 |
| --- | ---: |
${signalRows.map((row) => `| ${escapeMarkdown(row.keyword)} | ${row.work_count} |`).join("\n")}

## 数据质量与异常

- 分页：${source.page_count} 页；返回记录 ${source.returned_records} 条；去重后 ${sortedWorks.length} 条；重复 ${source.duplicate_records.length} 条。
- 总互动为零的作品：${zeroInteractionWorks.length} 篇。
- 视频文本为空：${emptyTextWorks.map((work) => work.title_display).join("、") || "无"}。
- 视频文本不可用：${failedTextWorks
  .map(
    (work) =>
      `${work.title_display}（Log ID \`${work.video_text?.log_id ?? "—"}\`）`,
  )
  .join("、") || "无"}。
- 互动计数是 2026-12-05 14:10 左右的接口快照；之后的新增互动不会被自动回填。

## 字段覆盖

| 请求项目 | 状态 | 说明 |
| --- | --- | --- |
${availability.map((row) => `| ${row.requested} | ${row.status} | ${row.detail} |`).join("\n")}

## 文件

- [WORKS.md](./WORKS.md)：76 篇作品逐篇完整明细，包含完整描述、Caption、视频文本和各指标排名。
- [works.json](./works.json)：完整规范化数据，适合程序继续分析。
- [works-summary.csv](./works-summary.csv)：每篇作品一行，便于排序、筛选和制作图表。
- [works-content.csv](./works-content.csv)：包含完整描述、Caption 和视频文本，便于文本分析。
- [hashtags.csv](./hashtags.csv)：标签、命中作品数及作品 ID。
- [manifest.json](./manifest.json)：采集范围、分页、数据缺口、隐私脱敏与构建校验。
- [raw/pages](./raw/pages)：服务端分页原始结构；已脱敏。

## 方法

1. 使用项目内固定入口调用 \`video list --count 30\`，按返回的 \`Cursor\` 将该值作为下一次 \`--max-time\` 串行分页，直到 \`HasMore=false\`。
2. 按作品 ID 去重，并保留每条作品所在分页和采集时间。
3. 对每篇作品调用 \`video text --video-id\` 获取 \`high_quality_text\`；失败请求最多进行三次带退避重试，服务端明确标记不可重试时不继续重试。
4. 从 \`BaseInfo\`、\`StatisticsInfo\`、\`VideoInfo\`、\`ShareInfo\`、\`StatusInfo\`、\`MarkerInfo\` 和 \`RelatedUserInfo\` 提取可用数据。
5. 汇总时不使用曝光、粉丝或人口统计分母，因为接口没有返回这些字段。

采集和生成脚本位于 [scripts/douyin](../../../scripts/douyin)。
`;

const worksMarkdownHeader = `# 全部作品逐篇明细

> 快照：${snapshotId}
>
> 共 ${sortedWorks.length} 篇，按发布时间从新到旧排列。
>
> 完整描述、Caption 和视频文本均按接口原值保存；无内容时保留占位说明。

返回主报告：[README.md](./README.md)

`;

const worksMarkdown =
  worksMarkdownHeader +
  sortedWorks.map((work, index) => workSection(work, index + 1)).join("\n---\n\n");

const summaryHeaders = [
  "排名_总互动",
  "作品ID",
  "发布时间",
  "标题",
  "点赞",
  "评论",
  "分享",
  "收藏",
  "总互动",
  "评论每千赞",
  "分享每千赞",
  "收藏每千赞",
  "占总互动_pct",
  "视频文本状态",
  "视频文本字符数",
  "分享链接",
];
const summaryRows = sortedWorks.map((work) => [
  work.derived.ranks.interaction_total,
  work.item_id,
  work.published.local_time,
  work.title_display,
  work.stats.digg,
  work.stats.comment,
  work.stats.share,
  work.stats.collect,
  work.derived.interaction_total,
  work.derived.comment_per_1000_likes,
  work.derived.share_per_1000_likes,
  work.derived.collect_per_1000_likes,
  work.derived.account_share.interaction_total,
  work.video_text?.status ?? "missing",
  [...String(work.video_text?.text ?? "")].length,
  work.share_url,
]);

const contentHeaders = [
  "作品ID",
  "发布时间",
  "标题",
  "描述",
  "Caption",
  "视频文本状态",
  "视频文本",
  "视频文本LogID",
];
const contentRows = sortedWorks.map((work) => [
  work.item_id,
  work.published.local_time,
  work.title_display,
  work.desc,
  work.caption,
  work.video_text?.status ?? "missing",
  work.video_text?.text ?? "",
  work.video_text?.log_id ?? "",
]);

const publicWorks = {
  snapshot_id: snapshotId,
  collected_at: source.collected_at,
  text_fetched_at: source.text_fetched_at,
  generated_at: new Date().toISOString(),
  account,
  source: source.source,
  page_count: source.page_count,
  returned_records: source.returned_records,
  unique_work_count: source.unique_work_count,
  duplicate_records: source.duplicate_records,
  pages: source.pages,
  availability,
  metric_summary: metricSummaries,
  content_summary: {
    title_length: summarize(titleLengths),
    description_length: summarize(descriptionLengths),
    transcript_length: transcriptSummary,
    text_status: source.text_summary,
  },
  works: sortedWorks.map((work) => ({
    item_id: work.item_id,
    group_id: work.group_id,
    collected_page: work.collected_page,
    collected_at: work.collected_at,
    published: work.published,
    title: work.title,
    title_display: work.title_display,
    desc: work.desc,
    caption: work.caption,
    stats: work.stats,
    derived: work.derived,
    cover: work.cover,
    share_url: work.share_url,
    is_user_digged: work.is_user_digged,
    is_collected: work.is_collected,
    related_user_count: work.related_user_count,
    video_text: {
      status: work.video_text?.status ?? "missing",
      text: work.video_text?.text ?? "",
      log_id: work.video_text?.log_id ?? null,
      fetched_at: work.video_text?.fetched_at ?? null,
      error: work.video_text?.error
        ? {
            code: work.video_text.error.code ?? null,
            message: work.video_text.error.message ?? null,
            retryable: work.video_text.error.retryable ?? null,
            http_status: work.video_text.error.http_status ?? null,
            log_id: work.video_text.error.log_id ?? work.video_text.log_id ?? null,
          }
        : null,
    },
  })),
};

writeFileSync(path.join(reportRoot, "README.md"), `${readme.trim()}\n`, "utf8");
writeFileSync(path.join(reportRoot, "WORKS.md"), `${worksMarkdown.trim()}\n`, "utf8");
writeFileSync(path.join(reportRoot, "works.json"), `${JSON.stringify(publicWorks, null, 2)}\n`, "utf8");
writeCsv(path.join(reportRoot, "works-summary.csv"), summaryHeaders, summaryRows);
writeCsv(path.join(reportRoot, "works-content.csv"), contentHeaders, contentRows);
writeCsv(
  path.join(reportRoot, "hashtags.csv"),
  ["标签", "作品数", "作品ID"],
  tagRows.map((row) => [row.tag, row.work_count, row.item_ids.join("|")]),
);
writeFileSync(
  path.join(reportRoot, "raw", "README.md"),
  `# 原始分页数据

这些文件保留服务端响应的完整 JSON 结构，但做了以下脱敏：

- \`OpenUserId\` 与 \`OpenUniqueId\` 替换为 \`[REDACTED]\`。
- 所有 HTTP URL（包括视频文本中嵌入的逐帧图片链接）移除查询字符串与片段，避免提交图片签名、过期时间等短期参数。
- \`RelatedUserInfo\` 的对象键改为匿名序号，保留公开昵称、抖音号和简介。

文件不包含访问令牌、私钥、Cookie 或认证请求头。
`,
  "utf8",
);

function sha256File(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

const artifacts = [
  "README.md",
  "WORKS.md",
  "works.json",
  "works-summary.csv",
  "works-content.csv",
  "hashtags.csv",
  "raw/README.md",
  ...source.pages.map(
    (page) => `raw/pages/page-${String(page.page).padStart(3, "0")}.json`,
  ),
].map((relativePath) => {
  const absolutePath = path.join(reportRoot, relativePath);
  return {
    path: relativePath,
    bytes: statSync(absolutePath).size,
    sha256: sha256File(absolutePath),
  };
});

const manifest = {
  snapshot_id: snapshotId,
  generated_at: new Date().toISOString(),
  repository: {
    url: "https://github.com/handlast/clay3d",
    visibility_at_collection: "PUBLIC",
  },
  source: {
    cli: "douyin-open-cli 1.0.12 via project-local wrapper",
    collection_commands: ["video list", "video text"],
    collected_at: source.collected_at,
    text_fetched_at: source.text_fetched_at,
  },
  account,
  pagination: {
    page_count: source.page_count,
    returned_records: source.returned_records,
    unique_work_count: source.unique_work_count,
    duplicate_records: source.duplicate_records,
    reached_has_more_false: true,
    pages: source.pages,
  },
  text_status: source.text_summary,
  empty_text_item_ids: emptyTextWorks.map((work) => work.item_id),
  failed_text_items: failedTextWorks.map((work) => ({
    item_id: work.item_id,
    title: work.title_display,
    log_id: work.video_text?.log_id ?? null,
    error_code: work.video_text?.error?.code ?? null,
    error_message: work.video_text?.error?.message ?? null,
  })),
  availability,
  checks: {
    unique_item_ids: new Set(sortedWorks.map((work) => work.item_id)).size === sortedWorks.length,
    work_count_matches_source: sortedWorks.length === source.unique_work_count,
    csv_summary_rows: summaryRows.length,
    csv_content_rows: contentRows.length,
    markdown_work_sections: sortedWorks.length,
  },
  privacy_sanitization: {
    open_user_id: "redacted",
    open_unique_id: "redacted",
    http_url_query_strings: "removed everywhere, including URLs embedded in text",
    related_user_object_keys: "pseudonymized",
    authentication_material: "not included",
  },
  artifacts,
};

writeFileSync(path.join(reportRoot, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

for (const file of ["README.md", "WORKS.md", "works.json", "manifest.json"]) {
  if (!existsSync(path.join(reportRoot, file))) {
    throw new Error(`ARTIFACT_MISSING:${file}`);
  }
}
if (summaryRows.length !== sortedWorks.length || contentRows.length !== sortedWorks.length) {
  throw new Error("CSV_ROW_COUNT_MISMATCH");
}

console.log(JSON.stringify({
  report_root: reportRoot,
  work_count: sortedWorks.length,
  page_count: source.page_count,
  text_summary: source.text_summary,
  artifacts: artifacts.length,
  checks: manifest.checks,
}));
