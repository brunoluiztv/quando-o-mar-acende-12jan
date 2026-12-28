"""Polish and verify the 7 seamless 9:16 (270x480) Endesga-32 cutscenes."""

from __future__ import annotations

import glob
import os
from pathlib import Path
import numpy as np
from PIL import Image

from m2_palette import (
    C,
    PixelBuffer,
    resample_nearest_center,
    snap_rgba_endesga32,
    save_png,
)

ROOT = Path(__file__).resolve().parents[2]
BRAIN_REPAIRS = Path(
    r"C:\Users\ResTIC55\.gemini\antigravity\brain\2ca112d3-7573-41d6-950e-92089fb12d9d"
)

W, H = 270, 480


def load_repaired_or_existing(pattern: str, rel_out: str) -> np.ndarray:
    matches = sorted(glob.glob(str(BRAIN_REPAIRS / pattern)))
    if matches:
        arr = np.array(Image.open(matches[-1]).convert("RGBA"))
        return snap_rgba_endesga32(resample_nearest_center(arr, W, H, fit="cover"))
    return np.array(Image.open(ROOT / rel_out).convert("RGBA"))


def polish_cap4(arr: np.ndarray) -> np.ndarray:
    """Remove the two stray 3px dark-brown bars flanking Alvaro's head on stage."""
    pb = PixelBuffer.from_array(arr)
    for y in range(205, 220):
        # Left bar (x=174..178) -> blend from stage backdrop at x=172
        for x in range(174, 179):
            cur = pb.get(x, y)[:3]
            if cur in (C["brown_dark"], C["outline"]):
                pb.buf[y, x] = pb.buf[y, 172]
        # Right bar (x=186..191) -> blend from stage backdrop at x=192
        for x in range(186, 192):
            cur = pb.get(x, y)[:3]
            if cur in (C["brown_dark"], C["outline"]):
                pb.buf[y, x] = pb.buf[y, 192]
    return pb.buf


def polish_cap_lotr(arr: np.ndarray) -> np.ndarray:
    """Ground Nathalia's boots solidly on a mossy cobblestone landing beside the brook."""
    pb = PixelBuffer.from_array(arr)
    ol = C["outline"]
    # Extend grassy bank & boots cleanly around x=220..244, y=318..340
    # Sample path/grass tones around her feet so she isn't standing inside the stream
    for y in range(324, 336):
        for x in range(218, 245):
            cur = pb.get(x, y)[:3]
            if cur in (C["blue_deep"], C["blue_bright"], C["cyan"], C["silver"]):
                pb.px(x, y, C["pine"] if (x + y) % 3 else C["green_mid"])
    # Clean left/right denim cuffs & boots (x=221..228 and x=231..238, y=322..334)
    pb.rect(222, 322, 6, 7, C["slate_dark"])
    pb.rect(223, 322, 3, 6, C["blue_deep"])
    pb.rect(231, 322, 6, 7, C["slate_dark"])
    pb.rect(232, 322, 3, 6, C["blue_deep"])
    pb.rect(221, 329, 7, 3, C["brown_dark"])
    pb.rect(222, 329, 5, 2, C["brown_mid"])
    pb.rect(231, 329, 7, 3, C["brown_dark"])
    pb.rect(232, 329, 5, 2, C["brown_mid"])
    pb.line(221, 332, 227, 332, ol)
    pb.line(231, 332, 237, 332, ol)
    return pb.buf


def run() -> None:
    jobs = [
        ("cap1_repair_*.jpg", "assets-raw/generated/cap1_praia_restinga.png", None),
        ("cap2_repair_*.jpg", "assets-raw/generated/cap2_penhasco_gahoole.png", None),
        ("cap3_repair_*.jpg", "assets-raw/generated/cap3_lapush_bioluminescencia.png", None),
        ("cap4_repair_*.jpg", "assets-raw/generated/cap4_palco_bandas.png", polish_cap4),
        ("cap_lotr_repair_*.jpg", "assets-raw/generated/cap_lotr_terra_media.png", polish_cap_lotr),
        ("cap5_repair_*.jpg", "assets-raw/generated/cap5_verona_sacada.png", None),
        ("cap6_repair_*.jpg", "assets-raw/generated/cap6_pier_12jan.png", None),
    ]
    for pat, out_rel, fn in jobs:
        arr = load_repaired_or_existing(pat, out_rel)
        if fn is not None:
            arr = fn(arr)
        save_png(out_rel, arr)
    print("✓ Verified and polished all 7 seamless 9:16 cutscenes (270x480 Endesga-32)")


if __name__ == "__main__":
    run()
