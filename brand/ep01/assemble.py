#!/usr/bin/env python3
"""Assemble ep01 rough cut: stills (Ken Burns) + omnihuman close-ups + dialogue bed.

Usage: python3 assemble.py            (builds everything into ep01-roughcut-v1.mp4)
Animated clips are picked up from brand/ep01/anim/<name>.mp4 when present;
any missing animation falls back to a still of that speaker.
"""
import os
import subprocess
import math
from PIL import Image, ImageDraw, ImageFilter

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(BASE, "..", ".."))
LINES = os.path.join(BASE, "lines")
ANIM = os.path.join(BASE, "anim")
WORK = os.path.join(BASE, "work")
STILLS = os.path.join(WORK, "stills")
SEGS = os.path.join(WORK, "segs")
for d in (WORK, STILLS, SEGS):
    os.makedirs(d, exist_ok=True)

W, H = 3840, 2160  # stills rendered at 2x for smooth zoompan
FPS = 25
GAP = 0.25
NAVY_TOP = (10, 17, 30)      # 0A111E
NAVY_BOT = (42, 63, 106)     # 2A3F6A

CROPS = os.path.join(ROOT, "brand", "youtube", "crops")
CAST = os.path.join(ROOT, "brand", "cast")


def run(cmd):
    subprocess.run(cmd, check=True, capture_output=True)


def ffprobe_dur(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path], capture_output=True, text=True).stdout
    return float(out.strip())


# ---------------------------------------------------------------- canvases
def navy_canvas():
    col = Image.new("RGB", (1, H))
    px = col.load()
    for y in range(H):
        t = y / (H - 1)
        px[0, y] = tuple(int(a + (b - a) * t)
                         for a, b in zip(NAVY_TOP, NAVY_BOT))
    return col.resize((W, H), Image.BILINEAR)


def add_studio_feel(img, char_cx):
    """Subtle floor glow under the character + faint top ring light + vignette."""
    from PIL import ImageChops
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    d = ImageDraw.Draw(glow)
    # floor ellipse glow
    gw, gh = int(W * 0.34), int(H * 0.10)
    cx, cy = int(char_cx * W), int(H * 0.94)
    d.ellipse([cx - gw // 2, cy - gh // 2, cx + gw // 2, cy + gh // 2],
              fill=(28, 90, 95))
    # faint teal rim light arc at top
    d.ellipse([int(W * 0.18), -int(H * 0.22), int(W * 0.82), int(H * 0.10)],
              outline=(20, 70, 80), width=36)
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    out = ImageChops.add(img, glow)
    # vignette
    vmask = Image.new("L", (W, H), 0)
    dv = ImageDraw.Draw(vmask)
    dv.ellipse([-int(W * 0.25), -int(H * 0.35), int(W * 1.25), int(H * 1.35)],
               fill=255)
    vmask = vmask.filter(ImageFilter.GaussianBlur(300))
    dark = Image.new("RGB", (W, H), (3, 6, 12))
    out = Image.composite(out, dark, vmask)
    return out


def opti_still(pose, framing, out_name):
    """pose: crop png name; framing: 'medium'|'close'. Opti on left third."""
    canvas = navy_canvas()
    canvas = add_studio_feel(canvas, 0.33)
    char = Image.open(os.path.join(CROPS, f"{pose}.png")).convert("RGBA")
    if framing == "medium":
        ch = int(H * 0.88)
        scale = ch / char.height
        c2 = char.resize((int(char.width * scale), ch), Image.LANCZOS)
        x = int(W * 0.33 - c2.width / 2)
        y = int(H * 0.965) - ch
    else:  # close: bigger, bottom cropped, face upper-center-left
        ch = int(H * 1.30)
        scale = ch / char.height
        c2 = char.resize((int(char.width * scale), ch), Image.LANCZOS)
        x = int(W * 0.35 - c2.width / 2)
        y = int(H * 0.06)
    canvas.paste(c2, (x, y), c2)
    p = os.path.join(STILLS, out_name)
    canvas.save(p, quality=95)
    return p


def takin_still(framing, out_name):
    """Mr. Takin (square png with its own navy bg) feather-blended, right third."""
    src = Image.open(os.path.join(CAST, "mr-takin.png")).convert("RGB")
    sw, sh = src.size
    # canvas bg: stretch the png's own left bg strip -> exact matching gradient
    strip = src.crop((0, 0, 60, sh)).resize((W, H), Image.LANCZOS)
    strip = strip.filter(ImageFilter.GaussianBlur(40))
    canvas = add_studio_feel(strip, 0.67)
    if framing == "medium":
        th = int(H * 1.02)
        s2 = src.resize((th, th), Image.LANCZOS)
        x = int(W * 0.67 - th / 2)
        y = int(H * 0.99) - th
    else:  # close: head + stamp
        th = int(H * 1.55)
        s2 = src.resize((th, th), Image.LANCZOS)
        x = int(W * 0.64 - th / 2)
        y = int(H * 0.03)
    mask = Image.new("L", s2.size, 0)
    dm = ImageDraw.Draw(mask)
    m = int(th * 0.10)
    dm.rounded_rectangle([m, m, th - m, th - m], radius=int(th * 0.12), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(int(th * 0.06)))
    canvas.paste(s2, (x, y), mask)
    p = os.path.join(STILLS, out_name)
    canvas.save(p, quality=95)
    return p


def set_still(src_name, out_name, crop=None):
    """Full-frame set still, optional crop box (fractions l,t,r,b)."""
    src = Image.open(os.path.join(CAST, src_name)).convert("RGB")
    sw, sh = src.size
    if crop:
        l, t, r, b = crop
        src = src.crop((int(l * sw), int(t * sh), int(r * sw), int(b * sh)))
        sw, sh = src.size
    # cover 16:9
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


# ---------------------------------------------------------------- segments
def kb_segment(still, out_ts, frames, z0=1.0, z1=1.06, fx=0.5, fy=0.45):
    """Ken Burns from a still: zoom z0->z1 focused at (fx, fy)."""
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


def anim_segment(mp4, out_ts, frames, face_frac=0.35):
    """Fit an omnihuman clip to 1920x1080 (crop to 16:9 around the face),
    hold last frame to fill the segment length."""
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height", "-of", "csv=p=0", mp4],
        capture_output=True, text=True).stdout.strip()
    vw, vh = [int(x) for x in out.split(",")[:2]]
    # scale to width 1920 (sources are square-ish), then crop 1080 around face
    scaled_h = int(1920 * vh / vw)
    y = int(face_frac * scaled_h - 540)
    y = max(0, min(y, scaled_h - 1080))
    vf = (f"scale=1920:-2,crop=1920:1080:0:{y},fps={FPS},"
          f"tpad=stop_mode=clone:stop=-1")
    run(["ffmpeg", "-y", "-v", "error", "-i", mp4, "-vf", vf,
         "-frames:v", str(frames),
         "-c:v", "libx264", "-preset", "medium", "-crf", "18",
         "-pix_fmt", "yuv420p", "-r", str(FPS), "-an", "-f", "mpegts", out_ts])


def main():
    # ---------------- line durations (from decoded WAVs: mp3 container
    # durations overstate by ~40ms each, which accumulates into A/V drift)
    wavdir = os.path.join(WORK, "wavs")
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

    # ---------------- stills
    print("rendering stills...")
    stills = {}
    stills["archive"] = set_still("set-archive.png", "archive.jpg")
    # the pre-diabetes window gag: zoom toward the porthole window, upper right
    stills["archive_win"] = set_still("set-archive.png", "archive-win.jpg",
                                      crop=(0.38, 0.02, 0.98, 0.62))
    stills["studioA"] = set_still("set-studio.png", "studioA.jpg")
    stills["studioB"] = set_still("set-studio.png", "studioB.jpg",
                                  crop=(0.06, 0.08, 0.98, 1.0))
    stills["studioC"] = set_still("set-studio.png", "studioC.jpg",
                                  crop=(0.0, 0.0, 0.92, 0.92))
    stills["studioD"] = set_still("set-studio.png", "studioD.jpg",
                                  crop=(0.10, 0.04, 0.95, 0.96))
    for pose, fr in [("think", "medium"), ("think", "close"),
                     ("magnify", "medium"), ("magnify", "close"),
                     ("chart", "medium"), ("chart", "close"),
                     ("wave", "medium"), ("wave", "close")]:
        stills[f"opti-{pose}-{fr}"] = opti_still(pose, fr, f"opti-{pose}-{fr}.jpg")
    stills["takin-medium"] = takin_still("medium", "takin-medium.jpg")
    stills["takin-close"] = takin_still("close", "takin-close.jpg")

    # ---------------- shot plan
    def A(name, face=0.35):   # animated (with fallback still name)
        return ("anim", name, face)

    def S(still, z0=1.0, z1=1.06, fx=0.5, fy=0.45):
        return ("still", still, z0, z1, fx, fy)

    # per dialogue line: visual spec (duration added later)
    visuals = {
        "O1": (A("opti-01", 0.36), S("opti-wave-close", 1.0, 1.06, 0.4, 0.35)),
        "T1": (S("takin-medium", 1.0, 1.06, 0.62, 0.40),),
        "O2": (S("opti-think-close", 1.0, 1.06, 0.42, 0.35),),
        "T2": (S("takin-close", 1.0, 1.06, 0.58, 0.38),),
        "O3": (S("studioA", 1.0, 1.06, 0.5, 0.5),),
        "T3": (S("takin-medium", 1.02, 1.08, 0.64, 0.42),),
        "O4": (S("opti-think-medium", 1.0, 1.07, 0.38, 0.40),),
        "T4": (A("takin-04", 0.33), S("takin-close", 1.0, 1.06, 0.6, 0.4)),
        "O5": (S("opti-magnify-close", 1.0, 1.06, 0.40, 0.35),),
        "T5": (S("takin-close", 1.03, 1.08, 0.60, 0.36),),
        "O6": (S("opti-magnify-close", 1.0, 1.10, 0.42, 0.33),),   # punch-in
        "T6": (S("takin-medium", 1.0, 1.06, 0.66, 0.42),),
        "O7": (S("opti-chart-medium", 1.0, 1.06, 0.36, 0.40),),
        "T7": (S("takin-close", 1.0, 1.07, 0.58, 0.40),),
        "O8": (S("opti-think-close", 1.02, 1.08, 0.44, 0.36),),
        "T8": (S("takin-medium", 1.02, 1.07, 0.63, 0.40),),
        "O9": (S("opti-chart-close", 1.0, 1.06, 0.42, 0.36),),
        "T9": (S("takin-close", 1.0, 1.06, 0.62, 0.37),),
        "O10": (S("opti-magnify-medium", 1.0, 1.07, 0.37, 0.42),),
        "T10": (S("takin-medium", 1.0, 1.06, 0.65, 0.41),),
        "O11": (S("opti-chart-close", 1.0, 1.10, 0.44, 0.34),),    # punch-in
        # T11 handled specially (cutaway)
        "T11a": (S("takin-close", 1.0, 1.05, 0.60, 0.38),),
        "T11b": (S("archive_win", 1.0, 1.09, 0.55, 0.40),),        # cutaway
        "O12": (S("opti-wave-close", 1.0, 1.07, 0.41, 0.35),),
        "T12": (S("takin-medium", 1.0, 1.06, 0.64, 0.40),),
        "O13": (A("opti-13", 0.36), S("opti-think-medium", 1.0, 1.06, 0.38, 0.4)),
        "T13": (S("studioB", 1.0, 1.06, 0.45, 0.5),),
        "O14": (S("studioC", 1.0, 1.08, 0.55, 0.45),),
        "T14": (S("studioD", 1.0, 1.06, 0.5, 0.52),),
        "O15": (A("opti-15", 0.36), S("opti-wave-close", 1.0, 1.06, 0.4, 0.35)),
    }

    order = []
    for i in range(1, 15):
        order.append(f"O{i}")
        order.append(f"T{i}")
    order.append("O15")

    # ---------------- timeline (cumulative frame-exact)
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

    visuals["OPEN_ARCHIVE"] = (S("archive", 1.0, 1.08, 0.5, 0.45),)
    visuals["OPEN_STUDIO"] = (S("studioA", 1.0, 1.05, 0.5, 0.48),)
    visuals["CLOSE"] = (S("studioA", 1.06, 1.0, 0.5, 0.48),)

    # ---------------- render segments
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
            _, name, face = spec[0]
            mp4 = os.path.join(ANIM, f"{name}.mp4")
            if os.path.exists(mp4):
                anim_segment(mp4, out_ts, frames, face)
                done = True
            else:
                print(f"  {key}: animation {name}.mp4 missing -> still fallback")
                spec = spec[1:]
        if not done:
            _, still, z0, z1, fx, fy = spec[0]
            kb_segment(stills[still], out_ts, frames, z0, z1, fx, fy)
        seg_files.append(out_ts)
        print(f"  seg {idx:02d} {key}: {frames} frames")

    # ---------------- audio bed
    print("building audio...")

    def silence(dst, secs):
        run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi",
             "-i", f"anullsrc=r=44100:cl=stereo", "-t", f"{secs:.3f}",
             "-c:a", "pcm_s16le", dst])

    silence(os.path.join(wavdir, "gap.wav"), GAP)
    silence(os.path.join(wavdir, "lead.wav"), 6.0)
    silence(os.path.join(wavdir, "tail.wav"), GAP + 2.0)
    parts = [os.path.join(wavdir, f"{key}.wav") for key in order]

    def concat_wavs(files, out):
        lst = os.path.join(WORK, "alist.txt")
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
    concat_wavs(dialogue_parts, os.path.join(BASE, "dialogue.wav"))
    full = [os.path.join(wavdir, "lead.wav")] + dialogue_parts + \
           [os.path.join(wavdir, "tail.wav")]
    concat_wavs(full, os.path.join(WORK, "full-audio.wav"))

    # ---------------- concat video + mux
    print("concat + mux...")
    vlist = os.path.join(WORK, "vlist.txt")
    with open(vlist, "w") as f:
        for p in seg_files:
            f.write(f"file '{p}'\n")
    allts = os.path.join(WORK, "all.ts")
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
         "-i", vlist, "-c", "copy", allts])
    out = os.path.join(BASE, "ep01-roughcut-v1.mp4")
    run(["ffmpeg", "-y", "-v", "error", "-i", allts,
         "-i", os.path.join(WORK, "full-audio.wav"),
         "-map", "0:v", "-map", "1:a",
         "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
         "-movflags", "+faststart", out])
    print("done:", out, f"{ffprobe_dur(out):.2f}s")


if __name__ == "__main__":
    main()
