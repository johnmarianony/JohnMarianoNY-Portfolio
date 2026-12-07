#!/usr/bin/env python3
"""Redraw two process loops as three-beat stories.

Captions are clauses from the case copy. Each beat is about 3.3s.
Crossfades are 10 frames (0.83s) with ease-in-out, and the last frame
is the first frame so the loop does not cut.
"""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "videos" / "cases"
TEX = ROOT / "scripts" / "loop-textures" / "coast-horizon.jpg"
W, H = 1280, 720
FPS = 12
FADE = 10
SEG = 40

DISPLAY = ImageFont.truetype(str(ROOT / "src/fonts/Fraunces.ttf"), 58)
UI = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
UI_SM = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
UI_LG = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 52)

INK = (22, 18, 11, 255)
PAPER = (243, 239, 228, 255)
CREAM = (243, 239, 228, 255)
GOLD = (227, 168, 87, 255)
DARK = (15, 18, 17, 255)
PANEL = (23, 28, 26, 255)
MUTED = (185, 189, 180, 255)


def ease(t: float) -> float:
    t = 0.0 if t < 0 else 1.0 if t > 1 else t
    return t * t * (3 - 2 * t)


def blend(a: np.ndarray, b: np.ndarray, t: float) -> np.ndarray:
    if t <= 0:
        return a
    if t >= 1:
        return b
    return (a.astype(np.float32) * (1 - t) + b.astype(np.float32) * t).astype(np.uint8)


def crossfade_append(acc: list[np.ndarray], nxt: list[np.ndarray]) -> list[np.ndarray]:
    if not acc:
        return list(nxt)
    out = acc[:-FADE]
    for i in range(FADE):
        out.append(blend(acc[-FADE + i], nxt[i], ease((i + 1) / FADE)))
    out.extend(nxt[FADE:])
    return out


def close_loop(frames: list[np.ndarray]) -> list[np.ndarray]:
    n = len(frames)
    out: list[np.ndarray] = []
    for i in range(n):
        if i < n - FADE:
            out.append(frames[i])
        else:
            t = ease((i - (n - FADE) + 1) / FADE)
            out.append(blend(frames[n - FADE], frames[0], t))
    out[-1] = frames[0]
    return out


def wrap(text: str, font: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines: list[str] = []
    current = ""
    for word in text.split():
        trial = word if not current else f"{current} {word}"
        if font.getlength(trial) <= width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def base_image(photo: bool) -> Image.Image:
    if not photo:
        return Image.new("RGBA", (W, H), DARK)
    src = Image.open(TEX).convert("RGB")
    scale = max(W / src.width, H / src.height)
    src = src.resize((int(src.width * scale), int(src.height * scale)), Image.Resampling.LANCZOS)
    left, top = (src.width - W) // 2, (src.height - H) // 2
    src = src.crop((left, top, left + W, top + H))
    arr = np.asarray(src).astype(np.float32)
    lum = arr[:, :, 0] * 0.299 + arr[:, :, 1] * 0.587 + arr[:, :, 2] * 0.114
    warm = np.array([168, 132, 86], dtype=np.float32)
    dark = np.array([15, 18, 17], dtype=np.float32)
    tone = dark + (warm - dark) * (lum / 255.0)[..., None]
    mixed = dark * 0.82 + tone * 0.18
    return Image.fromarray(mixed.astype(np.uint8)).convert("RGBA")


def caption(d: ImageDraw.ImageDraw, text: str) -> None:
    d.rectangle((0, 468, W, H), fill=PAPER)
    lines = wrap(text, DISPLAY, W - 96)
    y = 492
    for line in lines[:3]:
        d.text((48, y), line, font=DISPLAY, fill=INK)
        y += 68


def browser(d: ImageDraw.ImageDraw, box: tuple[int, int, int, int]) -> None:
    x0, y0, x1, y1 = box
    d.rounded_rectangle(box, 16, fill=(32, 38, 35, 255), outline=GOLD, width=3)
    d.rounded_rectangle((x0, y0, x1, y0 + 44), 16, fill=(23, 28, 26, 255))
    d.rectangle((x0, y0 + 22, x1, y0 + 44), fill=(23, 28, 26, 255))
    for i, col in enumerate(((232, 96, 80), (232, 176, 64), (96, 176, 96))):
        d.ellipse((x0 + 18 + i * 22, y0 + 14, x0 + 32 + i * 22, y0 + 28), fill=col + (255,))


def tile(d: ImageDraw.ImageDraw, box: tuple[int, int, int, int], label: str, font) -> None:
    d.rounded_rectangle(box, 12, fill=(23, 28, 26, 255))
    d.rectangle((box[0] + 16, box[1] + 16, box[0] + 64, box[1] + 24), fill=GOLD)
    tw = font.getlength(label)
    tx = box[0] + (box[2] - box[0] - tw) / 2
    ty = box[1] + (box[3] - box[1] - 48) / 2 + 10
    d.text((tx, ty), label, font=font, fill=CREAM)


def portal_buried(d: ImageDraw.ImageDraw, t: float) -> None:
    browser(d, (140, 28, 1140, 440))
    d.rounded_rectangle((180, 96, 1100, 250), 12, fill=(23, 28, 26, 255))
    label = "Call"
    d.text((640 - UI_LG.getlength(label) / 2, 140), label, font=UI_LG, fill=CREAM)
    names = ["Fulfillment", "Catalog", "Status", "Help"]
    sink = 8 * (1 - ease(min(1, t / 0.35)))
    for i, name in enumerate(names):
        y = 286 + i * 34 + sink
        d.text((196, y), name, font=UI_SM, fill=MUTED)


def portal_elevated(d: ImageDraw.ImageDraw, t: float) -> None:
    browser(d, (140, 28, 1140, 440))
    names = ["Fulfillment", "Catalog", "Status", "Help"]
    grow = 0.92 + 0.08 * ease(min(1, t / 0.4))
    for i, name in enumerate(names):
        col, row = i % 2, i // 2
        x = 180 + col * 470
        y = 100 + row * 156
        w, h = 440, 140
        cx, cy = x + w / 2, y + h / 2
        box = (
            cx - w * grow / 2,
            cy - h * grow / 2,
            cx + w * grow / 2,
            cy + h * grow / 2,
        )
        tile(d, tuple(int(v) for v in box), name, UI)


def portal_outcome(d: ImageDraw.ImageDraw, t: float) -> None:
    browser(d, (140, 28, 1140, 440))
    items = ["Findings", "Homepage redesign", "Two-year roadmap"]
    for i, name in enumerate(items):
        alpha = int(255 * ease(min(1.0, max(0.0, (t - i * 0.16) / 0.28))))
        if alpha <= 0:
            continue
        y = 92 + i * 108
        d.rounded_rectangle((176, y, 1104, y + 96), 12, fill=(23, 28, 26, alpha))
        d.rectangle((196, y + 22, 244, y + 32), fill=(227, 168, 87, alpha))
        d.text((208, y + 40), name, font=UI, fill=(243, 239, 228, alpha))


def phone(d: ImageDraw.ImageDraw, box: tuple[int, int, int, int]) -> None:
    d.rounded_rectangle(box, 28, fill=(250, 248, 242, 255), outline=GOLD, width=4)
    x0, y0, x1, _y1 = box
    d.rounded_rectangle((x0 + 70, y0 + 12, x1 - 70, y0 + 28), 8, fill=(23, 28, 26, 255))


def order_screen(d: ImageDraw.ImageDraw, box: tuple[int, int, int, int], primary: str) -> None:
    """primary is 'gift' or 'order'. Same button sizes, hierarchy swaps."""
    phone(d, box)
    x0, y0, x1, y1 = box
    pad = 22
    inner = (x0 + pad, y0 + 44, x1 - pad, y1 - 18)
    gap = 12
    height = inner[3] - inner[1] - gap
    big = int(height * 0.68)
    small = height - big
    if primary == "gift":
        top, bottom = ("Gift card", big), ("Order Now", small)
    else:
        top, bottom = ("Order Now", big), ("Gift card", small)
    y = inner[1]
    for label, h in (top, bottom):
        block = (inner[0], y, inner[2], y + h)
        fill = (23, 28, 26, 255) if label == "Order Now" or label == "Gift card" else PANEL
        d.rounded_rectangle(block, 12, fill=fill)
        if label == top[0]:
            d.rectangle((block[0] + 16, block[1] + 16, block[0] + 72, block[1] + 26), fill=GOLD)
        font = UI_LG if h > 140 else UI_SM
        tw = font.getlength(label)
        d.text(
            ((block[0] + block[2] - tw) / 2, block[1] + h / 2 - 24),
            label,
            font=font,
            fill=CREAM,
        )
        y += h + gap


def ordering_before(d: ImageDraw.ImageDraw, _t: float) -> None:
    order_screen(d, (470, 16, 810, 452), "gift")


def ordering_test(d: ImageDraw.ImageDraw, t: float) -> None:
    shift = int(12 * (1 - ease(min(1, t / 0.35))))
    order_screen(d, (150 + shift, 24, 490 + shift, 448), "gift")
    order_screen(d, (790 - shift, 24, 1130 - shift, 448), "order")


def ordering_after(d: ImageDraw.ImageDraw, _t: float) -> None:
    order_screen(d, (470, 16, 810, 452), "order")


FEDERAL = [
    (
        "The portal buried several regularly used forms and touchpoints.",
        portal_buried,
    ),
    (
        "We elevated regularly used forms and touchpoints to the homepage.",
        portal_elevated,
    ),
    (
        "In eight weeks, we delivered findings, a redesign, and a two-year modernization roadmap.",
        portal_outcome,
    ),
]

ORDERING = [
    (
        "A summer gift-card campaign was outranking Order Now.",
        ordering_before,
    ),
    (
        "Live-tested the experiences in Adobe Target, with audience rules Darden provided.",
        ordering_test,
    ),
    (
        "Darden shipped the winner. Order Now back on top.",
        ordering_after,
    ),
]


def render_beat(draw_fn, text: str, photo: bool) -> list[np.ndarray]:
    frames = []
    for i in range(SEG):
        im = base_image(photo)
        d = ImageDraw.Draw(im)
        draw_fn(d, i / (SEG - 1))
        caption(d, text)
        frames.append(np.asarray(im.convert("RGB")))
    return frames


def story(beats: list[tuple[str, object]], photo: bool) -> list[np.ndarray]:
    acc: list[np.ndarray] = []
    for text, fn in beats:
        acc = crossfade_append(acc, render_beat(fn, text, photo))
    return close_loop(acc)


def lum_report(frames: list[np.ndarray]) -> tuple[float, float]:
    means = [float(frame.mean()) for frame in frames]
    deltas = [abs(means[i + 1] - means[i]) for i in range(len(means) - 1)]
    return max(deltas), abs(means[0] - means[-1])


def encode(frames: list[np.ndarray], slug: str) -> None:
    tmp = Path("/tmp/story-frames") / slug
    if tmp.exists():
        shutil.rmtree(tmp)
    tmp.mkdir(parents=True)
    for i, frame in enumerate(frames):
        Image.fromarray(frame).save(tmp / f"{i:04d}.png")
    poster = Image.fromarray(frames[0])
    poster.save(OUT / f"{slug}-1280.jpg", quality=84)
    poster.resize((640, 360), Image.Resampling.LANCZOS).save(OUT / f"{slug}-640.jpg", quality=84)
    # A phone-width still, so the caption can be checked at 342px.
    preview = Path("/tmp/story-preview")
    preview.mkdir(parents=True, exist_ok=True)
    poster.resize((342, 192), Image.Resampling.LANCZOS).save(preview / f"{slug}-342.jpg", quality=90)
    mid = frames[len(frames) // 2]
    Image.fromarray(mid).resize((342, 192), Image.Resampling.LANCZOS).save(
        preview / f"{slug}-mid-342.jpg", quality=90
    )
    src = str(tmp / "%04d.png")
    common = ["ffmpeg", "-y", "-framerate", str(FPS), "-i", src]
    subprocess.run(
        common
        + [
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-profile:v",
            "high",
            "-crf",
            "28",
            "-movflags",
            "+faststart",
            str(OUT / f"{slug}-1280.mp4"),
        ],
        check=True,
        capture_output=True,
    )
    subprocess.run(
        common
        + [
            "-vf",
            "scale=640:360",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            "30",
            "-movflags",
            "+faststart",
            str(OUT / f"{slug}-640.mp4"),
        ],
        check=True,
        capture_output=True,
    )
    subprocess.run(
        common
        + [
            "-c:v",
            "libvpx-vp9",
            "-b:v",
            "0",
            "-crf",
            "36",
            "-row-mt",
            "1",
            "-deadline",
            "good",
            "-cpu-used",
            "4",
            "-pix_fmt",
            "yuv420p",
            str(OUT / f"{slug}-1280.webm"),
        ],
        check=True,
        capture_output=True,
    )
    subprocess.run(
        common
        + [
            "-vf",
            "scale=640:360",
            "-c:v",
            "libvpx-vp9",
            "-b:v",
            "0",
            "-crf",
            "38",
            "-row-mt",
            "1",
            "-deadline",
            "good",
            "-cpu-used",
            "4",
            "-pix_fmt",
            "yuv420p",
            str(OUT / f"{slug}-640.webm"),
        ],
        check=True,
        capture_output=True,
    )
    sheet = Image.new("RGB", (320 * 6, 180), (15, 18, 17))
    for i, idx in enumerate(np.linspace(0, len(frames) - 1, 6)):
        thumb = Image.fromarray(frames[int(idx)]).resize((320, 180), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (i * 320, 0))
    sheet.save(Path("/tmp/story-preview") / f"{slug}-sheet.jpg", quality=88)
    shutil.rmtree(tmp, ignore_errors=True)


def main() -> None:
    jobs = [
        ("federal-portal-audit", FEDERAL, True),
        ("darden-olive-garden-ordering", ORDERING, False),
    ]
    for slug, beats, photo in jobs:
        frames = story(beats, photo)
        delta, seam = lum_report(frames)
        encode(frames, slug)
        print(
            f"{slug} frames={len(frames)} seconds={len(frames)/FPS:.2f} "
            f"max_delta={delta:.2f} seam={seam:.3f}",
            flush=True,
        )


if __name__ == "__main__":
    main()
