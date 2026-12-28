"""High-craft 64x64 Endesga-32 portrait repairs and QEVA/Astra builds for R-M2."""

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


def flood_exterior_bg(pb: PixelBuffer, bg_candidates: set[tuple[int, int, int]]) -> None:
    """BFS flood-fill from image border over bg_candidates -> pure #181425, leaving interior intact."""
    h, w = pb.h, pb.w
    ol = C["outline"]
    visited = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()

    def try_push(x: int, y: int) -> None:
        if 0 <= x < w and 0 <= y < h and not visited[y, x]:
            col = pb.get(x, y)[:3]
            if col in bg_candidates:
                visited[y, x] = True
                q.append((x, y))

    for x in range(w):
        try_push(x, 0)
        try_push(x, h - 1)
    for y in range(h):
        try_push(0, y)
        try_push(w - 1, y)

    while q:
        cx, cy = q.popleft()
        pb.px(cx, cy, ol)
        for ox, oy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            try_push(cx + ox, cy + oy)


def remove_bg_specks(pb: PixelBuffer, max_y: int = 44) -> None:
    """Erase small isolated non-outline specks floating in the upper #181425 portrait background."""
    ol = C["outline"]
    h, w = pb.h, pb.w
    fg = np.any(pb.buf[:, :, :3] != np.array(ol, dtype=np.uint8), axis=2)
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
            if len(pts) <= 18 and all(py < max_y for _, py in pts):
                for cx, cy in pts:
                    pb.px(cx, cy, ol)


def load_portrait_repair(pattern: str) -> np.ndarray:
    matches = sorted(glob.glob(str(BRAIN_REPAIRS / pattern)))
    assert matches, f"Missing {pattern}"
    arr = np.array(Image.open(matches[-1]).convert("RGBA"))
    res = snap_rgba_endesga32(resample_nearest_center(arr, 64, 64, fit="cover"))
    pb = PixelBuffer.from_array(res)
    flood_exterior_bg(pb, {C["outline"], C["navy"]})
    return pb.buf


def polish_portraits_sheet_1(s1: np.ndarray) -> None:
    """Fix minor artifacts on nathalia_cientista [2], bruno_emocionado [5], bruno_susto_pulo [6], bruno_desconfiado [8]."""
    ol = C["outline"]
    sk = C["skin_light"]
    sh = C["skin_shadow"]
    rd = C["red"]
    dk = C["crimson_dark"]

    # [2] nathalia_cientista: remove pale blue/cream cheek smudge at x=38..43, y=32..40
    nat = PixelBuffer.from_array(snap_rgba_endesga32(extract_grid_cell_native(s1, 4, 4, 2, 64, 64)))
    for y in range(32, 40):
        for x in range(38, 43):
            cur = nat.get(x, y)[:3]
            if cur in (C["silver"], C["slate_light"], C["cream"]):
                nat.px(x, y, sk if x < 41 else sh)
    write_grid_cell_native(s1, 4, 4, 2, nat.buf, pad_color=ol)

    # [5] bruno_emocionado: remove stray orange/terracotta_hi/skin spots on red hoodie shoulder (x=44..63, y=52..63)
    emo = PixelBuffer.from_array(snap_rgba_endesga32(extract_grid_cell_native(s1, 4, 4, 5, 64, 64)))
    hoodie_noise = {C["orange"], C["terracotta_hi"], C["amber"], C["gold"], C["cream"], C["skin_light"], C["skin_shadow"], C["brown_light"]}
    for y in range(52, 64):
        for x in range(44, 64):
            cur = emo.get(x, y)[:3]
            if cur in hoodie_noise:
                emo.px(x, y, dk if (x >= 57 or y >= 61) else rd)
    # Clean stray detached red/orange pixels above shoulder curve (y=49..56, x=44..63)
    for y in range(49, 57):
        for x in range(48, 64):
            cur = emo.get(x, y)[:3]
            if cur in (rd, dk, C["brown_light"], C["terracotta"], C["terracotta_hi"], C["orange"]) and y < 53 + (x - 48) // 2:
                emo.px(x, y, ol)
    write_grid_cell_native(s1, 4, 4, 5, emo.buf, pad_color=ol)

    # [6] bruno_susto_pulo: erase stray red/brown shoulder spikes on left & right shoulders
    sus = PixelBuffer.from_array(snap_rgba_endesga32(extract_grid_cell_native(s1, 4, 4, 6, 64, 64)))
    # Left shoulder spikes (x=0..16, y=45..57)
    for y in range(45, 57):
        for x in range(0, 17):
            cur = sus.get(x, y)[:3]
            if cur != ol and y < 55 - max(0, x - 8) // 3:
                if x < 14 or y < 53:
                    sus.px(x, y, ol)
    # Right shoulder spikes (x=51..63, y=40..52)
    for y in range(40, 52):
        for x in range(51, 64):
            cur = sus.get(x, y)[:3]
            if cur != ol and y < 46 + (x - 51) // 2:
                sus.px(x, y, ol)
    # Clean isolated 1px noise outside hoodie
    remove_bg_specks(sus, max_y=58)
    write_grid_cell_native(s1, 4, 4, 6, sus.buf, pad_color=ol)

    # [8] bruno_desconfiado: erase light-blue curved line below left lens (x=14..27, y=29..36)
    des = PixelBuffer.from_array(snap_rgba_endesga32(extract_grid_cell_native(s1, 4, 4, 8, 64, 64)))
    blue_noise = {C["slate_dark"], C["navy"], C["slate_mid"], C["slate_light"], C["silver"], C["cyan"], C["cream"]}
    for y in range(29, 36):
        for x in range(14, 27):
            cur = des.get(x, y)[:3]
            if cur in blue_noise:
                if x <= 18 or (x == 19 and y <= 32):
                    des.px(x, y, ol)
                elif y >= 32 and x >= 19:
                    des.px(x, y, sk)
            elif x <= 17 and y >= 30 and cur == C["brown_mid"]:
                des.px(x, y, ol)
    write_grid_cell_native(s1, 4, 4, 8, des.buf, pad_color=ol)


def build_qeva_portraits(s2: np.ndarray, s3: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Rebuild Milena, Conrad, Vitor cleanly from untouched bases with pure #181425 bg & 3-tone clothing folds."""
    ol = C["outline"]

    # --- 1. Milena (QEVA? vocalist): from warpaint_theresa s2[13] ---
    mil = PixelBuffer.from_array(snap_rgba_endesga32(extract_grid_cell_native(s2, 4, 4, 13, 64, 64)))
    flood_exterior_bg(mil, {C["outline"], C["navy"]})
    remove_bg_specks(mil, max_y=52)

    # Clean neck skin (x=27..36, y=38..46) with crisp 1px chin shadow & ZERO scribbles
    for y in range(38, 47):
        for x in range(27, 37):
            if y == 39 and 28 <= x <= 35:
                mil.px(x, y, C["skin_shadow"])
            elif y >= 40 and 28 <= x <= 35:
                mil.px(x, y, C["skin_light"])
            elif x in (27, 36):
                mil.px(x, y, ol if y < 44 else C["skin_shadow"])

    # Erase brown guitar headstock remnant on far right (x>=48, y=36..56)
    for y in range(36, 56):
        for x in range(48, 64):
            cur = mil.get(x, y)[:3]
            if cur in (C["brown_light"], C["brown_mid"], C["brown_dark"], C["cream"], C["silver"], C["skin_light"], C["skin_shadow"], C["sand_warm"]):
                mil.px(x, y, ol)

    # Smooth curved U-neckline + 3-tone shaded plum-indigo stage top across full torso (y=47..63)
    for y in range(47, 64):
        for x in range(6, 58):
            cur = mil.get(x, y)[:3]
            if cur == ol and (x < 12 or x > 50):
                continue
            # Keep wavy dark-brown locks draping down left shoulder (x<=23, y<=61)
            if x <= 23 and cur in (C["brown_dark"], C["brown_mid"], C["brown_light"]) and y <= 61:
                continue
            # Natural curved U-neckline showing collarbones (y=47..51, x=26..37)
            neck_depth = 51.0 - ((x - 31.5) ** 2) * 0.14
            if 26 <= x <= 37 and y <= neck_depth:
                mil.px(x, y, C["skin_light"] if y < neck_depth - 0.8 else C["skin_shadow"])
                continue
            if 25 <= x <= 38 and abs(y - neck_depth) <= 1.0 and y >= 47:
                mil.px(x, y, ol)
                continue
            # Full shaded plum-indigo top over chest & shoulders
            x_left = max(8, 22 - (y - 46))
            x_right = min(55, 41 + (y - 46))
            if x < x_left or x > x_right:
                mil.px(x, y, ol)
            elif x in (x_left, x_right):
                mil.px(x, y, ol)
            elif x <= x_left + 3 or x >= x_right - 3 or y >= 61:
                mil.px(x, y, C["navy"])
            elif y <= 52 and (18 <= x <= 26 or 37 <= x <= 45):
                mil.px(x, y, C["plum"])       # soft shoulder highlight
            elif y >= 55 and x in (28, 35):
                mil.px(x, y, C["plum"])       # gentle drape highlight
            elif y >= 56 and x in (31, 32):
                mil.px(x, y, C["navy"])       # center fold shadow
            else:
                mil.px(x, y, C["plum_dark"])
    # Sleek handheld silver stage microphone (x=44..49, y=41..63)
    mil.line(44, 45, 49, 63, ol, thick=4)
    mil.line(44, 45, 49, 63, C["slate_dark"], thick=2)
    mil.cel_ellipse(43, 42, 3, 3, C["slate_mid"], C["silver"], C["white"], outline=ol)

    # --- 2. Conrad (QEVA? guitarist): from futuro_amigo s3[3] ---
    con = PixelBuffer.from_array(snap_rgba_endesga32(extract_grid_cell_native(s3, 4, 4, 3, 64, 64)))
    flood_exterior_bg(con, {C["outline"], C["navy"]})
    remove_bg_specks(con, max_y=52)
    # Remove any remaining side bokeh dots (y=32..50, outer margins)
    for y in range(32, 50):
        for x in list(range(0, 14)) + list(range(50, 64)):
            con.px(x, y, ol)

    # Remove glasses cleanly inside face (preserve brows y<=23 & irises)
    for y in range(22, 31):
        for x in range(19, 45):
            cur = con.get(x, y)[:3]
            if cur in (ol, C["navy"], C["slate_dark"], C["slate_mid"], C["silver"], C["brown_dark"], C["brown_mid"]):
                if y <= 23 and (23 <= x <= 29 or 34 <= x <= 40):
                    continue
                if (25 <= x <= 27 or 36 <= x <= 38) and 25 <= y <= 26:
                    continue
                if 20 <= x <= 43:
                    con.px(x, y, C["skin_light"])

    # Recolor ONLY interior hair pixels (NEVER touching exterior #181425!) to warm chestnut curls
    for y in range(6, 28):
        for x in range(16, 48):
            cur = con.get(x, y)[:3]
            if cur == C["navy"]:
                con.px(x, y, C["brown_dark"])
            elif cur == C["slate_dark"]:
                con.px(x, y, C["brown_mid"])
            elif cur == C["slate_mid"]:
                con.px(x, y, C["brown_light"])

    # Clean neck & full-width 3-tone shaded dark-slate indie jacket over curved crew tee (ZERO green sweater/collar remnants!)
    for y in range(41, 48):
        for x in range(25, 39):
            if y == 41 and 27 <= x <= 36:
                con.px(x, y, C["skin_shadow"])
            elif 26 <= x <= 37:
                con.px(x, y, C["skin_light"] if y < 46 else C["skin_shadow"])
    for y in range(46, 64):
        x_left = max(4, 18 - (y - 46))
        x_right = min(59, 45 + (y - 46))
        for x in range(x_left, x_right + 1):
            if x == x_left or x == x_right:
                con.px(x, y, ol)
            elif 26 <= x <= 37 and y >= 47:
                neck_depth = 49.5 - ((x - 31.5) ** 2) * 0.08
                if y <= neck_depth:
                    con.px(x, y, C["skin_light"] if y < neck_depth - 0.6 else C["skin_shadow"])
                elif y <= neck_depth + 1.2:
                    con.px(x, y, C["slate_light"])
                elif y >= 55 and x in (31, 32):
                    con.px(x, y, C["slate_dark"])
                else:
                    con.px(x, y, C["navy"])
            elif x in (25, 38) and y >= 49:
                con.px(x, y, ol)
            elif y <= 51 and (14 <= x <= 24 or 39 <= x <= 49):
                con.px(x, y, C["slate_mid"])   # curved shoulder & collar highlight
            elif x <= x_left + 4 or x >= x_right - 4 or y >= 60:
                con.px(x, y, C["navy"])        # outer fold shadow
            else:
                con.px(x, y, C["slate_dark"])
    # Clear any remaining stray pixels outside jacket shoulders (y=46..63)
    for y in range(46, 64):
        x_left = max(4, 18 - (y - 46))
        x_right = min(59, 45 + (y - 46))
        for x in range(0, x_left):
            con.px(x, y, ol)
        for x in range(x_right + 1, 64):
            con.px(x, y, ol)
    # Clean guitar strap & guitar neck
    con.line(21, 48, 25, 63, C["brown_mid"], thick=2)
    con.line(44, 63, 57, 47, ol, thick=5)
    con.line(44, 63, 57, 47, C["brown_light"], thick=3)
    for fx, fy in [(47, 59), (51, 54), (54, 50)]:
        con.px(fx, fy, C["silver"])

    # --- 3. Vitor (QEVA? drummer/multi-inst): from romeu_teatral s3[0] ---
    vit = PixelBuffer.from_array(snap_rgba_endesga32(extract_grid_cell_native(s3, 4, 4, 0, 64, 64)))
    flood_exterior_bg(vit, {C["outline"], C["navy"]})
    remove_bg_specks(vit, max_y=52)

    # Clean neck (y=42..48) & full-width 3-tone shaded pine-teal indie jacket over curved crew tee (ZERO cobalt sleeves!)
    for y in range(42, 48):
        for x in range(25, 38):
            cur = vit.get(x, y)[:3]
            if y <= 46 and cur != ol:
                vit.px(x, y, C["skin_light"] if y <= 45 else C["skin_shadow"])
            elif y == 47 and 26 <= x <= 36:
                vit.px(x, y, C["skin_shadow"])

    for y in range(46, 64):
        x_left = max(3, 18 - (y - 46))
        x_right = min(60, 45 + (y - 46))
        for x in range(0, 64):
            if x < x_left or x > x_right:
                vit.px(x, y, ol)
                continue
            if x == x_left or x == x_right:
                vit.px(x, y, ol)
                continue
            if 26 <= x <= 37:
                neck_depth = 49.0 - ((x - 31.5) ** 2) * 0.08
                if y <= neck_depth:
                    vit.px(x, y, C["skin_light"] if y < neck_depth - 0.6 else C["skin_shadow"])
                elif y <= neck_depth + 1.2:
                    vit.px(x, y, C["slate_light"])
                elif y >= 56 and x in (30, 31):
                    vit.px(x, y, C["slate_dark"])
                else:
                    vit.px(x, y, C["navy"])
            else:
                lapel_l = 25 - min(4, max(0, (y - 47)) // 4)
                lapel_r = 38 + min(4, max(0, (y - 47)) // 4)
                if x == lapel_l or x == lapel_r:
                    vit.px(x, y, ol)
                elif x in (lapel_l - 1, lapel_l - 2, lapel_r + 1, lapel_r + 2):
                    vit.px(x, y, C["green_mid"])
                elif y <= 51 and (12 <= x <= 23 or 40 <= x <= 51):
                    vit.px(x, y, C["green_mid"])
                elif x <= x_left + 4 or x >= x_right - 4 or (y >= 55 and x in (15, 48)):
                    vit.px(x, y, C["pine_dark"])
                else:
                    vit.px(x, y, C["pine"])

    return mil.buf, con.buf, vit.buf


def run() -> None:
    s1 = load_sheet("portraits_sheet_1.png")
    polish_portraits_sheet_1(s1)
    save_png("assets-raw/generated/portraits_sheet_1.png", s1)
    print("✓ Polished portraits_sheet_1.png (minor fixes on [2,5,6,8])")

    s2 = load_sheet("portraits_sheet_2.png")
    write_grid_cell_native(s2, 4, 4, 9, load_portrait_repair("alvaro_astra_repair_*.jpg"), pad_color=C["outline"])
    save_png("assets-raw/generated/portraits_sheet_2.png", s2)
    print("✓ Repaired portraits_sheet_2.png (alvaro_astra [9])")

    s3 = load_sheet("portraits_sheet_3.png")
    caetano_buf = load_portrait_repair("caetano_astra_repair_*.jpg")
    milena_buf, conrad_buf, vitor_buf = build_qeva_portraits(s2, s3)
    write_grid_cell_native(s3, 4, 4, 12, caetano_buf, pad_color=C["outline"])
    write_grid_cell_native(s3, 4, 4, 13, milena_buf, pad_color=C["outline"])
    write_grid_cell_native(s3, 4, 4, 14, conrad_buf, pad_color=C["outline"])
    write_grid_cell_native(s3, 4, 4, 15, vitor_buf, pad_color=C["outline"])
    save_png("assets-raw/generated/portraits_sheet_3.png", s3)
    print("✓ Repaired portraits_sheet_3.png (caetano_astra [12] + QEVA? trio [13,14,15])")


if __name__ == "__main__":
    run()
