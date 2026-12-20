#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Builds avatar.png (800x800) and banner.png (2560x1440) for the Optimal
(אופטימל) YouTube channel from the Opti character crops in crops/.

RTL: PIL here is built with libraqm, so Hebrew is drawn as LOGICAL strings
with direction="rtl" (get_display would double-reverse — verified on pixels).
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, features

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "..", "fonts")
CROPS = os.path.join(HERE, "crops")

NAVY = (13, 21, 36)
TEAL = (15, 161, 144)
MINT = (223, 245, 240)

assert features.check("raqm"), "libraqm required (or port to python-bidi fallback)"
RTL = {"direction": "rtl"}


def vignette_base(W, H, glow_center, glow_r, glow_color, glow_peak):
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    base = np.tile(np.array(NAVY, float)[None, None, :], (H, W, 1))
    d = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2)
    vig = np.clip(d - 0.45, 0, 1) * 0.55
    base = base * (1 - vig[..., None]) + np.array((5, 9, 16), float)[None, None, :] * vig[..., None]
    gx, gy = glow_center
    dg = np.sqrt((xx - gx) ** 2 + (yy - gy) ** 2) / glow_r
    t = np.clip(1 - dg, 0, 1) ** 2 * glow_peak
    base = base + (np.array(glow_color, float)[None, None, :] - base) * t[..., None]
    return Image.fromarray(base.astype(np.uint8))


def build_avatar():
    S = 800
    av = vignette_base(S, S, (400, 460), 520, (20, 60, 66), 0.55)
    char = Image.open(os.path.join(CROPS, "dwave.png"))
    sc = 580 / char.size[1]
    char = char.resize((int(char.size[0] * sc), 580), Image.LANCZOS)
    av.paste(char, ((S - char.size[0]) // 2, S - 80 - char.size[1]), char)
    av.save(os.path.join(HERE, "avatar.png"))


def build_banner():
    W, H = 2560, 1440
    SW, SH = 1546, 423
    sx0, sy0 = (W - SW) // 2, (H - SH) // 2
    sx1, sy1 = sx0 + SW, sy0 + SH

    banner = vignette_base(W, H, (sx0 + 250, sy0 + 250), 430, (18, 64, 70), 0.5)
    dr = ImageDraw.Draw(banner)

    char = Image.open(os.path.join(CROPS, "dchart.png"))
    sc = 390 / char.size[1]
    char = char.resize((int(char.size[0] * sc), 390), Image.LANCZOS)
    banner.paste(char, (sx0 + 16, sy1 - 12 - char.size[1]), char)

    fB = ImageFont.truetype(os.path.join(FONTS, "Heebo-Black.ttf"), 150)
    fT = ImageFont.truetype(os.path.join(FONTS, "Heebo-Medium.ttf"), 52)
    word = "אופטימל"
    tag = "תקין זה לא מיטבי"
    ww = dr.textlength(word, font=fB, **RTL)

    tx_right = sx1 - 48
    word_y = sy0 + 74
    dr.text((tx_right, word_y), word, font=fB, fill=MINT, anchor="ra", **RTL)

    glyph = Image.open(os.path.join(CROPS, "logo-glyph.png"))
    gs = 128
    glyph = glyph.resize((int(glyph.size[0] * gs / glyph.size[1]), gs), Image.LANCZOS)
    banner.paste(glyph, (int(tx_right - ww - 64 - glyph.size[0]), word_y + 52), glyph)

    rule_y = word_y + 236
    dr.rounded_rectangle([tx_right - ww, rule_y, tx_right, rule_y + 5], 3, fill=TEAL)
    dr.text((tx_right, rule_y + 30), tag, font=fT, fill=(24, 200, 180), anchor="ra", **RTL)

    banner.save(os.path.join(HERE, "banner.png"))


def build_banner_en():
    """English channel banner (Optimal, for English speakers in Israel).
    Same composition as the Hebrew banner, mirrored for LTR: wordmark on the
    left, Opti on the right. No divider rule: spacing carries the hierarchy."""
    W, H = 2560, 1440
    SW, SH = 1546, 423
    sx0, sy0 = (W - SW) // 2, (H - SH) // 2
    sx1, sy1 = sx0 + SW, sy0 + SH

    banner = vignette_base(W, H, (sx1 - 250, sy0 + 250), 430, (18, 64, 70), 0.5)
    dr = ImageDraw.Draw(banner)

    char = Image.open(os.path.join(CROPS, "dchart.png"))
    sc = 390 / char.size[1]
    char = char.resize((int(char.size[0] * sc), 390), Image.LANCZOS)
    banner.paste(char, (sx1 - 16 - char.size[0], sy1 - 12 - char.size[1]), char)

    fB = ImageFont.truetype(os.path.join(FONTS, "Heebo-Black.ttf"), 150)
    fT = ImageFont.truetype(os.path.join(FONTS, "Heebo-Medium.ttf"), 54)
    fS = ImageFont.truetype(os.path.join(FONTS, "Heebo-Medium.ttf"), 34)

    glyph = Image.open(os.path.join(CROPS, "logo-glyph.png"))
    gs = 128
    glyph = glyph.resize((int(glyph.size[0] * gs / glyph.size[1]), gs), Image.LANCZOS)
    tx_left = sx0 + 48
    word_y = sy0 + 70
    banner.paste(glyph, (tx_left, word_y + 52), glyph)
    wx = tx_left + glyph.size[0] + 48
    dr.text((wx, word_y), "Optimal", font=fB, fill=MINT, anchor="la")

    dr.text((wx, word_y + 222), "Normal is not optimal.", font=fT, fill=(24, 200, 180), anchor="la")
    dr.text((wx, word_y + 296), "Preventive health for English speakers in Israel",
            font=fS, fill=(150, 178, 186), anchor="la")

    banner.save(os.path.join(HERE, "banner-en.png"))


if __name__ == "__main__":
    build_avatar()
    build_banner()
    build_banner_en()
    print("avatar.png + banner.png + banner-en.png written")
