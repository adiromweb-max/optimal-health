#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Season 1 thumbnails for the Optimal YouTube channel.

Uses brand/youtube/thumb_template.py (make_thumb). Variant plan:
ep01: 3 variants (A/B/C), ep02-ep03: 2 variants (A/B), ep04-ep08: 1 each.
Titles come from youtube-content/season1.md; *word* = teal accent.
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "brand", "youtube"))
from thumb_template import make_thumb  # noqa: E402

THUMBS = [
    # episode 1 - A/B/C
    ("ep01-a.jpg", ["המילה הכי", "*מסוכנת* בתיק"], "think"),
    ("ep01-b.jpg", ["*תקין.*", "להתראות בעוד שנה"], "wave"),
    ("ep01-c.jpg", ["*חותמת* אחת", "עשור של נזק"], "dchart"),
    # episode 2 - A/B
    ("ep02-a.jpg", ["הכולסטרול *מסתיר*", "ממך משהו"], "magnify"),
    ("ep02-b.jpg", ["אל תספרו מטען", "תספרו *משאיות*"], "chart"),
    # episode 3 - A/B
    ("ep03-a.jpg", ["הסוכר תקין?", "*הלבלב* צועק"], "think"),
    ("ep03-b.jpg", ["הבדיקה *בסל*", "רק צריך לבקש"], "cheer"),
    # episodes 4-8 - one each
    ("ep04.jpg", ["גלוקוז 95", "*באמת* בסדר?"], "chart"),
    ("ep05.jpg", ["מדינה של שמש", "*חסר* לכולם"], "cheer"),
    ("ep06.jpg", ["הכבד שלך", "שולח *פתק*"], "magnify"),
    ("ep07.jpg", ["הבדיקה *שזוכרת*", "מה אכלת"], "think"),
    ("ep08.jpg", ["עייפות בלי סיבה?", "יש *סיבה*"], "dsleep"),
]

if __name__ == "__main__":
    for name, lines, pose in THUMBS:
        make_thumb(lines, pose, os.path.join(HERE, name))
        print("wrote", name)
