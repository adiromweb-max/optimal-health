#!/usr/bin/env python3
"""Verify regenerated line mp3s in work/regen against the updated script text."""
import os
import re
import sys
import unicodedata
import subprocess
import numpy as np

BASE = os.path.dirname(os.path.abspath(__file__))
from faster_whisper import WhisperModel

EXPECTED = {
    "opti-01": "ברוכים הבאים לאופטימל היום בסטודיו המילה הכי מסוכנת בתיק הרפואי שלכם והיא לא מה שאתם חושבים קבלו את מר תקין",
    "opti-02": "רגע עוד לא שאלתי כלום",
    "opti-03": "אין פה תור זה סטודיו טוב בוא נעצור מה זה בעצם אומר תקין",
    "opti-04": "ומי קבע את הטווח",
    "opti-05": "רגע רגע המון אנשים כולל אנשים עייפים כולל אנשים עם התחלה של בעיה",
    "opti-06": "רוב האוכלוסייה כולל מי שבדרך לסוכרת",
    "opti-07": "אז אם כולם מסביב נהיים פחות בריאים הטווח שלך פשוט זז איתם",
    "opti-10": "ו TSH ארבע נקודה שתיים עם עייפות שלא עוברת",
    "opti-14": "אין תור זה סטודיו",
    "takin-02": "אין צורך חותמת תקין הבא בתור",
    "takin-03": "שאתה בתוך הטווח כמו רוב האוכלוסייה",
    "takin-04": "סטטיסטיקה לוקחים המון בדיקות של המון אנשים חותכים את הקצוות ומה שבאמצע נקרא תקין",
    "takin-06": "טכנית כן גם הם אוכלוסייה אני לא שופט",
    "takin-07": "אני מעדכן טפסים אני לא שואל למה",
    "takin-08": "נכון אשנב אחר חותמת אחרת לא ענייני",
    "takin-09": "בתוך הטווח חותמת תקין",
    "takin-10": "על הגבול אבל בטווח חותמת להתראות בעוד שנה",
    "takin-11": "אה זה כבר לא אני זה האשנב של טרום סוכרת קומה שנייה הבא בתור",
    "takin-12": "תקשיב אני פקיד לא נביא",
}


def load_audio(path, sr=16000):
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "f32le",
         "-ac", "1", "-ar", str(sr), "-"],
        capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32)


def norm(s):
    s = "".join(c for c in s if not unicodedata.combining(c) and c != "\u05bd")
    s = re.sub(r"[^\w\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def main():
    model = WhisperModel("small", device="cpu", compute_type="int8")
    keys = sys.argv[1:] or sorted(EXPECTED)
    for key in keys:
        path = os.path.join(BASE, "work", "regen", f"{key}.mp3")
        segs, _ = model.transcribe(load_audio(path), language="he", beam_size=5)
        text = " ".join(s.text.strip() for s in segs)
        print(f"== {key}")
        print(f"   script: {EXPECTED[key]}")
        print(f"   heard : {norm(text)}")


if __name__ == "__main__":
    main()
