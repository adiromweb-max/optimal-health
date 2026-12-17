#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Optimal (אופטימל) — YouTube thumbnail generator.

Usage:
    from thumb_template import make_thumb
    make_thumb(["הבדיקה שהרופא", "לא הזמין לך"], pose="magnify",
               out_path="thumb.jpg", accent="teal")

- title_lines: 1-3 lines of Hebrew (2-3 words per line). A word wrapped in
  asterisks (*מילה*) is painted in the accent color. Text is rendered RTL
  (libraqm direction="rtl", python-bidi fallback), right-aligned in the
  left ~45% of the frame.
- pose: a crop name from brand/youtube/crops/ (without .png):
  white sheet: wave, magnify, chart, meditate, cheer, think
  dark sheet:  dwave, dchart, dsleep
- accent: "teal" | "mint" | any "#RRGGBB".
Output: 1280x720 JPEG, quality 90.
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, features

# RTL handling: this environment's PIL is built with libraqm, which shapes and
# reorders bidi text natively — so we draw LOGICAL strings with direction="rtl".
# Feeding it bidi.get_display() output would double-reverse the glyphs (verified
# by locating the lamed ascender / final-nun descender pixel positions).
# Without raqm we fall back to python-bidi visual reordering.
_HAS_RAQM = features.check("raqm")
if not _HAS_RAQM:
    from bidi.algorithm import get_display


def _rtl(s):
    """Return (string_to_draw, extra kwargs for draw.text/textlength)."""
    if _HAS_RAQM:
        return s, {"direction": "rtl"}
    return get_display(s), {}

HERE = os.path.dirname(os.path.abspath(__file__))
FONT_BLACK = os.path.join(HERE, "..", "fonts", "Heebo-Black.ttf")
CROPS = os.path.join(HERE, "crops")

NAVY = (13, 21, 36)        # #0D1524
TEAL = (15, 161, 144)      # #0FA190
MINT = (223, 245, 240)     # #DFF5F0
WHITE = (255, 255, 255)

W, H = 1280, 720
TEXT_LEFT = 56             # left margin of text zone
TEXT_RIGHT = 640           # right edge of text zone (~45% of width)
BAR_H = 8

ACCENTS = {"teal": TEAL, "mint": MINT}


def _accent_color(accent):
    if isinstance(accent, (tuple, list)):
        return tuple(accent)
    if accent in ACCENTS:
        return ACCENTS[accent]
    if isinstance(accent, str) and accent.startswith("#") and len(accent) == 7:
        return tuple(int(accent[i:i + 2], 16) for i in (1, 3, 5))
    return TEAL


def _parse_line(line):
    """Split a logical line into (word, is_accent) pairs, logical order."""
    out = []
    for w in line.split():
        if len(w) >= 3 and w.startswith("*") and w.endswith("*"):
            out.append((w[1:-1], True))
        else:
            out.append((w, False))
    return out


def _background(char_cx, char_cy):
    """Navy base + soft radial teal glow behind the character."""
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    base = np.tile(np.array(NAVY, float)[None, None, :], (H, W, 1))
    # subtle vignette
    d = np.sqrt(((xx - W / 2) / (W * 0.65)) ** 2 + ((yy - H / 2) / (H * 0.65)) ** 2)
    vig = np.clip(d - 0.5, 0, 1) * 0.5
    base = base * (1 - vig[..., None]) + np.array((5, 9, 16), float)[None, None, :] * vig[..., None]
    # teal glow behind character
    dg = np.sqrt((xx - char_cx) ** 2 + (yy - char_cy) ** 2) / 420.0
    t = np.clip(1 - dg, 0, 1) ** 2 * 0.55
    glow = np.array((16, 74, 78), float)
    base = base + (glow[None, None, :] - base) * t[..., None]
    return Image.fromarray(base.astype(np.uint8))


def _line_width(dr, words, font, space_w):
    lw = 0
    for w, _ in words:
        s, kw = _rtl(w)
        lw += dr.textlength(s, font=font, **kw)
    return lw + space_w * max(0, len(words) - 1)


def _fit_lines(parsed_lines, max_w, max_h, start=210, floor=72):
    """Per-line sizing: each line fills the zone width (big short lines,
    smaller long lines). Returns a list of (font, space_w, line_h)."""
    probe = Image.new("L", (8, 8))
    dr = ImageDraw.Draw(probe)
    fits = []
    for words in parsed_lines:
        size = start
        while size > floor:
            f = ImageFont.truetype(FONT_BLACK, size)
            sp = int(size * 0.24)
            if _line_width(dr, words, f, sp) <= max_w:
                break
            size -= 4
        fits.append(size)
    # keep hierarchy tasteful: no line more than 1.8x another
    lo = min(fits)
    fits = [min(s, int(lo * 1.8)) for s in fits]
    # shrink all proportionally if the block is too tall
    total = sum(int(s * 1.18) for s in fits)
    if total > max_h:
        k = max_h / total
        fits = [max(floor, int(s * k)) for s in fits]
    out = []
    for size in fits:
        f = ImageFont.truetype(FONT_BLACK, size)
        out.append((f, int(size * 0.24), int(size * 1.18)))
    return out


def make_thumb(title_lines, pose, out_path, accent="teal"):
    if isinstance(title_lines, str):
        title_lines = [title_lines]
    title_lines = list(title_lines)[:3]
    parsed = [_parse_line(l) for l in title_lines]
    acc = _accent_color(accent)

    # --- character ---
    char = Image.open(os.path.join(CROPS, f"{pose}.png")).convert("RGBA")
    target_h = 640
    sc = target_h / char.size[1]
    char = char.resize((int(char.size[0] * sc), target_h), Image.LANCZOS)
    overlap = 28  # overlap past the bottom edge
    char_x = W - char.size[0] - 28
    char_y = H - char.size[1] + overlap
    char_cx = char_x + char.size[0] // 2
    char_cy = char_y + int(char.size[1] * 0.45)

    canvas = _background(char_cx, char_cy)

    # --- text (left ~45%, right-aligned, RTL) ---
    line_fits = _fit_lines(parsed, TEXT_RIGHT - TEXT_LEFT, H - 170)
    block_h = sum(lh for _, _, lh in line_fits)
    y = (H - BAR_H - block_h) // 2

    # shadow layer (soft, dark)
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sdr = ImageDraw.Draw(shadow)
    text_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    tdr = ImageDraw.Draw(text_layer)

    ly = y
    for words, (font, space_w, line_h) in zip(parsed, line_fits):
        x = TEXT_RIGHT  # start at the right edge; RTL: first logical word rightmost
        for w, is_acc in words:
            disp, kw = _rtl(w)
            ww = tdr.textlength(disp, font=font, **kw)
            x -= ww
            sdr.text((x, ly + 7), disp, font=font, fill=(2, 5, 10, 210), **kw)
            tdr.text((x, ly), disp, font=font, fill=(acc if is_acc else WHITE), **kw)
            x -= space_w
        ly += line_h

    shadow = shadow.filter(ImageFilter.GaussianBlur(6))
    canvas = canvas.convert("RGBA")
    canvas.alpha_composite(shadow)

    # character above background, below nothing (text stays clear of it)
    canvas.alpha_composite(char, (char_x, char_y))
    canvas.alpha_composite(text_layer)

    # --- bottom teal bar ---
    dr = ImageDraw.Draw(canvas)
    dr.rectangle([0, H - BAR_H, W, H], fill=TEAL)

    canvas.convert("RGB").save(out_path, "JPEG", quality=90)
    return out_path


if __name__ == "__main__":
    out = os.path.join(HERE)
    make_thumb(["*הבדיקה* שהרופא", "לא הזמין לך"], "magnify",
               os.path.join(out, "thumb_sample_apob.jpg"))
    make_thumb(["*תקין?*", "זה לא מיטבי"], "think",
               os.path.join(out, "thumb_sample_takin.jpg"))
    make_thumb(["*ויטמין* *D*", "למה לכולם אין"], "wave",
               os.path.join(out, "thumb_sample_vitd.jpg"))
    print("samples written")
