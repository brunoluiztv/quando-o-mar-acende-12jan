"""Repair bosses_and_title_grid.png and keepsakes_all_grid.png for R-M2."""

from __future__ import annotations

import glob
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image

from m2_palette import (
    C,
    PixelBuffer,
    extract_grid_cell_native,
    resample_nearest_center,
    snap_rgba_endesga32,
    write_grid_cell_native,
    save_png,
)

ROOT = Path(__file__).resolve().parents[2]
BRAIN_REPAIRS = Path(
    r"C:\Users\ResTIC55\.gemini\antigravity\brain\2ca112d3-7573-41d6-950e-92089fb12d9d"
)


def load_sheet(name: str) -> np.ndarray:
    return np.array(Image.open(ROOT / "assets-raw" / "generated" / name).convert("RGBA"))


def fix_twilight_owl_polish(cell: np.ndarray) -> np.ndarray:
    """Slot [0] bosses_and_title_grid: Smooth upper-right head notch & erase dangling cheek pixel strip."""
    owl = snap_rgba_endesga32(cell)
    pb = PixelBuffer.from_array(owl)
    ol = C["outline"]

    # 1. Fill small upper-right head-edge notch (x=76..80, y=29..33)
    for x, y, col in [
        (78, 30, C["slate_mid"]), (79, 30, ol),
        (78, 31, C["slate_mid"]), (79, 31, ol),
        (78, 32, C["slate_mid"]), (79, 32, ol),
        (79, 33, C["slate_mid"]), (80, 33, ol),
    ]:
        pb.px(x, y, col)

    # 2. Erase detached ear/feather bump at x=80..85, y=32..36
    for y in range(32, 37):
        for x in range(80 if y < 36 else 81, 86):
            pb.px(x, y, ol)

    # 3. Erase stray dangling pixel strip below right cheek (x=80..86, y=41..58)
    for y in range(42, 58):
        for x in range(80 if y >= 50 else 82, 87):
            pb.px(x, y, ol)
    # Restore smooth right cheek/neck 1px outline curve (x=78..81, y=49..58)
    for y, cx in [(49, 80), (50, 80), (51, 80), (52, 81), (53, 81), (54, 79), (55, 79), (56, 79), (57, 80)]:
        pb.px(cx - 1, y, C["slate_mid"])
        pb.px(cx, y, ol)

    # 4. Clean any 1px isolated specks outside outline
    snap = pb.buf.copy()
    for y in range(1, 127):
        for x in range(1, 127):
            if tuple(snap[y, x, :3]) == ol:
                continue
            n_non = sum(
                1 for ox, oy in ((-1, 0), (1, 0), (0, -1), (0, 1))
                if tuple(snap[y + oy, x + ox, :3]) != ol
            )
            if n_non == 0:
                pb.px(x, y, ol)

    return pb.buf


def load_title_bruno_frames() -> tuple[np.ndarray, np.ndarray]:
    """Load repaired Bruno coding sprite and synthesize subtle typing pose 2 (zero glitched lenses or floating hair)."""
    matches = sorted(glob.glob(str(BRAIN_REPAIRS / "title_bruno_repair_*.jpg")))
    assert matches, "Missing title_bruno_repair_*.jpg"
    arr = np.array(Image.open(matches[-1]).convert("RGBA"))
    f1 = snap_rgba_endesga32(resample_nearest_center(arr, 128, 128, fit="contain"))

    # Flood-fill exterior #181425 -> #181425 with crisp silhouette, keeping interior dark pixels intact
    ol = C["outline"]
    pb1 = PixelBuffer.from_array(f1)
    # Clean any isolated 1px noise in exterior
    h, w = 128, 128
    fg = np.any(pb1.buf[:, :, :3] != np.array(ol, dtype=np.uint8), axis=2)
    visited = np.zeros((h, w), dtype=bool)
    for sy in range(h):
        for sx in range(w):
            if not fg[sy, sx] or visited[sy, sx]:
                continue
            q = deque([(sx, sy)])
            visited[sy, sx] = True
            pts = []
            while q:
                cx, cy = q.popleft()
                pts.append((cx, cy))
                for ox, oy in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (1, -1), (-1, 1), (1, 1)):
                    nx, ny = cx + ox, cy + oy
                    if 0 <= nx < w and 0 <= ny < h and fg[ny, nx] and not visited[ny, nx]:
                        visited[ny, nx] = True
                        q.append((nx, ny))
            if len(pts) < 40:
                for cx, cy in pts:
                    pb1.px(cx, cy, ol)

    # Pose 2: subtle 1px forward/down head nod (y=20..68) + 1px typing hand shift (x=48..80, y=82..96)
    pb2 = PixelBuffer.from_array(pb1.buf.copy())
    # Shift upper head/shoulders slightly forward-down (+1px x, +1px y) cleanly
    head_snap = pb1.buf[18:66, 28:78].copy()
    pb2.rect(28, 18, 50, 48, ol)
    for y in range(head_snap.shape[0]):
        for x in range(head_snap.shape[1]):
            if tuple(head_snap[y, x, :3]) != ol:
                pb2.px(29 + x, 19 + y, tuple(int(v) for v in head_snap[y, x, :3]))
    # Subtle finger tap at laptop keyboard (y=84..94, x=52..76)
    for y in range(84, 94):
        for x in range(52, 76):
            cur = pb1.get(x, y)[:3]
            if cur in (C["skin_light"], C["skin_shadow"], C["cream"]):
                pb2.px(x, y - 1, cur)
    # Restore clean 1px #181425 outer outline where shifted
    pb2.add_outline(ol)
    return pb1.buf, pb2.buf


def load_gift1_repair() -> np.ndarray:
    matches = sorted(glob.glob(str(BRAIN_REPAIRS / "gift_1_repair_*.jpg")))
    assert matches, "Missing gift_1_repair_*.jpg"
    arr = np.array(Image.open(matches[-1]).convert("RGBA"))
    return snap_rgba_endesga32(resample_nearest_center(arr, 320, 200, fit="cover"))


def load_photo6_repair() -> np.ndarray:
    matches = sorted(glob.glob(str(BRAIN_REPAIRS / "photo_6_repair_*.jpg")))
    assert matches, "Missing photo_6_repair_*.jpg"
    arr = np.array(Image.open(matches[-1]).convert("RGBA"))
    res = snap_rgba_endesga32(resample_nearest_center(arr, 320, 200, fit="cover"))
    pb = PixelBuffer.from_array(res)

    # Enforce ultra-clean Polaroid outer dark frame + pure #ffffff Polaroid border (ZERO stray pixel noise!)
    ol = C["outline"]
    wh = C["white"]
    # Outer 12px border: top y=0..15, left x=0..15, right x=304..320, bottom y=175..200
    pb.rect(0, 0, 320, 8, ol)
    pb.rect(0, 192, 320, 8, ol)
    pb.rect(0, 0, 8, 200, ol)
    pb.rect(312, 0, 8, 200, ol)
    # Clean Polaroid white mat
    pb.rect(8, 8, 304, 10, wh)      # top white strip
    pb.rect(8, 175, 304, 17, wh)    # bottom Polaroid chin (pure white!)
    pb.rect(8, 8, 11, 184, wh)      # left white strip
    pb.rect(301, 8, 11, 184, wh)    # right white strip
    # Inner 1px Polaroid photo bezel line
    pb.line(18, 17, 301, 17, ol)
    pb.line(18, 175, 301, 175, ol)
    pb.line(18, 17, 18, 175, ol)
    pb.line(301, 17, 301, 175, ol)

    return pb.buf


def run() -> None:
    # 1. bosses_and_title_grid.png (ONLY cells 0, 5, 6)
    bt = load_sheet("bosses_and_title_grid.png")
    owl = extract_grid_cell_native(bt, 3, 3, 0, 128, 128)
    write_grid_cell_native(bt, 3, 3, 0, fix_twilight_owl_polish(owl), pad_color=C["outline"])

    b1, b2 = load_title_bruno_frames()
    write_grid_cell_native(bt, 3, 3, 5, b1, trim_pct=0.03, pad_color=C["outline"])
    write_grid_cell_native(bt, 3, 3, 6, b2, trim_pct=0.03, pad_color=C["outline"])
    save_png("assets-raw/generated/bosses_and_title_grid.png", bt)
    print("✓ Repaired bosses_and_title_grid.png (boss_twilight_owl + title_bruno_coding_1/2)")

    # 2. keepsakes_all_grid.png (ONLY cells 0 and 12)
    ks = load_sheet("keepsakes_all_grid.png")
    write_grid_cell_native(ks, 4, 4, 0, load_gift1_repair(), pad_color=C["outline"])
    write_grid_cell_native(ks, 4, 4, 12, load_photo6_repair(), pad_color=C["outline"])
    save_png("assets-raw/generated/keepsakes_all_grid.png", ks)
    print("✓ Repaired keepsakes_all_grid.png (gift_1 + photo_6)")


if __name__ == "__main__":
    run()
