import html
import json
import re
import subprocess
from pathlib import Path
from PIL import Image

ROOT = Path(r"c:\LocalDevolopment\KalaKatha")
SCRIPT_DIR = ROOT / "scripts" / "editorial-magazine"
DIST_DIR = SCRIPT_DIR / "dist"
ASSETS_DIR = DIST_DIR / "qr"
PUBLIC_DIR = ROOT / "frontend" / "public"


def make_qr_png(url: str, out_path: Path, scale: int = 12) -> Path:
    ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    res = subprocess.run(
        ["node", str(SCRIPT_DIR / "generate-qr.mjs"), url],
        capture_output=True,
        text=True,
        check=True,
    )
    payload = json.loads(res.stdout)
    n = payload["size"]
    img = Image.new("RGB", (n * scale, n * scale), (255, 255, 255))
    px = img.load()
    fg = (30, 27, 24)
    for x, y in payload["cells"]:
        for dy in range(scale):
            for dx in range(scale):
                px[x * scale + dx, y * scale + dy] = fg
    img.save(out_path, format="PNG")
    return out_path


def img_uri(rel_from_public: str) -> str:
    p = (PUBLIC_DIR / rel_from_public).resolve()
    if not p.exists():
        raise FileNotFoundError(f"Missing required asset: {p}")
    return p.as_uri()


def esc(text: str) -> str:
    if "\u2014" in text:
        raise ValueError(f"Em-dash found in copy: {text[:80]}")
    return html.escape(text, quote=True)


def build_html() -> Path:
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    qr_web = make_qr_png("https://kalaa-kathaa.vercel.app", ASSETS_DIR / "qr_web.png").as_uri()
    qr_apk = make_qr_png(
        "https://kalaa-kathaa.vercel.app/kala-katha.apk", ASSETS_DIR / "qr_apk.png"
    ).as_uri()

    css_uri = (SCRIPT_DIR / "editorial-compact.css").resolve().as_uri()

    region_index = [
        ("West · Maharashtra", "Warli Tribal Art", "White rice paste and babool gum geometry on geru clay walls", "P. 03"),
        ("South · Andhra Pradesh", "Srikalahasti & Machilipatnam Kalamkari", "21-wash river cotton with buffalo milk, myrobalan, and iron ink", "P. 04"),
        ("East · Bihar", "Madhubani (Mithila) Painting", "Matrilineal Bharni fills and Kachni crosshatching with neem gum", "P. 05"),
        ("Central · Madhya Pradesh", "Pardhan Gond Tribal Art", "Jangarh Kalam dot-and-dash infills translating Bana fiddle songs", "P. 06"),
        ("North · Rajasthan", "Phad Scroll Painting", "Portable khadi temple scrolls with Hinglu vermilion and Mohra lustre", "P. 07"),
    ]

    monograph_pages = [
        {
            "page": 3,
            "side": "right",
            "theme": "theme-warli",
            "chapter": "Chapter 01 · West Zone",
            "section": "Warli Tribal Art",
            "title": "Warli Tribal Art",
            "region": "North Sahyadri Hills (Palghar, Thane & Nashik, Maharashtra)",
            "gi": "GI App. No. 239 · Cert. No. 208 (31 Mar 2014; Adivasi Yuva Seva Sangh, Dahanu)",
            "plate": img_uri("images/warli/tarpa.jpg"),
            "plate_pos": "center center",
            "plate_caption": "Tarpa Dance Spiral: Concentric hand-holding dancers circling the sacred dried-gourd horn on earth-ochre ground.",
            "p1": "Warli painting is the ancestral ritual mural art of the Warli (Varli) Adivasi community inhabiting the northern Sahyadri hills of Maharashtra. Built strictly from circles, triangles, and straight lines on mud-ochre walls, its spare geometric syntax shares deep lineage with prehistoric Bhimbetka engravings.",
            "p2": "Historically a female sacred liturgy, married women (Savasinis) guided by the elder priestess (Dhavaleri) painted the Lagna Chawk bridal mural honoring mother goddess Palghat, Hirva, and Mother Earth (Dhartari Mata). In the 1970s, Padma Shri Jivya Soma Mashe carried these forms onto paper and canvas.",
            "motifs": [
                ("Tarpa Spiral", img_uri("images/warli/lagnachawk.jpg"), "50% 42%", "1.6", "Counter-clockwise chains of dancers honor cyclical harvest time and never turn their backs on the Tarpa musician."),
                ("Dual-Triangle Form", img_uri("images/warli/harvest.jpg"), "35% 32%", "1.8", "Inverted upper sky triangle (Purusha) meets upright earth triangle (Prakriti) at a single vertex of cosmic balance."),
            ],
            "chemistry": "Rasāyana Material Chemistry: Unpolished winter rice soaked overnight and stone-ground into Tandulache Peeth slurry, plasticized with Acacia nilotica babool tree gum (Dink) and painted with chewed green bamboo kamthi twigs on clay-and-cow-dung geru walls.",
            "swatches": [
                ("Tandulache Peeth", "#F7F5EF"),
                ("Geru Red Ochre", "#8C3E24"),
                ("Shend & Clay", "#4A3728"),
                ("Palash Orange", "#C96A2B"),
            ],
        },
        {
            "page": 4,
            "side": "left",
            "theme": "theme-kalamkari",
            "chapter": "Chapter 02 · South Zone",
            "section": "Srikalahasti & Machilipatnam Kalamkari",
            "title": "Kalamkari",
            "region": "Coromandel Coast (Srikalahasti & Machilipatnam, Andhra Pradesh)",
            "gi": "GI App. No. 28 (Srikalahasti, Cert. No. 29, 12 Jan 2006) & App. No. 19 (Machilipatnam)",
            "plate": img_uri("images/kalamkari/kalpavriksha.jpg"),
            "plate_pos": "center 44%",
            "plate_caption": "Kalpavriksha Tree of Life: Handspun Coromandel Palampore rising from the Pushkarini lotus pond into celestial boughs.",
            "p1": "Kalamkari, literally 'pen-work' (kalam, pen; kari, craft), is a 600-year-old natural-dye textile lineage of the Coromandel Coast. Under Vijayanagara temple patronage in Srikalahasti, Balija and Chitrakar guilds painted twenty-foot temple hangings (Ther Seelai) illustrating the Ramayana and Puranas for Harikatha recitations.",
            "p2": "In Machilipatnam and Pedana, artisans combined carved teak woodblocks with hand-painting to create export Palampores. Authentic Srikalahasti cloth undergoes up to twenty-one washings in the flowing Swarnamukhi River so oxygen-rich currents clear unbonded dye cleanly without staining the kora ground.",
            "motifs": [
                ("Kalpavriksha Axis", img_uri("images/kalamkari/kalpavriksha.jpg"), "50% 62%", "1.7", "Scale-textured cosmic trunk uniting subterranean lotus waters (Patala), earth, and the celestial canopy."),
                ("Mayur & Paisleys", img_uri("images/kalamkari/floral.jpg"), "50% 50%", "1.45", "Crested peacocks and flowering pomegranate vines outlined in fermented black celebrate monsoon renewal and discernment."),
            ],
            "chemistry": "Rasāyana Material Chemistry: Scoured kora cotton steeped in crushed myrobalan tannins and raw buffalo milk (lipids block lateral bleeding); drawn with a wool-wrapped bamboo kalam using 21-day iron-jaggery fermented Kasim Kaaram, fixed with alum mordant, chay root, indigo vat, and pomegranate rind.",
            "swatches": [
                ("Kasim Kaaram", "#1F1B18"),
                ("Manjistha Red", "#A93529"),
                ("Indigo Vat Blue", "#315C7E"),
                ("Pomegranate Gold", "#C89B54"),
            ],
        },
        {
            "page": 5,
            "side": "right",
            "theme": "theme-madhubani",
            "chapter": "Chapter 03 · East Zone",
            "section": "Madhubani (Mithila) Painting",
            "title": "Madhubani",
            "region": "Mithilanchal (Madhubani, Darbhanga & Jitwarpur, Bihar)",
            "gi": "GI App. No. 37 · Cert. No. 31 (16 May 2007; Dept. of Industries, Govt. of Bihar)",
            "plate": img_uri("images/madhubani/kohbar.jpg"),
            "plate_pos": "center 45%",
            "plate_caption": "Kohbar: Sacred bridal chamber featuring twin Matsya fish, blooming Purain lotus, and bamboo pillars of lineage.",
            "p1": "Originating across northern Bihar's Mithilanchal region and traditionally traced to King Janaka commissioning bridal murals for Sita and Rama, women transmitted Mithila painting from mother to daughter on mud walls (Bhittichitra) and courtyard floors (Aripana) alongside Maithili nuptial songs.",
            "p2": "Documented by William G. Archer after the 1934 earthquake and adapted onto cow-dung primed vasli paper after 1966, the lineage spans Bharni (vibrant color fills), Kachni (fine monochrome hatching), Tantrik, Godna, and Kohbar schools led by Padma Shri masters Sita Devi, Ganga Devi, and Baua Devi.",
            "motifs": [
                ("Matsya (Twin Fish)", img_uri("images/madhubani/matsya.jpg"), "center center", "1.55", "Double-outlined swimming fish with crosshatched scales signify fertility, abundance, and continuous Prana life flow."),
                ("Surya & Horror Vacui", img_uri("images/madhubani/surya.jpg"), "center 44%", "1.6", "Every void is sealed with rhythmic borders and botanical blooms because empty spaces are thought to invite misfortune."),
            ],
            "chemistry": "Rasāyana Material Chemistry: Mustard-oil Kajal soot, sindoor and safflower red, turmeric yellow, bilva leaf green, indigo, and palash orange dispersed in neem bark gum (Azadirachta indica) and goat milk casein on gobar-primed paper using cotton-tipped bamboo nibs and matchsticks.",
            "swatches": [
                ("Kajal Lampblack", "#1C1A18"),
                ("Sindoor Vermilion", "#C23E2B"),
                ("Haldi Turmeric", "#D99B2B"),
                ("Bilva Leaf Green", "#4D7B3E"),
            ],
        },
        {
            "page": 6,
            "side": "left",
            "theme": "theme-gond",
            "chapter": "Chapter 04 · Central Zone",
            "section": "Pardhan Gond Tribal Art",
            "title": "Pardhan Gond",
            "region": "Narmada Basin & Satpura Range (Patangarh & Dindori, Madhya Pradesh)",
            "gi": "GI App. No. 701 · Cert. No. 439 (22 Feb 2023; Tejaswani Mekalsuta Mahasangh, Dindori)",
            "plate_left": img_uri("images/gond/baradev.jpg"),
            "plate_right": img_uri("images/gond/songbirds.jpg"),
            "plate_caption": "Left: Bara Dev Tiger Guardian & Sacred Saja Tree (Jangarh Kalam School). Right: Sacred Tree & Songbirds by Padma Shri Durgabai Vyam.",
            "p1": "Pardhan Gond painting grows from the hereditary bards and musicians of the Gond community. Playing the three-stringed bowed Bana fiddle, Pardhan bards sang clan genealogies invoking creator spirit Bara Dev in the sacred Saja tree while women sculpted geometric Digna reliefs on village mud walls.",
            "p2": "In 1981, J. Swaminathan brought young painter Jangarh Singh Shyam (1962 to 2001) from Patangarh to Bharat Bhavan, Bhopal. Translating oral Bana songs onto paper and canvas with vibrating dot-and-dash infills, Jangarh founded Jangarh Kalam, championed by Durgabai Vyam, Bhajju Shyam, and Venkat Raman Singh Shyam.",
            "motifs": [
                ("Bana Signature Infill", img_uri("images/gond/mahua.jpg"), "55% 75%", "1.45", "Micro-dots (Bindiya) and rice-grain ovals (Chawal) visually echo the acoustic cadence of the three-stringed Bana fiddle."),
                ("Animist Metamorphosis", img_uri("images/gond/mayur.jpg"), "52% 65%", "1.5", "Leaves turn to feathers and antlers bloom into boughs, expressing that forest trees, animals, and spirits share one soul (Jeeva)."),
            ],
            "chemistry": "Rasāyana Material Chemistry: Riverbed white kaolin clay (Chui Mitti), goethite yellow ochre (Ramraj), laterite red earth, and wood charcoal bound in boiled tamarind-seed xyloglucan mucilage (1,735 kDa) or Mahua gum, applied with chewed neem twigs (Koochi) and fine rigger brushes.",
            "swatches": [
                ("Chui Mitti Kaolin", "#ECE9E0"),
                ("Ramraj Ochre", "#E29B23"),
                ("Laterite Red Earth", "#D64A29"),
                ("Wood Charcoal", "#262320"),
            ],
        },
    ]

    comparison_rows = [
        (
            "Substrate",
            "Karvi reed mud walls with clay, cow dung, and geru wash.",
            "Handspun kora cotton steeped in myrobalan & buffalo milk.",
            "Cow-dung primed vasli paper & gobar-lepan mud walls.",
            "Mud walls (Chui Mitti) & primed archival paper/canvas.",
            "Khadi cotton sized with boiled wheat Kalp & burnished.",
        ),
        (
            "Tools",
            "Chewed green bamboo twigs (kamthi) or dry grass stalks.",
            "Split bamboo kalam with wool ink ball; teak blocks.",
            "Cotton-wrapped bamboo slivers, matchsticks & quills.",
            "Chewed neem twigs (Koochi) & fine 000 rigger brushes.",
            "Palm squirrel-tail hair brushes bound in feather quills.",
        ),
        (
            "Pigments",
            "Stone-ground winter rice white paste on ferric geru red.",
            "21-day fermented iron black, chay red, indigo & haldi.",
            "Mustard kajal soot, sindoor, haldi & bilva leaf green.",
            "White kaolin clay, Ramraj yellow, laterite & charcoal.",
            "Levigated stone Hinglu vermilion, Hartal & Ramraj.",
        ),
        (
            "Binders",
            "Acacia nilotica babool tree gum (Dink) stops flaking.",
            "Raw buffalo milk lipids & myrobalan tannins fix dye.",
            "Neem bark gum & goat milk casein disperse soot.",
            "Boiled tamarind seed xyloglucan & Mahua tree gum.",
            "Babool gum + cowrie-shell Mohra polish prevent cracks.",
        ),
    ]

    guilds = [
        ("Paramparik Karigar", "Pan-India Collective", "paramparikkarigar.com"),
        ("Dwaraka", "Srikalahasti, Andhra Pradesh", "dwarakacommunity.org"),
        ("Chitrashala", "Bhilwara, Rajasthan (Phad)", "phadchitra.com"),
        ("NIMA", "Madhubani, Bihar", "mithila-art.com"),
        ("Tribes India / TRIFED", "Ministry of Tribal Affairs", "tribesindia.com"),
        ("Dastkari Haat Samiti", "Pan-India Craft Guild", "dastkarihaat.com"),
    ]

    pages = []

    # ------------------------------------------------------------------
    # PAGE 1: FULL-BLEED FRONT COVER (SIBLING COMPOSITION: PHAD MARE)
    # ------------------------------------------------------------------
    pages.append(f"""
    <section class="sheet sheet-fullbleed cover-front" data-page="1">
      <img class="cover-art-img" src="{img_uri('images/phad/mare.jpg')}" alt="Pabuji Rathore & Kesar Kalmi Phad Scroll" />
      <div class="cover-scrim"></div>
      <div class="cover-inner">
        <div>
          <div class="cover-top-meta">
            <span>Compact Version</span>
            <span>Living Art Heritage</span>
          </div>
          <h1 class="cover-masthead">KalāKathā</h1>
        </div>
        <div class="cover-bottom">
          <p class="cover-subtitle">Indigenous Indian Art as Living Identity</p>
          <div class="cover-lineage-bar">
            <span>Warli · Kalamkari · Madhubani · Pardhan Gond · Phad</span>
            <span>Regional Lineages · Pigments · Motifs</span>
          </div>
        </div>
      </div>
    </section>
    """)

    # ------------------------------------------------------------------
    # PAGE 2: ORIENTATION & ATLAS OVERVIEW (#F7F2E8)
    # ------------------------------------------------------------------
    index_rows_html = "".join(
        f"""
        <div class="index-row">
          <span class="meta-micro" style="color:var(--p-accent); font-weight:600; text-transform:uppercase;">{esc(zone)}</span>
          <span style="font-size:7.8pt; font-weight:700;">{esc(title)}</span>
          <span class="caption-micro">{esc(cue)}</span>
          <span class="meta-micro" style="text-align:right; font-weight:600; color:var(--p-ink);">{esc(pg)}</span>
        </div>
        """
        for zone, title, cue, pg in region_index
    )

    pages.append(f"""
    <section class="sheet sheet-left theme-ivory" data-page="2">
      <header class="running-head">
        <span class="brand">KalāKathā</span>
        <span>Orientation &amp; Regional Overview</span>
      </header>

      <div class="intro-masthead">
        <div>
          <span class="kicker" style="margin-bottom:1.2mm;">Compact Version</span>
          <div class="intro-wordmark">KalāKathā</div>
        </div>
        <div style="text-align:right;">
          <div class="serif-italic" style="font-size:11.5pt; color:var(--p-muted);">Indigenous Indian Art as Living Identity</div>
          <div class="meta-micro" style="margin-top:0.6mm;">Maharashtra · Andhra Pradesh · Bihar · Madhya Pradesh · Rajasthan</div>
        </div>
      </div>

      <div style="margin-bottom:4.5mm;">
        <span class="kicker" style="margin-bottom:1.5mm;">Curator's Welcome</span>
        <div class="two-col-essay">
          <p class="editorial-copy dropcap">
            KalāKathā explores five unbroken indigenous Indian art lineages: Warli, Srikalahasti and Machilipatnam Kalamkari, Madhubani (Mithila), Pardhan Gond, and Phad Scroll Painting. Across India, these traditions grew as sacred domestic liturgies, portable temple shrines, oral song archives, and ecological maps sustained by hereditary communities.
          </p>
          <p class="editorial-copy">
            Every lineage rests on empirical material science and living community custody, from rice-paste geometry sealed with babool tree gum on Sahyadri mud walls to twenty-one-day fermented iron ink locked into buffalo-milk cotton. Each full-color page ahead takes the tone of the tradition's own pigments and earth.
          </p>
        </div>
      </div>

      <div class="panorama-ribbon">
        <img src="{img_uri('panorama.jpg')}" alt="Subcontinental Panorama of Five Lineages" />
      </div>
      <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:2mm;">
        <span class="caption-micro">Warli ritual mural · Pardhan Gond sacred tree · Madhubani Kohbar · Kalamkari tree of life · Phad epic scroll</span>
        <span class="meta-micro" style="flex-shrink:0; margin-left:3mm;">FIVE REGIONAL EPICENTERS</span>
      </div>

      <div class="index-table">
        <span class="kicker" style="margin-bottom:0.8mm;">Regional Atlas Index</span>
        <h2 class="serif-title" style="font-size:16.5pt; margin-bottom:1.5mm;">Five Traditions at a Glance</h2>
        {index_rows_html}
      </div>

      <div class="tonal-portal-bar">
        <div>
          <span class="kicker" style="margin-bottom:0.8mm;">Digital Companion</span>
          <h3 class="serif-title" style="font-size:14pt; margin-bottom:1mm;">Explore Full Interactive Galleries &amp; Audio</h3>
          <p class="caption-micro">
            Open the KalāKathā web portal to zoom into annotated motifs, mix natural Rasāyana pigments, browse verified artisan cooperatives, and contribute your own tribute artwork.
          </p>
        </div>
        <div style="display:flex; flex-direction:column; align-items:flex-end;">
          <img class="qr-img" src="{qr_web}" alt="KalāKathā Portal QR" />
          <span class="meta-micro" style="margin-top:1.2mm; font-size:5.7pt; color:var(--p-ink); white-space:nowrap;">kalaa-kathaa.vercel.app</span>
        </div>
      </div>

      <footer class="folio-foot">
        <span class="folio-num">02</span>
        <span>Orientation &amp; Atlas Overview</span>
      </footer>
    </section>
    """)

    # ------------------------------------------------------------------
    # PAGES 3–6: FOUR FULL-COLOR MONOGRAPH PAGES (WARLI, KALAMKARI, MADHUBANI, GOND)
    # ------------------------------------------------------------------
    for m in monograph_pages:
        side_cls = "sheet-left" if m["side"] == "left" else "sheet-right"
        head_html = (
            f'<span class="brand">KalāKathā</span><span>{esc(m["section"])}</span>'
            if m["side"] == "left"
            else f'<span>{esc(m["section"])}</span><span class="brand">KalāKathā</span>'
        )
        foot_html = (
            f'<span class="folio-num">{m["page"]:02d}</span><span>{esc(m["section"])}</span>'
            if m["side"] == "left"
            else f'<span>{esc(m["section"])}</span><span class="folio-num">{m["page"]:02d}</span>'
        )

        if "plate_left" in m:
            plate_block = f"""
            <div class="gond-dual-plate">
              <div><img src="{m['plate_left']}" alt="Bara Dev Tiger Guardian" style="object-position:center 52%;" /></div>
              <div><img src="{m['plate_right']}" alt="Sacred Tree and Songbirds by Durgabai Vyam" style="object-position:center 46%;" /></div>
            </div>
            """
        else:
            plate_block = f"""
            <div class="featured-plate">
              <img src="{m['plate']}" alt="{esc(m['title'])}" style="object-position:{m['plate_pos']};" />
            </div>
            """

        motifs_html = "".join(
            f"""
            <div class="motif-mini">
              <div class="motif-mini-thumb">
                <img src="{thumb}" alt="{esc(name)}" style="object-position:{pos}; transform:scale({scl});" />
              </div>
              <div>
                <span class="kicker" style="font-size:5.8pt; margin-bottom:0.4mm;">Key Motif</span>
                <div style="font-family:var(--font-display); font-weight:600; font-size:11.5pt; line-height:1.08; margin-bottom:0.8mm;">{esc(name)}</div>
                <p class="caption-micro">{esc(desc)}</p>
              </div>
            </div>
            """
            for name, thumb, pos, scl, desc in m["motifs"]
        )

        swatches_html = "".join(
            f"""
            <div class="swatch-chip-row">
              <span class="swatch-square" style="background-color:{hx};"></span>
              <div>
                <div style="font-size:6.5pt; font-weight:600; line-height:1.2;">{esc(lbl)}</div>
                <span class="meta-micro" style="font-size:5.8pt;">{esc(hx.upper())}</span>
              </div>
            </div>
            """
            for lbl, hx in m["swatches"]
        )

        pages.append(f"""
        <section class="sheet {side_cls} {m['theme']}" data-page="{m['page']}">
          <header class="running-head">{head_html}</header>

          <div class="chapter-header">
            <div>
              <span class="kicker" style="margin-bottom:0.8mm;">{esc(m['chapter'])}</span>
              <h1 class="chapter-heading">{esc(m['title'])}</h1>
              <div style="font-size:8pt; font-weight:500; color:var(--p-muted); margin-top:1mm;">{esc(m['region'])}</div>
            </div>
            <div class="gi-pill-line">{esc(m['gi'])}</div>
          </div>

          {plate_block}
          <div class="caption-micro" style="margin-bottom:3.5mm;">{esc(m['plate_caption'])}</div>

          <div class="two-col-essay">
            <p class="editorial-copy dropcap">{esc(m['p1'])}</p>
            <p class="editorial-copy">{esc(m['p2'])}</p>
          </div>

          <div class="mono-wash-band">
            {motifs_html}
          </div>

          <div class="chemistry-line">
            {esc(m['chemistry'])}
          </div>

          <div class="swatch-strip-4">
            {swatches_html}
          </div>

          <footer class="folio-foot">{foot_html}</footer>
        </section>
        """)

    # ------------------------------------------------------------------
    # PAGE 7: PHAD SCROLL PAINTING & RAPID MATERIAL COMPARISON (#EAD7B4)
    # ------------------------------------------------------------------
    phad_swatches_mini = "".join(
        f"""
        <div class="swatch-chip-row">
          <span class="swatch-square" style="background-color:{hx};"></span>
          <div>
            <div style="font-size:6.4pt; font-weight:600; line-height:1.18;">{esc(lbl)}</div>
            <span class="meta-micro" style="font-size:5.7pt;">{esc(hx)}</span>
          </div>
        </div>
        """
        for lbl, hx in [
            ("Hinglu Red", "#AF3320"),
            ("Hartal Yellow", "#D89C2A"),
            ("Ramraj Green", "#5D7344"),
            ("Kesariya", "#D26324"),
        ]
    )

    comp_rows_html = "".join(
        f"""
        <tr>
          <td class="compact-dim-cell">{esc(dim)}</td>
          <td>{esc(w)}</td>
          <td>{esc(k)}</td>
          <td>{esc(m)}</td>
          <td>{esc(g)}</td>
          <td>{esc(p)}</td>
        </tr>
        """
        for dim, w, k, m, g, p in comparison_rows
    )

    pages.append(f"""
    <section class="sheet sheet-right theme-phad" data-page="7">
      <header class="running-head">
        <span>Phad &amp; Material Comparison</span>
        <span class="brand">KalāKathā</span>
      </header>

      <div class="chapter-header">
        <div>
          <span class="kicker" style="margin-bottom:0.8mm;">Chapter 05 · North Zone</span>
          <h1 class="chapter-heading" style="font-size:28pt;">Phad Scroll Painting</h1>
          <div style="font-size:8pt; font-weight:500; color:var(--p-muted); margin-top:1mm;">Shahpura &amp; Bhilwara (Mewar Region, Rajasthan)</div>
        </div>
        <div class="gi-pill-line">GI App. No. 1265 (Filed 11 Jun 2024; Exam. Report Mar 2026, Under Examination; Chitran Kala Seva Sansthan)</div>
      </div>

      <div class="phad-top-split">
        <div>
          <div class="phad-plate">
            <img src="{img_uri('images/phad/battle.jpg')}" alt="Pabuji Battle Phad Scroll Narrative" style="object-position:center center;" />
          </div>
          <div class="caption-micro" style="margin-top:1.2mm;">The Great Battle of Pabuji vs. Jindrav Khinchi: Moral directional eyelines direct heroes inward and foes outward.</div>
        </div>

        <div style="display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <p class="editorial-copy dropcap" style="font-size:8pt; line-height:1.45; margin-bottom:2mm;">
              Safeguarded for 400 years by the Joshi (Chhipa) lineage, a Phad is a 15-to-30-foot consecrated portable temple (Chalit Mandir). Itinerant Bhopa and Bhopi singers unfurl the scroll dusk-to-dawn with the Rawanhattha fiddle after the painter performs Aankh Kholna, painting the deity's eyes last.
            </p>
            <p class="caption-micro" style="font-size:7pt; line-height:1.4;">
              <strong>Chemistry:</strong> Handwoven khadi sized with boiled wheat Kalp starch and cowrie-shell burnished (Mohra) prevents levigated stone minerals in babool gum from cracking when rolled.
            </p>
          </div>
          <div class="phad-swatches-mini">
            {phad_swatches_mini}
          </div>
        </div>
      </div>

      <div class="compact-matrix-wash">
        <div>
          <span class="kicker" style="margin-bottom:0.5mm;">Parallel Canvases · Rasāyana Summary</span>
          <h2 class="serif-title" style="font-size:16.5pt;">Five Lineages Side by Side</h2>
        </div>

        <table class="compact-table">
          <colgroup>
            <col style="width:18mm;" />
            <col style="width:31mm;" />
            <col style="width:32mm;" />
            <col style="width:32mm;" />
            <col style="width:32mm;" />
            <col style="width:32mm;" />
          </colgroup>
          <thead>
            <tr>
              <th>Layer</th>
              <th>Warli</th>
              <th>Kalamkari</th>
              <th>Madhubani</th>
              <th>Pardhan Gond</th>
              <th>Phad</th>
            </tr>
          </thead>
          <tbody>
            {comp_rows_html}
          </tbody>
        </table>
      </div>

      <footer class="folio-foot">
        <span>Phad &amp; Material Comparison</span>
        <span class="folio-num">07</span>
      </footer>
    </section>
    """)

    # ------------------------------------------------------------------
    # PAGE 8: BACK COVER (#171513) — HEADER "COMPACT VERSION"
    # ------------------------------------------------------------------
    guild_cards = "".join(
        f"""
        <div class="back-guild-item">
          <div style="font-size:7.6pt; font-weight:600; color:#FAF6EE; line-height:1.25;">{esc(name)}</div>
          <div style="font-size:6.4pt; color:rgba(244,239,230,0.62); margin-top:0.4mm;">{esc(reg)}</div>
          <div style="font-family:var(--font-mono); font-size:6.4pt; color:#D9A443; margin-top:0.6mm;">{esc(url)}</div>
        </div>
        """
        for name, reg, url in guilds
    )

    pages.append(f"""
    <section class="sheet sheet-fullbleed cover-back" data-page="8">
      <div class="back-top">
        <div style="display:flex; align-items:center; gap:3.8mm;">
          <div class="back-logo-wrap">
            <img src="{img_uri('logo.png')}" alt="KalāKathā Emblem" />
          </div>
          <div>
            <div style="font-family:var(--font-display); font-size:21pt; font-weight:600; letter-spacing:0.1em; text-transform:uppercase; line-height:0.95; color:#FAF6EE;">KalāKathā</div>
            <div style="font-family:var(--font-display); font-style:italic; font-size:10.5pt; color:rgba(244,239,230,0.78); margin-top:0.8mm;">Indigenous Indian Art as Living Identity</div>
          </div>
        </div>
        <div style="text-align:right; font-family:var(--font-mono); font-size:6.8pt; letter-spacing:0.2em; text-transform:uppercase; color:#D9A443;">
          Compact Version
        </div>
      </div>

      <div class="back-feedback-wash">
        <span class="kicker" style="color:#D9A443; margin-bottom:1.5mm;">Reader Dialogue</span>
        <h2 class="serif-title" style="font-size:22pt; color:#FAF6EE; margin-bottom:2mm;">Share Your Feedback</h2>
        <p style="font-size:8.6pt; line-height:1.55; color:rgba(244,239,230,0.86); max-width:146mm; margin-bottom:3.5mm;">
          Did a regional lineage or Rasāyana note spark a new question? Share your impressions of this edition and the KalāKathā platform so we can keep refining our research and studio tools.
        </p>
        <div style="padding-top:3mm; border-top:0.5pt solid rgba(244,239,230,0.22);">
          <span style="font-family:var(--font-mono); font-size:6.1pt; letter-spacing:0.16em; text-transform:uppercase; color:rgba(244,239,230,0.62); display:block; margin-bottom:0.8mm;">Submit Feedback Online</span>
          <div style="font-family:var(--font-mono); font-size:7.3pt; color:#D9A443; line-height:1.45;">
            Log in to KalāKathā &gt; Open the main page &gt; Click your Profile icon &gt; Select "Share Feedback"
          </div>
        </div>
      </div>

      <div style="margin-top:6mm;">
        <span class="kicker" style="color:#D9A443; font-size:6.2pt; margin-bottom:0.5mm;">Verified Archives &amp; Artisan Guilds</span>
        <div class="back-guilds-grid">
          {guild_cards}
        </div>
      </div>

      <div style="margin-top:5.5mm; padding-top:4mm; border-top:0.5pt solid rgba(244,239,230,0.16);">
        <span class="kicker" style="color:#D9A443; font-size:6.1pt; margin-bottom:1mm;">Living Custodians &amp; Sources</span>
        <p style="font-size:7.2pt; line-height:1.48; color:rgba(244,239,230,0.78);">
          Honoring the Warli Savasini and Dhavaleri lineages of Palghar; Srikalahasti and Machilipatnam Kalamkari guilds; Mithila women artists of Bihar; Pardhan Gond bards and painters of Patangarh and Dindori; and the Joshi Phad masters and Bhopa-Bhopi storytellers of Rajasthan. Drawn from IP India GI Registry dossiers, IGNCA, National Crafts Museum, Bharat Bhavan, and conservation chemistry literature.
        </p>
      </div>

      <div class="back-publisher-bar">
        <div class="back-qr-row">
          <div class="back-qr-unit">
            <img class="qr-img" src="{qr_web}" alt="KalāKathā Web Portal QR" />
            <div>
              <span style="font-family:var(--font-mono); font-size:6pt; letter-spacing:0.16em; text-transform:uppercase; color:#D9A443; display:block;">Web Portal</span>
              <div style="font-family:var(--font-display); font-size:11pt; color:#FAF6EE; margin-top:0.5mm;">Scan to Open KalāKathā</div>
              <div style="font-family:var(--font-mono); font-size:6.1pt; color:rgba(244,239,230,0.68); margin-top:0.5mm;">kalaa-kathaa.vercel.app</div>
            </div>
          </div>

          <div class="back-qr-unit">
            <img class="qr-img" src="{qr_apk}" alt="KalāKathā Android App QR" />
            <div>
              <span style="font-family:var(--font-mono); font-size:6pt; letter-spacing:0.16em; text-transform:uppercase; color:#D9A443; display:block;">Android App</span>
              <div style="font-family:var(--font-display); font-size:11pt; color:#FAF6EE; margin-top:0.5mm;">Download Android App</div>
              <div style="font-family:var(--font-mono); font-size:6.1pt; color:rgba(244,239,230,0.68); margin-top:0.5mm;">kala-katha.apk</div>
            </div>
          </div>
        </div>

        <div style="text-align:right; font-family:var(--font-mono); font-size:6.6pt; letter-spacing:0.14em; text-transform:uppercase; color:#FAF6EE; font-weight:600; white-space:nowrap;">
          © 2026 KALĀKATHĀ
        </div>
      </div>
    </section>
    """)

    full_doc = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>KalāKathā: Compact Version</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{css_uri}" />
</head>
<body>
{''.join(pages)}
</body>
</html>
"""

    body_part = full_doc.split("<body>", 1)[1]
    assert "<svg" not in body_part.lower(), "SVG element detected in HTML body!"
    assert "\u2014" not in full_doc, "Em-dash detected in HTML document!"
    assert not re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", body_part), "Email address detected in HTML body!"
    banned = [
        "Exhibition Folio",
        "Issue 01",
        "Twenty Pages",
        "8 Pages",
        "A4 Print Edition",
        "Colophon",
        "Five Living Lineages of India",
    ]
    for b in banned:
        assert b.lower() not in full_doc.lower(), f"Banned label found: {b}"

    out_html = DIST_DIR / "compact-version.html"
    out_html.write_text(full_doc, encoding="utf-8")
    print(f"WROTE_COMPACT_HTML={out_html}")
    return out_html


if __name__ == "__main__":
    build_html()
