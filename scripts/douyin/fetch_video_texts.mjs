#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cli = path.join(projectRoot, "工具与模板", "douyin-open-cli", "douyin-open-cli.ps1");
const analysisRoot = path.join(projectRoot, ".local", "douyin-analysis");
const runDirectories = readdirSync(analysisRoot)
  .filter((name) => name.startsWith("collect-"))
  .map((name) => path.join(analysisRoot, name))
  .sort();

if (runDirectories.length === 0) {
  throw new Error("COLLECTION_RUN_NOT_FOUND");
}

const cacheRoot = runDirectories.at(-1);
const baseFile = path.join(cacheRoot, "works-base.json");
if (!existsSync(baseFile)) {
  throw new Error("WORKS_BASE_NOT_FOUND");
}

const textRoot = path.join(cacheRoot, "texts");
const rawTextRoot = path.join(textRoot, "raw");
mkdirSync(rawTextRoot, { recursive: true });

const base = JSON.parse(readFileSync(baseFile, "utf8"));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function execute(args) {
  return execFileSync("pwsh", ["-NoProfile", "-File", cli, ...args], {
    cwd: projectRoot,
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
    windowsHide: true,
  }).trim();
}

function parseResponse(raw) {
  const response = JSON.parse(raw);
  const text = response?.data?.data?.high_quality_text ?? "";
  return {
    ok: response?.ok === true,
    error: response?.error ?? null,
    text,
    log_id: response?.data?.log_id ?? null,
  };
}

async function fetchText(itemId) {
  const rawFile = path.join(rawTextRoot, `${itemId}.json`);
  if (existsSync(rawFile)) {
    const cachedRaw = readFileSync(rawFile, "utf8");
    try {
      return { ...parseResponse(cachedRaw), from_cache: true };
    } catch {
      // Retry invalid cache entries once by querying the API again.
    }
  }

  let lastResult;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const raw = execute(["video", "text", "--video-id", itemId]);
      writeFileSync(rawFile, `${raw}\n`, "utf8");
      const result = { ...parseResponse(raw), from_cache: false };
      if (result.ok) {
        return result;
      }
      lastResult = result;
      const code = result.error?.code ?? "";
      const retryable = /TIMEOUT|NETWORK|RATE|BUSY|SERVER|canceled/i.test(String(code));
      if (!retryable) {
        return result;
      }
    } catch (error) {
      const details = `${error.stdout ?? ""}\n${error.stderr ?? ""}\n${error.message ?? ""}`;
      const stdout = String(error.stdout ?? "").trim();
      if (stdout.startsWith("{")) {
        try {
          writeFileSync(rawFile, `${stdout}\n`, "utf8");
          return { ...parseResponse(stdout), from_cache: false };
        } catch {
          // Keep the failure evidence below when stdout is not valid JSON.
        }
      }
      writeFileSync(
        path.join(textRoot, `${itemId}-failure-attempt-${attempt}.txt`),
        details,
        "utf8",
      );
      lastResult = {
        ok: false,
        error: { code: "REQUEST_FAILED" },
        text: "",
        log_id: null,
        from_cache: false,
      };
      if (/AUTH_REQUIRED|AUTH_REFRESH_FAILED|AUTH_DEVICE_UNAVAILABLE/.test(details)) {
        throw error;
      }
    }

    if (attempt < 3) {
      const delay = attempt === 1 ? 2_000 : 5_000;
      console.error(`TEXT_RETRY item=${itemId} attempt=${attempt} delay_ms=${delay}`);
      await sleep(delay);
    }
  }
  return lastResult;
}

const summary = {
  success: 0,
  empty: 0,
  failed: 0,
  cached: 0,
};

for (let index = 0; index < base.works.length; index += 1) {
  const work = base.works[index];
  const result = await fetchText(work.item_id);
  work.video_text = {
    status: result.ok ? (result.text ? "ok" : "empty") : "failed",
    text: result.text,
    log_id: result.log_id,
    error: result.ok ? null : result.error,
    fetched_at: new Date().toISOString(),
    from_cache: result.from_cache,
  };

  if (!result.ok) {
    summary.failed += 1;
  } else if (!result.text) {
    summary.empty += 1;
  } else {
    summary.success += 1;
  }
  if (result.from_cache) {
    summary.cached += 1;
  }

  console.log(
    `TEXT ${index + 1}/${base.works.length} item=${work.item_id} status=${work.video_text.status} chars=${result.text.length} cache=${result.from_cache}`,
  );
  if (!result.from_cache) {
    await sleep(400);
  }
}

const enriched = {
  ...base,
  text_fetched_at: new Date().toISOString(),
  text_summary: summary,
  works: base.works,
};

writeFileSync(
  path.join(cacheRoot, "works-enriched.json"),
  `${JSON.stringify(enriched, null, 2)}\n`,
  "utf8",
);

console.log(JSON.stringify({
  cache_root: cacheRoot,
  work_count: base.works.length,
  text_summary: summary,
}));
