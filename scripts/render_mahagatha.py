#!/usr/bin/env python3
import json
import os
import subprocess
import sys
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STORYBOARD = ROOT / "storyboard-mahagatha.json"
OUTPUT_DIR = ROOT / "generated"


def load_storyboard():
    with STORYBOARD.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def require_ffmpeg():
    result = subprocess.run(["which", "ffmpeg"], capture_output=True, text=True)
    if result.returncode != 0:
        raise RuntimeError("FFmpeg is not installed")


def create_title_cards(storyboard):
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError as exc:
        raise RuntimeError("Pillow is not installed") from exc

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    font_paths = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]
    fonts = [ImageFont.truetype(path, 44) for path in font_paths if os.path.isfile(path)]
    font = fonts[0] if fonts else ImageFont.load_default()
    small = ImageFont.truetype(font_paths[0], 28) if os.path.isfile(font_paths[0]) else font

    for scene in storyboard["scenes"]:
        image = Image.new("RGB", (1920, 1080), (10, 8, 24))
        draw = ImageDraw.Draw(image)
        scene_number = f"SCENE {scene['id']:02d}  |  {scene['start']} - {scene['end']}"
        draw.text((100, 90), scene_number, fill=(224, 190, 104), font=small)
        title = storyboard["title"]
        draw.text((100, 260), title, fill=(255, 255, 255), font=font)
        wrapped = scene["prompt"]
        y = 520
        for line in textwrap.wrap(wrapped, width=72):
            draw.text((100, y), line, fill=(210, 210, 220), font=small)
            y += 44
        image.save(OUTPUT_DIR / f"scene-{scene['id']:02d}.png")


def render_preview(storyboard):
    require_ffmpeg()
    clips = []
    for scene in storyboard["scenes"]:
        image = OUTPUT_DIR / f"scene-{scene['id']:02d}.png"
        clip = OUTPUT_DIR / f"scene-{scene['id']:02d}.mp4"
        subprocess.run([
            "ffmpeg", "-y", "-loop", "1", "-i", str(image),
            "-t", str(storyboard["scene_duration_seconds"]),
            "-vf", "scale=1920:1080,fade=t=in:st=0:d=0.5,fade=t=out:st=9.5:d=0.5",
            "-r", "24", "-pix_fmt", "yuv420p", "-an", str(clip),
        ], check=True)
        clips.append(clip)

    concat = OUTPUT_DIR / "clips.txt"
    concat.write_text("".join(f"file '{clip}'\n" for clip in clips), encoding="utf-8")
    final = ROOT / "mahagatha-mahadev-antarim-aadesh-preview.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat),
        "-c", "copy", str(final),
    ], check=True)
    return final


def main():
    storyboard = load_storyboard()
    create_title_cards(storyboard)
    final = render_preview(storyboard)
    print(final)


if __name__ == "__main__":
    main()
