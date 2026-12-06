#!/usr/bin/env python3
"""Validate Jekyll post metadata against _data/projects.yml.

Checks:
1. All posts in _posts/: every category maps case-insensitively to an entry
   in _data/projects.yml (error).
2. Newly added posts (via --base-ref or --new-posts):
   - Must define a non-empty `image:` or `featured-image:` in front matter (error).
   - Should not contain unlinked bare `https://github.com/...` URLs in the
     Project section (warning, or error with --strict).
"""

from __future__ import annotations

import argparse
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJECTS_FILE = ROOT / "_data" / "projects.yml"
POSTS_DIR = ROOT / "_posts"
IS_GITHUB_ACTIONS = os.environ.get("GITHUB_ACTIONS", "").lower() == "true"


def emit(level: str, path: str, message: str) -> None:
    if IS_GITHUB_ACTIONS:
        print(f"::{level} file={path}::{message}")
    else:
        print(f"[{level.upper()}] {path}: {message}")


def load_known_categories(projects_file: Path) -> set[str]:
    if not projects_file.is_file():
        raise FileNotFoundError(f"Projects metadata file not found: {projects_file}")

    known: set[str] = set()
    in_categories = False
    for raw_line in projects_file.read_text(encoding="utf-8").splitlines():
        if re.match(r"^\s+categories:\s*$", raw_line):
            in_categories = True
            continue
        if in_categories:
            match = re.match(r"^\s+-\s+(.+?)\s*$", raw_line)
            if match:
                cat = match.group(1).strip().strip("\"'")
                if cat:
                    known.add(cat.lower())
            elif raw_line.strip() and not raw_line.strip().startswith("#"):
                in_categories = False
    return known


def split_front_matter(text: str) -> tuple[str | None, str]:
    match = re.match(r"^---\r?\n(.*?)\r?\n---(?:\r?\n(.*))?$", text, re.S)
    if not match:
        return None, text
    return match.group(1), match.group(2) or ""


def extract_categories(front_matter: str) -> list[str]:
    categories: list[str] = []

    # YAML block list format:
    # categories:
    #   - foo
    #   - bar
    block_match = re.search(
        r"^(?:categories|category):\s*\r?\n((?:[ \t]+-[ \t]+.+\r?\n?)+)",
        front_matter,
        re.M,
    )
    if block_match:
        for line in block_match.group(1).splitlines():
            item = re.match(r"^[ \t]+-[ \t]+(.+?)\s*$", line)
            if item:
                val = item.group(1).strip().strip("\"'")
                if val:
                    categories.append(val)
        return categories

    # Inline format:
    # categories: foo bar
    # categories: [foo, bar]
    inline_match = re.search(r"^(?:categories|category):[ \t]*(.+)$", front_matter, re.M)
    if inline_match:
        raw = inline_match.group(1).strip()
        if raw.startswith("[") and raw.endswith("]"):
            parts = raw[1:-1].split(",")
        else:
            parts = raw.split()
        for part in parts:
            val = part.strip().strip("\"'")
            if val:
                categories.append(val)

    return categories


def has_post_image(front_matter: str) -> bool:
    for match in re.finditer(r"^(?:image|featured-image):[ \t]*(.*)$", front_matter, re.M):
        val = match.group(1).strip().strip("\"'")
        if val:
            return True
    # Also allow nested YAML `image:\n  path: ...`
    if re.search(r"^image:\s*\r?\n[ \t]+path:[ \t]*\S+", front_matter, re.M):
        return True
    return False


def find_bare_github_urls_in_project(body: str) -> list[str]:
    project_match = re.search(
        r"(?:^#{2,3}[ \t]+Project\b[^\r\n]*\r?\n|^Project[ \t]*\r?\n-+[ \t]*\r?\n)(.*?)(?=^#{1,6}[ \t]+|\Z)",
        body,
        re.M | re.S | re.I,
    )
    if not project_match:
        return []

    section = project_match.group(1)
    # Strip Markdown links [label](url), autolinks <url>, and HTML href="url"
    cleaned = re.sub(r"\[[^\]]*\]\([^)]+\)", "", section)
    cleaned = re.sub(r"<https?://[^>]+>", "", cleaned)
    cleaned = re.sub(r'href=["\']https?://[^"\']+["\']', "", cleaned, flags=re.I)

    return re.findall(r"https?://github\.com/[^\s)<>\"']+", cleaned)


def get_new_posts_from_git(base_ref: str) -> set[Path]:
    cmd = ["git", "diff", "--name-only", "--diff-filter=A", f"{base_ref}...HEAD", "--", "_posts"]
    result = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, check=False)
    if result.returncode != 0:
        print(
            f"Warning: could not compute added posts against '{base_ref}': {result.stderr.strip()}",
            file=sys.stderr,
        )
        return set()

    added: set[Path] = set()
    for line in result.stdout.splitlines():
        line = line.strip()
        if line:
            added.add((ROOT / line).resolve())
    return added


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Jekyll posts against _data/projects.yml")
    parser.add_argument(
        "--base-ref",
        help="Git ref (e.g. origin/main) to detect newly added posts for new-post checks.",
    )
    parser.add_argument(
        "--new-posts",
        nargs="*",
        default=[],
        help="Explicit list of post paths to treat as newly added.",
    )
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Treat warnings (such as bare GitHub URLs in Project sections) as errors.",
    )
    args = parser.parse_args()

    known_categories = load_known_categories(PROJECTS_FILE)
    if not known_categories:
        print(f"Error: no categories found in {PROJECTS_FILE}", file=sys.stderr)
        return 1

    new_posts: set[Path] = {(ROOT / p).resolve() for p in args.new_posts}
    if args.base_ref:
        new_posts |= get_new_posts_from_git(args.base_ref)

    post_files = sorted(POSTS_DIR.rglob("*.md"))
    errors = 0
    warnings = 0

    for post_path in post_files:
        rel_path = post_path.relative_to(ROOT).as_posix()
        text = post_path.read_text(encoding="utf-8", errors="replace")
        front_matter, body = split_front_matter(text)

        if front_matter is None:
            emit("error", rel_path, "Missing YAML front matter.")
            errors += 1
            continue

        categories = extract_categories(front_matter)
        if not categories:
            emit(
                "error",
                rel_path,
                "Post defines no 'categories' in front matter. Add a category from _data/projects.yml.",
            )
            errors += 1
        else:
            for cat in categories:
                if cat.lower() not in known_categories:
                    emit(
                        "error",
                        rel_path,
                        f"Category '{cat}' is not mapped in _data/projects.yml. "
                        f"Add '{cat}' to a project's categories list in _data/projects.yml or fix the category name.",
                    )
                    errors += 1

        if post_path.resolve() in new_posts:
            if not has_post_image(front_matter):
                emit(
                    "error",
                    rel_path,
                    "New post is missing an 'image:' or 'featured-image:' front matter field.",
                )
                errors += 1

            for url in find_bare_github_urls_in_project(body):
                msg = (
                    f"Unlinked bare GitHub URL in Project section: {url}. "
                    f"Wrap it in a Markdown link like [{url}]({url})."
                )
                if args.strict:
                    emit("error", rel_path, msg)
                    errors += 1
                else:
                    emit("warning", rel_path, msg)
                    warnings += 1

    print(
        f"Validated {len(post_files)} posts "
        f"({len(new_posts)} new post(s) checked): "
        f"{errors} error(s), {warnings} warning(s)."
    )
    return 1 if errors > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
