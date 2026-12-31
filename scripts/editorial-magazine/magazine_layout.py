"""Small helpers that both magazine layouts use."""
import html
import json
import re
import subprocess
import urllib.request
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

SCRIPT_DIR = Path(__file__).resolve().parent
ROOT = SCRIPT_DIR.parents[1]
PUBLIC = ROOT / "frontend" / "public"
DIST = SCRIPT_DIR / "dist"
IMG_OUT = DIST / "img"
FONTS = (
    "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600"
    "&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&display=block"
)
ART_COLOURS = {"warli": "#8C3E24", "kalamkari": "#1D3550", "madhubani": "#8E1D1B", "gond": "#14271F", "phad": "#7E1F14"}


def local_fonts() -> str:
    """Keeps the two font families in dist/fonts, so that a slow connection can never change the look of a PDF."""
    folder = DIST / "fonts"
    sheet = folder / "fonts.css"
    cached_ok = False
    if sheet.exists():
        refs = re.findall(r"url\((font-\d+\.woff2)\)", sheet.read_text(encoding="utf8"))
        cached_ok = bool(refs) and all((folder / name).exists() for name in refs)
    if not cached_ok:
        folder.mkdir(parents=True, exist_ok=True)

        def load(url: str) -> bytes:
            agent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": agent}), timeout=30) as answer:
                return answer.read()

        css = load(FONTS).decode("utf8")
        for number, url in enumerate(dict.fromkeys(re.findall(r"url\((https://[^)]+)\)", css))):
            name = f"font-{number:02d}.woff2"
            (folder / name).write_bytes(load(url))
            css = css.replace(url, name)
        sheet.write_text(css, encoding="utf8")
    return "fonts/fonts.css"


def esc(text: str) -> str:
    return html.escape(text, quote=True)


# How much paper edge to cut off, as a share of the picture: left, top, right, bottom
PAPER_EDGE = {
    "images/kalamkari/kalpavriksha.jpg": (0.055, 0.03, 0.055, 0.03),
    "images/kalamkari/floral.jpg": (0.03, 0.02, 0.03, 0.02),
    "images/kalamkari/birds.jpg": (0.02, 0.025, 0.02, 0.025),
    "images/madhubani/kohbar.jpg": (0.022, 0.02, 0.022, 0.02),
    "images/madhubani/krishna.jpg": (0.018, 0.03, 0.018, 0.03),
    "images/madhubani/mayur.jpg": (0.03, 0.035, 0.03, 0.035),
    "images/madhubani/surya.jpg": (0.012, 0.012, 0.012, 0.012),
    "images/madhubani/kalpavriksha.jpg": (0.025, 0.025, 0.025, 0.025),
    "images/phad/mare.jpg": (0.012, 0.02, 0.012, 0.02),
    "images/gond/baradev.jpg": (0.02, 0.0, 0.035, 0.0),
}


def uri(path: str) -> str:
    """A light copy of a picture for the magazine. The original is never changed."""
    IMG_OUT.mkdir(parents=True, exist_ok=True)
    out = IMG_OUT / path.replace("/", "-")
    with Image.open(PUBLIC / path) as im:
        im = im.convert("RGB")
        left, top, right, bottom = PAPER_EDGE.get(path, (0, 0, 0, 0))
        w, h = im.size
        im.crop((round(w * left), round(h * top), round(w * (1 - right)), round(h * (1 - bottom)))).save(out, quality=86, optimize=True)
    return out.as_uri()


def pic(path: str, style: str = "", pos: str = "center", size: str = "cover", cls: str = "", inner: str = "", label: str = "") -> str:
    """A picture that fills its box."""
    role = f' role="img" aria-label="{esc(label)}"' if label else ""
    return (
        f'<div class="pic {cls}"{role} style="background-image:url(\'{uri(path)}\');'
        f'background-position:{pos};background-size:{size};{style}">{inner}</div>'
    )


def _apply_vertical_gradient(im: Image.Image, stops: list[tuple[float, tuple[int, int, int], float]]) -> Image.Image:
    """Alpha-composite a vertical linear gradient directly onto an RGB image.
    Each stop is (position_0_to_1, (r, g, b), alpha_0_to_1), sorted ascending.
    Baking gradients into the raster avoids PDF ShadingType 1 / FunctionType 4 / SMask
    objects that PDF.js and some print RIPs mis-render as bright pink.
    """
    w, h = im.size
    col = Image.new("RGBA", (1, h))
    pixels = []
    for y in range(h):
        t = y / max(h - 1, 1)
        if t <= stops[0][0]:
            rgb, a = stops[0][1], stops[0][2]
        elif t >= stops[-1][0]:
            rgb, a = stops[-1][1], stops[-1][2]
        else:
            for (t0, c0, a0), (t1, c1, a1) in zip(stops, stops[1:]):
                if t0 <= t <= t1:
                    f = (t - t0) / max(t1 - t0, 1e-9)
                    rgb = tuple(round(c0[i] + (c1[i] - c0[i]) * f) for i in range(3))
                    a = a0 + (a1 - a0) * f
                    break
        # Straight alpha RGBA (alpha_composite expects unpremultiplied values)
        pixels.append((rgb[0], rgb[1], rgb[2], round(a * 255)))
    col.putdata(pixels)
    overlay = col.resize((w, h), Image.NEAREST)
    return Image.alpha_composite(im.convert("RGBA"), overlay).convert("RGB")


def _cover_crop(im: Image.Image, tw: int, th: int, pos_x: float = 0.5, pos_y: float = 0.5) -> Image.Image:
    """Crop/resize an image exactly like CSS background-size: cover; background-position."""
    w, h = im.size
    scale = max(tw / w, th / h)
    sw, sh = max(tw, round(w * scale)), max(th, round(h * scale))
    im = im.resize((sw, sh), Image.LANCZOS)
    x0 = min(max(round((sw - tw) * pos_x), 0), sw - tw)
    y0 = min(max(round((sh - th) * pos_y), 0), sh - th)
    return im.crop((x0, y0, x0 + tw, y0 + th))


def pic_shaded(
    path: str,
    box_mm: tuple[float, float],
    stops: list[tuple[float, tuple[int, int, int], float]],
    name: str,
    pos: tuple[float, float] = (0.5, 0.5),
    style: str = "",
    cls: str = "",
    inner: str = "",
    label: str = "",
) -> str:
    """A photo box with its vertical gradient fade baked into the image pixels."""
    IMG_OUT.mkdir(parents=True, exist_ok=True)
    out = IMG_OUT / f"{name}.jpg"
    tw, th = round(box_mm[0] / 25.4 * 300), round(box_mm[1] / 25.4 * 300)
    with Image.open(PUBLIC / path) as im:
        im = im.convert("RGB")
        left, top, right, bottom = PAPER_EDGE.get(path, (0, 0, 0, 0))
        w, h = im.size
        im = im.crop((round(w * left), round(h * top), round(w * (1 - right)), round(h * (1 - bottom))))
        im = _cover_crop(im, tw, th, pos[0], pos[1])
        im = _apply_vertical_gradient(im, stops)
        im.save(out, quality=88, optimize=True)
    role = f' role="img" aria-label="{esc(label)}"' if label else ""
    return (
        f'<div class="pic {cls}"{role} style="background-image:url(\'{out.as_uri()}\');'
        f'background-position:center;background-size:cover;{style}">{inner}</div>'
    )


def cover_image(
    path: str,
    name: str,
    centre: float,
    shade_stops: list[tuple[float, tuple[int, int, int], float]] | None = None,
) -> str:
    """Cut the cover out of a wide picture, enlarge it for A4, and bake any dark gradient shade."""
    IMG_OUT.mkdir(parents=True, exist_ok=True)
    out = IMG_OUT / f"{name}.jpg"
    im = Image.open(PUBLIC / path).convert("RGB")
    width = round(im.height * 210 / 297)
    left = min(max(round(im.width * centre - width / 2), 0), im.width - width)
    im = im.crop((left, 0, left + width, im.height)).resize((2126, 3007), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=3, percent=80, threshold=2))
    if shade_stops:
        im = _apply_vertical_gradient(im, shade_stops)
    im.save(out, quality=88)
    return out.as_uri()


def drawing(key: str) -> str:
    """The drawing without its grey paper: clean white, cut to its frame."""
    IMG_OUT.mkdir(parents=True, exist_ok=True)
    out = IMG_OUT / f"{key}-drawing.jpg"
    im = Image.open(PUBLIC / "magazine-art" / f"{key}_canvas.jpg").convert("L")
    im = im.point(lambda v: 255 if v > 232 else round(v * 0.96))
    box = ImageOps.invert(im).point(lambda v: 255 if v > 90 else 0).getbbox()
    im = im.crop(box)
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    im.save(out, quality=80)
    return out.as_uri()


def qr(url: str, name: str) -> str:
    out_dir = DIST / "qr"
    out_dir.mkdir(parents=True, exist_ok=True)
    res = subprocess.run(["node", str(SCRIPT_DIR / "generate-qr.mjs"), url], capture_output=True, text=True, check=True)
    data = json.loads(res.stdout)
    scale = 12
    img = Image.new("RGB", (data["size"] * scale,) * 2, (255, 255, 255))
    for x, y in data["cells"]:
        img.paste((30, 27, 24), (x * scale, y * scale, (x + 1) * scale, (y + 1) * scale))
    out = out_dir / f"{name}.png"
    img.save(out)
    return out.as_uri()


def folio(number: int, text: str) -> str:
    if number % 2:
        return f'<div class="folio">{esc(text)} <b>{number}</b></div>'
    return f'<div class="folio"><b>{number}</b>{esc(text)}</div>'


def motif_list(art: dict, alt: bool = False) -> str:
    out = []
    for i, (name, path, pos, size, text) in enumerate(art["motifs"]):
        if alt and i in art.get("motifs_alt", {}):
            path, pos, size, name, text = art["motifs_alt"][i]
        out.append(
            f'<div class="motif">{pic(path, pos=pos, size="auto " + size, label=name)}'
            f'<div><h3 class="accent">{esc(name)}</h3><p class="small">{esc(text)}</p></div></div>'
        )
    return f'<div class="motifs">{"".join(out)}</div>'


def essay(art: dict) -> str:
    first, *rest = art["text"]
    return f'<div class="two"><p class="drop">{esc(first)}</p>' + "".join(f"<p>{esc(p)}</p>" for p in rest) + "</div>"


def text_colour(hex_code: str) -> str:
    r, g, b = (int(hex_code[i : i + 2], 16) for i in (1, 3, 5))
    return "#1E1B18" if 0.299 * r + 0.587 * g + 0.114 * b > 140 else "#FFFFFF"


def india_map() -> str:
    """The map of India with the five home states in the colours of their arts."""
    code = (
        "import('@svg-maps/india').then(m=>process.stdout.write(JSON.stringify("
        "{v:m.default.viewBox,l:m.default.locations.map(l=>[l.id,l.path])})))"
    )
    res = subprocess.run(["node", "-e", code], capture_output=True, text=True, check=True, cwd=ROOT / "frontend", encoding="utf8")
    data = json.loads(res.stdout)
    home = {"mh": ("#8C3E24", "Warli", 4), "ap": ("#1D3550", "Kalamkari", 6), "br": ("#C98A1B", "Madhubani", 8), "mp": ("#1F4A38", "Gond", 10), "rj": ("#A32A1B", "Phad", 12)}
    shapes = "".join(
        f'<path d="{d}" fill="{home[i][0] if i in home else "#D9CBA5"}" stroke="#F5EEDB" stroke-width="1"/>' for i, d in data["l"]
    )
    return shapes, data["v"], home


def links(sites: list) -> str:
    return " · ".join(f'<a href="https://{s}/">{esc(s.removeprefix("www."))}</a>' for s in sites)


def write(name: str, title: str, pages: list) -> Path:
    DIST.mkdir(parents=True, exist_ok=True)
    text = "".join(pages)
    if "\u2014" in text:
        raise ValueError("There is a long dash in the text")
    out = DIST / name
    out.write_text(
        f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{esc(title)}</title>'
        f'<meta name="author" content="KalāKathā"><link rel="stylesheet" href="{local_fonts()}">'
        f'<link rel="stylesheet" href="{(SCRIPT_DIR / "magazine.css").as_uri()}"></head><body>{text}</body></html>',
        encoding="utf8",
        newline="\n",
    )
    return out
