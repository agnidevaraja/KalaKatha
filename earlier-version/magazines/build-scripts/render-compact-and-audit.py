import subprocess
import sys
from pathlib import Path
import pymupdf
from PIL import Image

ROOT = Path(r"c:\LocalDevolopment\KalaKatha")
SCRIPT_DIR = ROOT / "scripts" / "editorial-magazine"
HTML_PATH = SCRIPT_DIR / "dist" / "compact-version.html"
OUT_DIR = ROOT / "frontend" / "public" / "magazines"
PDF_OUT = OUT_DIR / "KalaKatha_Compact_Version.pdf"
THUMBS_DIR = SCRIPT_DIR / "audit-thumbs-compact"
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    THUMBS_DIR.mkdir(parents=True, exist_ok=True)

    subprocess.run([sys.executable, str(SCRIPT_DIR / "build-compact-html.py")], check=True)

    if PDF_OUT.exists():
        PDF_OUT.unlink()

    cmd = [
        str(CHROME),
        "--headless=new",
        "--disable-gpu",
        "--no-pdf-header-footer",
        "--allow-file-access-from-files",
        "--virtual-time-budget=12000",
        f"--print-to-pdf={PDF_OUT}",
        HTML_PATH.resolve().as_uri(),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if not PDF_OUT.exists():
        print("STDERR:", res.stderr)
        raise RuntimeError(f"Headless Chrome failed to write PDF (exit {res.returncode})")

    doc = pymupdf.open(str(PDF_OUT))
    print(f"COMPACT_PDF_PATH={PDF_OUT}")
    print(f"COMPACT_PDF_BYTES={PDF_OUT.stat().st_size}")
    print(f"COMPACT_PAGE_COUNT={len(doc)}")

    for i, page in enumerate(doc, start=1):
        w_mm = page.rect.width * 25.4 / 72.0
        h_mm = page.rect.height * 25.4 / 72.0
        imgs = page.get_images(full=True)
        print(f"Compact Page {i:02d}: {w_mm:.1f}mm x {h_mm:.1f}mm | images={len(imgs)}")

    def page_to_pil(idx_0: int, dpi: int = 125) -> Image.Image:
        pix = doc[idx_0].get_pixmap(dpi=dpi, alpha=False)
        return Image.frombytes("RGB", [pix.width, pix.height], pix.samples)

    page_to_pil(0, dpi=135).save(THUMBS_DIR / "p01_cover.png")
    if len(doc) >= 8:
        page_to_pil(7, dpi=135).save(THUMBS_DIR / "p08_back.png")

    for l_idx, r_idx in [(1, 2), (3, 4), (5, 6)]:
        if r_idx < len(doc):
            im_l = page_to_pil(l_idx, dpi=120)
            im_r = page_to_pil(r_idx, dpi=120)
            gap = 12
            combo = Image.new(
                "RGB",
                (im_l.width + im_r.width + gap, max(im_l.height, im_r.height)),
                (42, 38, 34),
            )
            combo.paste(im_l, (0, 0))
            combo.paste(im_r, (im_l.width + gap, 0))
            combo.save(THUMBS_DIR / f"spread_p{l_idx+1:02d}_p{r_idx+1:02d}.png")

    print(f"COMPACT_THUMBS_WRITTEN={len(list(THUMBS_DIR.glob('*.png')))}")


if __name__ == "__main__":
    main()
