#!/usr/bin/env python3
"""Snapshot and verify edits to a Codex skill.

The script handles deterministic checks only:
- snapshot the skill before editing;
- compare added, removed, and modified files afterward;
- check UTF-8 without BOM, LF line endings, and final newline;
- print a bounded unified diff;
- run skill-creator's quick_validate.py.

It does not decide whether the edit is semantically correct.
"""

from __future__ import annotations

import argparse
import difflib
import hashlib
import itertools
import json
import os
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

MANIFEST_NAME = "manifest.json"
VERIFICATION_NAME = "verification.json"
EXCLUDED_DIRS = {".git", "__pycache__", ".pytest_cache", "node_modules"}
TEXT_SUFFIXES = {
    ".css",
    ".html",
    ".js",
    ".json",
    ".md",
    ".ps1",
    ".py",
    ".sh",
    ".toml",
    ".ts",
    ".txt",
    ".yaml",
    ".yml",
}


class GuardError(RuntimeError):
    """Expected validation or usage failure."""


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def resolve_skill_dir(value: str) -> Path:
    path = Path(value).expanduser().resolve()
    if not path.is_dir():
        raise GuardError(f"skill directory does not exist: {path}")
    if not (path / "SKILL.md").is_file():
        raise GuardError(f"SKILL.md not found under: {path}")
    return path


def iter_skill_files(root: Path) -> list[Path]:
    files: list[Path] = []
    for dirpath, dirnames, filenames in os.walk(root, followlinks=False):
        current = Path(dirpath)
        kept_dirs: list[str] = []
        for name in sorted(dirnames):
            candidate = current / name
            if name in EXCLUDED_DIRS:
                continue
            if candidate.is_symlink():
                raise GuardError(f"symlink directory is not supported: {candidate}")
            kept_dirs.append(name)
        dirnames[:] = kept_dirs

        for name in sorted(filenames):
            candidate = current / name
            if candidate.is_symlink():
                raise GuardError(f"symlink file is not supported: {candidate}")
            files.append(candidate)
    return files


def relative_posix(path: Path, root: Path) -> str:
    return path.relative_to(root).as_posix()


def is_text_file(path: Path) -> bool:
    return path.suffix.lower() in TEXT_SUFFIXES


def format_issues(path: Path, data: bytes) -> list[str]:
    if not is_text_file(path):
        return []

    issues: list[str] = []
    if data.startswith(b"\xef\xbb\xbf"):
        issues.append("UTF-8 BOM present")
    if b"\r" in data:
        issues.append("CR line ending present; use LF")
    if data and not data.endswith(b"\n"):
        issues.append("missing final newline")
    try:
        data.decode("utf-8")
    except UnicodeDecodeError as exc:
        issues.append(f"not valid UTF-8: {exc}")
    return issues


def load_file_record(path: Path) -> dict[str, object]:
    data = path.read_bytes()
    return {
        "sha256": sha256_bytes(data),
        "size": len(data),
        "format_issues": format_issues(path, data),
    }


def write_json(path: Path, payload: dict[str, object]) -> None:
    path.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
        newline="\n",
    )


def command_snapshot(args: argparse.Namespace) -> int:
    skill_dir = resolve_skill_dir(args.skill_dir)
    backup_dir = Path(args.backup_dir).expanduser().resolve()
    try:
        backup_dir.relative_to(skill_dir)
    except ValueError:
        pass
    else:
        raise GuardError("backup directory must be outside the skill directory")

    manifest_path = backup_dir / MANIFEST_NAME
    if manifest_path.exists():
        raise GuardError(f"snapshot already exists: {manifest_path}")
    if backup_dir.exists() and any(backup_dir.iterdir()):
        raise GuardError(f"backup directory is not empty: {backup_dir}")

    backup_dir.mkdir(parents=True, exist_ok=True)
    files: dict[str, dict[str, object]] = {}
    issues: list[dict[str, str]] = []

    for source in iter_skill_files(skill_dir):
        rel = relative_posix(source, skill_dir)
        destination = backup_dir / "files" / Path(rel)
        destination.parent.mkdir(parents=True, exist_ok=True)
        data = source.read_bytes()
        destination.write_bytes(data)
        record = load_file_record(source)
        files[rel] = record
        for issue in record["format_issues"]:
            issues.append({"file": rel, "issue": str(issue)})

    manifest: dict[str, object] = {
        "schema_version": 1,
        "created_at": utc_now(),
        "skill_dir": str(skill_dir),
        "files": files,
    }
    write_json(manifest_path, manifest)

    print(f"SNAPSHOT: {skill_dir}")
    print(f"BACKUP:   {backup_dir}")
    print(f"FILES:    {len(files)}")
    if issues:
        print("BASELINE FORMAT FAIL")
        for item in issues:
            print(f"- {item['file']}: {item['issue']}")
        return 1
    print("BASELINE FORMAT PASS")
    return 0


def find_validator(explicit: str | None) -> Path:
    candidates: list[Path] = []
    if explicit:
        candidates.append(Path(explicit).expanduser())
    codex_home = os.environ.get("CODEX_HOME")
    if codex_home:
        candidates.append(
            Path(codex_home)
            / "skills"
            / ".system"
            / "skill-creator"
            / "scripts"
            / "quick_validate.py"
        )
    candidates.append(
        Path.home()
        / ".codex"
        / "skills"
        / ".system"
        / "skill-creator"
        / "scripts"
        / "quick_validate.py"
    )
    for candidate in candidates:
        resolved = candidate.resolve()
        if resolved.is_file():
            return resolved
    raise GuardError(
        "quick_validate.py not found; pass --validator <path> or set CODEX_HOME"
    )


def unified_diff_for_change(
    rel: str,
    before: bytes | None,
    after: bytes | None,
    max_lines: int,
) -> tuple[list[str], bool]:
    def decode(data: bytes | None) -> str:
        if data is None:
            return ""
        try:
            return data.decode("utf-8")
        except UnicodeDecodeError:
            return "<binary or invalid UTF-8>\n"

    before_name = f"before/{rel}" if before is not None else "/dev/null"
    after_name = f"after/{rel}" if after is not None else "/dev/null"
    generator = difflib.unified_diff(
        decode(before).splitlines(keepends=True),
        decode(after).splitlines(keepends=True),
        fromfile=before_name,
        tofile=after_name,
        n=2,
    )
    lines = list(itertools.islice(generator, max_lines + 1))
    truncated = len(lines) > max_lines
    return lines[:max_lines], truncated


def command_verify(args: argparse.Namespace) -> int:
    skill_dir = resolve_skill_dir(args.skill_dir)
    backup_dir = Path(args.backup_dir).expanduser().resolve()
    manifest_path = backup_dir / MANIFEST_NAME
    if not manifest_path.is_file():
        raise GuardError(f"snapshot manifest not found: {manifest_path}")

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    snapshot_skill_dir = Path(str(manifest["skill_dir"])).resolve()
    if snapshot_skill_dir != skill_dir:
        raise GuardError(
            f"skill directory mismatch: snapshot={snapshot_skill_dir}, current={skill_dir}"
        )

    before_files = manifest.get("files", {})
    if not isinstance(before_files, dict):
        raise GuardError("invalid snapshot manifest: files is not an object")

    current_files: dict[str, dict[str, object]] = {}
    format_failures: list[dict[str, str]] = []
    for path in iter_skill_files(skill_dir):
        rel = relative_posix(path, skill_dir)
        record = load_file_record(path)
        current_files[rel] = record
        for issue in record["format_issues"]:
            format_failures.append({"file": rel, "issue": str(issue)})

    before_names = set(before_files)
    current_names = set(current_files)
    added = sorted(current_names - before_names)
    removed = sorted(before_names - current_names)
    modified = sorted(
        name
        for name in before_names & current_names
        if before_files[name]["sha256"] != current_files[name]["sha256"]
    )

    print(f"VERIFY: {skill_dir}")
    print(f"BACKUP: {backup_dir}")
    print(f"CHANGED: {len(modified) + len(added) + len(removed)}")
    print(f"MODIFIED: {len(modified)}  ADDED: {len(added)}  REMOVED: {len(removed)}")
    for name in modified:
        print(f"- M {name}")
    for name in added:
        print(f"- A {name}")
    for name in removed:
        print(f"- D {name}")

    diff_truncated = False
    if modified or added or removed:
        print("DIFF:")
        remaining = args.max_diff_lines
        for name in modified:
            before_path = backup_dir / "files" / Path(name)
            after_path = skill_dir / Path(name)
            lines, truncated = unified_diff_for_change(
                name,
                before_path.read_bytes() if before_path.is_file() else None,
                after_path.read_bytes() if after_path.is_file() else None,
                remaining,
            )
            print(
                "".join(lines), end="" if lines and lines[-1].endswith("\n") else "\n"
            )
            remaining -= len(lines)
            diff_truncated = diff_truncated or truncated or remaining <= 0
            if remaining <= 0:
                break
        for name in added if remaining > 0 else []:
            lines, truncated = unified_diff_for_change(
                name, None, (skill_dir / Path(name)).read_bytes(), remaining
            )
            print(
                "".join(lines), end="" if lines and lines[-1].endswith("\n") else "\n"
            )
            remaining -= len(lines)
            diff_truncated = diff_truncated or truncated or remaining <= 0
            if remaining <= 0:
                break
        for name in removed if remaining > 0 else []:
            before_path = backup_dir / "files" / Path(name)
            lines, truncated = unified_diff_for_change(
                name,
                before_path.read_bytes() if before_path.is_file() else None,
                None,
                remaining,
            )
            print(
                "".join(lines), end="" if lines and lines[-1].endswith("\n") else "\n"
            )
            remaining -= len(lines)
            diff_truncated = diff_truncated or truncated or remaining <= 0
            if remaining <= 0:
                break
        if diff_truncated:
            print(f"... diff truncated at {args.max_diff_lines} lines")

    format_pass = not format_failures
    if format_pass:
        print("FORMAT: PASS")
    else:
        print("FORMAT: FAIL")
        for item in format_failures:
            print(f"- {item['file']}: {item['issue']}")

    validator = find_validator(args.validator)
    completed = subprocess.run(
        [sys.executable, str(validator), str(skill_dir)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=120,
        shell=False,
        check=False,
    )
    validator_output = (completed.stdout + completed.stderr).strip()
    print(f"VALIDATOR: {validator}")
    print(f"VALIDATOR_EXIT: {completed.returncode}")
    if validator_output:
        print(validator_output)

    status = "PASS" if format_pass and completed.returncode == 0 else "FAIL"
    verification = {
        "schema_version": 1,
        "verified_at": utc_now(),
        "skill_dir": str(skill_dir),
        "snapshot_manifest": str(manifest_path),
        "modified": modified,
        "added": added,
        "removed": removed,
        "format_failures": format_failures,
        "validator": str(validator),
        "validator_exit": completed.returncode,
        "status": status,
        "after_files": current_files,
    }
    write_json(backup_dir / VERIFICATION_NAME, verification)
    print(f"RESULT: {status}")
    return 0 if status == "PASS" else 1


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Snapshot and verify edits to a Codex skill."
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    snapshot = subparsers.add_parser("snapshot", help="snapshot a skill before editing")
    snapshot.add_argument("--skill-dir", required=True)
    snapshot.add_argument("--backup-dir", required=True)
    snapshot.set_defaults(handler=command_snapshot)

    verify = subparsers.add_parser("verify", help="verify a skill after editing")
    verify.add_argument("--skill-dir", required=True)
    verify.add_argument("--backup-dir", required=True)
    verify.add_argument("--validator")
    verify.add_argument("--max-diff-lines", type=int, default=200)
    verify.set_defaults(handler=command_verify)
    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    if getattr(args, "max_diff_lines", 0) < 0:
        parser.error("--max-diff-lines must be non-negative")
    try:
        return args.handler(args)
    except (GuardError, OSError, ValueError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
