"""Makes both magazines: the HTML, the PDFs for download, the copies for a print shop, the page pictures for the
reader, and the texts for Ask AI.

Needs Python with pymupdf and pillow, Node (with frontend/node_modules installed for qrcode.react,
react, react-dom and @svg-maps/india), and Google Chrome (or CHROME_PATH env var).
Run: python render.py            (everything)
     python render.py --check    (writes to dist/ only, the website files stay as they are)
"""
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import pymupdf
from PIL import Image

from print_copy import make_print_copy

SCRIPT_DIR = Path(__file__).resolve().parent
DIST = SCRIPT_DIR / "dist"
PUBLIC = SCRIPT_DIR.parents[1] / "frontend" / "public"
DEFAULT_WINDOWS_CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")


def find_chrome() -> Path:
    env_path = os.environ.get("CHROME_PATH")
    if env_path and Path(env_path).exists():
        return Path(env_path)
    for name in ("google-chrome", "chromium", "chromium-browser", "chrome"):
        found = shutil.which(name)
        if found:
            return Path(found)
    if DEFAULT_WINDOWS_CHROME.exists():
        return DEFAULT_WINDOWS_CHROME
    raise FileNotFoundError("Google Chrome not found. Set CHROME_PATH or install Chrome.")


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
    chrome = find_chrome()
    DIST.mkdir(parents=True, exist_ok=True)
    mag_dir = PUBLIC / "magazines"
    if not check:
        mag_dir.mkdir(parents=True, exist_ok=True)

    built_pdfs: list[tuple[str, Path, str, int]] = []
    for script, name, pdf_name, folder, count in EDITIONS:
        subprocess.run([sys.executable, str(SCRIPT_DIR / script)], check=True)
        html = DIST / f"{name}.html"
        tmp_pdf = DIST / f".tmp-{pdf_name}"
        tmp_pdf.unlink(missing_ok=True)
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
            subprocess.run(
                [
                    str(chrome), "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                    "--allow-file-access-from-files", "--generate-pdf-document-outline",
                    f"--user-data-dir={profile}", "--virtual-time-budget=15000",
                    f"--print-to-pdf={tmp_pdf}", html.as_uri(),
                ],
                check=True, capture_output=True,
            )
        if not tmp_pdf.exists():
            raise RuntimeError(f"Chrome did not write {tmp_pdf}")
        with pymupdf.open(tmp_pdf) as doc:
            if len(doc) != count:
                raise RuntimeError(f"{pdf_name} has {len(doc)} pages, but it should have {count}")
            # Chrome stores the two magazine fonts without a name. A name means that a font of the computer was used
            others = {font[3] for page in doc for font in page.get_fonts() if font[3]}
            if others:
                raise RuntimeError(f"{pdf_name} uses the wrong fonts: {', '.join(sorted(others))}. Delete dist/fonts and run render.py again")
            if not check:
                pages_dir = PUBLIC / "magazine-pages" / folder
                pages_dir.mkdir(parents=True, exist_ok=True)
                for i, page in enumerate(doc, 1):
                    pix = page.get_pixmap(matrix=pymupdf.Matrix(1240 / page.rect.width, 1754 / page.rect.height), alpha=False)
                    picture = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
                    picture.save(pages_dir / f"page-{i:02d}.webp", quality=84, method=5)
        target = (DIST if check else mag_dir) / pdf_name
        os.replace(tmp_pdf, target)
        built_pdfs.append((pdf_name, target, folder, count))
        print(f"{pdf_name}: {count} pages, {target.stat().st_size // 1024} KB")

    if not check:
        for file, title, source, pages in PRINT_COPIES:
            tmp_print = DIST / f".tmp-{file}"
            tmp_print.unlink(missing_ok=True)
            make_print_copy(mag_dir / source, tmp_print, title, pages)
            expected = len(pages) if pages is not None else next(c for n, _, _, c in built_pdfs if n == source)
            with pymupdf.open(tmp_print) as doc:
                if len(doc) != expected:
                    raise RuntimeError(f"{file} has {len(doc)} pages, expected {expected}")
            target = mag_dir / file
            os.replace(tmp_print, target)
            print(f"{file}: {target.stat().st_size // 1024} KB")
        # Export Ask AI magazine text only after all PDFs validate cleanly.
        subprocess.run([sys.executable, str(SCRIPT_DIR / "export_text.py")], check=True)


if __name__ == "__main__":
    main()
