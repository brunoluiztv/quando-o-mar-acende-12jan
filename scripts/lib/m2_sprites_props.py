"""Repair caetano_astra_idle and soren_fly_a/b in overworld_sprites_3.png for R-M2."""

from __future__ import annotations

from pathlib import Path
import numpy as np
from PIL import Image

from m2_palette import (
    C,
    PixelBuffer,
    extract_grid_cell_native,
    snap_rgba_endesga32,
    write_grid_cell_native,
    save_png,
)

ROOT = Path(__file__).resolve().parents[2]


def load_sheet(name: str) -> np.ndarray:
    return np.array(Image.open(ROOT / "assets-raw" / "generated" / name).convert("RGBA"))


def clean_chroma_cell(cell: np.ndarray) -> PixelBuffer:
    r, g, b, a = (
        cell[:, :, 0].astype(int),
        cell[:, :, 1].astype(int),
        cell[:, :, 2].astype(int),
        cell[:, :, 3].astype(int),
    )
    chroma_mask = (a < 128) | ((g > 110) & (g > r * 1.25) & (g > b * 1.25))
    snapped = snap_rgba_endesga32(cell)
    snapped[chroma_mask] = (0, 255, 0, 255)
    return PixelBuffer.from_array(snapped)


def build_caetano_chibi() -> np.ndarray:
    """Slot [0] overworld_sprites_3 (40x52): organic wavy curls + natural blonde highlights, Gremio V-neck, lip piercing, chimarrao."""
    ol, ch = C["outline"], C["chroma"]
    hd, hm, hl = C["brown_dark"], C["brown_mid"], C["brown_light"]
    cr, gd = C["cream"], C["gold"]

    # Base crisp 40x52 chibi anatomy from ow1[3] (Jacob)
    ow1 = load_sheet("overworld_sprites_1.png")
    c40 = extract_grid_cell_native(ow1, 4, 4, 3, 40, 52, trim_pct=0.03, fit="contain")
    cae = clean_chroma_cell(c40)

    # 1. Clear old straight hair around sides/top so we paint organic curly locks cleanly
    for y in range(7, 29):
        for x in range(9, 31):
            cur = cae.get(x, y)[:3]
            if cur in (hd, hm, hl, ol):
                if y >= 15 and 15 <= x <= 24:
                    # Keep eyes & eyebrows inside face
                    if y in (19, 20):
                        continue
                cae.px(x, y, ch)

    # Restore clean face oval (x=15..24, y=14..24) & ears
    for y in range(14, 25):
        for x in range(15, 25):
            if y in (19, 20) and x in (16, 17, 22, 23):
                continue
            cae.px(x, y, C["skin_light"] if y > 16 else C["skin_shadow"])
    # Thick expressive brows & dark eyes
    cae.line(16, 17, 18, 17, ol)
    cae.line(21, 17, 23, 17, ol)
    cae.px(16, 19, ol); cae.px(17, 19, hd); cae.px(16, 20, hd); cae.px(17, 20, C["white"])
    cae.px(22, 19, hd); cae.px(23, 19, ol); cae.px(22, 20, C["white"]); cae.px(23, 20, hd)

    # Mustache, smile & silver lower-lip piercing pixel
    cae.line(18, 22, 21, 22, hd)
    cae.px(19, 23, C["white"]); cae.px(20, 23, C["white"])
    cae.px(19, 24, C["silver"])  # silver lip ring
    cae.px(20, 24, hd)           # tiny chin hair

    # 2. Organic wavy-curly dark hair crown & shoulder-draping wavy locks (NO circle blobs, NO vertical yellow bars!)
    # Crown parted slightly near center
    crown_rows = [
        (10, range(16, 24)),
        (11, range(14, 26)),
        (12, range(13, 27)),
        (13, range(12, 28)),
        (14, range(12, 16)),
        (14, range(24, 28)),
        (15, range(11, 15)),
        (15, range(25, 29)),
    ]
    for y, xs in crown_rows:
        for x in xs:
            col = hm if ((x + y) % 3 == 0) else hd
            if y == 11 and x in (17, 22):
                col = hl
            cae.px(x, y, col)

    # Wavy side curls cascading down to shoulders (alternating S-wave offsets, organic blonde highlight strands!)
    side_wave = [
        (16, -1), (17, -1), (18, 0), (19, 0), (20, 1), (21, 1),
        (22, 0), (23, 0), (24, -1), (25, -1), (26, 0), (27, 0), (28, 1),
    ]
    for y, dx in side_wave:
        # Left wavy lock (3px wide, inner dark + outer highlight strand woven organically)
        lx = 12 + dx
        cae.px(lx, y, hd)
        cae.px(lx + 1, y, cr if (y in (18, 21, 24, 27)) else (gd if y in (19, 25) else hm))
        cae.px(lx + 2, y, hm if y % 2 else hd)
        # Right wavy lock
        rx = 27 - dx
        cae.px(rx, y, hd)
        cae.px(rx - 1, y, cr if (y in (18, 21, 24, 27)) else (gd if y in (19, 25) else hm))
        cae.px(rx - 2, y, hm if y % 2 else hd)

    # 3. 3-tone shaded Gremio V-collar jersey (black/navy torso + sky-blue & white V-collar)
    for y in range(25, 39):
        for x in range(11, 29):
            cur = cae.get(x, y)[:3]
            if cur in (C["terracotta"], C["crimson_dark"], C["red"], hm, hd, C["navy"], C["slate_dark"]):
                if x < 14 or x > 25 or y > 35:
                    cae.px(x, y, C["navy"])
                elif y < 30:
                    cae.px(x, y, C["slate_dark"])
                else:
                    cae.px(x, y, C["navy"] if (x + y) % 4 else C["slate_dark"])
    # Crisp V-collar
    cae.line(16, 26, 20, 30, C["blue_bright"])
    cae.line(23, 26, 20, 30, C["blue_bright"])
    cae.line(17, 27, 20, 31, C["white"])
    cae.line(22, 27, 20, 31, C["white"])
    # Expose neck inside V
    cae.rect(19, 25, 2, 2, C["skin_light"])

    # 4. Chimarrao cuia gourd with silver rim, yerba mate & silver bombilla at right hand
    cae.cel_ellipse(28, 32, 3, 3, hd, hm, hl, outline=ol)
    cae.line(26, 29, 30, 29, C["silver"])
    cae.line(27, 28, 29, 28, C["green_mid"])
    cae.line(29, 28, 31, 24, C["silver"])
    cae.px(31, 24, C["white"])

    # Clean up any 1px black bump on right hair edge (x=28..30, y=15..19)
    for y in range(15, 20):
        for x in range(29, 32):
            cae.px(x, y, ch)
    cae.add_outline(ol, chroma_bg=ch)
    return cae.buf


def make_soren_fly(wings_up: bool) -> np.ndarray:
    """Slot [7,8] overworld_sprites_3 (36x36): Two clear symmetrical feathered wings in V-upstroke / downstroke."""
    ol, ch = C["outline"], C["chroma"]
    hm, hl, sw, cr, wh = C["brown_mid"], C["brown_light"], C["sand_warm"], C["cream"], C["white"]
    sf = PixelBuffer(36, 36, (*ch, 255))

    # Fanned golden-buff tail feathers trailing bottom-left
    tail = [(7, 23), (8, 24), (9, 24), (6, 25), (7, 25), (8, 25), (10, 25), (8, 26), (9, 26), (11, 24)]
    for tx, ty in tail:
        sf.px(tx, ty, hl if (tx + ty) % 2 else hm)
    sf.line(7, 24, 11, 23, sw)

    if wings_up:
        # 1. FAR wing (angled cleanly up-right behind/right of head in sleek V-spread, NOT a cap!)
        sf.line(22, 13, 29, 5, hm, thick=2)
        sf.line(23, 14, 30, 7, hl, thick=1)
        sf.line(25, 13, 29, 9, hm, thick=1)
        sf.px(29, 5, sw); sf.px(30, 6, sw)

        # 2. Sleek flying owl body (center)
        sf.cel_ellipse(16, 20, 6, 5, hm, hl, sw, outline=ol)
        sf.cel_ellipse(16, 22, 4, 3, cr, wh, wh, outline=None)

        # 3. NEAR wing (swept high-left in clear V-spread, mirroring far wing!)
        near_wing = [
            (15, 17, 6, 7), (14, 18, 5, 9), (13, 19, 6, 12), (12, 20, 8, 14),
        ]
        for x0, y0, x1, y1 in near_wing:
            sf.line(x0, y0, x1, y1, hl, thick=2)
        sf.line(6, 7, 13, 15, sw)
        sf.line(7, 11, 12, 17, cr)
        sf.px(5, 8, hm); sf.px(6, 11, hm); sf.px(7, 14, hm)
    else:
        # Downstroke: BOTH wings clearly visible and separated — far wing angled down-right, near wing swept down-left!
        # 1. Far wing (lower-right under body)
        for x0, y0, x1, y1 in [(20, 21, 27, 29), (21, 20, 29, 27), (22, 19, 28, 24)]:
            sf.line(x0, y0, x1, y1, hm, thick=2)
        sf.line(21, 22, 27, 28, sw)

        # 2. Flying owl body
        sf.cel_ellipse(17, 18, 6, 5, hm, hl, sw, outline=ol)
        sf.cel_ellipse(17, 19, 4, 3, cr, wh, wh, outline=None)

        # 3. Near wing (swept boldly down-left)
        for x0, y0, x1, y1 in [(15, 19, 7, 29), (14, 18, 5, 27), (13, 17, 6, 24)]:
            sf.line(x0, y0, x1, y1, hl, thick=2)
        sf.line(14, 19, 8, 28, cr)
        sf.line(15, 18, 10, 26, sw)

    # Barn Owl head + silver-gold Ga'Hoole Guardian battle helmet + heart facial disc
    hy = 14 if wings_up else 12
    sf.cel_ellipse(23, hy, 5, 5, cr, wh, wh, outline=ol)
    sf.cel_ellipse(23, hy - 3, 5, 2, C["slate_mid"], C["silver"], wh, outline=ol)
    sf.line(19, hy - 2, 27, hy - 2, C["amber"])
    sf.px(22, hy, ol)
    sf.px(26, hy, ol)
    sf.px(24, hy + 2, C["orange"])

    sf.add_outline(ol, chroma_bg=ch)
    return sf.buf


def run() -> None:
    ow3 = load_sheet("overworld_sprites_3.png")
    ch = C["chroma"]

    write_grid_cell_native(ow3, 4, 3, 0, build_caetano_chibi(), trim_pct=0.03, pad_color=ch)
    write_grid_cell_native(ow3, 4, 3, 7, make_soren_fly(True), trim_pct=0.03, pad_color=ch)
    write_grid_cell_native(ow3, 4, 3, 8, make_soren_fly(False), trim_pct=0.03, pad_color=ch)

    save_png("assets-raw/generated/overworld_sprites_3.png", ow3)
    print("✓ Repaired overworld_sprites_3.png (caetano_astra_idle + two-winged soren_fly_a/b)")


if __name__ == "__main__":
    run()
