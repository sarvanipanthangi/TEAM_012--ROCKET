#!/usr/bin/env python3
"""Compile the renderer and export every product image as transparent WebP.
Needs g++ and Pillow. Usage: python3 render/render.py [size] [name ...]"""
import subprocess, sys, tempfile, pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "assets" / "products"
# name: (model, finish)  finish 0 graphite, 1 violet, 2 silver, 3 sand
SHOTS = {
    "phone-violet": (0, 1), "phone-graphite": (0, 0), "phone-silver": (0, 2), "phone-sand": (0, 3),
    "laptop-graphite": (1, 0), "laptop-silver": (1, 2), "laptop-violet": (1, 1),
    "headphones-graphite": (2, 0), "headphones-sand": (2, 3), "headphones-violet": (2, 1),
    "watch-graphite": (3, 0), "watch-silver": (3, 2), "watch-violet": (3, 1),
    "tablet-graphite": (4, 0), "tablet-violet": (4, 1), "tablet-silver": (4, 2),
    "mouse-graphite": (5, 0), "keyboard-graphite": (6, 0), "charger-silver": (7, 2),
    "charger-graphite": (7, 0), "earbuds-silver": (8, 2), "speaker-violet": (9, 1),
}

def main():
    size = int(sys.argv[1]) if len(sys.argv) > 1 else 960
    only = sys.argv[2:]
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        exe = pathlib.Path(tmp) / "render"
        subprocess.run(["g++", "-O3", "-ffast-math", "-march=native", "-pthread", str(ROOT / "render" / "render.cpp"), "-o", str(exe)], check=True)
        for name, (model, finish) in SHOTS.items():
            if only and name not in only:
                continue
            pam = pathlib.Path(tmp) / f"{name}.pam"
            subprocess.run([str(exe), str(model), str(finish), str(size), str(pam)], check=True)
            data = pam.read_bytes()
            body = data[data.index(b"ENDHDR\n") + 7:]
            Image.frombytes("RGBA", (size, size), body).save(OUT / f"{name}.webp", quality=86, method=6)
            print("rendered", name, flush=True)

if __name__ == "__main__":
    main()
