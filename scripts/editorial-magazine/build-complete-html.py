"""Builds the 20 pages of the Complete Edition as one HTML file in dist/."""
import magazine_content as C
from magazine_layout import ART_COLOURS, cover_image, drawing, esc, essay, folio, india_map, links, motif_list, pic, pic_shaded, qr, text_colour, write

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
<img src="{cover_image('images/kalamkari/birds.jpg', 'cover-complete', .5, COVER_SHADE)}" alt="Two peacocks in the Kalamkari style">
<div class="edition"><span>Complete Edition</span><span>Five living folk arts of India</span></div>
<div class="mast">KalāKathā</div>
<div class="lines"><div class="tag">{C.TAGLINE}</div><div class="cols">
<div><b>A black that takes 21 days</b><span>How the old colours are made from iron, stones, roots and rice</span></div>
<div><b>Songs that became pictures</b><span>Warli, Kalamkari, Madhubani, Gond and Phad, and the people who keep them</span></div>
<div><b>Take a pencil</b><span>Five drawings to finish, plus riddles, a quiz and a page of your own</span></div>
</div></div></section>"""


def welcome() -> str:
    steps = "".join(
        f'<a href="#p{page}" style="display:block"><h3 class="accent" style="font-size:19pt">{esc(name)}</h3>'
        f'<b class="small">{esc(where)}</b><p class="small">{esc(text)}</p></a>'
        for name, page, where, text in C.HOW_TO
    )
    return f"""<section class="page left warli" id="p2" style="--ground:#F5EEDB">
{pic('panorama.jpg', 'height:92mm', cls='bleed', label='Warli, Gond, Madhubani, Kalamkari and Phad side by side')}
<h2 style="font-size:44pt;margin-top:9mm">Welcome</h2>
<div class="two" style="margin-top:5mm;font-size:10.6pt;line-height:15.4pt"><p class="drop">{esc(C.WELCOME[0])}</p><p>{esc(C.WELCOME[1])}</p><p>{esc(C.WELCOME_PRINT)}</p></div>
<p class="serif" style="font-size:23pt;line-height:1.14;margin:7mm 0;font-style:italic;font-weight:500;color:var(--accent)">“{esc(C.QUOTE)}”</p>
<div class="bleed" style="position:absolute;left:15mm;right:17mm;bottom:0;height:62mm;background:var(--wash);padding:7mm 17mm 0 15mm">
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6mm">{steps}</div></div>
{folio(2, 'Welcome')}</section>"""


def contents(qr_web: str) -> str:
    shapes, view, home = india_map()
    spots = {"Warli": (128, 405), "Kalamkari": (252, 490), "Madhubani": (372, 268), "Gond": (205, 318), "Phad": (112, 238)}
    pages = {name: page for _, name, page in home.values()}
    labels = "".join(
        f'<a href="#p{pages[n]}"><text x="{x}" y="{y}" text-anchor="middle" font-family="Cormorant Garamond" font-weight="700" font-size="29" '
        f'fill="#fff" stroke="{ART_COLOURS[n.lower()]}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">{n}</text></a>'
        for n, (x, y) in spots.items()
    )

    def row(page: int, title: str, text: str) -> str:
        return (
            f'<a href="#p{page}" style="display:grid;grid-template-columns:13mm 1fr;padding:2.5mm 0;border-top:.5pt solid rgba(30,27,24,.3)">'
            f'<span class="serif accent" style="font-size:20pt;line-height:1">{page}</span><span><b style="font-size:10.4pt">{esc(title)}</b>'
            f'<span class="small" style="display:block">{esc(text)}</span></span></a>'
        )

    arts = "".join(row(4 + 2 * i, a["title"], a["zone"].split(" · ")[1] + ". Then draw: " + a["canvas_title"].split(":")[0]) for i, a in enumerate(C.ARTS))
    rest = [
        ("Look and compare", [(14, "Parallel Canvases", "All five arts side by side"), (16, "Quiz and Riddles", "The answers are on page 19")]),
        ("Your turn", [(17, "Hall of Living Perspectives", "Write your story"), (18, "Hall of Living Lineage", "Draw your own artwork")]),
        ("Find out more", [(19, "Verified Archives", "Six groups that keep the arts alive, picture credits and answers")]),
    ]
    more = "".join(
        f'<h3 style="margin:4.6mm 0 1.8mm;font-size:16pt">{esc(t)}</h3>' + "".join(row(*r) for r in rows) for t, rows in rest
    )
    return f"""<section class="page right warli" id="p3" style="--ground:#F5EEDB">
<h2 style="font-size:44pt;padding-top:13mm;width:90mm;line-height:.95">In This Magazine</h2>
<div style="width:90mm;margin-top:6mm">
<h3 style="margin:0 0 1.8mm;font-size:16pt">The five arts</h3>{arts}{more}</div>
<div style="position:absolute;right:0;top:0;bottom:0;width:94mm;background:#EBE0C2;padding:14mm 9mm 0 8mm">
<svg viewBox="{view}" style="width:100%;overflow:visible">{shapes}{labels}</svg>
<p class="small" style="margin-top:3mm">Each art belongs to a place. The coloured states are the homes of the five arts.</p>
<div style="margin-top:8mm;display:grid;grid-template-columns:27mm 1fr;gap:5mm;align-items:center"><a href="{C.SITE}"><img class="qr" src="{qr_web}" alt="QR code for the website"></a>
<div><h3>See more online</h3><p class="small">Open KalāKathā on your phone to zoom into the pictures and mix the colours.</p><p class="small"><a href="{C.SITE}"><b>{C.SITE_SHORT}</b></a></p></div></div>
{pic_shaded('images/madhubani/kalpavriksha.jpg', (94, 111), [(0.0, (20, 12, 6), 0.0), (89 / 111, (20, 12, 6), 0.0), (1.0, (20, 12, 6), 0.85)], 'complete-p3-tree', pos=(0.5, 0.60), style='position:absolute;left:0;right:0;bottom:0;height:111mm', label='A tree full of birds, in Madhubani style')}</div>
<div style="color:#fff">{folio(3, 'Contents')}</div></section>"""


def art_left(art: dict, page: int) -> str:
    key = art["key"]
    side = f"""<div class="place">{esc(art['zone'])}</div>"""
    title = f'<h1>{esc(art["name"])}</h1><div class="sub" style="margin-top:2mm">{esc(art["title"])}</div>'
    where = f'<p class="small" style="margin-top:1.5mm">{esc(art["place"])}</p>'
    gi = f'<p class="tiny" style="margin-top:5mm">{esc(art["gi"])}</p>'
    intro = f'<p class="intro">{esc(art["intro"])}</p>'
    caption = f'<p class="tiny" style="margin-top:1.6mm">{esc(art["caption"])}</p>'
    text, motifs = essay(art), motif_list(art)
    if key == "warli":  # picture on top, title on the picture
        shade = (
            f'<div style="position:absolute;left:15mm;right:17mm;bottom:6mm;color:#FFF6E8">{side}{title}{where}</div>'
        )
        body = f"""{pic_shaded(art['hero'], (210, 136), [(0.0, (60, 20, 8), 0.0), (0.35, (60, 20, 8), 0.0), (1.0, (60, 20, 8), 0.90)], 'complete-p4-warli', pos=(0.5, 0.46), style='height:136mm', cls='bleed', inner=shade, label=art['caption'])}{caption}
<div style="margin-top:4mm">{intro}</div><div style="margin-top:4.5mm">{text}</div><div style="margin-top:6mm">{motifs}</div>{gi}"""
    elif key == "kalamkari":  # colour page, picture at the foot
        body = f"""<div style="padding-top:13mm">{side}{title}{where}</div><div style="margin-top:5mm;color:var(--accent)">{intro}</div>
<div style="margin-top:5mm">{text}</div><div style="margin-top:6mm">{motifs}</div>{gi}
{pic_shaded(art['hero'], (210, 92), [(0.0, (29, 53, 80), 0.0), (68 / 92, (29, 53, 80), 0.0), (1.0, (29, 53, 80), 0.95)], 'complete-p6-kalamkari', pos=(0.5, 0.14), style='position:absolute;left:0;right:0;bottom:0;height:92mm', label=art['caption'])}"""
    elif key == "madhubani":  # picture in the middle
        body = f"""<div style="padding-top:13mm;display:grid;grid-template-columns:1fr 74mm;gap:8mm;align-items:end"><div>{side}<h1 style="font-size:58pt">{esc(art['name'])}</h1><div class="sub" style="margin-top:2mm">{esc(art['title'])}</div>{where}</div><div>{intro}</div></div>
{pic(art['hero'], 'height:100mm;margin-top:7mm', art['hero_pos'], cls='bleed', label=art['caption'])}{caption}
<div style="margin-top:4mm">{text}</div><div style="margin-top:6mm">{motifs}</div>{gi}"""
    elif key == "gond":  # the whole tall painting in the corner
        body = f"""{pic(art['hero'], 'position:absolute;right:0;top:0;width:122mm;height:160mm', '50% 80%', label=art['caption'])}
<div style="width:65mm;padding-top:20mm;height:160mm">{side}{title}{where}<div style="margin-top:8mm;color:var(--accent)">{intro}</div><p class="tiny" style="margin-top:6mm">{esc(art['caption'])}</p></div>
<div style="margin-top:7mm">{text}</div><div style="margin-top:6mm">{motifs}</div>{gi}"""
    else:  # phad: wide picture, title in the colour below
        body = f"""{pic(art['hero'], 'height:119mm', '50% 40%', cls='bleed', label=art['caption'])}
<div style="display:grid;grid-template-columns:72mm 1fr;gap:8mm;align-items:start;margin-top:6mm"><div>{side}{title}{where}</div><div style="color:var(--accent)">{intro}<p class="tiny" style="margin-top:2mm;color:var(--ink)">{esc(art['caption'])}</p></div></div>
<div style="margin-top:5mm">{text}</div><div style="margin-top:6mm">{motifs}</div>{gi}"""
    dark = ' style="color:#fff"' if key == "kalamkari" else ""
    return f'<section class="page left art {key}" id="p{page}">{body}<div{dark}>{folio(page, art["name"])}</div></section>'


def art_right(art: dict, page: int) -> str:
    colours = "".join(f'<p class="small"><b>{esc(t)}</b>{esc(x)}</p>' for t, x in art["colours"])
    steps = "".join(f'<div class="step"><i>{i}</i><p class="small">{esc(s)}</p></div>' for i, s in enumerate(art["steps"], 1))
    tests = "".join(
        f'<div style="background:{h};color:{text_colour(h)};display:grid;grid-template-columns:1fr auto;gap:1mm;align-items:center">'
        f'<span><b>{esc(n)}</b>{esc(w)}</span><span style="width:10.5mm;height:10.5mm;border-radius:50%;background:#fff;border:.6pt solid #1E1B18"></span></div>'
        for n, w, h in art["swatches"]
    )
    return f"""<section class="page right art {art['key']}" id="p{page}" style="--ground:#fff;--ink:#1E1B18">
<div class="bleed" style="background:var(--deep);color:#FFF6E8;height:43mm;padding:10mm 15mm 0 17mm;display:grid;grid-template-columns:98mm 1fr;gap:8mm">
<h2>{esc(art['canvas_title'])}</h2><p style="font-size:9.5pt;line-height:13.6pt;margin-top:1mm">{esc(art['canvas_text'])}</p></div>
<img src="{drawing(art['canvas'])}" alt="Drawing to finish: {esc(art['canvas_title'])}" style="position:absolute;top:46mm;left:9mm;width:192mm;height:138mm;object-fit:contain">
<div style="position:absolute;left:0;right:0;top:187mm;bottom:0;background:var(--wash)">
<div class="swatches" style="height:19mm">{tests}</div>
<div style="padding:5mm 15mm 0 17mm;display:grid;grid-template-columns:113mm 1fr;gap:8mm">
<div><h3 style="font-size:19pt">How the Colours Are Made</h3><div class="sub" style="font-size:11.5pt;color:var(--deep);margin-bottom:2.4mm">Rasāyana · Material Chemistry</div><div class="colour4">{colours}</div></div>
<div><h3 style="font-size:19pt">Draw It in 3 Steps</h3><div class="sub" style="font-size:11.5pt;color:var(--deep)">{esc(art['steps_title'])}</div>{steps}</div>
</div></div>
{folio(page, 'Try to match each colour in its circle')}</section>"""


def compare() -> list:
    heads = {"warli": ("images/warli/homestead.jpg", (0.5, 0.60)), "kalamkari": ("images/kalamkari/floral.jpg", (0.5, 0.5)), "madhubani": ("images/madhubani/mayur.jpg", (0.38, 0.45)), "gond": ("images/gond/mayur.jpg", (0.5, 0.88)), "phad": ("images/phad/battle.jpg", (0.5, 0.45))}
    cmp_fade = [(0.0, (10, 6, 3), 0.0), (0.40, (10, 6, 3), 0.0), (1.0, (10, 6, 3), 0.82)]

    def cells(indexes: list) -> list:
        rows = [[pic_shaded(heads[C.ARTS[i]["key"]][0], (70, 48), cmp_fade, f"complete-cmp-{C.ARTS[i]['key']}", pos=heads[C.ARTS[i]["key"]][1], inner=f'<span>{C.ARTS[i]["name"]}</span>', label=C.ARTS[i]["name"]) for i in indexes]]
        for name, texts in C.COMPARE_ROWS:
            rows.append([f'<div><b>{esc(name)}</b><p class="small">{esc(texts[i])}</p></div>' for i in indexes])
        return rows

    left = "".join("".join(r) for r in cells([0, 1, 2]))
    right_rows = cells([3, 4])
    notes = "".join(f'<h3 style="margin-top:5.5mm;color:#F2BC56">{esc(t)}</h3><p class="small" style="margin-top:1mm">{esc(x)}</p>' for t, x in C.COMPARE_NOTES)
    side = (
        '<div style="grid-column:3;grid-row:1 / 8;background:#3A1D12;color:#FBF0DC;border:0;padding:11mm 9mm 0 8mm">'
        f'<h3 style="font-size:24pt">How They Differ</h3>{notes}'
        f'<h3 style="margin-top:9mm;color:#F2BC56">{sum(len(a["swatches"]) for a in C.ARTS)} natural colours</h3><div style="margin-top:2.5mm">'
        + "".join(
            '<div style="display:grid;grid-auto-flow:column;grid-auto-columns:1fr;height:7mm;margin-top:1.2mm">'
            + "".join(f'<span style="background:{h}"></span>' for _, _, h in a["swatches"])
            + f'</div><p class="tiny">{esc(a["name"])}</p>'
            for a in C.ARTS
        )
        + "</div></div>"
    )
    right = right_rows[0][0] + right_rows[0][1] + side + "".join("".join(r) for r in right_rows[1:])
    head = 'height:44mm;background:#F5EEDB;padding-top:11mm'
    return [
        f"""<section class="page left" id="p14"><div style="{head}"><h2 style="font-size:44pt">Parallel Canvases</h2>
<p class="sub" style="font-size:14.5pt;margin-top:1.5mm">Five arts side by side. Read down for one art, or across both pages for one question.</p></div>
<div class="cmp">{left}</div>{folio(14, 'Parallel Canvases')}</section>""",
        f"""<section class="page right" id="p15"><div style="height:44mm"></div><div class="cmp">{right}</div>
<div style="position:absolute;right:0;top:0;width:70mm;height:44mm;background:#3A1D12"></div>
<div style="position:absolute;right:0;bottom:0;width:70mm;height:12mm;background:#3A1D12"></div>
<div style="position:absolute;left:0;top:0;width:140mm;height:44mm;background:#F5EEDB;padding:13mm 8mm 0 17mm"><p class="intro" style="font-size:18pt">The earth, the plants and the rituals of a place give each art its own way of speaking.</p></div>
<div style="color:#FBF0DC">{folio(15, 'Parallel Canvases')}</div></section>""",
    ]


def quiz() -> str:
    questions = ""
    for i, (art, q, options, _, _) in enumerate(C.QUIZ, 1):
        choices = "".join(f'<div style="display:grid;grid-template-columns:6.5mm 1fr;margin-top:.9mm"><b>{"ABCD"[n]}</b><span>{esc(o)}</span></div>' for n, o in enumerate(options))
        questions += f'<div style="margin-bottom:4.6mm"><b style="font-size:9.6pt;line-height:13.2pt;display:block">{i}. {esc(q)}</b><div class="small">{choices}</div></div>'
    riddles = "".join(f'<div><h3 style="color:#F2BC56;font-size:15pt">{esc(t)}</h3><p class="small" style="margin-top:1mm">{esc(x)}</p></div>' for t, x, _ in C.RIDDLES)
    questions += '<div style="display:flex;align-items:center;gap:6mm"><span style="width:24mm;height:24mm;border-radius:50%;border:1pt solid #7E1F14;flex:none"></span><div><h3 style="font-size:17pt;color:#7E1F14">My score</h3><p class="small">How many did you know, out of five?</p></div></div>'
    return f"""<section class="page left" id="p16" style="--ground:#F5EEDB">
{pic('images/madhubani/surya.jpg', 'height:56mm', '50% 38%', cls='bleed', label='The sun in Madhubani style')}
<h2 style="font-size:40pt;margin-top:7mm">What Do You Remember?</h2><p class="sub" style="font-size:13pt;margin:1.5mm 0 5mm">Circle one answer for each art. The answers are on page 19.</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 8mm">{questions}</div>
<div style="position:absolute;left:0;right:0;bottom:0;height:88mm;background:#7E1F14;color:#FBF0DC;padding:7mm 17mm 0 15mm"><h2 style="font-size:23pt">Four Riddles: Which Art Am I?</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:4mm 8mm;margin-top:4mm">{riddles}</div></div>
<div style="color:#FBF0DC">{folio(16, 'Quiz and Riddles')}</div></section>"""


def story() -> str:
    blocks = "".join(
        f'<div style="margin-top:6mm"><h3 class="accent" style="font-size:16pt">{esc(t)}</h3><p style="margin-top:.8mm">{esc(x)}</p><div class="writing">{"<div></div>" * 4}</div></div>'
        for t, x in C.STORY_PROMPTS
    )
    return f"""<section class="page right warli" id="p17">
{pic_shaded('images/warli/homestead.jpg', (210, 66), [(0.0, (60, 20, 8), 0.05), (1.0, (60, 20, 8), 0.88)], 'complete-p17-warli', pos=(0.5, 0.62), style='height:66mm', cls='bleed', label='A Warli village', inner='<div style="position:absolute;left:17mm;bottom:6mm;color:#FFF6E8"><h2 style="font-size:40pt">Hall of Living Perspectives</h2><div class="sub" style="font-size:14pt">Write your story</div></div>')}
<p style="margin-top:6mm">Art lives in the patterns we see every day, in the crafts of our families, and in stories that people share. Write yours here. If you like, share it on KalāKathā too.</p>
{blocks}
<p class="small" style="margin-top:6mm"><b>Put it online:</b> open <a href="{C.SITE}/prayoga/perspectives">KalāKathā</a>, go to Community, then Hall of Living Perspectives, and choose Share Your Story. A curator reads it first.</p>
{folio(17, 'Your story')}</section>"""


def draw_own() -> str:
    line = lambda label, w: f'<span style="display:flex;align-items:end;width:{w}"><span>{label}</span><span style="flex:1;border-bottom:.6pt solid #1E1B18;margin-left:2mm"></span></span>'
    return f"""<section class="page left" id="p18" style="--ground:#fff">
<div class="bleed" style="background:#1D3550;color:#FFF6E8;height:47mm;padding:11mm 17mm 0 15mm"><h2 style="font-size:40pt">Hall of Living Lineage</h2>
<p style="margin-top:2.5mm;font-size:9.8pt;line-height:14pt">This page is yours. Draw something of your own in the spirit of one of the five arts: the shapes of Warli, the dots of Gond, the lines of Mithila, the flowers of Kalamkari, or the borders of Phad.</p></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:53mm;background:#DFD5B6;padding:7mm 17mm 0 15mm">
<div style="display:flex;flex-wrap:wrap;gap:4.5mm 6mm;font-size:9pt">{line('Title', '92mm')}{line('Which art', '80mm')}{line('Made with', '92mm')}{line('Name and date', '80mm')}</div>
<p class="small" style="margin-top:5mm"><b>Put it online:</b> take a clear photo from above in good light. Open <a href="{C.SITE}/lineage">KalāKathā</a>, go to Community, then Hall of Living Lineage, and choose Share Your Artwork. You can mark your motifs and add your colours.</p></div>
{folio(18, 'Your artwork')}</section>"""


def archives() -> str:
    groups = "".join(
        f'<div><h3 style="font-size:15.5pt;margin-bottom:.8mm" class="accent">{esc(n)}</h3><b class="small" style="display:block">{esc(p)} · {esc(f)}</b><p class="small">{esc(t)}</p>' + (f'<p class="small"><b>{links(l)}</b></p>' if l else '') + '</div>'
        for n, p, f, t, l in C.ARCHIVES
    )
    used = ["images/warli/celestial.jpg", "images/gond/baradev.jpg", "images/gond/mahua.jpg", "images/gond/mayur.jpg", "images/gond/songbirds.jpg", "map"]
    credits = ". ".join(C.CREDITS[u] for u in used)
    answers = " ".join(f'<b>{i}. {"ABCD"[a]}</b> {esc(why)}' for i, (_, _, _, a, why) in enumerate(C.QUIZ, 1))
    riddles = " ".join(f"<b>{esc(t)}:</b> {esc(a)}" for t, _, a in C.RIDDLES)
    return f"""<section class="page right warli" id="p19" style="--ground:#F5EEDB">
<h2 style="font-size:40pt;padding-top:13mm">Verified Archives</h2><p class="intro" style="font-size:15pt;margin-top:2mm">The best way to support an art is to respect the people it belongs to, and to learn and buy from them directly.</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:7mm 9mm;margin-top:7mm">{groups}</div>
<div class="tiny" style="position:absolute;left:0;right:0;bottom:55mm;height:52mm;background:#1D3550;color:#F6EFE1;padding:6mm 15mm 0 17mm;display:grid;grid-template-columns:1fr 1fr 1fr;gap:7mm">
<div><h3 style="margin-bottom:1mm">With thanks to</h3>{esc(C.THANKS)}</div><div><h3 style="margin-bottom:1mm">Where the facts come from</h3>{esc(C.SOURCES)}</div>
<div><h3 style="margin-bottom:1mm">Picture credits</h3>{esc(credits)}. {esc(C.CREDIT_NOTE)}</div></div>
<div class="tiny" style="position:absolute;left:0;right:0;bottom:0;height:55mm;background:var(--wash)">
<div style="transform:rotate(180deg);position:absolute;left:17mm;right:15mm;top:5mm;height:36mm;display:grid;grid-template-columns:1fr 1fr;gap:8mm"><div><h3>Answers to the quiz</h3>{answers}</div><div><h3>Answers to the riddles</h3>{riddles}</div></div></div>
{folio(19, 'Turn the page round for the answers')}</section>"""


def back(qr_web: str, qr_apk: str) -> str:
    return f"""<section class="page left" id="p20" style="--ground:#17130F;--ink:#FBF0DC">
{pic('images/madhubani/krishna.jpg', 'height:158mm', '50% 50%', cls='bleed', label='Krishna and Radha under a tree, in Madhubani style')}
<h2 style="font-size:52pt;margin-top:12mm">KalāKathā</h2><p class="serif" style="font-size:24pt;line-height:1.15;font-style:italic;font-weight:500;margin-top:1mm">{esc(C.TAGLINE)}</p>
<div style="position:absolute;left:15mm;right:17mm;bottom:15mm">
<div style="display:grid;grid-template-columns:27mm 1fr 27mm 1fr;gap:5mm;align-items:center">
<a href="{C.SITE}"><img class="qr" src="{qr_web}" alt="QR code for the website"></a><div><h3 style="font-size:17pt">Visit KalāKathā</h3><p class="small"><a href="{C.SITE}">{C.SITE_SHORT}</a></p></div>
<a href="{C.APK}"><img class="qr" src="{qr_apk}" alt="QR code for the Android app"></a><div><h3 style="font-size:17pt">Get the Android app</h3><p class="small">Scan to download</p></div></div>
<div style="display:grid;grid-template-columns:1fr auto;gap:12mm;align-items:end;margin-top:8mm;padding-top:5mm;border-top:.5pt solid rgba(251,240,220,.45)"><p class="small">{esc(C.FEEDBACK)}</p><p class="small" style="white-space:nowrap">© 2026 KalāKathā</p></div>
</div></section>"""


def main() -> None:
    qr_web, qr_apk = qr(C.SITE, "qr_web"), qr(C.APK, "qr_apk")
    pages = [cover(), welcome(), contents(qr_web)]
    for i, art in enumerate(C.ARTS):
        pages += [art_left(art, 4 + 2 * i), art_right(art, 5 + 2 * i)]
    pages += [*compare(), quiz(), story(), draw_own(), archives(), back(qr_web, qr_apk)]
    print(write("complete-edition.html", "KalāKathā: Complete Edition", pages))


if __name__ == "__main__":
    main()
