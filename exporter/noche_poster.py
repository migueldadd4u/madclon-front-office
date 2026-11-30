#!/usr/bin/env python3
"""Genera el póster ambiental de la franja «Esta noche» del front office.

Salida: web/public/images/noche-ambiental.png (1600x640)

Base estática del componente NocheAmbiental: se ve con
`prefers-reduced-motion`, mientras carga el vídeo (cuando exista) y como
`poster` del <video>. También es el fotograma de referencia para generar el
clip en Seedance: cielo nocturno con luna suave arriba a la derecha y auroras
teal abajo, en la paleta indigo -> teal de marca.

Reproducible: `python3 exporter/noche_poster.py` (PIL).
"""

from pathlib import Path
import random

from PIL import Image, ImageDraw, ImageFilter

W, H = 1600, 640
OUT = Path(__file__).resolve().parent.parent / "web" / "public" / "images" / "noche-ambiental.png"

INDIGO = (122, 127, 255)   # #7A7FFF
AZUL = (78, 143, 232)      # #4E8FE8
TEAL = (6, 201, 168)       # #06C9A8
CIELO_1 = (16, 18, 40)
CIELO_2 = (8, 10, 24)


def main() -> None:
    im = Image.new("RGB", (W, H))
    px = im.load()
    for y in range(H):
        t = y / H
        for x in range(0, W, 4):
            tt = min(1.0, t * 0.8 + (x / W) * 0.2)
            c = tuple(round(CIELO_1[i] + (CIELO_2[i] - CIELO_1[i]) * tt) for i in range(3))
            for dx in range(4):
                if x + dx < W:
                    px[x + dx, y] = c
    im = im.convert("RGBA")

    # auroras suaves abajo
    capa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    for cx, cy, r, col, a in [
        (W * 0.15, H * 0.95, 380, INDIGO, 80),
        (W * 0.55, H * 1.05, 430, AZUL, 70),
        (W * 0.92, H * 0.9, 360, TEAL, 75),
    ]:
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col + (a,))
    im = Image.alpha_composite(im, capa.filter(ImageFilter.GaussianBlur(120)))

    # luna: disco pequeño + halo continuo muy difuminado
    mx, my, mr = int(W * 0.85), int(H * 0.28), 30
    halo = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(halo)
    d.ellipse([mx - mr * 4, my - mr * 4, mx + mr * 4, my + mr * 4], fill=(215, 225, 255, 40))
    im = Image.alpha_composite(im, halo.filter(ImageFilter.GaussianBlur(60)))
    luna = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(luna)
    d.ellipse([mx - mr, my - mr, mx + mr, my + mr], fill=(236, 241, 255, 255))
    d.ellipse([mx - mr * 0.7, my - mr * 0.7, mx + mr * 0.7, my + mr * 0.7], fill=(247, 250, 255, 255))
    for cx, cy, r in [(mx - 8, my - 5, 4), (mx + 7, my + 8, 3), (mx + 3, my - 10, 2)]:
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(214, 222, 244, 70))
    im = Image.alpha_composite(im, luna.filter(ImageFilter.GaussianBlur(1.5)))

    # estrellas
    rng = random.Random(20261130)
    capa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    for _ in range(110):
        x, y = rng.uniform(0, W), rng.uniform(0, H)
        r = rng.uniform(0.5, 1.6)
        a = rng.randint(35, 120)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(230, 236, 255, a))
    im = Image.alpha_composite(im, capa)

    # viñeta suave para que el texto respire
    capa = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(capa)
    d.rectangle([0, 0, W, H], fill=70)
    d.ellipse([-W * 0.2, -H * 0.5, W * 1.2, H * 1.5], fill=0)
    capa = capa.filter(ImageFilter.GaussianBlur(150))
    negra = Image.new("RGBA", (W, H), (5, 6, 16, 255))
    negra.putalpha(capa)
    im = Image.alpha_composite(im, negra)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    im.convert("RGB").save(OUT, optimize=True)
    print(f"OK {OUT} ({OUT.stat().st_size // 1024} KB)")
    print("sondeo (80,80):", im.convert("RGB").getpixel((80, 80)))


if __name__ == "__main__":
    main()
