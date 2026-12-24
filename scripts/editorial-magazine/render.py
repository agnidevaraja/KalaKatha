"""Makes both magazines: the HTML, the PDFs for download, the copies for a print shop, the page pictures for the
reader, and the texts for Ask AI.

Needs Python with pymupdf and pillow, Node, and Google Chrome.
Run: python render.py            (everything)
     python render.py --check    (writes to dist/ only, the website files stay as they are)
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import pymupdf
from PIL import Image

from print_copy import make_print_copy

SCRIPT_DIR = Path(__file__).resolve().parent
PUBLIC = SCRIPT_DIR.parents[1] / "frontend" / "public"
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
EDITIONS = [
    ("build-complete-html.py", "complete-edition", "KalaKatha_Complete_Edition.pdf", "complete", 20),
    ("build-compact-html.py", "compact-version", "KalaKatha_Compact_Version.pdf", "compact", 8),
]
# Files for the print shop: name, title, normal PDF, page numbers (None: all).
# The same names are in frontend/src/data/printSettings.ts
COVER = [1, 2, 19, 20]
PRINT_COPIES = [
    ("KalaKatha_20_Pages_Low_Cost_PRINT.pdf", "KalāKathā, 20 pages, low cost", "KalaKatha_Complete_Edition.pdf", None),
    ("KalaKatha_20_Pages_Better_Cover_COVER_PRINT.pdf", "KalāKathā, 20 pages, cover (pages 1, 2, 19, 20)", "KalaKatha_Complete_Edition.pdf", COVER),
    ("KalaKatha_20_Pages_Better_Cover_INSIDE_PRINT.pdf", "KalāKathā, 20 pages, inside (pages 3 to 18)", "KalaKatha_Complete_Edition.pdf", list(range(3, 19))),
    ("KalaKatha_8_Pages_Low_Cost_PRINT.pdf", "KalāKathā, 8 pages, low cost", "KalaKatha_Compact_Version.pdf", None),
    ("KalaKatha_8_Pages_Better_Cover_COVER_PRINT.pdf", "KalāKathā, 8 pages, cover (pages 1, 2, 7, 8)", "KalaKatha_Compact_Version.pdf", [1, 2, 7, 8]),
    ("KalaKatha_8_Pages_Better_Cover_INSIDE_PRINT.pdf", "KalāKathā, 8 pages, inside (pages 3 to 6)", "KalaKatha_Compact_Version.pdf", [3, 4, 5, 6]),
]


def main() -> None:
    check = "--check" in sys.argv
    if not check:
        subprocess.run([sys.executable, str(SCRIPT_DIR / "export_text.py")], check=True)
    for script, name, pdf_name, folder, count in EDITIONS:
        subprocess.run([sys.executable, str(SCRIPT_DIR / script)], check=True)
        html = SCRIPT_DIR / "dist" / f"{name}.html"
        pdf = (SCRIPT_DIR / "dist" if check else PUBLIC / "magazines") / pdf_name
        # Chrome says nothing when it cannot write the file, so an old PDF must not stay behind
        pdf.unlink(missing_ok=True)
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
            subprocess.run(
                [
                    str(CHROME), "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                    "--allow-file-access-from-files", "--generate-pdf-document-outline",
                    f"--user-data-dir={profile}", "--virtual-time-budget=15000",
                    f"--print-to-pdf={pdf}", html.as_uri(),
                ],
                check=True, capture_output=True,
            )
        with pymupdf.open(pdf) as doc:
            if len(doc) != count:
                raise RuntimeError(f"{pdf_name} has {len(doc)} pages, but it should have {count}")
            # Chrome stores the two magazine fonts without a name. A name means that a font of the computer was used
            others = {font[3] for page in doc for font in page.get_fonts() if font[3]}
            if others:
                raise RuntimeError(f"{pdf_name} uses the wrong fonts: {', '.join(sorted(others))}. Delete dist/fonts and run render.py again")
            if not check:
                for i, page in enumerate(doc, 1):
                    pix = page.get_pixmap(matrix=pymupdf.Matrix(1240 / page.rect.width, 1754 / page.rect.height), alpha=False)
                    picture = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
                    picture.save(PUBLIC / "magazine-pages" / folder / f"page-{i:02d}.webp", quality=84, method=5)
        print(f"{pdf_name}: {count} pages, {pdf.stat().st_size // 1024} KB")

    if not check:
        folder = PUBLIC / "magazines"
        for file, title, source, pages in PRINT_COPIES:
            make_print_copy(folder / source, folder / file, title, pages)
            print(f"{file}: {(folder / file).stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
