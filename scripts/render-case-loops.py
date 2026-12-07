#!/usr/bin/env python3
"""Render the 13 case-study process loops.

Screen recordings are not in the repo. Pass their directory with --recordings.
Textures in scripts/loop-textures/ are cropped public-domain photographs.
Credits live in docs/image-credits.md.

Output, per case, at 12 fps, about 9 seconds, 16:9:
  public/videos/cases/<slug>-1280.mp4
  public/videos/cases/<slug>-1280.webm
  public/videos/cases/<slug>-1280.jpg
  public/videos/cases/<slug>-640.mp4
  public/videos/cases/<slug>-640.webm
  public/videos/cases/<slug>-640.jpg
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "videos" / "cases"
TEX = ROOT / "scripts" / "loop-textures"
W, H = 1280, 720
FPS = 12
FADE = 10  # 10 frames at 12 fps is 0.83s, the eased crossfade
N = 108  # 9.0s

FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 26)
FONT_SM = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)

INK = (22, 18, 11, 255)
PAPER = (243, 239, 228, 236)
GOLD = (227, 168, 87, 255)
GOLD_SOFT = (227, 168, 87, 160)
CARD = (23, 28, 26, 228)
HAIR = (45, 53, 49, 255)


def ease(t: float) -> float:
    t = 0.0 if t < 0 else 1.0 if t > 1 else t
    return t * t * (3 - 2 * t)


def blend(a: np.ndarray, b: np.ndarray, t: float) -> np.ndarray:
    if t <= 0:
        return a
    if t >= 1:
        return b
    return (a.astype(np.float32) * (1 - t) + b.astype(np.float32) * t).astype(np.uint8)


def crossfade_append(acc: list[np.ndarray], nxt: list[np.ndarray], fade: int = FADE) -> list[np.ndarray]:
    if not acc:
        return list(nxt)
    out = acc[:-fade]
    for i in range(fade):
        out.append(blend(acc[-fade + i], nxt[i], ease((i + 1) / fade)))
    out.extend(nxt[fade:])
    return out


def close_loop(frames: list[np.ndarray], fade: int = FADE) -> list[np.ndarray]:
    """Ease the tail back to frame 0 so the file loops with no cut."""
    n = len(frames)
    out: list[np.ndarray] = []
    for i in range(n):
        if i < n - fade:
            out.append(frames[i])
        else:
            t = ease((i - (n - fade) + 1) / fade)
            out.append(blend(frames[n - fade], frames[0], t))
    out[-1] = frames[0]
    return out


def cover(im: Image.Image, w: int, h: int) -> Image.Image:
    im = im.convert("RGB")
    scale = max(w / im.width, h / im.height)
    nw, nh = int(im.width * scale + 0.5), int(im.height * scale + 0.5)
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left, top = (nw - w) // 2, (nh - h) // 2
    return im.crop((left, top, left + w, top + h))


def duotone(path: Path) -> np.ndarray:
    arr = np.asarray(cover(Image.open(path), W, H)).astype(np.float32)
    lum = (arr[:, :, 0] * 0.299 + arr[:, :, 1] * 0.587 + arr[:, :, 2] * 0.114) / 255.0
    dark = np.array([15, 18, 17], dtype=np.float32)
    warm = np.array([168, 132, 86], dtype=np.float32)
    tone = dark * (1 - lum[..., None]) + warm * lum[..., None]
    bg = np.array([15, 18, 17], dtype=np.float32)
    # Keep the photograph quiet so the drawn motion stays in front.
    mixed = bg * 0.62 + tone * 0.38
    return mixed.astype(np.uint8)


def paint(bg: np.ndarray, draw_fn) -> np.ndarray:
    base = Image.fromarray(bg).convert("RGBA")
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(layer))
    return np.asarray(Image.alpha_composite(base, layer).convert("RGB"))


def blank() -> np.ndarray:
    return np.full((H, W, 3), (15, 18, 17), dtype=np.uint8)


def frame_at(draw_fn, bg: np.ndarray, i: int, n: int = N) -> np.ndarray:
    return paint(bg, lambda d: draw_fn(d, i, n))


def sequence(draw_fn, bg: np.ndarray) -> list[np.ndarray]:
    frames = [frame_at(draw_fn, bg, i) for i in range(N)]
    return close_loop(frames)


# --- federal and product diagrams -------------------------------------------------

def portal(d: ImageDraw.ImageDraw, i: int, n: int) -> None:
    t = i / (n - 1)
    rise = ease(min(1.0, t / 0.34))
    paths = ease(min(1.0, max(0.0, (t - 0.32) / 0.42)))
    d.rounded_rectangle((150, 64, 1130, 656), 20, fill=CARD, outline=GOLD_SOFT, width=2)
    d.rounded_rectangle((190, 100, 1090, 156), 8, fill=(15, 18, 17, 255))
    homes = [(210, 196), (455, 196), (700, 196), (945, 196)]
    buried = [(230, 470), (490, 520), (740, 460), (980, 530)]
    for (hx, hy), (bx, by) in zip(homes, buried):
        x = bx + (hx - bx) * rise
        y = by + (hy - by) * rise
        d.rounded_rectangle((x, y, x + 175, y + 78), 10, fill=PAPER)
        d.rectangle((x + 16, y + 18, x + 110, y + 28), fill=(22, 18, 11, 50))
        d.rectangle((x + 16, y + 40, x + 78, y + 50), fill=GOLD)
    if paths > 0.02:
        d.line((640, 360, 420, 470), fill=(227, 168, 87, int(220 * paths)), width=3)
        d.line((640, 360, 860, 470), fill=(227, 168, 87, int(220 * paths)), width=3)
        for label, x in (("Call", 330), ("Online", 770)):
            d.rounded_rectangle((x, 470, x + 190, 548), 12, fill=(243, 239, 228, int(230 * paths)))
            d.text((x + 48, 494), label, font=FONT, fill=(22, 18, 11, int(255 * paths)))


def style_guide(d: ImageDraw.ImageDraw, i: int, n: int) -> None:
    t = i / (n - 1)
    appear = ease(min(1.0, t / 0.28))
    snap = ease(min(1.0, max(0.0, (t - 0.26) / 0.34)))
    flow = ease(min(1.0, max(0.0, (t - 0.55) / 0.35)))
    swatches = [(210, 120, (227, 168, 87)), (300, 120, (243, 239, 228)), (390, 120, (74, 68, 56)), (480, 120, (45, 53, 49))]
    for k, (x, y, col) in enumerate(swatches):
        a = appear * (1 if k == 0 else ease(min(1.0, appear * 1.4 - k * 0.08)))
        d.rounded_rectangle((x, y + (1 - a) * 24, x + 72, y + 72 + (1 - a) * 24), 8, fill=(*col, int(255 * a)))
    d.text((210, 214), "Aa", font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", int(28 + 18 * appear)), fill=(243, 239, 228, int(230 * appear)))
    d.text((280, 228), "Aa", font=FONT, fill=(185, 189, 180, int(220 * appear)))
    d.text((350, 236), "Aa", font=FONT_SM, fill=(100, 106, 98, int(220 * appear)))
    for k in range(6):
        sx, sy = 180 + (k % 3) * 70, 340 + (k // 3) * 70
        tx, ty = 760 + (k % 3) * 90, 160 + (k // 3) * 90
        x = sx + (tx - sx) * snap
        y = sy + (ty - sy) * snap
        d.rounded_rectangle((x, y, x + 48, y + 48), 8, fill=PAPER)
        d.ellipse((x + 14, y + 14, x + 34, y + 34), fill=GOLD)
    d.rounded_rectangle((760, 400, 1120, 620), 16, outline=(*GOLD[:3], int(200 * flow)), width=2)
    for k in range(4):
        x = 220 + k * 40 + flow * (620 + k * 16)
        y = 520 - flow * 40
        d.ellipse((x, y, x + 14, y + 14), fill=(227, 168, 87, int(180 + 60 * flow)))


def mission(d: ImageDraw.ImageDraw, i: int, n: int) -> None:
    t = i / (n - 1)
    cluster = ease(min(1.0, t / 0.42))
    line = ease(min(1.0, max(0.0, (t - 0.4) / 0.45)))
    notes = [(-180, -40), (40, -120), (160, 30), (-80, 90), (120, 110), (-150, 70)]
    homes = [(-70, -10), (-20, 20), (40, -20), (-40, 50), (30, 60), (80, 10)]
    colors = [(227, 168, 87), (243, 239, 228), (185, 189, 180), (227, 168, 87), (243, 239, 228), (200, 160, 100)]
    for (dx, dy), (hx, hy), col in zip(notes, homes, colors):
        x = 420 + dx + (hx - dx) * cluster
        y = 250 + dy + (hy - dy) * cluster
        d.rounded_rectangle((x, y, x + 110, y + 64), 6, fill=(*col, 230))
    x2 = 180 + line * 920
    d.line((180, 560, x2, 560), fill=GOLD, width=3)
    for k, px in enumerate((180, 410, 640, 870, 1100)):
        if line * 1100 + 180 >= px:
            d.ellipse((px - 7, 553, px + 7, 567), fill=GOLD)
            d.rounded_rectangle((px - 28, 580, px + 36, 596), 3, fill=(243, 239, 228, 180))


def migration(d: ImageDraw.ImageDraw, i: int, n: int) -> None:
    t = i / (n - 1)
    grow = ease(min(1.0, max(0.02, t / 0.72)))
    d.text((180, 90), "Standard", font=FONT, fill=(243, 239, 228, 230))
    d.text((180, 360), "Custom", font=FONT, fill=(243, 239, 228, 230))
    for y, blocks in ((150, 5), (420, 5)):
        for k in range(blocks):
            x = 180 + k * 150
            d.rounded_rectangle((x, y, x + 120, y + 70), 8, outline=HAIR, width=2)
    span = 160 + grow * 760
    d.rounded_rectangle((180, 280, 180 + span, 330), 8, fill=(227, 168, 87, 210))
    d.text((196, 292), "First release", font=FONT_SM, fill=INK)


def roadmap(d: ImageDraw.ImageDraw, i: int, n: int) -> None:
    t = i / (n - 1)
    weave = ease(min(1.0, t / 0.5))
    score = ease(min(1.0, max(0.0, (t - 0.45) / 0.4)))
    colors = [(227, 168, 87), (243, 239, 228), (140, 150, 140), (200, 150, 90)]
    for k, col in enumerate(colors):
        y0 = 80 + k * 70
        x = 160 + weave * (520 + k * 30)
        y = y0 + (300 - y0) * weave
        d.line((160, y0, x, y), fill=(*col, 230), width=4)
    d.line((780, 300, 1120, 300), fill=GOLD, width=4)
    for k, h in enumerate((40, 70, 100, 55)):
        bh = h * score
        x = 820 + k * 70
        d.rectangle((x, 560 - bh, x + 40, 560), fill=(227, 168, 87, int(80 + 160 * score)))


def onboarding(d: ImageDraw.ImageDraw, i: int, n: int) -> None:
    t = i / (n - 1)
    pos = ease(min(1.0, t / 0.9)) * 3
    for k in range(4):
        x = 140 + k * 280
        active = ease(max(0.0, 1.0 - abs(pos - k)))
        d.rounded_rectangle((x, 180, x + 220, 460), 16, fill=CARD)
        d.rounded_rectangle((x, 180, x + 220, 460), 16, fill=(243, 239, 228, int(236 * active)))
        ink = (22, 18, 11, int(255 * active))
        light = (243, 239, 228, int(210 * (1 - active) + 20))
        d.text((x + 24, 210), str(k + 1), font=FONT, fill=ink if active > 0.45 else light)
        d.rectangle((x + 24, 270, x + 170, 286), fill=(227, 168, 87, int(80 + 160 * active)))
        if k < 3:
            d.line((x + 220, 320, x + 280, 320), fill=GOLD_SOFT, width=2)
    ring = 140 + pos * 280
    d.rounded_rectangle((ring - 6, 168, ring + 226, 472), 18, outline=GOLD, width=3)


def toolkit(d: ImageDraw.ImageDraw, i: int, n: int) -> None:
    t = i / (n - 1)
    fan = ease(min(1.0, t / 0.45))
    slide = ease(min(1.0, max(0.0, (t - 0.4) / 0.45)))
    d.rounded_rectangle((640, 80, 1160, 640), 28, outline=GOLD_SOFT, width=3)
    d.rounded_rectangle((680, 130, 1120, 560), 8, fill=(15, 18, 17, 255))
    card_x = 180 + slide * 520
    d.rounded_rectangle((card_x, 170, card_x + 380, 500), 12, fill=PAPER)
    d.rectangle((card_x + 28, 210, card_x + 240, 232), fill=GOLD)
    d.rectangle((card_x + 28, 260, card_x + 300, 276), fill=(22, 18, 11, 40))
    for k in range(3):
        ang_shift = (k - 1) * 18 * (1 - fan)
        x = 120 + k * 28 + ang_shift
        d.rounded_rectangle((x, 200 + k * 16, x + 300, 520), 10, outline=(243, 239, 228, 90), width=2)


def builder(d: ImageDraw.ImageDraw, i: int, n: int) -> None:
    t = i / (n - 1)
    asm = ease(min(1.0, t / 0.7))
    d.rounded_rectangle((760, 70, 1080, 650), 36, outline=GOLD, width=3)
    parts = [
        ((120, 140), (800, 120), (240, 70)),
        ((140, 280), (800, 220), (240, 120)),
        ((160, 460), (800, 370), (110, 80)),
        ((300, 460), (930, 370), (110, 80)),
        ((180, 560), (800, 480), (240, 50)),
    ]
    for (sx, sy), (tx, ty), (w, h) in parts:
        x = sx + (tx - sx) * asm
        y = sy + (ty - sy) * asm
        d.rounded_rectangle((x, y, x + w, y + h), 8, fill=PAPER)


def ordering(d: ImageDraw.ImageDraw, i: int, n: int) -> None:
    t = i / (n - 1)
    step = min(3, int(ease(t) * 3.99))
    d.rounded_rectangle((470, 40, 810, 680), 36, outline=GOLD_SOFT, width=3)
    d.rounded_rectangle((500, 80, 780, 640), 8, fill=(15, 18, 17, 255))
    for k in range(4):
        y = 120 + k * 120
        d.rounded_rectangle((530, y, 750, y + 90), 10, fill=PAPER if k == step else (23, 28, 26, 255), outline=HAIR, width=2)
        d.text((554, y + 30), str(k + 1), font=FONT, fill=INK if k == step else (243, 239, 228, 220))
    y = 114 + step * 120
    d.rounded_rectangle((522, y, 758, y + 102), 14, outline=GOLD, width=3)


GRAPHICS = {
    "federal-portal-audit": (portal, "coast-horizon.jpg"),
    "federal-style-guide-constraints": (style_guide, "autumn-color.jpg"),
    "mission-platform-modernization": (mission, "rock-ridge.jpg"),
    "platform-migration-mvp": (migration, "open-water.jpg"),
    "total-experience-roadmap": (roadmap, "ridge-path.jpg"),
    "adobe-social-onboarding": (onboarding, None),
    "adobe-summit-sales-toolkit": (toolkit, None),
    "facebook-apps-adobe-social": (builder, None),
    "darden-olive-garden-ordering": (ordering, None),
}


# --- Siemens screen recordings ----------------------------------------------------

# x, y, w, h. Crops sit inside the application and below the window title
# so the viewer bar, desktop, and "Development version" title stay out.
CROPS = {
    "multi": (16, 130, 1102, 620),
    "java": (0, 42, 1034, 582),
    "vnc": (174, 116, 981, 552),
    "vnc-tall": (122, 136, 1159, 652),
}

RECORDINGS = {
    "multi": "Multi-Select-Example-2021-01-27_14-55-58_90b7.mp4",
    "java": "JavaUI-DownloadStatus_7002.mp4",
    "facet": "Faceted-Search-2020-11-20_15-41-54_bc8a.mp4",
    "boundary": "Boundary-Type-Filter-2020-11-20_14-07-16_3431.mp4",
    "edit": "Edit-Method-And-Value-Separately-2020-11-16_12-21-09_d5cd.mp4",
    "select": "Select-By-Type-And-Dimensions-2020-11-13_11-35-49_626d.mp4",
    "reduce": "Reduce-Whitespace-Filter-By-Dimensions-2020-11-23_10-38-13_e1bc.mp4",
    "oneclick": "One-Click-All-Temperature-Values-All-Regions-All-Boundaries-2020-11-19_13-22-20_149e.mp4",
}

# (recording key, source start seconds, optional crop). Each piece is 3.8s on screen.
SIEMENS = {
    "star-ccm-az-workflow": [
        ("multi", 8.0, None),
        ("multi", 14.0, None),
        # Below the browser address bar. That bar contains a home-directory path.
        ("multi", 41.5, (40, 214, 971, 546)),
    ],
    "star-ccm-cloud-payg": [("java", 4.0), ("java", 18.0), ("java", 34.0)],
    "star-ccm-design-practice": [("facet", 8.0), ("boundary", 6.0), ("edit", 8.0)],
    "star-ccm-discovery-workshop": [("select", 8.0), ("reduce", 10.0), ("oneclick", 16.0)],
}

CROP_FOR = {
    "multi": "multi",
    "java": "java",
    "facet": "vnc",
    "boundary": "vnc",
    "edit": "vnc",
    "select": "vnc-tall",
    "reduce": "vnc",
    "oneclick": "vnc",
}

SPEED = 1.25
SEG_FRAMES = 46  # 3.83s, under the 4s cap


def extract_segment(src: Path, start: float, crop: tuple[int, int, int, int], dest: Path) -> list[np.ndarray]:
    dest.mkdir(parents=True, exist_ok=True)
    x, y, w, h = crop
    source_len = SEG_FRAMES / FPS * SPEED
    vf = f"crop={w}:{h}:{x}:{y},setpts=PTS/{SPEED},fps={FPS},scale={W}:{H}:flags=lanczos"
    cmd = [
        "ffmpeg", "-y", "-ss", f"{start:.3f}", "-t", f"{source_len:.3f}", "-i", str(src),
        "-vf", vf, "-frames:v", str(SEG_FRAMES), str(dest / "%04d.png"),
    ]
    subprocess.run(cmd, check=True, capture_output=True)
    frames = []
    for path in sorted(dest.glob("*.png")):
        frames.append(np.asarray(Image.open(path).convert("RGB")))
    if len(frames) < SEG_FRAMES - 2:
        raise RuntimeError(f"{src.name} at {start}s produced {len(frames)} frames")
    while len(frames) < SEG_FRAMES:
        frames.append(frames[-1])
    return frames[:SEG_FRAMES]


def lum_report(frames: list[np.ndarray]) -> tuple[float, float]:
    means = [float(f.mean()) for f in frames]
    deltas = [abs(means[i + 1] - means[i]) for i in range(len(means) - 1)]
    seam = abs(means[0] - means[-1])
    return (max(deltas) if deltas else 0.0, seam)


def contact_sheet(frames: list[np.ndarray], path: Path) -> None:
    picks = [frames[int(i)] for i in np.linspace(0, len(frames) - 1, 8)]
    thumb_w, thumb_h = 320, 180
    sheet = Image.new("RGB", (thumb_w * 8, thumb_h), (15, 18, 17))
    for i, frame in enumerate(picks):
        im = Image.fromarray(frame).resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
        sheet.paste(im, (i * thumb_w, 0))
    path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(path, quality=85)


def encode(frames: list[np.ndarray], slug: str) -> None:
    tmp = Path("/tmp/loop-frames") / slug
    if tmp.exists():
        shutil.rmtree(tmp)
    tmp.mkdir(parents=True)
    for i, frame in enumerate(frames):
        Image.fromarray(frame).save(tmp / f"{i:04d}.png")
    poster = Image.fromarray(frames[0])
    poster.save(OUT / f"{slug}-1280.jpg", quality=82)
    poster.resize((640, 360), Image.Resampling.LANCZOS).save(OUT / f"{slug}-640.jpg", quality=82)
    src = str(tmp / "%04d.png")
    common = ["ffmpeg", "-y", "-framerate", str(FPS), "-i", src]
    subprocess.run(
        common + ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-profile:v", "high", "-crf", "30", "-movflags", "+faststart", str(OUT / f"{slug}-1280.mp4")],
        check=True, capture_output=True,
    )
    subprocess.run(
        common + ["-vf", "scale=640:360", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-profile:v", "high", "-crf", "32", "-movflags", "+faststart", str(OUT / f"{slug}-640.mp4")],
        check=True, capture_output=True,
    )
    subprocess.run(
        common + ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "38", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4", "-pix_fmt", "yuv420p", str(OUT / f"{slug}-1280.webm")],
        check=True, capture_output=True,
    )
    subprocess.run(
        common + ["-vf", "scale=640:360", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "40", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4", "-pix_fmt", "yuv420p", str(OUT / f"{slug}-640.webm")],
        check=True, capture_output=True,
    )
    shutil.rmtree(tmp, ignore_errors=True)


def remove_old(slug: str) -> None:
    for suffix in (".mp4", ".webm", ".jpg"):
        legacy = OUT / f"{slug}{suffix}"
        if legacy.exists():
            legacy.unlink()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--recordings", type=Path, required=True)
    parser.add_argument("--only", action="append", default=[])
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    sheets = Path("/tmp/loop-sheets")
    qc = Path("/tmp/loop-qc")
    qc.mkdir(parents=True, exist_ok=True)
    report = []

    backgrounds = {name: duotone(TEX / name) for name in (
        "coast-horizon.jpg", "autumn-color.jpg", "rock-ridge.jpg", "open-water.jpg", "ridge-path.jpg",
    )}

    for slug, (fn, tex) in GRAPHICS.items():
        if args.only and slug not in args.only:
            continue
        bg = backgrounds[tex] if tex else blank()
        frames = sequence(fn, bg)
        delta, seam = lum_report(frames)
        contact_sheet(frames, sheets / f"{slug}.jpg")
        remove_old(slug)
        encode(frames, slug)
        report.append((slug, len(frames), delta, seam))
        print(f"{slug} frames={len(frames)} max_delta={delta:.2f} seam={seam:.3f}", flush=True)

    work = Path("/tmp/loop-seg")
    if work.exists():
        shutil.rmtree(work)
    for slug, pieces in SIEMENS.items():
        if args.only and slug not in args.only:
            continue
        segments = []
        for piece in pieces:
            key, start = piece[0], piece[1]
            crop = piece[2] if len(piece) > 2 and piece[2] else CROPS[CROP_FOR[key]]
            src = args.recordings / RECORDINGS[key]
            frames = extract_segment(src, start, crop, work / f"{slug}-{key}-{start}")
            Image.fromarray(frames[0]).save(qc / f"{slug}-{key}-{start:.0f}.jpg", quality=80)
            segments.append(frames)
        acc: list[np.ndarray] = []
        for seg in segments:
            acc = crossfade_append(acc, seg)
        frames = close_loop(acc)
        delta, seam = lum_report(frames)
        contact_sheet(frames, sheets / f"{slug}.jpg")
        remove_old(slug)
        encode(frames, slug)
        report.append((slug, len(frames), delta, seam))
        print(f"{slug} frames={len(frames)} max_delta={delta:.2f} seam={seam:.3f}", flush=True)

    print("--- sizes ---")
    for path in sorted(OUT.glob("*-1280.mp4")):
        print(f"{path.name} {path.stat().st_size / 1024:.0f}K")


if __name__ == "__main__":
    main()
