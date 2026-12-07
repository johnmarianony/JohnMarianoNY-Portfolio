#!/usr/bin/env python3
"""Three-beat story loops for the remaining 11 cases.

Captions are clauses from each case page. Siemens beats use the cropped
prototype recordings inside a clean app frame.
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
FADE = 10
SEG = 40

DISPLAY = ImageFont.truetype(str(ROOT / "src/fonts/Fraunces.ttf"), 52)
UI = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 36)
UI_SM = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 24)
UI_LG = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 48)
NUM = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 64)

CREAM = (243, 239, 228, 255)
INK = (22, 18, 11, 255)
GOLD = (227, 168, 87, 255)
DARK = (15, 18, 17, 255)
PANEL = (23, 28, 26, 255)
MUTED = (185, 189, 180, 255)
FIELD = (32, 38, 35, 255)

PHOTOS = {
    "federal-style-guide-constraints": "autumn-color.jpg",
    "mission-platform-modernization": "rock-ridge.jpg",
    "platform-migration-mvp": "open-water.jpg",
    "total-experience-roadmap": "ridge-path.jpg",
}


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


def background(photo: str | None) -> Image.Image:
    if not photo:
        return Image.new("RGBA", (W, H), DARK)
    src = Image.open(TEX / photo).convert("RGB")
    scale = max(W / src.width, H / src.height)
    src = src.resize((int(src.width * scale + 0.5), int(src.height * scale + 0.5)), Image.Resampling.LANCZOS)
    left, top = (src.width - W) // 2, (src.height - H) // 2
    arr = np.asarray(src.crop((left, top, left + W, top + H))).astype(np.float32)
    lum = arr[:, :, 0] * 0.299 + arr[:, :, 1] * 0.587 + arr[:, :, 2] * 0.114
    warm = np.array([168, 132, 86], dtype=np.float32)
    dark = np.array([15, 18, 17], dtype=np.float32)
    tone = dark + (warm - dark) * (lum / 255.0)[..., None]
    return Image.fromarray((dark * 0.84 + tone * 0.16).astype(np.uint8)).convert("RGBA")


def caption(d: ImageDraw.ImageDraw, text: str) -> None:
    d.rectangle((0, 468, W, H), fill=(243, 239, 228, 255))
    lines = wrap(text, DISPLAY, W - 96)
    if len(lines) > 3:
        raise RuntimeError(f"Caption wraps to {len(lines)} lines: {text}")
    y = 496
    for line in lines:
        d.text((48, y), line, font=DISPLAY, fill=INK)
        y += 64


def chrome(d: ImageDraw.ImageDraw, box: tuple[int, int, int, int]) -> None:
    x0, y0, x1, _y1 = box
    d.rounded_rectangle(box, 16, fill=FIELD, outline=GOLD, width=3)
    d.rectangle((x0, y0 + 22, x1, y0 + 48), fill=PANEL)
    d.rounded_rectangle((x0, y0, x1, y0 + 36), 16, fill=PANEL)
    for i, col in enumerate(((232, 96, 80), (232, 176, 64), (96, 176, 96))):
        d.ellipse((x0 + 16 + i * 20, y0 + 12, x0 + 30 + i * 20, y0 + 26), fill=col + (255,))


def card(d: ImageDraw.ImageDraw, box: tuple[int, int, int, int], label: str, font=UI) -> None:
    d.rounded_rectangle(box, 12, fill=PANEL)
    d.rectangle((box[0] + 16, box[1] + 16, box[0] + 58, box[1] + 24), fill=GOLD)
    d.text((box[0] + 16, box[3] - 52), label, font=font, fill=CREAM)


def frame_of(photo: str | None, draw_fn, text: str, t: float) -> np.ndarray:
    im = background(photo)
    draw_fn(ImageDraw.Draw(im), t)
    caption(ImageDraw.Draw(im), text)
    return np.asarray(im.convert("RGB"))


def beats_to_frames(photo: str | None, beats: list[tuple[str, object]]) -> list[np.ndarray]:
    acc: list[np.ndarray] = []
    for text, fn in beats:
        seg = [frame_of(photo, fn, text, i / (SEG - 1)) for i in range(SEG)]
        acc = crossfade_append(acc, seg)
    return close_loop(acc)


# --- drawn stories --------------------------------------------------------------

def onboarding_wait(d, _t):
    chrome(d, (140, 20, 1140, 448))
    d.text((180, 84), "6 months", font=NUM, fill=CREAM)
    for i, name in enumerate(["Setup", "Requirements", "Regions", "Permissions", "Go live"]):
        y = 180 + i * 48
        d.rounded_rectangle((180, y, 1100, y + 40), 8, fill=PANEL)
        d.text((200, y + 6), name, font=UI_SM, fill=MUTED)


def onboarding_template(d, t):
    chrome(d, (140, 20, 1140, 448))
    d.text((180, 80), "Same requirements", font=UI, fill=CREAM)
    labels = ["Account", "Regions", "Audiences", "Permissions"]
    for i, name in enumerate(labels):
        a = int(255 * ease(min(1, max(0, (t - i * 0.12) / 0.3))))
        y = 150 + i * 68
        d.rounded_rectangle((180, y, 1100, y + 56), 8, fill=(23, 28, 26, a))
        d.text((200, y + 12), name, font=UI, fill=(243, 239, 228, a))


def onboarding_result(d, t):
    chrome(d, (140, 20, 1140, 448))
    a = ease(min(1, t / 0.4))
    d.text((180, 110), "2 weeks", font=NUM, fill=CREAM)
    d.text((180, 200), "10 business days", font=UI, fill=MUTED)
    d.text((180, 280), "+25% adoption", font=NUM, fill=(227, 168, 87, int(80 + 175 * a)))


def summit_apart(d, _t):
    chrome(d, (70, 36, 560, 440))
    d.text((110, 200), "iPad", font=UI_LG, fill=CREAM)
    chrome(d, (720, 36, 1210, 440))
    d.text((760, 200), "Screens", font=UI_LG, fill=CREAM)


def summit_together(d, t):
    link = ease(min(1, t / 0.45))
    summit_apart(d, t)
    x = 560 + int((720 - 560) * link)
    d.line((560, 230, x, 230), fill=GOLD, width=6)


def summit_result(d, _t):
    summit_together(d, 1)
    # outcome numbers sit in the caption; keep the paired devices as the picture


def apps_failed(d, _t):
    for i, city in enumerate(["Tignes", "Barcelona", "Munich", "Foz"]):
        x = 120 + i * 290
        card(d, (x, 80, x + 250, 400), city, UI)
        d.text((x + 16, 200), "Auto", font=UI_SM, fill=(232, 96, 80, 255))


def apps_eight(d, t):
    grow = ease(min(1, t / 0.5))
    cities = ["Tignes", "Barcelona", "Munich", "Foz"]
    for i, city in enumerate(cities):
        x = 80 + (i % 4) * 300
        y = 40 + int((1 - grow) * 20)
        d.rounded_rectangle((x, y, x + 270, y + 150), 12, fill=PANEL)
        d.text((x + 16, y + 16), city, font=UI_SM, fill=CREAM)
        d.text((x + 16, y + 70), "Native", font=UI_SM, fill=GOLD)
        d.rounded_rectangle((x, y + 170, x + 270, y + 320), 12, fill=PANEL)
        d.text((x + 16, y + 186), city, font=UI_SM, fill=CREAM)
        d.text((x + 16, y + 240), "English", font=UI_SM, fill=GOLD)


def apps_result(d, t):
    a = ease(min(1, t / 0.4))
    d.text((120, 80), "+30% engagement", font=NUM, fill=(227, 168, 87, int(255 * a)))
    d.text((120, 180), "Four cities, eight apps", font=UI_LG, fill=CREAM)


def guide_split(d, _t):
    colors = ((180, 60, 60), (60, 110, 180), (60, 140, 80))
    for i, col in enumerate(colors):
        x = 120 + i * 380
        chrome(d, (x, 36, x + 340, 430))
        d.rounded_rectangle((x + 30, 160, x + 310, 240), 10, fill=col + (255,))


def guide_shared(d, t):
    chrome(d, (140, 20, 1140, 448))
    swatches = ((227, 168, 87), (243, 239, 228), (74, 68, 56), (45, 53, 49))
    for i, col in enumerate(swatches):
        a = int(255 * ease(min(1, max(0, (t - i * 0.08) / 0.25))))
        d.rounded_rectangle((180 + i * 120, 90, 280 + i * 120, 170), 8, fill=col + (a,))
    d.text((180, 200), "Aa", font=NUM, fill=CREAM)
    d.rounded_rectangle((180, 310, 520, 400), 10, fill=PANEL)
    d.text((200, 336), "Button", font=UI, fill=CREAM)


def guide_outcome(d, t):
    chrome(d, (140, 20, 1140, 448))
    a = ease(min(1, t / 0.4))
    d.text((180, 110), "Reused", font=NUM, fill=CREAM)
    d.text((180, 200), "Wireframe templates", font=UI, fill=MUTED)
    d.text((180, 280), "Extended", font=NUM, fill=(227, 168, 87, int(80 + 175 * a)))


def mission_split(d, _t):
    for i, name in enumerate(["Chat", "Files", "Map"]):
        x = 100 + i * 390
        chrome(d, (x, 40, x + 360, 430))
        d.text((x + 28, 200), name, font=UI_LG, fill=CREAM)


def mission_central(d, t):
    chrome(d, (80, 24, 1200, 448))
    names = ["Chat", "Files", "Map"]
    for i, name in enumerate(names):
        a = int(255 * ease(min(1, max(0, (t - i * 0.1) / 0.3))))
        x = 120 + i * 350
        d.rounded_rectangle((x, 100, x + 320, 400), 12, fill=(23, 28, 26, a))
        d.text((x + 24, 220), name, font=UI_LG, fill=(243, 239, 228, a))


def mission_result(d, t):
    a = ease(min(1, t / 0.35))
    d.text((100, 80), "+65% satisfaction", font=NUM, fill=CREAM)
    d.text((100, 180), "500+ engineering hours saved", font=UI_LG, fill=(227, 168, 87, int(255 * a)))


def mvp_legacy(d, _t):
    chrome(d, (140, 24, 1140, 448))
    d.text((180, 100), "Legacy tool", font=UI_LG, fill=CREAM)
    for i, name in enumerate(["Support", "Requests", "Fulfillment"]):
        d.rounded_rectangle((180, 190 + i * 70, 1100, 248 + i * 70), 8, fill=PANEL)
        d.text((200, 200 + i * 70), name, font=UI, fill=MUTED)


def mvp_tracks(d, t):
    slide = int(20 * (1 - ease(min(1, t / 0.4))))
    chrome(d, (60 + slide, 30, 610 + slide, 440))
    d.text((90, 180), "Approved design", font=UI, fill=CREAM)
    d.text((90, 240), "Leadership demo", font=UI_SM, fill=GOLD)
    chrome(d, (670 - slide, 30, 1220 - slide, 440))
    d.text((700, 180), "Redesign", font=UI, fill=CREAM)
    d.text((700, 240), "Vendor system", font=UI_SM, fill=GOLD)


def mvp_deadlines(d, t):
    chrome(d, (140, 24, 1140, 448))
    a = ease(min(1, t / 0.4))
    d.text((180, 110), "Deadlines met", font=NUM, fill=CREAM)
    d.text((180, 210), "Leadership demo", font=UI, fill=MUTED)
    d.text((180, 280), "Dashboards and SLAs", font=UI, fill=(227, 168, 87, int(255 * a)))


def total_scatter(d, _t):
    labels = ["Docs", "Cases", "Data", "Mail", "Charts", "Files"]
    spots = [(80, 40), (360, 80), (700, 30), (980, 90), (200, 220), (780, 200)]
    for (x, y), name in zip(spots, labels):
        d.rounded_rectangle((x, y, x + 220, y + 90), 10, fill=PANEL)
        d.text((x + 16, y + 28), name, font=UI_SM, fill=MUTED)


def total_streams(d, t):
    grow = ease(min(1, t / 0.45))
    chrome(d, (80, 30, 600, 440))
    d.text((110, 180), "Audit", font=UI_LG, fill=CREAM)
    d.text((110, 250), "Use and approvals", font=UI_SM, fill=MUTED)
    chrome(d, (680, 30, 1200, 440))
    d.text((710, 160), "Platforms", font=UI_LG, fill=CREAM)
    d.text((710, 240), "10+ screened", font=UI_SM, fill=(227, 168, 87, int(255 * grow)))


def total_result(d, t):
    a = ease(min(1, t / 0.4))
    d.text((100, 70), "Recommendation", font=NUM, fill=CREAM)
    d.text((100, 170), "Buyer's guide", font=UI_LG, fill=(227, 168, 87, int(255 * a)))
    d.text((100, 260), "Audit continues", font=UI, fill=MUTED)


DRAWN = {
    "adobe-social-onboarding": (
        None,
        [
            ("Enterprise customers were waiting six months to go live.", onboarding_wait),
            (
                "Templatized onboarding requirements so every consultant retrieved the same requirements, in the same vernacular.",
                onboarding_template,
            ),
            (
                "Cut Adobe Social go-live from six months to two weeks (10 business days), and boosted user adoption by 25%.",
                onboarding_result,
            ),
        ],
    ),
    "adobe-summit-sales-toolkit": (
        None,
        [
            ("If the two surfaces could not be seen working together, the pitch stayed abstract.", summit_apart),
            (
                "Designed an integrated iPad and Screens experience so Sales could show the two surfaces working together in real time.",
                summit_together,
            ),
            ("+20% lead conversions, 250+ interactions, 45+ leads", summit_result),
        ],
    ),
    "facebook-apps-adobe-social": (
        None,
        [
            ("Audience detection failed on launch day.", apps_failed),
            (
                "Shipped eight apps instead of four, with a manual switch between the native language and English for each city.",
                apps_eight,
            ),
            ("+30% engagement across four cities, eight apps", apps_result),
        ],
    ),
    "federal-style-guide-constraints": (
        "autumn-color.jpg",
        [
            (
                "Without a shared design language, each program risked looking and behaving like a separate product.",
                guide_split,
            ),
            (
                "I designed a scalable style guide the department could use across its programs, and I folded the wireframes in as templates.",
                guide_shared,
            ),
            ("Wireframes were reused, and the contract was extended.", guide_outcome),
        ],
    ),
    "mission-platform-modernization": (
        "rock-ridge.jpg",
        [
            ("The applications did not yet share one design language or one UX practice.", mission_split),
            (
                "I made chat, file storage, and maps central to the suite.",
                mission_central,
            ),
            ("+65% satisfaction, 500+ engineering hours saved", mission_result),
        ],
    ),
    "platform-migration-mvp": (
        "open-water.jpg",
        [
            (
                "IT support, requests, and fulfillment still ran in the legacy work-tracking tool.",
                mvp_legacy,
            ),
            (
                "I ran two tracks at once: complete development on the approved design for the leadership demo, and redesign the portal to that system.",
                mvp_tracks,
            ),
            (
                "All deadlines were met, including the leadership demo and the start of development on the vendor design system.",
                mvp_deadlines,
            ),
        ],
    ),
    "total-experience-roadmap": (
        "ridge-path.jpg",
        [
            ("Applications were licensed across units with no unified way of using them.", total_scatter),
            (
                "Run two streams in tandem: an audit of current use, and an evaluation of licensed platforms.",
                total_streams,
            ),
            (
                "Delivered a platform recommendation and a buyer's guide, and the agency chose to continue its audit before deciding.",
                total_result,
            ),
        ],
    ),
}


# --- Siemens recordings inside a clean frame ------------------------------------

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
CROPS = {
    "multi": (16, 130, 1102, 620),
    "flow": (40, 214, 971, 546),
    "java": (0, 42, 1034, 582),
    "vnc": (174, 116, 981, 552),
    "tall": (122, 136, 1159, 652),
}
CROP_KEY = {
    "multi": "multi",
    "java": "java",
    "facet": "vnc",
    "boundary": "vnc",
    "edit": "vnc",
    "select": "tall",
    "reduce": "vnc",
    "oneclick": "vnc",
}

# (caption, recording, start seconds, crop key or None)
SIEMENS = {
    "star-ccm-az-workflow": [
        ("Nobody had mapped how people actually ran STAR-CCM+ from start to finish.", "multi", 8.0, None),
        (
            "Walked a real model A to Z, often by shoulder-surfing expert users who were new to the company.",
            "multi",
            14.0,
            None,
        ),
        ("The A to Z map became the shared reference for what complete meant.", "multi", 41.5, "flow"),
    ],
    "star-ccm-cloud-payg": [
        ("A weekend cloud run could go wrong with no way to stop it.", "java", 4.0, None),
        (
            "Iterated a Job Manager stop path and a Web Monitoring prototype whose concepts landed in Power On Cloud.",
            "java",
            18.0,
            None,
        ),
        (
            "Formal UX research and design accelerated time-to-market by 50% for the cloud portal initiative.",
            "java",
            34.0,
            None,
        ),
    ],
    "star-ccm-design-practice": [
        ("Product Management were the only customer touch points.", "facet", 8.0, None),
        (
            "Used Java-client visual overlays, lunch-and-learns, and weekly research meetings to earn trust and cut scope.",
            "boundary",
            6.0,
            None,
        ),
        (
            "A small team won direct customer access for research, observation, and interviews.",
            "edit",
            8.0,
            None,
        ),
    ],
    "star-ccm-discovery-workshop": [
        ("I had to invent our discovery workshop in my first month.", "select", 8.0, None),
        ("Worked 120+ ideas down to four actionable steps for next-gen UI wireframes.", "reduce", 10.0, None),
        (
            "The workshop earned 90% positive stakeholder feedback, and those four steps became the approach we followed for the next three years.",
            "oneclick",
            16.0,
            None,
        ),
    ],
}


def extract(src: Path, start: float, crop: tuple[int, int, int, int]) -> list[np.ndarray]:
    dest = Path("/tmp/story-seg") / f"{src.stem}-{start}"
    if dest.exists():
        shutil.rmtree(dest)
    dest.mkdir(parents=True)
    x, y, w, h = crop
    length = SEG / FPS * 1.15
    vf = f"crop={w}:{h}:{x}:{y},setpts=PTS/1.15,fps={FPS},scale=960:540:flags=lanczos"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-ss",
            f"{start:.3f}",
            "-t",
            f"{length:.3f}",
            "-i",
            str(src),
            "-vf",
            vf,
            "-frames:v",
            str(SEG),
            str(dest / "%04d.png"),
        ],
        check=True,
        capture_output=True,
    )
    frames = [np.asarray(Image.open(p).convert("RGB")) for p in sorted(dest.glob("*.png"))]
    if len(frames) < SEG - 2:
        raise RuntimeError(f"{src.name} @{start} gave {len(frames)} frames")
    while len(frames) < SEG:
        frames.append(frames[-1])
    return frames[:SEG]


def composite_shot(shot: np.ndarray, text: str) -> np.ndarray:
    im = background(None)
    d = ImageDraw.Draw(im)
    chrome(d, (150, 16, 1130, 452))
    inner_w, inner_h = 940, 370
    fitted = Image.fromarray(shot).resize((inner_w, inner_h), Image.Resampling.LANCZOS)
    im.paste(fitted, (170, 68))
    caption(ImageDraw.Draw(im), text)
    return np.asarray(im.convert("RGB"))


def lum(frames: list[np.ndarray]) -> tuple[float, float]:
    means = [float(f.mean()) for f in frames]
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
    preview = Path("/tmp/story-rest")
    preview.mkdir(parents=True, exist_ok=True)
    sheet = Image.new("RGB", (320 * 6, 180), (15, 18, 17))
    for i, idx in enumerate(np.linspace(0, len(frames) - 1, 6)):
        thumb = Image.fromarray(frames[int(idx)]).resize((320, 180), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (i * 320, 0))
    sheet.save(preview / f"{slug}.jpg", quality=86)
    Image.fromarray(frames[4]).resize((342, 192), Image.Resampling.LANCZOS).save(preview / f"{slug}-a.jpg", quality=88)
    src = str(tmp / "%04d.png")
    common = ["ffmpeg", "-y", "-framerate", str(FPS), "-i", src]
    subprocess.run(common + ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "28", "-movflags", "+faststart", str(OUT / f"{slug}-1280.mp4")], check=True, capture_output=True)
    subprocess.run(common + ["-vf", "scale=640:360", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "30", "-movflags", "+faststart", str(OUT / f"{slug}-640.mp4")], check=True, capture_output=True)
    subprocess.run(common + ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "36", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4", "-pix_fmt", "yuv420p", str(OUT / f"{slug}-1280.webm")], check=True, capture_output=True)
    subprocess.run(common + ["-vf", "scale=640:360", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "38", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4", "-pix_fmt", "yuv420p", str(OUT / f"{slug}-640.webm")], check=True, capture_output=True)
    shutil.rmtree(tmp, ignore_errors=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--recordings", type=Path, required=True)
    args = parser.parse_args()
    only = None
    for slug, (photo, beats) in DRAWN.items():
        if only and slug not in only:
            continue
        frames = beats_to_frames(photo, beats)
        delta, seam = lum(frames)
        encode(frames, slug)
        print(f"{slug} max_delta={delta:.2f} seam={seam:.3f}", flush=True)
    qc = Path("/tmp/story-rest")
    for slug, pieces in SIEMENS.items():
        if only and slug not in only:
            continue
        acc: list[np.ndarray] = []
        for text, key, start, crop_name in pieces:
            crop = CROPS[crop_name or CROP_KEY[key]]
            shots = extract(args.recordings / RECORDINGS[key], start, crop)
            Image.fromarray(shots[0]).save(qc / f"{slug}-{key}.jpg", quality=80)
            acc = crossfade_append(acc, [composite_shot(shot, text) for shot in shots])
        frames = close_loop(acc)
        delta, seam = lum(frames)
        encode(frames, slug)
        print(f"{slug} max_delta={delta:.2f} seam={seam:.3f}", flush=True)


if __name__ == "__main__":
    main()
