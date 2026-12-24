"""Builds the 8 pages of the Compact Version as one HTML file in dist/."""
import magazine_content as C
from magazine_layout import ART_COLOURS, cover_image, esc, essay, folio, links, motif_list, pic, qr, text_colour, write


def cover() -> str:
    return f"""<section class="page cover" id="p1">
<img src="{cover_image('images/phad/mare.jpg', 'cover-compact', .6)}" alt="Pabuji on his black mare, in the Phad style">
<div class="shade"></div>
<div class="edition"><span>Compact Version</span><span>Five living folk arts of India</span></div>
<div class="mast">KalāKathā</div>
<div class="lines"><div class="tag">{C.TAGLINE}</div><div class="cols">
<div><b>Five arts, one page each</b><span>Warli, Kalamkari, Madhubani, Gond and Phad, and the people who keep them</span></div>
<div><b>What the pictures say</b><span>A spiral, a tree, two fish, a tiger and a black mare</span></div>
<div><b>How the colours are made</b><span>From iron, stones, roots, soot and rice</span></div>
</div></div></section>"""


def welcome() -> str:
    head = "".join(f'<b style="color:#8C3E24">{t}</b>' for t in ("", "Painted on", "The tools", "The colours", "What holds them"))
    rows = ""
    for i, art in enumerate(C.ARTS):
        cells = "".join(f"<span>{esc(t)}</span>" for t in C.SHORT_COMPARE[i])
        rows += (
            f'<a class="glance" href="#p{3 + i}"><span style="background:{ART_COLOURS[art["key"]]};color:#FFF6E8;margin:-2.6mm 0 -2.6mm -15mm;padding:2.6mm 3mm 2mm 15mm">'
            f'<span class="serif" style="font-size:18pt;line-height:1.05;display:block">{esc(art["name"])}</span>{esc(art["zone"].split(" · ")[1])}<b style="display:block">Page {3 + i}</b></span>{cells}</a>'
        )
    return f"""<section class="page left warli" id="p2" style="--ground:#F5EEDB">
<style>.glance{{display:grid;grid-template-columns:42mm 1fr 1fr 1fr 1fr;gap:4mm;padding:2.6mm 0;height:25mm;border-top:.5pt solid rgba(30,27,24,.35);font-size:8.6pt;line-height:11.6pt}}</style>
{pic('panorama.jpg', 'height:66mm', '50% 40%', cls='bleed', label='Warli, Gond, Madhubani, Kalamkari and Phad side by side')}
<h2 style="font-size:40pt;margin-top:6mm">Welcome</h2>
<div class="two" style="margin-top:3.5mm"><p class="drop">{esc(C.WELCOME[0])}</p><p>{esc(C.WELCOME[1])}</p></div>
<div style="position:absolute;left:15mm;right:9mm;bottom:17mm">
<h2 style="font-size:24pt">Five Arts at a Glance</h2>
<div class="glance" style="height:auto;border:0;padding:2mm 0 1.4mm">{head}</div>{rows}</div>
{folio(2, 'Welcome')}</section>"""


def art_page(art: dict, page: int) -> str:
    key = art["key"]
    zone = f'<div class="place">{esc(art["zone"])}</div>'
    title = f'<h1 style="font-size:60pt">{esc(art["name"])}</h1><div class="sub" style="margin-top:1.5mm">{esc(art["title"])}</div>'
    where = f'<p class="small" style="margin-top:1mm">{esc(art["place"])}</p>'
    intro = f'<p class="intro" style="font-size:16pt">{esc(art["intro"])}</p>'
    caption = f'<p class="tiny" style="margin-top:1.2mm">{esc(art.get("caption2") or art["caption"])}</p>'
    hero, pos = art.get("hero2") or art["hero"], art.get("hero2_pos") or art["hero_pos"]
    text, motifs = essay(art), motif_list(art, alt=True)
    if key == "warli":
        shade = (
            '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(35,18,10,0) 30%,rgba(35,18,10,.92))"></div>'
            f'<div style="position:absolute;left:17mm;right:15mm;bottom:5mm;color:#FFF6E8">{zone}{title}{where}</div>'
        )
        body = f"""{pic(hero, 'height:119mm', '50% 45%', cls='bleed', inner=shade, label=art['caption2'])}{caption}
<div style="margin-top:3mm">{intro}</div><div class="body">{text}</div><div class="body">{motifs}</div>"""
    elif key == "gond":
        body = f"""<div style="padding-top:11mm;display:grid;grid-template-columns:88mm 1fr;gap:8mm;align-items:end"><div>{zone}{title}{where}</div><div style="color:var(--accent)">{intro}</div></div>
<div class="bleed" style="display:grid;grid-template-columns:121mm 89mm;margin-top:5mm">{pic(art['hero'], 'height:88mm', '50% 88%', label=art['caption'])}{pic('images/gond/songbirds.jpg', 'height:88mm', '50% 78%', label='Tree and songbirds')}</div>
<p class="tiny" style="margin-top:1.2mm">Left: {esc(art['caption'])}. Right: Sacred Tree and Songbirds, a painting by Durgabai Vyam</p>
<div class="body">{text}</div><div class="body">{motifs}</div>"""
    elif key == "madhubani":
        body = f"""<div style="padding-top:11mm;display:grid;grid-template-columns:1fr 72mm;gap:8mm;align-items:end"><div>{zone}<h1 style="font-size:56pt">{esc(art['name'])}</h1><div class="sub" style="margin-top:1.5mm">{esc(art['title'])}</div>{where}</div><div>{intro}</div></div>
{pic(hero, 'height:87mm;margin-top:5mm', '50% 50%', cls='bleed', label=art['caption'])}{caption}
<div class="body">{text}</div><div class="body">{motifs}</div>"""
    elif key == "kalamkari":
        body = f"""{pic(hero, 'height:88mm', '50% 22%', cls='bleed', label=art['caption'])}{caption}
<div style="display:grid;grid-template-columns:86mm 1fr;gap:8mm;margin-top:3mm;align-items:end"><div>{zone}{title}{where}</div><div style="color:var(--accent)">{intro}</div></div>
<div class="body">{text}</div><div class="body">{motifs}</div>"""
    else:
        body = f"""{pic(hero, 'height:101mm', '50% 34%', cls='bleed', label=art['caption'])}{caption}
<div style="display:grid;grid-template-columns:72mm 1fr;gap:8mm;margin-top:3mm;align-items:end"><div>{zone}{title}{where}</div><div style="color:var(--accent)">{intro}</div></div>
<div class="body">{text}</div><div class="body">{motifs}</div>"""
    strip = "".join(f'<div style="background:{h};color:{text_colour(h)}"><b>{esc(n)}</b>{esc(w)}</div>' for n, w, h in art["swatches"])
    side = "left" if page % 2 == 0 else "right"
    return f"""<section class="page {side} art {key}" id="p{page}">{body}
<div class="foot" style="position:absolute;left:var(--l);right:var(--r);bottom:26mm">
<div style="display:grid;grid-template-columns:62mm 1fr;gap:6mm;border-top:.6pt solid currentColor;padding-top:3mm"><div><h3 style="font-size:16.5pt;white-space:nowrap">How the Colours Are Made</h3><div class="sub accent" style="font-size:11.5pt">Rasāyana · Material Chemistry</div></div><p class="small">{esc(art['colours_short'])}</p></div>
<p class="tiny" style="margin-top:2.4mm">{esc(art['gi'])}</p></div>
<div style="position:absolute;left:0;right:0;bottom:17mm;height:7mm">{folio(page, art['name']).replace('class="folio"', 'class="folio" style="bottom:2mm"')}</div>
<div class="swatches" style="position:absolute;left:0;right:0;bottom:0;height:17mm">{strip}</div></section>"""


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
    pages = [cover(), welcome(), *(art_page(a, 3 + i) for i, a in enumerate(C.ARTS)), back(qr_web, qr_apk)]
    print(write("compact-version.html", "KalāKathā: Compact Version", pages))


if __name__ == "__main__":
    main()
