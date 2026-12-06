"""
Photo List Generator for Birthday Surprise Website
--------------------------------------------------
1. Scans assets/her/ for images (.jpg, .jpeg, .png, .webp), sorted naturally,
   and updates `herGallery` inside js/config.js (preserving captions/focus/mood/size).
2. Scans assets/then-now/ for pairs named NN-then and NN-now (.jpg, .jpeg, .png, .webp),
   sorted numerically, and updates `thenNow` inside js/config.js (preserving edited
   age/caption/focusThen/focusNow values).

Usage:
    python tools/generate-photo-list.py
"""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HER_DIR = ROOT / "assets" / "her"
THEN_NOW_DIR = ROOT / "assets" / "then-now"
CONFIG_PATH = ROOT / "js" / "config.js"
ALLOWED_EXTS = {".jpg", ".jpeg", ".png", ".webp"}

PLACEHOLDER_CAPTIONS = [
    "My favorite smile in the whole world 🌸",
    "Somehow you make every ordinary moment glow ✨",
    "Just you being effortlessly breathtaking 💖",
    "The face I never get tired of looking at 🥹",
    "Pure sunshine wrapped in human form ☀️",
    "Pretty, chaotic, and completely mine 💕",
    "One glance at this and my whole day is better 🌷",
    "Softest heart, brightest eyes, sweetest ಕಡ್ಡಿ ✨",
    "Captured proof that angels actually walk around 💫",
    "Forever my favorite view in every room 💖",
]

THEN_NOW_PLACEHOLDER_CAPTIONS = [
    "Even then, that little smile was my favorite.",
    "Little ಕಡ್ಡಿ had no idea how deeply she would be loved.",
    "Every chapter made you even brighter, ಕಡ್ಡಿ.",
]


def natural_sort_key(path: Path):
    parts = re.split(r"(\d+)", path.name.lower())
    return [int(p) if p.isdigit() else p for p in parts]


def _unquote_js_string(raw: str) -> str:
    if not raw:
        return ""
    try:
        if raw.startswith("'"):
            return raw[1:-1].replace("\\'", "'")
        return json.loads(raw)
    except Exception:
        return raw[1:-1]


def _extract_field(body: str, key: str) -> str:
    m = re.search(rf'{key}\s*:\s*("(?:\\.|[^"])*"|\'(?:\\.|[^\'])*\')', body)
    return _unquote_js_string(m.group(1)) if m else ""


def extract_existing_her_entries(config_text: str) -> dict[str, dict[str, str]]:
    """Preserve user-edited caption/focus/mood/size for existing Her Gallery paths."""
    existing: dict[str, dict[str, str]] = {}
    block_match = re.search(
        r"(?ms)^\s*herGallery\s*:\s*\[(.*?)^\s*\]\s*,?",
        config_text,
    )
    if not block_match:
        return existing

    block = block_match.group(1)
    for m in re.finditer(r"\{([^{}]*)\}", block, re.DOTALL):
        body = m.group(1)
        file_val = _extract_field(body, "file")
        if not file_val:
            continue
        existing[file_val] = {
            "caption": _extract_field(body, "caption"),
            "focus": _extract_field(body, "focus") or "50% 25%",
            "mood": _extract_field(body, "mood"),
            "size": _extract_field(body, "size"),
        }
    return existing


def extract_existing_then_now_entries(config_text: str) -> dict[str, dict[str, str]]:
    """Preserve user-edited age/caption/focusThen/focusNow for existing Then & Now pairs."""
    existing: dict[str, dict[str, str]] = {}
    block_match = re.search(
        r"(?ms)^\s*thenNow\s*:\s*\[(.*?)^\s*\]\s*,?",
        config_text,
    )
    if not block_match:
        return existing

    block = block_match.group(1)
    for m in re.finditer(r"\{([^{}]*)\}", block, re.DOTALL):
        body = m.group(1)
        then_val = _extract_field(body, "then")
        now_val = _extract_field(body, "now")
        key = then_val or now_val
        if not key:
            continue
        existing[key] = {
            "age": _extract_field(body, "age"),
            "caption": _extract_field(body, "caption"),
            "focusThen": _extract_field(body, "focusThen") or "50% 25%",
            "focusNow": _extract_field(body, "focusNow") or "50% 25%",
        }
    return existing


def scan_her_images() -> list[Path]:
    if not HER_DIR.exists() or not HER_DIR.is_dir():
        return []
    files = [
        p
        for p in HER_DIR.iterdir()
        if p.is_file() and p.suffix.lower() in ALLOWED_EXTS and p.stem.lower() != "dream"
    ]
    return sorted(files, key=natural_sort_key)


def scan_then_now_pairs() -> list[dict[str, str]]:
    """Auto-detect pairs in assets/then-now/ named NN-then and NN-now, sorted by number."""
    if not THEN_NOW_DIR.exists() or not THEN_NOW_DIR.is_dir():
        return []

    grouped: dict[int, dict[str, Path]] = {}
    pattern = re.compile(r"^(?P<num>\d+)[-_ ]*(?P<kind>then|now)$", re.IGNORECASE)

    for p in THEN_NOW_DIR.iterdir():
        if not p.is_file() or p.suffix.lower() not in ALLOWED_EXTS:
            continue
        m = pattern.match(p.stem)
        if not m:
            continue
        num = int(m.group("num"))
        kind = m.group("kind").lower()
        slot = grouped.setdefault(num, {})
        if kind not in slot:
            slot[kind] = p

    pairs: list[dict[str, str]] = []
    for num in sorted(grouped.keys()):
        slot = grouped[num]
        then_file = f"assets/then-now/{slot['then'].name}" if "then" in slot else ""
        now_file = f"assets/then-now/{slot['now'].name}" if "now" in slot else ""
        if not then_file:
            # Skip orphan now-only file unless paired with a childhood photo
            continue
        pairs.append({"then": then_file, "now": now_file})
    return pairs


def format_her_gallery_block(entries: list[dict[str, str]]) -> str:
    if not entries:
        return "  herGallery: [ // EDIT ME (auto-generated from assets/her/)\n  ],"

    lines = ["  herGallery: [ // EDIT ME (auto-generated from assets/her/)"]
    for idx, entry in enumerate(entries):
        comma = "," if idx < len(entries) - 1 else ""
        file_json = json.dumps(entry["file"], ensure_ascii=False)
        caption_json = json.dumps(entry["caption"], ensure_ascii=False)
        focus_json = json.dumps(entry["focus"], ensure_ascii=False)
        lines.append("    {")
        lines.append(f"      file: {file_json}, // EDIT ME")
        lines.append(f"      caption: {caption_json}, // EDIT ME")
        has_extra = bool(entry.get("mood") or entry.get("size"))
        lines.append(f"      focus: {focus_json}{',' if has_extra else ''} // EDIT ME")
        if entry.get("mood"):
            mood_json = json.dumps(entry["mood"], ensure_ascii=False)
            more = bool(entry.get("size"))
            lines.append(f"      mood: {mood_json}{',' if more else ''} // EDIT ME")
        if entry.get("size"):
            size_json = json.dumps(entry["size"], ensure_ascii=False)
            lines.append(f"      size: {size_json} // EDIT ME")
        lines.append(f"    }}{comma}")
    lines.append("  ],")
    return "\n".join(lines)


def format_then_now_block(entries: list[dict[str, str]]) -> str:
    if not entries:
        return "  thenNow: [ // EDIT ME (auto-generated from assets/then-now/)\n  ],"

    lines = ["  thenNow: [ // EDIT ME (auto-generated from assets/then-now/)"]
    for idx, entry in enumerate(entries):
        comma = "," if idx < len(entries) - 1 else ""
        then_json = json.dumps(entry["then"], ensure_ascii=False)
        now_json = json.dumps(entry["now"], ensure_ascii=False)
        caption_json = json.dumps(entry["caption"], ensure_ascii=False)
        focus_then_json = json.dumps(entry["focusThen"], ensure_ascii=False)
        focus_now_json = json.dumps(entry["focusNow"], ensure_ascii=False)
        lines.append("    {")
        lines.append(f"      then: {then_json}, // EDIT ME")
        lines.append(f"      now: {now_json}, // EDIT ME (add NN-now photo when ready)")
        lines.append(f"      caption: {caption_json}, // EDIT ME")
        lines.append(f"      focusThen: {focus_then_json}, // EDIT ME")
        lines.append(f"      focusNow: {focus_now_json} // EDIT ME")
        lines.append(f"    }}{comma}")
    lines.append("  ],")
    return "\n".join(lines)


def main() -> None:
    if not CONFIG_PATH.exists():
        raise FileNotFoundError(f"Could not find {CONFIG_PATH}")

    config_text = CONFIG_PATH.read_text(encoding="utf-8")

    # 1. Rebuild herGallery
    existing_her = extract_existing_her_entries(config_text)
    images = scan_her_images()
    her_entries: list[dict[str, str]] = []
    for idx, img_path in enumerate(images):
        rel = f"assets/her/{img_path.name}"
        prev = existing_her.get(rel, {})
        her_entries.append({
            "file": rel,
            "caption": prev.get("caption") or PLACEHOLDER_CAPTIONS[idx % len(PLACEHOLDER_CAPTIONS)],
            "focus": prev.get("focus") or "50% 25%",
            "mood": prev.get("mood", ""),
            "size": prev.get("size", ""),
        })

    new_her_block = format_her_gallery_block(her_entries)
    her_pattern = re.compile(r"(?ms)^[ \t]*herGallery\s*:\s*\[.*?^[ \t]*\]\s*,?")
    if her_pattern.search(config_text):
        updated_text = her_pattern.sub(new_her_block, config_text, count=1)
    else:
        anchor = re.search(r"(?ms)\n\};\s*$", config_text)
        if not anchor:
            raise RuntimeError("Could not locate closing `};` in js/config.js")
        updated_text = config_text[: anchor.start()] + "\n\n" + new_her_block + config_text[anchor.start() :]

    # 2. Rebuild thenNow
    existing_tn = extract_existing_then_now_entries(updated_text)
    raw_pairs = scan_then_now_pairs()
    tn_entries: list[dict[str, str]] = []
    for idx, pair in enumerate(raw_pairs):
        prev = existing_tn.get(pair["then"], {})
        tn_entries.append({
            "then": pair["then"],
            "now": pair["now"],
            "caption": prev.get("caption") or THEN_NOW_PLACEHOLDER_CAPTIONS[idx % len(THEN_NOW_PLACEHOLDER_CAPTIONS)],
            "focusThen": prev.get("focusThen") or "50% 25%",
            "focusNow": prev.get("focusNow") or "50% 25%",
        })

    new_tn_block = format_then_now_block(tn_entries)
    tn_pattern = re.compile(r"(?ms)^[ \t]*thenNow\s*:\s*\[.*?^[ \t]*\]\s*,?")
    if tn_pattern.search(updated_text):
        updated_text = tn_pattern.sub(new_tn_block, updated_text, count=1)
    else:
        # Insert right before herGalleryEnabled if present, else before closing `};`
        hg_anchor = re.search(r"(?ms)^[ \t]*herGalleryEnabled\s*:", updated_text)
        if hg_anchor:
            updated_text = updated_text[: hg_anchor.start()] + new_tn_block + "\n\n" + updated_text[hg_anchor.start() :]
        else:
            anchor = re.search(r"(?ms)\n\};\s*$", updated_text)
            if not anchor:
                raise RuntimeError("Could not locate insertion point for thenNow in js/config.js")
            updated_text = updated_text[: anchor.start()] + "\n\n" + new_tn_block + updated_text[anchor.start() :]

    CONFIG_PATH.write_text(updated_text, encoding="utf-8")
    print(f"Updated herGallery ({len(her_entries)} photo(s)) and thenNow ({len(tn_entries)} pair(s)) in {CONFIG_PATH.relative_to(ROOT)}.")
    for e in her_entries:
        print(f"  - [her] {e['file']}")
    for p in tn_entries:
        print(f"  - [then-now] {p['then']} -> {p['now'] or '(no now photo yet)'}")


if __name__ == "__main__":
    main()
