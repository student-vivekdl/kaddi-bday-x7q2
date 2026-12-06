"""
Image Optimizer for Birthday Surprise Website
---------------------------------------------
Resizes photos in assets/photos/ to max width 1600px, preserves EXIF rotation,
and compresses JPEGs to ~200-400 KB inside assets/photos-optimized/.
Originals in assets/photos/ are never modified.

Usage:
    pip install pillow
    python tools/compress-images.py
"""

from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "assets" / "photos"
OUT_DIR = ROOT / "assets" / "photos-optimized"
MAX_WIDTH = 1600
TARGET_MAX_BYTES = 380 * 1024  # ~380 KB cap


def compress_image(src_path: Path, dst_path: Path) -> None:
    with Image.open(src_path) as img:
        img = ImageOps.exif_transpose(img)
        if img.mode in ("RGBA", "P"):
            img = img.convert("RGB")

        w, h = img.size
        if w > MAX_WIDTH:
            new_h = int(h * (MAX_WIDTH / w))
            img = img.resize((MAX_WIDTH, new_h), Image.Resampling.LANCZOS)

        quality = 86
        while quality >= 55:
            img.save(dst_path, format="JPEG", quality=quality, optimize=True, progressive=True)
            if dst_path.stat().st_size <= TARGET_MAX_BYTES:
                break
            quality -= 6

    kb = dst_path.stat().st_size / 1024
    print(f"Optimized {src_path.name} -> {dst_path.relative_to(ROOT)} ({kb:.1f} KB, q={quality})")


def main() -> None:
    if not SRC_DIR.exists():
        print(f"Source directory not found: {SRC_DIR}")
        return

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    exts = {".jpg", ".jpeg", ".png", ".webp"}
    files = [p for p in sorted(SRC_DIR.iterdir()) if p.suffix.lower() in exts]

    if not files:
        print(f"No photos found in {SRC_DIR}")
        return

    for f in files:
        out_file = OUT_DIR / f"{f.stem}.jpg"
        compress_image(f, out_file)

    print("\nDone! Originals in assets/photos/ were left untouched.")


if __name__ == "__main__":
    main()
