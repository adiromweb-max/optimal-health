#!/usr/bin/env python3
"""QA: transcribe per-line mp3s with faster-whisper and compare to script lines."""
import os
import re
import sys
import json
import unicodedata

BASE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE)
from split_lines import OPTI_LINES, TAKIN_LINES

from faster_whisper import WhisperModel
import subprocess
import numpy as np


def load_audio(path, sr=16000):
    out = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "f32le",
         "-ac", "1", "-ar", str(sr), "-"],
        capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32)


def strip_nikud(s):
    return "".join(c for c in s if not unicodedata.combining(c) and c != "\u05bd")


def norm(s):
    s = strip_nikud(s)
    s = re.sub(r"[^\w\s]", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def main():
    model = WhisperModel("small", device="cpu", compute_type="int8")
    results = {}
    files = sys.argv[1:] if len(sys.argv) > 1 else None
    specs = [("opti", OPTI_LINES), ("takin", TAKIN_LINES)]
    for prefix, lines in specs:
        for i, expected in enumerate(lines, 1):
            path = os.path.join(BASE, "lines", f"{prefix}-{i:02d}.mp3")
            key = f"{prefix}-{i:02d}"
            if files and key not in files:
                continue
            segs, _ = model.transcribe(load_audio(path), language="he",
                                       beam_size=5)
            text = " ".join(s.text.strip() for s in segs)
            results[key] = {"expected": norm(expected), "heard": norm(text)}
            print(f"== {key}")
            print(f"   script: {norm(expected)}")
            print(f"   heard : {norm(text)}")
    with open(os.path.join(BASE, "work", "qa_transcripts.json"), "w") as f:
        json.dump(results, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
