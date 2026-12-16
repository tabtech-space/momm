#!/usr/bin/env python3
"""Generate placeholder SVGs for missing icon files."""

import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(BASE_DIR, "assets", "images")

SVGS = {
    "icon1.svg": ("#111111", "M10 30 L20 12 L30 30 M16 22 H24"),  # abstract arrow/chart
    "icon2.svg": ("#111111", "M20 8 C13 8 8 13 8 20 C8 27 13 32 20 32 C27 32 32 27 32 32 M20 14 V26 M14 20 H26"),  # target
    "icon3.svg": ("#111111", "M12 28 L12 12 L28 12 L28 28 Z M18 8 H22 V12 H18 Z M16 18 H24 V24 H16 Z"),  # robot/face
    "icon4.svg": ("#111111", "M8 8 H32 V14 H8 Z M8 18 H32 V24 H8 Z M8 28 H20 V34 H8 Z"),  # layout
    "icon5.svg": ("#111111", "M10 14 L20 8 L30 14 V26 L20 32 L10 26 Z M20 16 V24"),  # tag/shield
    "icon6.svg": ("#111111", "M12 12 H28 V28 H12 Z M16 16 H24 V24 H16 Z"),  # camera/box
    "Pixelart.svg": ("#111111", ""),  # handled separately
}


def make_icon_svg(filename, color, path_data):
    svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="{path_data}" stroke="{color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
</svg>'''
    out_path = os.path.join(OUT_DIR, filename)
    with open(out_path, "w") as f:
        f.write(svg)
    print(f"Created {out_path}")


def make_pixelart_svg():
    # Simple pixel-art style smiley face placeholder
    svg = '''<?xml version="1.0" encoding="UTF-8"?>
<svg width="88" height="55" viewBox="0 0 88 55" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="72" height="39" rx="4" fill="#FF6BFF"/>
  <rect x="20" y="18" width="8" height="8" fill="#111111"/>
  <rect x="60" y="18" width="8" height="8" fill="#111111"/>
  <rect x="28" y="30" width="32" height="6" fill="#111111"/>
</svg>'''
    out_path = os.path.join(OUT_DIR, "Pixelart.svg")
    with open(out_path, "w") as f:
        f.write(svg)
    print(f"Created {out_path}")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for filename, (color, path) in SVGS.items():
        if filename == "Pixelart.svg":
            make_pixelart_svg()
        else:
            make_icon_svg(filename, color, path)
    print("Done.")


if __name__ == "__main__":
    main()
