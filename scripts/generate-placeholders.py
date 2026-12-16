#!/usr/bin/env python3
"""Generate placeholder images for missing assets in momm/assets/images/."""

import os
from PIL import Image, ImageDraw, ImageFont

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(BASE_DIR, "assets", "images")

# Approximate sizes and colors based on CSS/usage
IMAGES = [
    # filename, width, height, bg_color, text_color, label
    ("mom-hero.png", 600, 900, "#FFD400", "#111111", "Hero"),
    ("mom-shape.png", 156, 202, "#FF6BFF", "#111111", ""),
    ("swissbeauty.png", 440, 640, "#7BF23A", "#111111", "Swiss\nBeauty"),
    ("collegemantra.png", 440, 640, "#FF6BFF", "#111111", "College\nMantra"),
    ("fatcat.png", 440, 640, "#2EC4FF", "#111111", "Fat Cat"),
    ("mom-video.png", 480, 600, "#E5322D", "#FFFFFF", "Play"),
    ("google.png", 160, 64, "#FFFFFF", "#111111", "Google"),
    ("behance.png", 160, 64, "#FFFFFF", "#111111", "Behance"),
    ("linkedin.png", 160, 64, "#FFFFFF", "#111111", "LinkedIn"),
    ("pinterest.png", 160, 64, "#FFFFFF", "#111111", "Pinterest"),
    ("testimonial-shape.png", 398, 440, "#E96C4C", "#FFFFFF", ""),
    ("slack.png", 170, 48, "#FFFFFF", "#111111", "Slack"),
    ("Shubham.jpg", 96, 96, "#3949AB", "#FFFFFF", "S"),
    ("mom-cta.png", 1200, 600, "#FFD400", "#111111", ""),
    ("hero-video.png", 1600, 900, "#111111", "#FFFFFF", "Hero Video"),
    ("contact-shape.png", 362, 446, "#2EC4FF", "#111111", ""),
    ("calender.png", 1200, 600, "#FFFFFF", "#111111", "Calendar"),
    ("instagram-1.png", 640, 896, "#FF6BFF", "#111111", "IG 1"),
    ("instagram-2.png", 640, 896, "#FFD400", "#111111", "IG 2"),
    ("instagram-3.png", 640, 896, "#2EC4FF", "#111111", "IG 3"),
    ("instagram-4.png", 640, 896, "#7BF23A", "#111111", "IG 4"),
    ("mobile-footer-logo.png", 400, 80, "#FFFFFF", "#111111", "MOMM"),
    ("momm-logo.png", 400, 80, "#FFFFFF", "#111111", "MOMM"),
]


def hex_to_rgb(hex_color):
    hex_color = hex_color.lstrip("#")
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))


def get_font(size):
    """Try to load a system font, fall back to default."""
    candidates = [
        "/System/Library/Fonts/Georgia.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/System/Library/Fonts/Avenir.ttc",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                pass
    return ImageFont.load_default()


def make_placeholder(filename, width, height, bg_hex, text_hex, label):
    img = Image.new("RGB", (width, height), hex_to_rgb(bg_hex))
    draw = ImageDraw.Draw(img)

    # Add a subtle gradient stripe
    stripe_w = max(1, width // 8)
    for i in range(0, width, stripe_w * 2):
        overlay = Image.new("RGBA", (stripe_w, height), (255, 255, 255, 18))
        img.paste(overlay, (i, 0), overlay)

    if label:
        font = get_font(max(16, min(width, height) // 8))
        bbox = draw.textbbox((0, 0), label, font=font)
        text_w = bbox[2] - bbox[0]
        text_h = bbox[3] - bbox[1]
        x = (width - text_w) // 2
        y = (height - text_h) // 2
        draw.text((x, y), label, fill=hex_to_rgb(text_hex), font=font)

    # Add border
    draw.rectangle([0, 0, width - 1, height - 1], outline=hex_to_rgb(text_hex), width=2)

    out_path = os.path.join(OUT_DIR, filename)
    if filename.lower().endswith(".jpg"):
        img.save(out_path, "JPEG", quality=85)
    else:
        img.save(out_path, "PNG")
    print(f"Created {out_path} ({width}x{height})")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for item in IMAGES:
        make_placeholder(*item)
    print(f"\nDone. {len(IMAGES)} placeholder images created in {OUT_DIR}")


if __name__ == "__main__":
    main()
