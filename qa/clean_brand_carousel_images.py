from __future__ import annotations

from datetime import datetime
import os
from pathlib import Path
from shutil import copy2

import numpy as np
from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
IMAGE_DIR = ROOT / "static" / "images" / "brand-carousel"
SOURCE_DIR = Path(os.environ["BRAND_CAROUSEL_SOURCE_DIR"]) if os.environ.get("BRAND_CAROUSEL_SOURCE_DIR") else None
BACKUP_DIR = ROOT / "static" / "images" / "brand-carousel-originals" / datetime.now().strftime("%Y%m%d-%H%M%S")
CONTACT_SHEET = ROOT / "qa" / "brand-carousel-cleaned-contact-sheet.jpg"

BOX_OVERRIDES = {
    "jewelry-set.jpg": (18, 28, 445, 868),
    "kitchen-blender.jpg": (26, 42, 432, 850),
    "skincare-set.jpg": (24, 32, 448, 616),
    "yoga-set.jpg": (42, 32, 442, 844),
}


def frame_mask(rgb: np.ndarray) -> np.ndarray:
    data = rgb.astype(np.int16)
    r = data[:, :, 0]
    g = data[:, :, 1]
    b = data[:, :, 2]
    high = data.max(axis=2)
    low = data.min(axis=2)
    saturation = high - low

    blue_edge = (b > r + 24) & (b > g + 8) & (saturation > 34)
    purple_edge = (b > g + 18) & (r > g + 12) & (saturation > 38)
    cyan_edge = (g > r + 14) & (b > r + 18) & (saturation > 34)
    return blue_edge | purple_edge | cyan_edge


def first_clean_index(values: np.ndarray, limit: int, threshold: float) -> int:
    clean_run = 0
    for index in range(limit):
        if values[index] < threshold:
            clean_run += 1
            if clean_run >= 5:
                return max(0, index - 4)
        else:
            clean_run = 0
    return 0


def last_clean_index(values: np.ndarray, limit: int, threshold: float) -> int:
    clean_run = 0
    end = len(values) - 1
    for offset in range(limit):
        index = end - offset
        if values[index] < threshold:
            clean_run += 1
            if clean_run >= 5:
                return min(end + 1, index + 5)
        else:
            clean_run = 0
    return len(values)


def crop_box(image: Image.Image) -> tuple[int, int, int, int]:
    rgb = np.asarray(image.convert("RGB"))
    mask = frame_mask(rgb)
    height, width = mask.shape

    row_ratio = mask.mean(axis=1)
    col_ratio = mask.mean(axis=0)

    top = first_clean_index(row_ratio, max(8, int(height * 0.16)), 0.22)
    bottom = last_clean_index(row_ratio, max(8, int(height * 0.16)), 0.22)
    left = first_clean_index(col_ratio, max(8, int(width * 0.16)), 0.18)
    right = last_clean_index(col_ratio, max(8, int(width * 0.18)), 0.18)

    # A few assets have a low-contrast baked frame that detection sees only at
    # the corners; this small inward trim removes that leftover lip.
    left = min(max(left, 4), int(width * 0.12))
    top = min(max(top, 4), int(height * 0.08))
    right = max(min(right, width - 4), int(width * 0.88))
    bottom = max(min(bottom, height - 4), int(height * 0.88))

    if right - left < width * 0.72 or bottom - top < height * 0.72:
        return 4, 4, width - 4, height - 4

    left += max(8, int(width * 0.024))
    top += max(8, int(height * 0.018))
    right -= max(16, int(width * 0.04))
    bottom -= max(14, int(height * 0.026))

    left = min(left, int(width * 0.18))
    top = min(top, int(height * 0.12))
    right = max(right, int(width * 0.82))
    bottom = max(bottom, int(height * 0.82))

    return left, top, right, bottom


def clean_image(path: Path) -> tuple[Path, tuple[int, int, int, int]]:
    source = SOURCE_DIR / path.name if SOURCE_DIR else path
    image = Image.open(source).convert("RGB")
    original_size = image.size
    box = BOX_OVERRIDES.get(path.name, crop_box(image))
    cleaned = image.crop(box).resize(original_size, Image.Resampling.LANCZOS)
    cleaned.save(path, quality=94, subsampling=1, optimize=True)
    return path, box


def make_contact_sheet(paths: list[Path]) -> None:
    thumbs: list[tuple[Path, Image.Image]] = []
    for path in paths:
        thumb = Image.open(path).convert("RGB")
        thumb.thumbnail((150, 210))
        thumbs.append((path, thumb.copy()))

    columns = 5
    cell_width = 190
    cell_height = 250
    rows = (len(thumbs) + columns - 1) // columns
    sheet = Image.new("RGB", (columns * cell_width, rows * cell_height), "#f7f8fb")
    draw = ImageDraw.Draw(sheet)

    for index, (path, thumb) in enumerate(thumbs):
        x = (index % columns) * cell_width + 20
        y = (index // columns) * cell_height + 18
        sheet.paste(thumb, (x, y))
        draw.text((x, y + 216), path.name, fill="#111827")

    CONTACT_SHEET.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(CONTACT_SHEET, quality=92)


def main() -> None:
    paths = sorted(IMAGE_DIR.glob("*.jpg"))
    if not paths:
        raise SystemExit(f"No jpg files found in {IMAGE_DIR}")

    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    for path in paths:
        copy2(path, BACKUP_DIR / path.name)

    results = [clean_image(path) for path in paths]
    make_contact_sheet(paths)

    print(f"backup={BACKUP_DIR}")
    print(f"contact_sheet={CONTACT_SHEET}")
    for path, box in results:
        print(f"{path.name}: crop={box}")


if __name__ == "__main__":
    main()
