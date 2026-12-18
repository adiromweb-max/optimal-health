#!/usr/bin/env python3
"""Split ep01 dialogue tracks into per-line mp3s.

Silence candidates come from ffmpeg silencedetect; the actual cut points are
chosen by dynamic programming so that segment durations best match the
expected proportional durations of the script lines (char-count based).
"""
import re
import subprocess
import sys
import os

BASE = os.path.dirname(os.path.abspath(__file__))

OPTI_LINES = [
    "ברוכים הבאים לאופטימל! היום בסטודיו: המילה הכי מסוכנת בתיק הרפואי שלכם. והיא לא מה שאתם חושבים. קבלו את מר תקין!",
    "רגע, עוד לא שאלתי כלום!",
    "אין פה תור, זה סטודיו. טוב, בוא נעצור. מה זה בעצם אומר, תקין?",
    "ומי קבע את הטווח?",
    "רגע רגע. המון אנשים. כולל אנשים עייפים? כולל אנשים עם התחלה של בעיה?",
    "רוב האוכלוסייה. כולל מי שבדרך לסוכרת?",
    "אז אם כולם מסביב נהיים פחות בריאים, הטווח שלך פשוט זז איתם?",
    "ויש עוד בעיה, נכון? כל מעבדה והטווח שלה.",
    "תן דוגמה אמיתית. גלוקוז תשעים ותשע.",
    "ו-TSH ארבע נקודה שתיים, עם עייפות שלא עוברת?",
    "ובעוד שנה, כשהגלוקוז יהיה מאה וארבע?",
    "שמעתם? הוא לא יתריע. זה לא התפקיד שלו. הוא בודק אם אתה חולה עכשיו. הוא לא בודק לאן אתה הולך.",
    "ובדיוק בשביל זה יש טווח מיטבי. דוקטור דן, הרופא שלנו, תמיד אומר: הטווח של המעבדה שואל אם אתה חולה, הטווח המיטבי שואל אם אתה בכיוון הנכון. הפער בין שתי השאלות האלה הוא עשור שלם של מניעה.",
    "אין תור! זה סטודיו!",
    "אז הנה המילה המסוכנת, חברים: תקין. לא כי היא שקר, אלא כי היא עונה על שאלה אחרת. תקין זה עוד לא מיטבי. רוצים לראות איפה אתם באמת, מול הטווחים המיטביים? אופטימל. הקישור בתיאור.",
]

TAKIN_LINES = [
    "תודה. הכל בסדר. להתראות בעוד שנה.",
    "אין צורך. חותמת. תקין. הבא בתור.",
    "שאתה בתוך הטווח. כמו רוב האוכלוסייה.",
    "סטטיסטיקה. לוקחים המון בדיקות של המון אנשים, חותכים את הקצוות, ומה שבאמצע נקרא תקין.",
    "אני לא שואל אותם שאלות. הם באוכלוסייה, הם בטווח.",
    "טכנית... כן. גם הם אוכלוסייה. אני לא שופט.",
    "אני מעדכן טפסים. אני לא שואל למה.",
    "נכון. דלפק אחר, חותמת אחרת. לא ענייני.",
    "בתוך הטווח. חותמת. תקין.",
    "על הגבול, אבל בטווח. חותמת. להתראות בעוד שנה.",
    "אה, זה כבר לא אני. זה הדלפק של טרום סוכרת. קומה שנייה. הבא בתור.",
    "תקשיב, אני פקיד. לא נביא.",
    "נשמע מעייף. הבא בתור.",
    "אז אני אחתים את הקפה שלך. תקין.",
]


def detect_silences(path, noise="-30dB", d=0.3):
    out = subprocess.run(
        ["ffmpeg", "-i", path, "-af", f"silencedetect=noise={noise}:d={d}",
         "-f", "null", "-"],
        capture_output=True, text=True).stderr
    starts = [float(m) for m in re.findall(r"silence_start: ([\d.]+)", out)]
    ends = [float(m) for m in re.findall(r"silence_end: ([\d.]+)", out)]
    return list(zip(starts, ends))


def duration_of(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path], capture_output=True, text=True).stdout
    return float(out.strip())


def split_track(path, lines, prefix):
    n = len(lines)
    total = duration_of(path)
    sil = detect_silences(path)

    # leading / trailing silence handling
    speech_start = 0.0
    speech_end = total
    if sil and sil[0][0] < 0.2:
        speech_start = sil[0][1]
        sil = sil[1:]
    if sil and sil[-1][1] > total - 0.25:
        speech_end = sil[-1][0]
        sil = sil[:-1]

    # weights: chars + pause markers add weight; add per-line constant for
    # TTS sentence overhead
    weights = []
    for t in lines:
        w = len(re.sub(r"\s+", "", t)) + 6
        w += 8 * t.count("...")
        weights.append(w)
    wsum = float(sum(weights))
    speech_total = speech_end - speech_start
    expected = [speech_total * w / wsum for w in weights]

    # candidates: silence midpoints strictly inside speech
    cands = [(0.5 * (s + e), e - s) for s, e in sil
             if s > speech_start + 0.3 and e < speech_end - 0.3]
    cands.sort()
    m = len(cands)
    k = n - 1
    if m < k:
        raise SystemExit(f"{prefix}: only {m} candidates for {k} cuts")

    # DP over candidates: state (num cuts placed, index of last candidate)
    exp_cum = []
    acc = speech_start
    for e in expected[:-1]:
        acc += e
        exp_cum.append(acc)

    INF = float("inf")
    # cost of placing cut j (0..k-1) at candidate i
    def cost(j, i):
        t, dur = cands[i]
        c = ((t - exp_cum[j]) / max(expected[j], 1.0)) ** 2
        c += ((t - exp_cum[j]) / 3.0) ** 2  # absolute drift term
        c -= 0.08 * min(dur, 1.0)  # prefer longer silences
        return c

    dp = [[INF] * m for _ in range(k)]
    par = [[-1] * m for _ in range(k)]
    for i in range(m):
        dp[0][i] = cost(0, i)
    for j in range(1, k):
        best = INF
        bidx = -1
        for i in range(m):
            # dp[j][i] = min over i2 < i of dp[j-1][i2] + cost
            if dp[j - 1][i - 1] if i > 0 else INF:
                pass
            if i > 0 and dp[j - 1][i - 1] < best:
                best = dp[j - 1][i - 1]
                bidx = i - 1
            if best < INF:
                dp[j][i] = best + cost(j, i)
                par[j][i] = bidx

    end_i = min(range(m), key=lambda i: dp[k - 1][i])
    cuts = []
    i = end_i
    for j in range(k - 1, -1, -1):
        cuts.append(cands[i][0])
        i = par[j][i]
        if j > 0 and i < 0:
            raise SystemExit("DP backtrack failed")
    cuts.reverse()

    bounds = [speech_start] + cuts + [speech_end]
    outdir = os.path.join(BASE, "lines")
    os.makedirs(outdir, exist_ok=True)
    report = []
    for idx in range(n):
        a = max(0.0, bounds[idx] - 0.15)
        b = min(total, bounds[idx + 1] + 0.15)
        out = os.path.join(outdir, f"{prefix}-{idx+1:02d}.mp3")
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", path,
             "-ss", f"{a:.3f}", "-to", f"{b:.3f}",
             "-c:a", "libmp3lame", "-q:a", "2", out], check=True)
        dur = b - a
        report.append((idx + 1, dur, expected[idx]))
    return report


def main():
    specs = [
        (os.path.join(BASE, "opti-track-v1.mp3"), OPTI_LINES, "opti"),
        (os.path.join(BASE, "takin-track-v1.mp3"), TAKIN_LINES, "takin"),
    ]
    for path, lines, prefix in specs:
        rep = split_track(path, lines, prefix)
        print(f"== {prefix} ==")
        for idx, dur, exp in rep:
            flag = "" if 0.5 <= dur <= 25 else "  <-- OUT OF RANGE"
            print(f"  {prefix}-{idx:02d}: {dur:6.2f}s (expected ~{exp:5.2f}s){flag}")


if __name__ == "__main__":
    main()
