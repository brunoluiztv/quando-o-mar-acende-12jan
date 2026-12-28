"""Shared Endesga-32 pixel-art primitives and sheet I/O helpers for Milestone M2."""

from __future__ import annotations

import json
import math
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PALETTE_PATH = ROOT / "assets-raw" / "palettes" / "endesga-32.json"

with open(PALETTE_PATH, "r", encoding="utf-8") as f:
    _PAL_RAW = json.load(f)


def hex_to_rgb(h: str) -> tuple[int, int, int]:
    n = int(h.lstrip("#"), 16)
    return ((n >> 16) & 255, (n >> 8) & 255, n & 255)


ENDESGA32_HEX: list[str] = _PAL_RAW["colors"]
ENDESGA32_RGB: list[tuple[int, int, int]] = [hex_to_rgb(h) for h in ENDESGA32_HEX]
ENDESGA32_ARR = np.array(ENDESGA32_RGB, dtype=np.int32)

# Named Endesga-32 colors for clean readable pixel art scripts
C = {
    "terracotta": (190, 74, 47),
    "terracotta_hi": (215, 118, 67),
    "cream": (234, 212, 170),
    "sand_warm": (228, 166, 114),
    "brown_light": (184, 111, 80),
    "brown_mid": (115, 62, 57),
    "brown_dark": (62, 39, 49),
    "crimson_dark": (162, 38, 51),
    "red": (228, 59, 68),
    "orange": (247, 118, 34),
    "amber": (254, 174, 52),
    "gold": (254, 231, 97),
    "green_hi": (99, 199, 77),
    "green_mid": (62, 137, 72),
    "pine": (38, 92, 66),
    "pine_dark": (25, 60, 62),
    "blue_deep": (18, 78, 137),
    "blue_bright": (0, 153, 219),
    "cyan": (44, 232, 245),
    "white": (255, 255, 255),
    "silver": (192, 203, 220),
    "slate_light": (139, 155, 180),
    "slate_mid": (90, 105, 136),
    "slate_dark": (58, 68, 102),
    "navy": (38, 43, 68),
    "outline": (24, 20, 37),  # #181425
    "magenta_hot": (255, 0, 68),
    "plum_dark": (104, 56, 108),
    "plum": (181, 80, 136),
    "pink": (246, 117, 122),
    "skin_light": (232, 183, 150),
    "skin_shadow": (194, 133, 105),
    "chroma": (0, 255, 0),
}


def snap_to_endesga32_rgb(arr: np.ndarray) -> np.ndarray:
    """Vectorized weighted Euclidean snap to Endesga-32 (RGB uint8 array HxWx3)."""
    flat = arr.reshape(-1, 3).astype(np.int32)
    diff = flat[:, None, :] - ENDESGA32_ARR[None, :, :]
    wdist = 2 * diff[:, :, 0] ** 2 + 4 * diff[:, :, 1] ** 2 + 3 * diff[:, :, 2] ** 2
    idx = np.argmin(wdist, axis=1)
    return ENDESGA32_ARR[idx].astype(np.uint8).reshape(arr.shape)


def snap_rgba_endesga32(arr: np.ndarray, alpha_thresh: int = 128) -> np.ndarray:
    """Snap opaque pixels to Endesga-32 and binarize alpha."""
    out = arr.copy()
    mask = out[:, :, 3] >= alpha_thresh
    rgb = snap_to_endesga32_rgb(out[:, :, :3])
    out[:, :, :3] = np.where(mask[:, :, None], rgb, 0)
    out[:, :, 3] = np.where(mask, 255, 0).astype(np.uint8)
    return out


class PixelBuffer:
    """Crisp pixel-art canvas with 1px Endesga-32 primitives."""

    def __init__(self, w: int, h: int, bg: tuple[int, int, int, int] = (0, 0, 0, 0)):
        self.w = w
        self.h = h
        self.buf = np.zeros((h, w, 4), dtype=np.uint8)
        self.buf[:, :] = bg

    @classmethod
    def from_array(cls, arr: np.ndarray) -> "PixelBuffer":
        h, w = arr.shape[:2]
        pb = cls(w, h)
        if arr.shape[2] == 3:
            pb.buf[:, :, :3] = arr
            pb.buf[:, :, 3] = 255
        else:
            pb.buf[:, :] = arr
        return pb

    def px(self, x: int, y: int, col: tuple[int, ...]) -> None:
        xi = int(round(x))
        yi = int(round(y))
        if 0 <= xi < self.w and 0 <= yi < self.h:
            if len(col) == 3:
                self.buf[yi, xi, :3] = col
                self.buf[yi, xi, 3] = 255
            else:
                if col[3] == 0:
                    self.buf[yi, xi] = (0, 0, 0, 0)
                else:
                    self.buf[yi, xi] = col

    def get(self, x: int, y: int) -> tuple[int, int, int, int]:
        if 0 <= x < self.w and 0 <= y < self.h:
            return tuple(int(v) for v in self.buf[y, x])
        return (0, 0, 0, 0)

    def rect(self, x: int, y: int, w: int, h: int, col: tuple[int, ...]) -> None:
        x0 = max(0, int(round(x)))
        y0 = max(0, int(round(y)))
        x1 = min(self.w, int(round(x + w)))
        y1 = min(self.h, int(round(y + h)))
        if x1 <= x0 or y1 <= y0:
            return
        rgba = col if len(col) == 4 else (*col, 255)
        self.buf[y0:y1, x0:x1] = rgba

    def line(self, x0: int, y0: int, x1: int, y1: int, col: tuple[int, ...], thick: int = 1) -> None:
        dx = abs(x1 - x0)
        dy = abs(y1 - y0)
        sx = 1 if x0 < x1 else -1
        sy = 1 if y0 < y1 else -1
        err = dx - dy
        cx, cy = x0, y0
        while True:
            if thick <= 1:
                self.px(cx, cy, col)
            else:
                self.rect(cx - thick // 2, cy - thick // 2, thick, thick, col)
            if cx == x1 and cy == y1:
                break
            e2 = 2 * err
            if e2 > -dy:
                err -= dy
                cx += sx
            if e2 < dx:
                err += dx
                cy += sy

    def ellipse(
        self,
        cx: float,
        cy: float,
        rx: float,
        ry: float,
        col: tuple[int, ...],
        outline: tuple[int, ...] | None = None,
    ) -> None:
        x0 = max(0, int(math.floor(cx - rx - 2)))
        x1 = min(self.w - 1, int(math.ceil(cx + rx + 2)))
        y0 = max(0, int(math.floor(cy - ry - 2)))
        y1 = min(self.h - 1, int(math.ceil(cy + ry + 2)))
        inside = np.zeros((y1 - y0 + 1, x1 - x0 + 1), dtype=bool)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                nx = (x - cx) / max(0.5, rx)
                ny = (y - cy) / max(0.5, ry)
                if nx * nx + ny * ny <= 1.0:
                    inside[y - y0, x - x0] = True
        if outline is not None:
            for y in range(y0, y1 + 1):
                for x in range(x0, x1 + 1):
                    if inside[y - y0, x - x0]:
                        continue
                    for ox, oy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                        nx, ny = x + ox - x0, y + oy - y0
                        if 0 <= nx < inside.shape[1] and 0 <= ny < inside.shape[0] and inside[ny, nx]:
                            self.px(x, y, outline)
                            break
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if inside[y - y0, x - x0]:
                    self.px(x, y, col)

    def cel_ellipse(
        self,
        cx: float,
        cy: float,
        rx: float,
        ry: float,
        sh: tuple[int, ...],
        mid: tuple[int, ...],
        hi: tuple[int, ...],
        outline: tuple[int, ...] = C["outline"],
    ) -> None:
        self.ellipse(cx, cy, rx, ry, sh, outline=outline)
        x0 = max(0, int(math.floor(cx - rx)))
        x1 = min(self.w - 1, int(math.ceil(cx + rx)))
        y0 = max(0, int(math.floor(cy - ry)))
        y1 = min(self.h - 1, int(math.ceil(cy + ry)))
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                nx = (x - cx) / max(0.5, rx)
                ny = (y - cy) / max(0.5, ry)
                if nx * nx + ny * ny <= 1.0:
                    light = -0.55 * nx - 0.75 * ny
                    if light > 0.35:
                        self.px(x, y, hi)
                    elif light > -0.22:
                        self.px(x, y, mid)

    def add_outline(self, outline: tuple[int, ...] = C["outline"], chroma_bg: tuple[int, int, int] | None = None) -> None:
        """Seal 1px dark outline around non-background pixels."""
        snap = self.buf.copy()
        for y in range(self.h):
            for x in range(self.w):
                p = snap[y, x]
                is_bg = p[3] == 0 or (chroma_bg is not None and tuple(p[:3]) == chroma_bg)
                if not is_bg:
                    continue
                for ox, oy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = x + ox, y + oy
                    if 0 <= nx < self.w and 0 <= ny < self.h:
                        npix = snap[ny, nx]
                        n_bg = npix[3] == 0 or (chroma_bg is not None and tuple(npix[:3]) == chroma_bg)
                        if not n_bg and tuple(npix[:3]) != outline[:3]:
                            self.px(x, y, outline)
                            break

    def blit(self, other: "PixelBuffer", dx: int = 0, dy: int = 0, transparent_col: tuple[int, int, int] | None = None) -> None:
        for y in range(other.h):
            ty = dy + y
            if ty < 0 or ty >= self.h:
                continue
            for x in range(other.w):
                tx = dx + x
                if tx < 0 or tx >= self.w:
                    continue
                p = other.buf[y, x]
                if p[3] < 128:
                    continue
                if transparent_col is not None and tuple(p[:3]) == transparent_col:
                    continue
                self.buf[ty, tx] = p


def resample_nearest_center(arr: np.ndarray, dst_w: int, dst_h: int, fit: str = "cover") -> np.ndarray:
    """Exact mirror of scripts/build-assets.mjs resampleNearestCenter."""
    src_h, src_w = arr.shape[:2]
    ch = arr.shape[2]
    out = np.zeros((dst_h, dst_w, ch), dtype=np.uint8)
    if fit == "contain":
        scale = min(dst_w / src_w, dst_h / src_h)
        rw = max(1, round(src_w * scale))
        rh = max(1, round(src_h * scale))
        ox = (dst_w - rw) // 2
        oy = (dst_h - rh) // 2
        for dy in range(rh):
            sy = min(src_h - 1, max(0, int(((dy + 0.5) / rh) * src_h)))
            ty = oy + dy
            if not (0 <= ty < dst_h):
                continue
            for dx in range(rw):
                sx = min(src_w - 1, max(0, int(((dx + 0.5) / rw) * src_w)))
                tx = ox + dx
                if 0 <= tx < dst_w:
                    out[ty, tx] = arr[sy, sx]
        return out

    scale = max(dst_w / src_w, dst_h / src_h)
    crop_w = dst_w / scale
    crop_h = dst_h / scale
    off_x = (src_w - crop_w) / 2.0
    off_y = (src_h - crop_h) / 2.0
    ys = np.clip((off_y + ((np.arange(dst_h) + 0.5) / dst_h) * crop_h).astype(np.int32), 0, src_h - 1)
    xs = np.clip((off_x + ((np.arange(dst_w) + 0.5) / dst_w) * crop_w).astype(np.int32), 0, src_w - 1)
    out = arr[np.ix_(ys, xs)].copy()
    return out


def extract_grid_cell_native(
    sheet: np.ndarray,
    cols: int,
    rows: int,
    idx: int,
    target_w: int,
    target_h: int,
    trim_pct: float = 0.04,
    fit: str = "cover",
) -> np.ndarray:
    """Extract a grid cell at exact target pixel resolution matching build-assets.mjs."""
    sh, sw = sheet.shape[:2]
    cw = sw // cols
    ch = sh // rows
    c = idx % cols
    r = idx // cols
    tx = int(cw * trim_pct)
    ty = int(ch * trim_pct)
    crop = sheet[r * ch + ty : (r + 1) * ch - ty, c * cw + tx : (c + 1) * cw - tx]
    return resample_nearest_center(crop, target_w, target_h, fit=fit)


def write_grid_cell_native(
    sheet: np.ndarray,
    cols: int,
    rows: int,
    idx: int,
    cell_native: np.ndarray,
    trim_pct: float = 0.04,
    pad_color: tuple[int, int, int] = (24, 20, 37),
) -> None:
    """Write a native-pixel cell back into a high-res grid cell so resampleNearestCenter recovers 100% exact pixels."""
    sh, sw = sheet.shape[:2]
    cw = sw // cols
    ch = sh // rows
    c = idx % cols
    r = idx // cols
    tx = int(cw * trim_pct)
    ty = int(ch * trim_pct)
    inner_w = cw - 2 * tx
    inner_h = ch - 2 * ty

    nh, nw = cell_native.shape[:2]
    # Inverse map so floor((dx + 0.5)/nw * inner_w) falls inside exact pixel (dx, dy)
    ys = np.clip((np.arange(inner_h) * nh / inner_h).astype(np.int32), 0, nh - 1)
    xs = np.clip((np.arange(inner_w) * nw / inner_w).astype(np.int32), 0, nw - 1)
    upscaled = cell_native[np.ix_(ys, xs)]

    # Verify midpoint round-trip exactness
    check_y = np.clip(((np.arange(nh) + 0.5) / nh * inner_h).astype(np.int32), 0, inner_h - 1)
    check_x = np.clip(((np.arange(nw) + 0.5) / nw * inner_w).astype(np.int32), 0, inner_w - 1)
    roundtrip = upscaled[np.ix_(check_y, check_x)]
    if not np.array_equal(roundtrip, cell_native):
        # Snap exact sample positions explicitly just in case of boundary rounding
        for dy in range(nh):
            sy = int((dy + 0.5) / nh * inner_h)
            for dx in range(nw):
                sx = int((dx + 0.5) / nw * inner_w)
                upscaled[sy, sx] = cell_native[dy, dx]

    cell_region = sheet[r * ch : (r + 1) * ch, c * cw : (c + 1) * cw]
    if sheet.shape[2] == 4:
        cell_region[:, :, :3] = pad_color
        cell_region[:, :, 3] = 255
        if upscaled.shape[2] == 3:
            cell_region[ty : ch - ty, tx : cw - tx, :3] = upscaled
            cell_region[ty : ch - ty, tx : cw - tx, 3] = 255
        else:
            cell_region[ty : ch - ty, tx : cw - tx] = upscaled
    else:
        cell_region[:, :] = pad_color
        cell_region[ty : ch - ty, tx : cw - tx] = upscaled[:, :, :3]


def load_png(rel_path: str) -> np.ndarray:
    im = Image.open(ROOT / rel_path).convert("RGBA")
    return np.array(im)


def save_png(rel_path: str, arr: np.ndarray) -> None:
    p = ROOT / rel_path
    p.parent.mkdir(parents=True, exist_ok=True)
    if arr.shape[2] == 4 and np.all(arr[:, :, 3] == 255):
        Image.fromarray(arr[:, :, :3], mode="RGB").save(p, optimize=True)
    else:
        Image.fromarray(arr, mode="RGBA").save(p, optimize=True)
