"""Builds the 8 pages of the Compact Version as one HTML file in dist/."""
import magazine_content as C
from magazine_layout import ART_COLOURS, cover_image, drawing, esc, essay, folio, links, motif_list, pic, pic_shaded, qr, text_colour, write

COVER_SHADE = [
    (0.0, (20, 12, 6), 0.82),
    (48 / 297, (20, 12, 6), 0.50),
    (84 / 297, (20, 12, 6), 0.0),
    (176 / 297, (20, 12, 6), 0.0),
    (226 / 297, (20, 12, 6), 0.72),
    (1.0, (20, 12, 6), 0.93),
]


def cover() -> str:
    return f"""<section class="page cover" id="p1">
<img src="{cover_image('images/phad/mare.jpg', 'cover-compact', .6, COVER_SHADE)}" alt="Pabuji on his black mare, in the Phad style">
<div class="edition"><span>Compact Version</span><span>Five living folk arts of India</span></div>
<div class="mast">KalāKathā</div>
<div class="lines"><div class="tag">{C.TAGLINE}</div><div class="cols">
<div><b>What the pictures say</b><span>Warli, Kalamkari, Madhubani, Gond and Phad, and the people who keep them</span></div>
<div><b>How the colours are made</b><span>From iron, stones, roots, soot and rice</span></div>
<div><b>Take a pencil</b><span>Finish the Tarpa dance, test natural colours, and write your own story</span></div>
</div></div></section>"""


def welcome() -> str:
    head = "".join(f'<b style="color:#8C3E24">{t}</b>' for t in ("", "Painted on", "The tools", "The colours", "What holds them"))
    rows = ""
    for key in C.COMPACT_ORDER:
        i = [a["key"] for a in C.ARTS].index(key)
        art, page = C.ARTS[i], C.COMPACT_PAGE[key]
        cells = "".join(f"<span>{esc(t)}</span>" for t in C.SHORT_COMPARE[i])
        rows += (
            f'<a class="glance" href="#p{page}"><span style="background:{ART_COLOURS[art["key"]]};color:#FFF6E8;margin:-2.6mm 0 -2.6mm -15mm;padding:2.6mm 3mm 2mm 15mm">'
            f'<span class="serif" style="font-size:18pt;line-height:1.05;display:block">{esc(art["name"])}</span>{esc(art["zone"].split(" · ")[1])}<b style="display:block">Page {page}</b></span>{cells}</a>'
        )
    return f"""<section class="page left warli" id="p2" style="--ground:#F5EEDB">
<style>.glance{{display:grid;grid-template-columns:42mm 1fr 1fr 1fr 1fr;gap:4mm;padding:2.6mm 0;height:25mm;border-top:.5pt solid rgba(30,27,24,.35);font-size:8.6pt;line-height:11.6pt}}</style>
{pic('panorama.jpg', 'height:66mm', '50% 40%', cls='bleed', label='Warli, Gond, Madhubani, Kalamkari and Phad side by side')}
<h2 style="font-size:40pt;margin-top:6mm">Welcome</h2>
<div class="two" style="margin-top:3.5mm"><p class="drop">{esc(C.WELCOME[0])}</p><p>{esc(C.WELCOME[1])}</p></div>
<div style="position:absolute;left:15mm;right:9mm;bottom:17mm">
<div style="display:flex;justify-content:space-between;align-items:baseline;margin-right:8mm"><h2 style="font-size:24pt">Five Arts at a Glance</h2><a class="intro accent" style="font-size:14pt;font-style:italic" href="#p{C.COMPACT_DRAW_PAGE}">Take a pencil: page {C.COMPACT_DRAW_PAGE} is yours</a></div>
<div class="glance" style="height:auto;border:0;padding:2mm 0 1.4mm">{head}</div>{rows}</div>
{folio(2, 'Welcome')}</section>"""


def art_page(art: dict, page: int) -> str:
    key = art["key"]
    zone = f'<div class="place">{esc(art["zone"])}</div>'
    title = f'<h1 style="font-size:60pt">{esc(art["name"])}</h1><div class="sub" style="margin-top:1.5mm">{esc(art["title"])}</div>'
    where = f'<p class="small" style="margin-top:1mm">{esc(art["place"])}</p>'
    intro = f'<p class="intro" style="font-size:16pt">{esc(art["intro"])}</p>'
    caption = f'<p class="tiny" style="margin-top:1.2mm">{esc(art.get("caption2") or art["caption"])}</p>'
    hero = art.get("hero2") or art["hero"]
    text, motifs = essay(art), motif_list(art, alt=True)
    if key == "warli":
        shade = (
            f'<div style="position:absolute;left:17mm;right:15mm;bottom:5mm;color:#FFF6E8">{zone}{title}{where}</div>'
        )
        body = f"""{pic_shaded(hero, (210, 119), [(0.0, (35, 18, 10), 0.0), (0.30, (35, 18, 10), 0.0), (1.0, (35, 18, 10), 0.92)], 'compact-p3-warli', pos=(0.5, 0.45), style='height:119mm', cls='bleed', inner=shade, label=art['caption2'])}{caption}
<div style="margin-top:3mm">{intro}</div><div class="body">{text}</div><div class="body">{motifs}</div>"""
    elif key == "gond":
        body = f"""<div style="padding-top:11mm;display:grid;grid-template-columns:88mm 1fr;gap:8mm;align-items:end"><div>{zone}{title}{where}</div><div style="color:var(--accent)">{intro}</div></div>
<div class="bleed" style="display:grid;grid-template-columns:121mm 89mm;margin-top:5mm">{pic(art['hero'], 'height:88mm', '50% 88%', label=art['caption'])}{pic('images/gond/songbirds.jpg', 'height:88mm', '50% 78%', label='Tree and songbirds')}</div>
<p class="tiny" style="margin-top:1.2mm">Left: {esc(art['caption'])}. Right: Sacred Tree and Songbirds, a painting by Durgabai Vyam</p>
<div class="body">{text}</div><div class="body">{motifs}</div>"""
    else:  # madhubani
        body = f"""<div style="padding-top:11mm;display:grid;grid-template-columns:1fr 72mm;gap:8mm;align-items:end"><div>{zone}<h1 style="font-size:56pt">{esc(art['name'])}</h1><div class="sub" style="margin-top:1.5mm">{esc(art['title'])}</div>{where}</div><div>{intro}</div></div>
{pic(hero, 'height:87mm;margin-top:5mm', '50% 50%', cls='bleed', label=art['caption'])}{caption}
<div class="body">{text}</div><div class="body">{motifs}</div>"""
    strip = "".join(
        f'<div style="background:{h};color:{text_colour(h)};display:grid;grid-template-columns:1fr auto;gap:1mm;align-items:center;padding-top:.8mm;padding-bottom:5mm">'
        f'<span><b>{esc(n)}</b>{esc(w)}</span><span style="width:10mm;height:10mm;border-radius:50%;background:#fff;border:.6pt solid #1E1B18"></span></div>'
        for n, w, h in art["swatches"]
    )
    side = "left" if page % 2 == 0 else "right"
    return f"""<section class="page {side} art {key}" id="p{page}">{body}
<div class="foot" style="position:absolute;left:var(--l);right:var(--r);bottom:26mm">
<div style="display:grid;grid-template-columns:62mm 1fr;gap:6mm;border-top:.6pt solid currentColor;padding-top:3mm"><div><h3 style="font-size:16.5pt;white-space:nowrap">How the Colours Are Made</h3><div class="sub accent" style="font-size:11.5pt">Rasāyana · Material Chemistry</div></div><p class="small">{esc(art['colours_short'])}</p></div>
<p class="tiny" style="margin-top:2.4mm">{esc(art['gi'])}</p></div>
<div style="position:absolute;left:0;right:0;bottom:17mm;height:7mm">{folio(page, 'Match each colour in its circle').replace('class="folio"', 'class="folio" style="bottom:2mm"')}</div>
<div class="swatches" style="position:absolute;left:0;right:0;bottom:0;height:17mm">{strip}</div></section>"""


def hands_on() -> str:
    """Page 4: a drawing to finish and a story to write."""
    art, page = C.ARTS[0], C.COMPACT_DRAW_PAGE
    steps = "".join(f'<div class="step"><i>{i}</i><p class="small">{esc(t)}</p></div>' for i, t in enumerate(art["steps"], 1))
    title, prompt = C.COMPACT_STORY
    return f"""<section class="page left art warli" id="p{page}" style="--ground:#fff;--ink:#1E1B18">
<div class="bleed" style="background:var(--deep);color:#FFF6E8;height:41mm;padding:9mm 17mm 0 15mm;display:grid;grid-template-columns:92mm 1fr;gap:8mm">
<div><div class="place">Your turn</div><h2>{esc(art['canvas_title'])}</h2></div><p style="font-size:9.5pt;line-height:13.6pt;margin-top:1mm">{esc(art['canvas_text'])}</p></div>
<img src="{drawing(art['canvas'])}" alt="Drawing to finish: {esc(art['canvas_title'])}" style="position:absolute;top:44mm;left:9mm;width:192mm;height:140mm;object-fit:contain">
<div style="position:absolute;left:0;right:0;top:188mm;bottom:0;background:var(--wash);padding:6mm 17mm 0 15mm">
<div style="display:grid;grid-template-columns:66mm 1fr;gap:11mm">
<div><h3 style="font-size:19pt">Draw It in 3 Steps</h3><div class="sub" style="font-size:11.5pt;color:var(--deep)">{esc(art['steps_title'])}</div>{steps}</div>
<div><h3 style="font-size:19pt">{esc(title)}</h3><p class="small" style="margin-top:1mm">{esc(prompt)}</p><div class="writing">{"<div></div>" * 5}</div></div></div>
<p class="small" style="margin-top:5mm"><b>Put them online:</b> open <a href="{C.SITE}">KalāKathā</a> and go to Community. Share your drawing in the Hall of Living Lineage and your story in the Hall of Living Perspectives.</p></div>
{folio(page, 'Your turn')}</section>"""


def cloth_stories() -> str:
    """Page 7: Kalamkari and Phad, the two arts that tell long stories on cloth."""
    page = C.COMPACT_PAGE["phad"]
    halves = ""
    for key, pos, size in (("kalamkari", "50% 60%", "auto 108%"), ("phad", "58% 40%", "cover")):
        art = next(a for a in C.ARTS if a["key"] == key)
        text, motif, motif_text = C.CLOTH_TEXTS[key]
        picture_first = key == "kalamkari"
        strip = "".join(f'<div style="background:{h};color:{text_colour(h)}"><b>{esc(n)}</b>{esc(w)}</div>' for n, w, h in art["swatches"])
        picture = pic(art["hero"], "height:100%", pos, size, label=art["caption"])
        words = f"""<div style="padding:{'8mm 15mm 0 9mm' if picture_first else '7mm 9mm 0 17mm'}"><div class="place">{esc(art['zone'])}</div>
<h1 style="font-size:44pt">{esc(art['name'])}</h1><p class="intro" style="font-size:13.5pt;margin-top:2mm;color:var(--accent)">{esc(art['intro'])}</p>
<p class="small" style="margin-top:2.4mm">{esc(text)}</p>
<p class="small" style="margin-top:2mm"><b class="accent">{esc(motif)}:</b> {esc(motif_text)}</p>
<h3 class="accent" style="font-size:13pt;margin-top:2.6mm">How the Colours Are Made <span class="sub" style="font-size:10.5pt">Rasāyana · Material Chemistry</span></h3>
<p class="small" style="margin-top:.6mm">{esc(art['colours_short'])}</p><p class="tiny" style="margin-top:1.8mm">{esc(art['gi'])}</p></div>"""
        columns = "76mm 134mm" if picture_first else "134mm 76mm"
        rows = "135.5mm 13mm" if picture_first else "132mm 16.5mm"
        halves += f"""<div class="{key}" style="background:var(--ground);color:var(--ink);height:148.5mm;display:grid;grid-template-columns:{columns};grid-template-rows:{rows}">
{picture + words if picture_first else words + picture}<div class="swatches" style="grid-column:1 / 3">{strip}</div></div>"""
    return f"""<section class="page phad" id="p{page}">{halves}
<div class="right" style="padding:0"><div class="folio" style="bottom:20mm;right:auto;left:17mm"><b style="margin:0 2.5mm 0 0">{page}</b>Stories on cloth</div></div></section>"""


def back(qr_web: str, qr_apk: str) -> str:
    groups = "".join(f'<div><b style="display:block">{esc(n)}</b>{esc(p)}<br><b style="color:#E9B872">{links([s]) if s else ''}</b></div>' for n, p, s in C.SHORT_ARCHIVES)
    used = ["images/warli/tarpa.jpg", "images/gond/baradev.jpg", "images/gond/songbirds.jpg", "images/gond/mahua.jpg", "images/gond/mayur.jpg"]
    credits = ". ".join(C.CREDITS[u] for u in used)
    return f"""<section class="page left" id="p8" style="--ground:#17130F;--ink:#FBF0DC">
{pic('images/madhubani/kalpavriksha.jpg', 'height:126mm', '50% 45%', cls='bleed', label='A tree full of birds, in Madhubani style')}
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8mm;align-items:end;margin-top:7mm"><div><h2 style="font-size:40pt">KalāKathā</h2><p class="serif" style="font-size:16pt;font-style:italic;font-weight:500">{esc(C.TAGLINE)}</p></div><p class="small">{esc(C.FEEDBACK)}</p></div>
<h3 style="font-size:19pt;margin-top:7mm">Verified Archives</h3><div class="small" style="display:grid;grid-template-columns:repeat(3,1fr);gap:3.6mm 6mm;margin-top:2.4mm">{groups}</div>
<div class="tiny" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6mm;margin-top:6mm;padding-top:4mm;border-top:.5pt solid rgba(251,240,220,.45)"><p><b>With thanks to</b><br>{esc(C.THANKS)}</p><p><b>Where the facts come from</b><br>{esc(C.SOURCES)}</p><p><b>Picture credits</b><br>{esc(credits)}. All from Wikimedia Commons. Some pictures are cropped.</p></div>
<div style="position:absolute;left:15mm;right:17mm;bottom:11mm;display:grid;grid-template-columns:27mm 1fr 27mm 1fr auto;gap:5mm;align-items:center">
<a href="{C.SITE}"><img class="qr" src="{qr_web}" alt="QR code for the website"></a><div><h3>Visit KalāKathā</h3><p class="small"><a href="{C.SITE}">{C.SITE_SHORT}</a></p></div>
<a href="{C.APK}"><img class="qr" src="{qr_apk}" alt="QR code for the Android app"></a><div><h3>Get the Android app</h3><p class="small">Scan to download</p></div><p class="small" style="align-self:end;white-space:nowrap">© 2026 KalāKathā</p></div>
</section>"""


def main() -> None:
    qr_web, qr_apk = qr(C.SITE, "qr_web"), qr(C.APK, "qr_apk")
    art = {a["key"]: a for a in C.ARTS}
    pages = [cover(), welcome(), art_page(art["warli"], 3), hands_on(), art_page(art["madhubani"], 5), art_page(art["gond"], 6), cloth_stories(), back(qr_web, qr_apk)]
    print(write("compact-version.html", "KalāKathā: Compact Version", pages))


if __name__ == "__main__":
    main()
