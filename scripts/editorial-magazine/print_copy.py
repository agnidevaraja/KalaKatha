"""Makes the copy for a print shop out of a finished A4 PDF.

A print shop prints on larger paper and then cuts it. So every page gets 3 mm more on each side,
which continue the picture or colour of the page. The cutting line is stored in the PDF (TrimBox).
The page itself stays exactly the same, with sharp text.
"""
import io
from pathlib import Path

import pymupdf
from PIL import Image, ImageOps

MM = 72 / 25.4
EXTRA = 3 * MM
UNDER = 1 * MM  # the extra strips also reach 1 mm under the page
HIDE = 0.4 * MM  # Chrome leaves a very thin light line at the page edge, so the strips cover it
DPI = 300


def _jpeg(picture: Image.Image) -> bytes:
    data = io.BytesIO()
    picture.save(data, "JPEG", quality=92, subsampling=0, dpi=(DPI, DPI))
    return data.getvalue()


def make_print_copy(source: Path, target: Path, title: str, pages: list[int] | None = None) -> None:
    """pages: page numbers to use, counted from 1. Without it, all pages."""
    with pymupdf.open(source) as doc, pymupdf.open() as out:
        for number, page in enumerate(doc):
            if pages and number + 1 not in pages:
                continue
            w, h = page.rect.width, page.rect.height
            pix = page.get_pixmap(dpi=DPI, alpha=False)
            inner = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
            inner = inner.crop((3, 3, inner.width - 3, inner.height - 3)).resize(inner.size, Image.LANCZOS)
            edge, under = round(EXTRA / 72 * DPI), round(UNDER / 72 * DPI)

            # The page with a mirrored edge around it
            full = Image.new("RGB", (inner.width + 2 * edge, inner.height + 2 * edge))
            wide = Image.new("RGB", (full.width, inner.height))
            wide.paste(inner, (edge, 0))
            wide.paste(ImageOps.mirror(inner.crop((0, 0, edge, inner.height))), (0, 0))
            wide.paste(ImageOps.mirror(inner.crop((inner.width - edge, 0, inner.width, inner.height))), (edge + inner.width, 0))
            full.paste(wide, (0, edge))
            full.paste(ImageOps.flip(wide.crop((0, 0, full.width, edge))), (0, 0))
            full.paste(ImageOps.flip(wide.crop((0, inner.height - edge, full.width, inner.height))), (0, edge + inner.height))

            new = out.new_page(width=w + 2 * EXTRA, height=h + 2 * EXTRA)
            W, H, d = new.rect.width, new.rect.height, EXTRA + UNDER
            s = edge + under
            for area, box in (
                ((0, 0, W, d), (0, 0, full.width, s)),
                ((0, H - d, W, H), (0, full.height - s, full.width, full.height)),
                ((0, 0, d, H), (0, 0, s, full.height)),
                ((W - d, 0, W, H), (full.width - s, 0, full.width, full.height)),
            ):
                new.insert_image(pymupdf.Rect(area), stream=_jpeg(full.crop(box)), keep_proportion=False)
            trim = pymupdf.Rect(EXTRA, EXTRA, EXTRA + w, EXTRA + h)
            hide = (HIDE, HIDE, -HIDE, -HIDE)
            new.show_pdf_page(trim + hide, doc, number, clip=page.rect + hide, keep_proportion=False)
            new.set_bleedbox(new.rect)
            new.set_trimbox(trim)
        out.set_metadata({"title": title, "author": "KalāKathā"})
        out.save(target, garbage=4, deflate=True)
