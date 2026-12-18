#!/usr/bin/env python3
"""Assemble ep01 V2: omnihuman animation on 17 lines + action stills + FX.

Reuses the V1 logic from assemble.py (frame-accurate audio alignment from
decoded WAV durations, cumulative frame-exact timeline, mpegts concat).
V2 changes:
  - animated clips for every takin line + opti 01/13/15 (anim/<key>-v2.mp4)
  - the remaining opti lines use newly generated ACTION stills (work/stills-v2)
  - punch-in FX on the two re-hook moments (O6, O11)
  - 6-frame crop-jitter shake while Takin stamps the coffee (T14)
Output: brand/ep01/ep01-v2.mp4, 1920x1080, 25fps.
"""
import os
import subprocess
from PIL import Image

BASE = os.path.dirname(os.path.abspath(__file__))
LINES = os.path.join(BASE, "lines")
ANIM = os.path.join(BASE, "anim")
WORK = os.path.join(BASE, "work")
STILLS2 = os.path.join(WORK, "stills-v2")
STILLS = os.path.join(WORK, "stills-v2-framed")
SEGS = os.path.join(WORK, "segs-v2")
for d in (WORK, STILLS, SEGS):
    os.makedirs(d, exist_ok=True)

ROOT = os.path.abspath(os.path.join(BASE, "..", ".."))
CAST = os.path.join(ROOT, "brand", "cast")

W, H = 3840, 2160   # stills rendered at 2x for smooth zoompan
FPS = 25
GAP = 0.25


def run(cmd):
    subprocess.run(cmd, check=True, capture_output=True)


def ffprobe_dur(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path], capture_output=True, text=True).stdout
    return float(out.strip())


def set_still(src_path, out_name, crop=None):
    """Full-frame still, optional crop box (fractions l,t,r,b), cover 16:9."""
    src = Image.open(src_path).convert("RGB")
    sw, sh = src.size
    if crop:
        l, t, r, b = crop
        src = src.crop((int(l * sw), int(t * sh), int(r * sw), int(b * sh)))
        sw, sh = src.size
    target = W / H
    if sw / sh > target:
        nw = int(sh * target)
        x0 = (sw - nw) // 2
        src = src.crop((x0, 0, x0 + nw, sh))
    else:
        nh = int(sw / target)
        y0 = (sh - nh) // 2
        src = src.crop((0, y0, sw, y0 + nh))
    src = src.resize((W, H), Image.LANCZOS)
    p = os.path.join(STILLS, out_name)
    src.save(p, quality=95)
    return p


def kb_segment(still, out_ts, frames, z0=1.0, z1=1.06, fx=0.5, fy=0.45):
    dz = z1 - z0
    zexpr = f"{z0}+{dz}*on/{max(frames - 1, 1)}"
    if dz < 0:
        zexpr = f"{z0}{dz:+f}*on/{max(frames - 1, 1)}"
    vf = (f"zoompan=z='{zexpr}'"
          f":x='(iw-(iw/zoom))*{fx}':y='(ih-(ih/zoom))*{fy}'"
          f":d={frames}:s=1920x1080:fps={FPS}")
    run(["ffmpeg", "-y", "-v", "error", "-loop", "1", "-i", still,
         "-vf", vf, "-frames:v", str(frames),
         "-c:v", "libx264", "-preset", "medium", "-crf", "18",
         "-pix_fmt", "yuv420p", "-r", str(FPS), "-an", "-f", "mpegts", out_ts])


def punch_segment(still, out_ts, frames, zpeak=1.20, zend=1.26, fx=0.5, fy=0.4):
    """Punch-in: snap to zpeak over the first 4 frames, then slow creep."""
    rest = max(frames - 4, 1)
    zexpr = (f"if(lte(on,4),1+{zpeak - 1.0}*on/4,"
             f"{zpeak}+{zend - zpeak}*(on-4)/{rest})")
    vf = (f"zoompan=z='{zexpr}'"
          f":x='(iw-(iw/zoom))*{fx}':y='(ih-(ih/zoom))*{fy}'"
          f":d={frames}:s=1920x1080:fps={FPS}")
    run(["ffmpeg", "-y", "-v", "error", "-loop", "1", "-i", still,
         "-vf", vf, "-frames:v", str(frames),
         "-c:v", "libx264", "-preset", "medium", "-crf", "18",
         "-pix_fmt", "yuv420p", "-r", str(FPS), "-an", "-f", "mpegts", out_ts])


def anim_segment(mp4, out_ts, frames, shake_at=None):
    """Fit an omnihuman clip to 1920x1080, hold last frame to fill the
    segment. Optional 6-frame crop-jitter shake starting at frame shake_at."""
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height", "-of", "csv=p=0", mp4],
        capture_output=True, text=True).stdout.strip()
    vw, vh = [int(x) for x in out.split(",")[:2]]
    ar = vw / vh
    if abs(ar - 16 / 9) < 0.05:
        fit = "scale=1920:1080"
    elif ar > 16 / 9:
        fit = "scale=-2:1080,crop=1920:1080"
    else:
        scaled_h = int(1920 * vh / vw)
        y = max(0, min(int(0.35 * scaled_h - 540), scaled_h - 1080))
        fit = f"scale=1920:-2,crop=1920:1080:0:{y}"
    chain = [fit, f"fps={FPS}", "tpad=stop_mode=clone:stop=-1"]
    if shake_at is not None:
        # 6-frame jitter: pad 48px, shift crop window pseudo-randomly
        n = shake_at
        jit = (f"pad=2016:1176:48:48,"
               f"crop=1920:1080:"
               f"x='48+if(between(n,{n},{n + 5}),"
               f"(mod(n*37,3)-1)*26,0)':"
               f"y='48+if(between(n,{n},{n + 5}),"
               f"(mod(n*53,3)-1)*22,0)'")
        chain.append(jit)
    vf = ",".join(chain)
    run(["ffmpeg", "-y", "-v", "error", "-i", mp4, "-vf", vf,
         "-frames:v", str(frames),
         "-c:v", "libx264", "-preset", "medium", "-crf", "18",
         "-pix_fmt", "yuv420p", "-r", str(FPS), "-an", "-f", "mpegts", out_ts])


def main():
    # ------------- line durations from decoded WAVs (drift fix from V1)
    wavdir = os.path.join(WORK, "wavs-v2")
    os.makedirs(wavdir, exist_ok=True)

    def to_wav(src, dst):
        run(["ffmpeg", "-y", "-v", "error", "-i", src,
             "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", dst])

    opti_d, takin_d = {}, {}
    for i in range(1, 16):
        dst = os.path.join(wavdir, f"O{i}.wav")
        to_wav(os.path.join(LINES, f"opti-{i:02d}.mp3"), dst)
        opti_d[i] = ffprobe_dur(dst)
    for i in range(1, 15):
        dst = os.path.join(wavdir, f"T{i}.wav")
        to_wav(os.path.join(LINES, f"takin-{i:02d}.mp3"), dst)
        takin_d[i] = ffprobe_dur(dst)

    # ------------- stills (action stills + set shots)
    print("rendering stills...")
    s2 = lambda name: os.path.join(STILLS2, name)
    cast = lambda name: os.path.join(CAST, name)
    stills = {}
    stills["archive"] = set_still(cast("set-archive.png"), "archive.jpg")
    stills["archive_win"] = set_still(cast("set-archive.png"),
                                      "archive-win.jpg",
                                      crop=(0.38, 0.02, 0.98, 0.62))
    stills["studioA"] = set_still(cast("set-studio.png"), "studioA.jpg")
    stills["protest-close"] = set_still(s2("opti-protest.png"),
                                        "protest-close.jpg",
                                        crop=(0.05, 0.0, 0.75, 0.95))
    stills["protest-med"] = set_still(s2("opti-protest.png"), "protest-med.jpg")
    stills["twoshot"] = set_still(s2("studio-twoshot.png"), "twoshot.jpg")
    stills["twoshot-opti"] = set_still(s2("studio-twoshot.png"),
                                       "twoshot-opti.jpg",
                                       crop=(0.0, 0.05, 0.55, 0.95))
    stills["twoshot-takin"] = set_still(s2("studio-twoshot.png"),
                                        "twoshot-takin.jpg",
                                        crop=(0.4, 0.05, 1.0, 0.95))
    stills["disbelief"] = set_still(s2("opti-disbelief.png"), "disbelief.jpg")
    stills["disbelief-close"] = set_still(s2("opti-disbelief.png"),
                                          "disbelief-close.jpg",
                                          crop=(0.18, 0.0, 0.82, 0.9))
    stills["chart"] = set_still(s2("opti-chart.png"), "chart.jpg")
    stills["chart-opti"] = set_still(s2("opti-chart.png"), "chart-opti.jpg",
                                     crop=(0.0, 0.05, 0.62, 1.0))
    stills["chart-graph"] = set_still(s2("opti-chart.png"), "chart-graph.jpg",
                                      crop=(0.42, 0.0, 1.0, 0.75))

    # ------------- shot plan
    def A(name, shake_frac=None):
        return ("anim", name, shake_frac)

    def S(still, z0=1.0, z1=1.06, fx=0.5, fy=0.45):
        return ("still", still, z0, z1, fx, fy)

    def P(still, zpeak, zend, fx, fy):
        return ("punch", still, zpeak, zend, fx, fy)

    visuals = {
        "O1": (A("opti-01"), S("studioA", 1.0, 1.06, 0.5, 0.45)),
        "T1": (A("takin-01"), S("twoshot-takin", 1.0, 1.06, 0.6, 0.4)),
        "O2": (S("protest-close", 1.0, 1.08, 0.45, 0.4),),
        "T2": (A("takin-02"), S("twoshot-takin", 1.0, 1.07, 0.55, 0.4)),
        "O3": (S("twoshot", 1.0, 1.06, 0.4, 0.5),),
        "T3": (A("takin-03"), S("twoshot-takin", 1.02, 1.08, 0.6, 0.4)),
        "O4": (S("chart-opti", 1.0, 1.07, 0.4, 0.4),),
        "T4": (A("takin-04"), S("twoshot-takin", 1.0, 1.06, 0.6, 0.4)),
        "O5": (S("protest-med", 1.0, 1.07, 0.42, 0.42),),
        "T5": (A("takin-05"), S("twoshot-takin", 1.03, 1.08, 0.6, 0.36)),
        "O6": (P("twoshot-opti", 1.18, 1.24, 0.45, 0.35),),   # re-hook 1
        "T6": (A("takin-06"), S("twoshot-takin", 1.0, 1.06, 0.66, 0.42)),
        "O7": (S("disbelief", 1.0, 1.07, 0.5, 0.35),),
        "T7": (A("takin-07"), S("twoshot-takin", 1.0, 1.07, 0.58, 0.4)),
        "O8": (S("chart", 1.0, 1.06, 0.5, 0.4),),
        "T8": (A("takin-08"), S("twoshot-takin", 1.02, 1.07, 0.63, 0.4)),
        "O9": (S("chart-graph", 1.0, 1.08, 0.55, 0.4),),
        "T9": (A("takin-09"), S("twoshot-takin", 1.0, 1.06, 0.62, 0.37)),
        "O10": (S("chart-opti", 1.02, 1.09, 0.38, 0.38),),
        "T10": (A("takin-10"), S("twoshot-takin", 1.0, 1.06, 0.65, 0.41)),
        "O11": (P("chart-graph", 1.2, 1.27, 0.62, 0.3),),      # re-hook 2
        "T11a": (A("takin-11"), S("twoshot-takin", 1.0, 1.05, 0.6, 0.38)),
        "T11b": (S("archive_win", 1.0, 1.09, 0.55, 0.4),),     # cutaway
        "O12": (S("disbelief-close", 1.0, 1.07, 0.5, 0.35),),
        "T12": (A("takin-12"), S("twoshot-takin", 1.0, 1.06, 0.64, 0.4)),
        "O13": (A("opti-13"), S("twoshot-opti", 1.0, 1.06, 0.45, 0.4)),
        "T13": (A("takin-13"), S("twoshot-takin", 1.0, 1.06, 0.45, 0.5)),
        "O14": (S("protest-close", 1.04, 1.12, 0.5, 0.35),),
        "T14": (A("takin-14", 0.70), S("twoshot-takin", 1.0, 1.06, 0.5, 0.5)),
        "O15": (A("opti-15"), S("studioA", 1.0, 1.06, 0.5, 0.45)),
        "OPEN_ARCHIVE": (S("archive", 1.0, 1.08, 0.5, 0.45),),
        "OPEN_STUDIO": (S("studioA", 1.0, 1.05, 0.5, 0.48),),
        "CLOSE": (S("studioA", 1.06, 1.0, 0.5, 0.48),),
    }

    order = []
    for i in range(1, 15):
        order.append(f"O{i}")
        order.append(f"T{i}")
    order.append("O15")

    # ------------- timeline (cumulative frame-exact, from V1)
    CUT = 1.5  # archive cutaway inside T11
    timeline = [("OPEN_ARCHIVE", 4.0), ("OPEN_STUDIO", 2.0)]
    for key in order:
        n = int(key[1:])
        d = opti_d[n] if key[0] == "O" else takin_d[n]
        if key == "T11":
            timeline.append(("T11a", d + GAP - CUT))
            timeline.append(("T11b", CUT))
        else:
            timeline.append((key, d + GAP))
    timeline.append(("CLOSE", 2.0))

    # ------------- render segments
    print("rendering segments...")
    seg_files = []
    cum = 0.0
    start_f = 0
    for idx, (key, dur) in enumerate(timeline):
        cum += dur
        end_f = round(cum * FPS)
        frames = end_f - start_f
        start_f = end_f
        out_ts = os.path.join(SEGS, f"{idx:02d}-{key}.ts")
        spec = visuals[key]
        done = False
        if spec[0][0] == "anim":
            _, name, shake_frac = spec[0]
            mp4 = os.path.join(ANIM, f"{name}-v2.mp4")
            if os.path.exists(mp4):
                shake_at = (int(frames * shake_frac)
                            if shake_frac is not None else None)
                anim_segment(mp4, out_ts, frames, shake_at)
                done = True
            else:
                print(f"  {key}: {name}-v2.mp4 missing -> still fallback")
                spec = spec[1:]
        if not done:
            if spec[0][0] == "punch":
                _, still, zp, ze, fx, fy = spec[0]
                punch_segment(stills[still], out_ts, frames, zp, ze, fx, fy)
            else:
                _, still, z0, z1, fx, fy = spec[0]
                kb_segment(stills[still], out_ts, frames, z0, z1, fx, fy)
        seg_files.append(out_ts)
        print(f"  seg {idx:02d} {key}: {frames} frames")

    # ------------- audio bed (identical to V1)
    print("building audio...")

    def silence(dst, secs):
        run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi",
             "-i", "anullsrc=r=44100:cl=stereo", "-t", f"{secs:.3f}",
             "-c:a", "pcm_s16le", dst])

    silence(os.path.join(wavdir, "gap.wav"), GAP)
    silence(os.path.join(wavdir, "lead.wav"), 6.0)
    silence(os.path.join(wavdir, "tail.wav"), GAP + 2.0)
    parts = [os.path.join(wavdir, f"{key}.wav") for key in order]

    def concat_wavs(files, out):
        lst = os.path.join(WORK, "alist-v2.txt")
        with open(lst, "w") as f:
            for p in files:
                f.write(f"file '{p}'\n")
        run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
             "-i", lst, "-c", "copy", out])

    gap = os.path.join(wavdir, "gap.wav")
    dialogue_parts = []
    for i, p in enumerate(parts):
        dialogue_parts.append(p)
        if i < len(parts) - 1:
            dialogue_parts.append(gap)
    full = [os.path.join(wavdir, "lead.wav")] + dialogue_parts + \
           [os.path.join(wavdir, "tail.wav")]
    concat_wavs(full, os.path.join(WORK, "full-audio-v2.wav"))

    # ------------- concat video + mux
    print("concat + mux...")
    vlist = os.path.join(WORK, "vlist-v2.txt")
    with open(vlist, "w") as f:
        for p in seg_files:
            f.write(f"file '{p}'\n")
    allts = os.path.join(WORK, "all-v2.ts")
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
         "-i", vlist, "-c", "copy", allts])
    out = os.path.join(BASE, "ep01-v2.mp4")
    run(["ffmpeg", "-y", "-v", "error", "-i", allts,
         "-i", os.path.join(WORK, "full-audio-v2.wav"),
         "-map", "0:v", "-map", "1:a",
         "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
         "-movflags", "+faststart", out])
    print("done:", out, f"{ffprobe_dur(out):.2f}s")


if __name__ == "__main__":
    main()
