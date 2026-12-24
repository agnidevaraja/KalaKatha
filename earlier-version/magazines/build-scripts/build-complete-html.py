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

    css_uri = (SCRIPT_DIR / "editorial-complete.css").resolve().as_uri()

    toc_left = [
        ("01", "Front Cover: KalāKathā Complete Edition"),
        ("02", "Editorial Masthead, Curator's Note & How to Use This Guide"),
        ("03", "Subcontinental Panorama, Contents & Five Regional Zones"),
        ("04", "Chapter I · Warli Tribal Art (Maharashtra)"),
        ("05", "Studio I · Warli Tarpa Dance Spiral & Pigment Test"),
        ("06", "Chapter II · Srikalahasti & Machilipatnam Kalamkari"),
        ("07", "Studio II · Kalpavriksha Tree of Life & Pigment Test"),
        ("08", "Chapter III · Madhubani / Mithila Painting (Bihar)"),
        ("09", "Studio III · Matsya Paired Fish & Pigment Test"),
        ("10", "Chapter IV · Pardhan Gond Tribal Art (Madhya Pradesh)"),
    ]
    toc_right = [
        ("11", "Studio IV · Forest Metamorphosis Infill & Pigment Test"),
        ("12", "Chapter V · Phad Scroll Painting (Rajasthan)"),
        ("13", "Studio V · Heroic Scroll Narrative Panel & Pigment Test"),
        ("14", "Archival Lab · Parallel Canvases Matrix (Part I)"),
        ("15", "Archival Lab · Matrix (Part II), Pigment Bar & Four Riddles"),
        ("16", "Hall of Living Perspectives · Guided Reflection Journal"),
        ("17", "Hall of Living Lineage · Open Tribute Studio Canvas"),
        ("18", "Verified Archives · Cooperatives & Guild Directory"),
        ("19", "Knowledge Check · Mastery Quiz & Complete Answer Key"),
        ("20", "Back Cover · Colophon, Feedback & Digital Access"),
    ]

    zones = [
        ("West · Maharashtra", "Warli (Varli) Tribal Art", "Pages 04-05"),
        ("South · Andhra Pradesh", "Srikalahasti & Machilipatnam Kalamkari", "Pages 06-07"),
        ("East · Bihar", "Madhubani (Mithila) Painting", "Pages 08-09"),
        ("Central · Madhya Pradesh", "Gond (Pardhan Gond) Tribal Art", "Pages 10-11"),
        ("North · Rajasthan", "Phad (Scroll Painting) of Rajasthan", "Pages 12-13"),
    ]

    traditions = [
        {
            "key": "warli",
            "chapter": "Chapter I · West Zone",
            "section": "Warli Tribal Art",
            "studio_section": "Studio I · Warli",
            "left_page": 4,
            "right_page": 5,
            "title": "Warli Tribal Art",
            "region": "North Sahyadri Hills (Palghar, Thane, and Nashik Districts, Maharashtra)",
            "gi": "GI App. No. 239 · Cert. No. 208 (31 Mar 2014; Adivasi Yuva Seva Sangh, Dahanu)",
            "style_vars": "--t-ground:#F8F4EC; --t-wash:#EFE5D9; --t-accent:#7A2F1B; --t-opener-bg:#6A2715; --t-scrim-bottom:rgba(92,31,15,0.92);",
            "hero_mode": "full",
            "hero_img": img_uri("images/warli/lagnachawk.jpg"),
            "hero_pos": "center 42%",
            "hero_credit": "Lagna Chawk: Traditional Suvasini Wedding Fresco on Geru Earth Ground",
            "p1": "Warli painting is the ancestral ritual mural art of the Warli (Varli) Adivasi community inhabiting the forested northern Sahyadri hills of Maharashtra and adjoining Gujarat. Built exclusively from circles, triangles, and straight lines on mud-ochre walls, its stark geometric language shares deep kinship with prehistoric Bhimbetka rock engravings.",
            "p2": "In Warli belief, divinity lives within nature: Hirva (vegetation spirit), Naran Dev (field guardian), Waghya (sacred tiger), and Dhartari Mata (Mother Earth). Historically an exclusive female liturgy, married women (Savasinis) guided by the elder priestess (Dhavaleri) painted the Lagna Chawk bridal mural; without it, a wedding was ritually incomplete. In the 1970s, Padma Shri Jivya Soma Mashe (1934 to 2018) transferred these murals to paper and canvas.",
            "motifs": [
                {
                    "name": "Tarpa Dance Spiral",
                    "img": img_uri("images/warli/tarpa.jpg"),
                    "pos": "center center",
                    "scale": "1.6",
                    "desc": "Concentric interlocking chains of geometric dancers clasping hands around a central gourd-and-bamboo horn (Tarpa) in a counter-clockwise spiral, embodying cyclical harvest time and shared community harmony.",
                },
                {
                    "name": "Dual-Triangle Human Form",
                    "img": img_uri("images/warli/harvest.jpg"),
                    "pos": "35% 32%",
                    "scale": "1.8",
                    "desc": "Two inverted equilateral triangles meeting at one apex: the upper signifies sky and breath (Purusha), the lower earth and stability (Prakriti). Their shared point marks universal equilibrium.",
                },
            ],
            "rasayana": {
                "color": "Tandulache Peeth: unpolished winter rice soaked overnight and stone-ground on a pata-varvanta mill into a silky white starch slurry.",
                "ground": "Geru (ferric red ochre earth) blended with fresh cow dung (shend) for the terracotta wall wash; Palash flowers for rare orange accents.",
                "chemistry": "Dink (Babool tree gum, Acacia nilotica). Branched arabinogalactan plasticizes rice amylose starch, halting crystallization and wall flaking.",
                "tools": "Karvi reed wattle-and-daub mud walls plastered with clay and antifungal dung; drawn with a kamthi (chewed green bamboo twig).",
            },
            "canvas_title": "The Eternal Tarpa Dance Spiral",
            "canvas_instruction": "Complete the outer ring of hand-holding dancers using only triangles, circles, and straight lines, then shade the surrounding Sahyadri ground in warm terracotta ochre while keeping the figures crisp white.",
            "canvas_img": img_uri("magazine-art/warli_canvas.jpg"),
            "swatches": [
                ("Tandulache Peeth (Rice White)", "#F7F5EF"),
                ("Geru (Red Ochre Earth)", "#8C3E24"),
                ("Shend & Clay (Mud Base)", "#4A3728"),
                ("Palash / Tesu (Forest Orange)", "#C96A2B"),
            ],
            "drill_title": "3-Step Linework: Dual-Triangle Dancer",
            "drill_steps": [
                "Draw an inverted equilateral triangle pointing downward, then an upright triangle meeting it at the central apex for an hourglass torso.",
                "Place a small solid circle above the upper triangle linked by a short neck stroke, adding a small side bun for female dancers.",
                "Add angled straight-line arms raised outward to clasp neighboring hands and bent straight-line legs stepping counter-clockwise.",
            ],
        },
        {
            "key": "kalamkari",
            "chapter": "Chapter II · South Zone",
            "section": "Srikalahasti & Machilipatnam Kalamkari",
            "studio_section": "Studio II · Kalamkari",
            "left_page": 6,
            "right_page": 7,
            "title": "Kalamkari",
            "region": "Coromandel Coast (Srikalahasti & Pedana / Machilipatnam, Andhra Pradesh)",
            "gi": "GI App. No. 28 (Srikalahasti, Cert. No. 29, 12 Jan 2006) & App. No. 19 (Machilipatnam)",
            "style_vars": "--t-ground:#F5EFE3; --t-wash:#EAE0CE; --t-accent:#8F2B22; --t-opener-bg:#1D354C; --t-scrim-bottom:rgba(25,45,66,0.92);",
            "hero_mode": "full",
            "hero_img": img_uri("images/kalamkari/kalpavriksha.jpg"),
            "hero_pos": "center 40%",
            "hero_credit": "Tree of Life with Kalpavriksha Vines: Coromandel Antique Palampore on Kora Cotton",
            "p1": "Kalamkari, meaning 'pen-work' (kalam, pen; kari, craftsmanship), is a 600-year-old natural-dye textile tradition of the Coromandel Coast. In Srikalahasti under Vijayanagara patronage (14th to 17th century), hereditary Balija and Chitrakar guilds painted monumental freehand temple hangings (Ther Seelai) up to twenty feet long depicting the Ramayana, Mahabharata, and Puranas for Harikatha recitations.",
            "p2": "In Machilipatnam and Pedana, artisans paired carved teak blocks with hand-painting to produce Coromandel Palampore export textiles that shaped European chintz from the 17th century onward. Authentic Srikalahasti work undergoes up to twenty-one washings in the flowing Swarnamukhi River so natural currents clear unbonded dye cleanly.",
            "motifs": [
                {
                    "name": "Kalpavriksha (Tree of Life)",
                    "img": img_uri("images/kalamkari/kalpavriksha.jpg"),
                    "pos": "50% 62%",
                    "scale": "1.7",
                    "desc": "A sinuous scale-textured trunk rising from a rocky hillock and lotus pond (Pushkarini) into pomegranate boughs, acting as the cosmic axis mundi uniting subterranean waters, earth, and sky.",
                },
                {
                    "name": "Mayur & Manga Paisley",
                    "img": img_uri("images/kalamkari/floral.jpg"),
                    "pos": "50% 50%",
                    "scale": "1.45",
                    "desc": "Paired crested peacocks (Mayur) and flowering paisley medallions outlined in fermented iron black, celebrating monsoon renewal, spiritual discernment (Viveka), and Coromandel botanical abundance.",
                },
            ],
            "rasayana": {
                "color": "Kasim Kaaram (21-day iron-jaggery ferment for black); Manjistha and Chay root for alizarin red; pomegranate rind yellow; Indigofera vat blue.",
                "ground": "Crushed myrobalan nut (Karakkaya / Terminalia chebula) tannins mixed with raw unboiled buffalo milk, plus potash alum (Phitkari) mordant.",
                "chemistry": "Milk lipids plug cotton capillaries to stop lateral bleeding; iron ions react with myrobalan tannins in air to form insoluble black ferric tannate.",
                "tools": "Unbleached handspun kora cotton scoured and sun-bleached; drawn with a split bamboo kalam wrapped with a sheep-wool ink reservoir.",
            },
            "canvas_title": "The Coromandel Kalpavriksha Palampore",
            "canvas_instruction": "Color the wish-fulfilling tree using traditional madder crimson, indigo blue, and pomegranate gold, then fill the unshaded right-hand boughs with matching lotus rosettes and pomegranate blossoms.",
            "canvas_img": img_uri("magazine-art/kalamkari_canvas.jpg"),
            "swatches": [
                ("Kasim Kaaram (Iron Black)", "#1F1B18"),
                ("Manjistha / Chay (Madder Red)", "#A93529"),
                ("Neel (Indigo Vat Blue)", "#315C7E"),
                ("Pomegranate Rind (Yellow)", "#C89B54"),
            ],
            "drill_title": "3-Step Linework: Pomegranate & Lotus",
            "drill_steps": [
                "Draw a rounded teardrop fruit body with a three-pointed notched calyx at the tip, attached to a gentle S-curved vine stem.",
                "Divide the fruit center with a scalloped teardrop window showing rows of tiny circular seeds, with a double contour rim.",
                "Tuck two serrated leaves and a five-petal lotus rosette behind the stem junction, finishing with fine black outline accents.",
            ],
        },
        {
            "key": "madhubani",
            "chapter": "Chapter III · East Zone",
            "section": "Madhubani (Mithila) Painting",
            "studio_section": "Studio III · Madhubani",
            "left_page": 8,
            "right_page": 9,
            "title": "Madhubani",
            "region": "Mithilanchal (Madhubani, Darbhanga, Sitamarhi & Jitwarpur, Bihar)",
            "gi": "GI App. No. 37 · Cert. No. 31 (16 May 2007; Dept. of Industries, Govt. of Bihar)",
            "style_vars": "--t-ground:#FAF7F0; --t-wash:#F1E9D8; --t-accent:#A72B26; --t-opener-bg:#1E3156; --t-scrim-bottom:rgba(28,45,82,0.92);",
            "hero_mode": "full",
            "hero_img": img_uri("images/madhubani/kohbar.jpg"),
            "hero_pos": "center 45%",
            "hero_credit": "Kohbar: Sacred Nuptial Chamber with Twin Matsya Fish, Lotus & Bamboo",
            "p1": "Madhubani painting originates in ancient Mithila across northern Bihar and the adjoining Terai, traditionally traced to King Janaka commissioning bridal murals for Sita and Rama. For centuries, women passed this domestic art from mother to daughter on mud walls (Bhittichitra) and courtyard floors (Aripana) alongside Maithili folk songs and sketchbooks (kagaj).",
            "p2": "Exposed to the wider world after the 1934 Bihar earthquake (documented by William G. Archer) and adapted onto cow-dung primed vasli paper after the 1966 drought, Mithila painting spans five sub-schools: Bharni (bold color fills), Kachni (fine monochrome hatching), Tantrik, Godna (Dalit tattoo-derived art pioneered on paper by Chano Devi), and Kohbar bridal murals, championed by Padma Shri masters Sita Devi, Jagdamba Devi, Ganga Devi, and Baua Devi.",
            "motifs": [
                {
                    "name": "Matsya (Paired Fish in Kachni)",
                    "img": img_uri("images/madhubani/matsya.jpg"),
                    "pos": "center center",
                    "scale": "1.55",
                    "desc": "Two curving fish drawn with signature parallel double-ruled black outlines and crosshatched scales, symbolizing marital harmony, fertility, abundance, and the flow of vital life force (Prana).",
                },
                {
                    "name": "Surya & Kamal Cosmology",
                    "img": img_uri("images/madhubani/surya.jpg"),
                    "pos": "center 44%",
                    "scale": "1.6",
                    "desc": "Radiant solar flame petals and the bridal Kohbar lotus-bamboo axis unite feminine purity (Garbha) with ancestral lineage (Vamsha) while sealing every background void (Horror Vacui).",
                },
            ],
            "rasayana": {
                "color": "Kajal (mustard-oil lampblack soot); Sindoor and Kusum safflower red; Pili Haldi turmeric yellow; Bilva wood-apple leaf green; Neel indigo; Palash orange.",
                "ground": "Neem bark exudate gum (Azadirachta indica galactan hetero-polysaccharide) and goat milk casein.",
                "chemistry": "Neem glycoproteins keep hydrophobic lampblack soot dispersed evenly; turmeric curcumin shifts from yellow to crimson in alkaline slaked lime (chuna).",
                "tools": "Mud-and-dung walls (Gobar lepan) or cow-dung primed vasli rag paper; drawn with cotton-wrapped bamboo slivers, matchsticks, and porcupine quills (kanta).",
            },
            "canvas_title": "Matsya: Twin Fish in Kachni & Bharni",
            "canvas_instruction": "Fill the upper fish with fine parallel Kachni crosshatching lines and flood the lower fish with vibrant Bharni jewel tones, leaving no empty background space (Horror Vacui).",
            "canvas_img": img_uri("magazine-art/madhubani_canvas.jpg"),
            "swatches": [
                ("Kajal (Mustard Lampblack)", "#1C1A18"),
                ("Sindoor / Kusum (Vermilion)", "#C23E2B"),
                ("Haldi (Turmeric Yellow)", "#D99B2B"),
                ("Bilva Patra (Wood-Apple Green)", "#4D7B3E"),
            ],
            "drill_title": "3-Step Linework: Kachni Double-Line Fish",
            "drill_steps": [
                "Sketch a curved almond body tapering to a flared forked tail, then trace a second parallel contour line just inside the entire outline.",
                "Divide the body into three arched bands for head, torso, and tail, adding a large circular profile eye and curved gill crescent.",
                "Fill the inner border gap with rhythmic cross-ticks, then pack the torso bands with tight diagonal lines and scalloped fish scales.",
            ],
        },
        {
            "key": "gond",
            "chapter": "Chapter IV · Central Zone",
            "section": "Pardhan Gond Tribal Art",
            "studio_section": "Studio IV · Pardhan Gond",
            "left_page": 10,
            "right_page": 11,
            "title": "Pardhan Gond",
            "region": "Narmada Basin & Satpura Range (Patangarh, Dindori & Bhopal, Madhya Pradesh)",
            "gi": "GI App. No. 701 · Cert. No. 439 (22 Feb 2023; Tejaswani Mekalsuta Mahasangh, Dindori)",
            "style_vars": "--t-ground:#F4F5F0; --t-wash:#E6EBE4; --t-accent:#C94D24; --t-opener-bg:#131B17; --t-scrim-bottom:rgba(19,27,23,0.92);",
            "hero_mode": "obsidian_split",
            "hero_img": img_uri("images/gond/baradev.jpg"),
            "hero_pos": "center 52%",
            "hero_credit": "Bara Dev: The Tiger Guardian & Sacred Forest Tree (Jangarh Kalam School)",
            "p1": "Pardhan Gond painting grows from the hereditary bards and musicians of the Gond community. Playing the three-stringed bowed Bana fiddle, Pardhan bards sang clan genealogies and epics invoking Bara Dev, the creator spirit dwelling in the sacred Saja tree, while women painted geometric Digna mud reliefs on home walls.",
            "p2": "In 1981, J. Swaminathan discovered young painter Jangarh Singh Shyam (1962 to 2001) in Patangarh and invited him to Bharat Bhavan, Bhopal. Translating oral Bana songs and Digna reliefs onto paper and canvas with hypnotic dot-and-dash infills, Jangarh founded the Jangarh Kalam school, carried forward by Padma Shri Durgabai Vyam, Bhajju Shyam, Ram Singh Urveti, and Venkat Raman Singh Shyam.",
            "motifs": [
                {
                    "name": "Sacred Mahua & Songbirds",
                    "img": img_uri("images/gond/songbirds.jpg"),
                    "pos": "48% 40%",
                    "scale": "1.45",
                    "desc": "Masterwork by Padma Shri Durgabai Vyam: a luminous tree sheltering woodland birds and spirits, expressing the animist truth that flora, fauna, and ancestors share one unified soul (Jeeva).",
                },
                {
                    "name": "Bana Signature Infill",
                    "img": img_uri("images/gond/mahua.jpg"),
                    "pos": "55% 75%",
                    "scale": "1.4",
                    "desc": "Partitioned animal and forest silhouettes filled with personal micro-dots (Bindiya), rice-grain ovals (Chawal), or crescent arcs translating the acoustic cadence of the Bana fiddle.",
                },
            ],
            "rasayana": {
                "color": "Chui Mitti (riverbed white kaolin clay); Ramraj / Pili Mitti (yellow goethite ochre); Geru / Laterite red earth; wood charcoal; seasonal forest leaf saps.",
                "ground": "Boiled tamarind seed kernel paste (Tamarindus indica branched xyloglucan, 1,735 kDa) alongside Mahua or Dhaora (Anogeissus latifolia) gum.",
                "chemistry": "High-molecular-weight xyloglucan crosslinks heavy clay and ochre platelets into a flexible film resistant to chalking and dust-off.",
                "tools": "Cow-dung and Chui Mitti mud walls (Digna) transitioning to archival canvas and paper; applied with chewed neem twigs (Koochi) and fine rigger brushes.",
            },
            "canvas_title": "Forest Metamorphosis: Signature Infill",
            "canvas_instruction": "Invent your own personal Jangarh Kalam signature pattern (dots, curved dashes, seed ovals, or water ripples) and fill every blank compartment of the Barasingha deer and Mahua canopy.",
            "canvas_img": img_uri("magazine-art/gond_canvas.jpg"),
            "swatches": [
                ("Chui Mitti (White Kaolin)", "#ECE9E0"),
                ("Ramraj (Yellow Ochre)", "#E29B23"),
                ("Laterite / Geru (Red Earth)", "#D64A29"),
                ("Wood Charcoal (Deep Black)", "#262320"),
            ],
            "drill_title": "3-Step Linework: Seed-Stipple Leaf",
            "drill_steps": [
                "Draw a sweeping, flame-shaped Mahua leaf outline with a curved central vein dividing the leaf into two symmetrical halves.",
                "Divide each half into three slender diagonal ribs curving outward from the central vein toward the leaf edge.",
                "Fill alternating ribs with tightly spaced micro-dots (Bindiya) and parallel curved dash strokes (Chawal) for acoustic rhythm.",
            ],
        },
        {
            "key": "phad",
            "chapter": "Chapter V · North Zone",
            "section": "Phad Scroll Painting",
            "studio_section": "Studio V · Phad",
            "left_page": 12,
            "right_page": 13,
            "title": "Phad Scroll Painting",
            "region": "Shahpura and Bhilwara (Mewar Region, Southern Rajasthan)",
            "gi": "GI App. No. 1265 (Filed 11 Jun 2024; Exam. Report Mar 2026, Under Examination; Chitran Kala Seva Sansthan)",
            "style_vars": "--t-ground:#F7F0E2; --t-wash:#ECE1CC; --t-accent:#AD2D1A; --t-opener-bg:#5C3418; --t-scrim-bottom:rgba(76,38,16,0.92);",
            "hero_mode": "full",
            "hero_img": img_uri("images/phad/mare.jpg"),
            "hero_pos": "center 42%",
            "hero_credit": "Kesar Kalmi & Pabuji in Royal Retinue: Bhilwara Joshi Lineage Phad Scroll",
            "p1": "Phad painting is a 400-year-old epic scroll tradition from Bhilwara and Shahpura safeguarded by the Joshi (Chhipa) family. Spanning fifteen feet for 14th-century folk hero Pabuji and up to thirty feet for Devnarayan, a Phad is a consecrated portable temple (Chalit Mandir). After the strict Panna outline sequence (yellow, red-brown, then black), the painter performs Aankh Kholna, painting the deity's eyes last to awaken divine presence.",
            "p2": "Itinerant Rebari and Gurjar priest-singers, the Bhopa and Bhopi, unfurl the scroll dusk-to-dawn during nocturnal Phad Vachan performances with the Rawanhattha bowed fiddle and brass diya lamp. Aged scrolls are ceremonially retired via Thandi Karna in Pushkar Lake. Padma Shri Shree Lal Joshi (1928 to 2009) founded Chitrashala in 1960 to train students beyond family lines.",
            "motifs": [
                {
                    "name": "Pabuji & Kesar Kalmi",
                    "img": img_uri("images/phad/mare.jpg"),
                    "pos": "52% 45%",
                    "scale": "1.6",
                    "desc": "Drawn largest in hierarchical scale astride his black mare Kesar Kalmi gifted by Deval Charani, Pabuji embodies Rebari pastoral protection, loyalty, and the sacred covenant of dharma.",
                },
                {
                    "name": "Moral Eyelines & Battle",
                    "img": img_uri("images/phad/battle.jpg"),
                    "pos": "55% 48%",
                    "scale": "1.5",
                    "desc": "Spatial gaze encodes ethics: righteous heroes and allies face inward toward one another in harmony and council, while villains face outward toward the scroll borders to signify discord.",
                },
            ],
            "rasayana": {
                "color": "Hinglu (cinnabar vermilion); Hartal (golden orpiment yellow); Jangal verdigris and Ramraj green; Geru ochre brown; Kesariya saffron orange; Kajal lampblack.",
                "ground": "Heavy stone minerals levigated on granite kharal mortars and bound with Kheriya / Babool gum (Acacia nilotica).",
                "chemistry": "Khadi cloth sized with boiled wheat Kalp starch and friction-burnished (Ghutai) with a cowrie shell (Mohra) prevents dense minerals from cracking when rolled.",
                "tools": "Handwoven khadi cotton (khaddar); painted with shed Indian palm squirrel-tail hair brushes (Gilhari ki baal) bound in hollow feather quills.",
            },
            "canvas_title": "The Portable Temple: Heroic Scroll Panel",
            "canvas_instruction": "Follow the traditional Phad color code (vermilion for divine power, saffron for courage, golden yellow for royalty, and green for prosperity) to complete this royal narrative register.",
            "canvas_img": img_uri("magazine-art/phad_canvas.jpg"),
            "swatches": [
                ("Hinglu (Cinnabar Red)", "#AF3320"),
                ("Hartal / Peori (Gold Yellow)", "#D89C2A"),
                ("Ramraj (Terre Verte Green)", "#5D7344"),
                ("Kesariya (Saffron Orange)", "#D26324"),
            ],
            "drill_title": "3-Step Linework: Jharokha Arch & Creeper",
            "drill_steps": [
                "Draw two vertical pavilion pillars topped by a five-lobed scalloped Rajput archway, adding a small lotus finial at the peak.",
                "Frame the outer edge of the panel with two parallel horizontal guide bands, then sketch a continuous waving vine down the center.",
                "Tuck alternating teardrop leaves and five-petal rosettes into every wave curve of the vine, finishing with a bold dark frame line.",
            ],
        },
    ]

    matrix_rows = [
        (
            "Substrate",
            "Karvi reed wattle-and-daub mud walls plastered with clay, cow dung (shend), and ferric red ochre (geru) wash.",
            "Unbleached handwoven kora cotton river-scoured, sun-bleached, and steeped in myrobalan nut and raw buffalo milk.",
            "Pond-clay and cow-dung bridal walls (Gobar lepan), courtyard floors (Aripana), and cow-dung primed rag paper (vasli).",
            "Architectural mud walls and hearths plastered with cow dung and riverbed white clay (Chui Mitti); now archival canvas and paper.",
            "Coarse handwoven khadi cotton (khaddar) stiffened with boiled wheat-flour starch (Kalp) and cowrie-shell burnished (Mohra).",
        ),
        (
            "Tools",
            "Masticated green bamboo twigs (kamthi) or dry grass stalks chewed at the tip into fibrous capillary brushes.",
            "Split bamboo or date-palm reed pen (kalam) bound with a sheep-wool ink reservoir ball; carved teak blocks in Machilipatnam.",
            "Cotton tufts wrapped around split bamboo slivers, matchsticks for fine Kachni lines, porcupine quills (kanta), and fingertips.",
            "Chewed neem twigs (Koochi), bird quills, and fingertips traditionally; ultra-fine rigger brushes (000 to 1) in modern Jangarh Kalam.",
            "Shed Indian palm squirrel-tail hair brushes (Gilhari ki baal) aligned and bound in hollow pigeon or eagle feather quills.",
        ),
        (
            "Pigments",
            "Single-pigment white stone-ground rice paste (Tandulache peeth) on red geru mud ground; rare Palash flower orange accents.",
            "Fermented iron-jaggery black (Kasimi), chay root and madder root crimson (alizarin), indigo vat blue, and pomegranate rind yellow.",
            "Mustard-oil lampblack (Kajal), sindoor and safflower (Kusum) red, turmeric yellow (Haldi), bilva green, indigo, and Palash orange.",
            "Forest-stream white kaolin clay (Chui Mitti), yellow goethite ochre (Ramraj), laterite red earth (Geru), charcoal, and leaf saps.",
            "Levigated stone minerals: cinnabar red (Hinglu), orpiment yellow (Hartal), terre verte green (Ramraj), geru, kesariya, and kajal.",
        ),
        (
            "Chemistry",
            "Babool tree gum (Dink, Acacia nilotica). Branched arabinogalactan plasticizes rice amylose starch, halting wall flaking.",
            "Myrobalan tannins plus raw buffalo milk lipids block capillary bleeding; ferrous acetate oxidizes to insoluble ferric tannate.",
            "Neem bark gum (Azadirachta indica galactan) and goat milk casein stabilize hydrophobic lampblack; turmeric shifts red in lime.",
            "Boiled tamarind seed kernel xyloglucan (1,735 kDa mucilage) and Mahua gum crosslink heavy clay platelets against chalking.",
            "Acacia gum (Kheriya / Babool) suspends dense mineral ores; wheat Kalp starch and cowrie calendering stop cracking when rolled.",
        ),
        (
            "Geometry",
            "Strictly three primitives: circles, triangles, and straight lines. Dual apex-to-apex triangles form bodies; spirals mark dance.",
            "Horizontal narrative registers (pattis) divided by floral vine borders (Bel); symmetrical three-tier Kalpavriksha Tree of Life.",
            "Horror Vacui (every void filled with motifs or hatching), parallel double-line outlines with cross-ticks, and large profile eyes.",
            "Floating silhouettes with no fixed horizon, trans-species metamorphosis (antlers blooming into trees), and signature infill.",
            "Conceptual hierarchy of scale (heroes largest), strict profile figures with almond eyes, and moral directional eyelines.",
        ),
        (
            "Purpose",
            "Matriarchal wedding murals (Lagnachauk) painted by Savasinis under Dhavaleri priestesses; harvest Tarpa dance for Mother Earth.",
            "Monumental Vijayanagara temple chariot hangings (Ther Seelai) and canopies used by Harikatha bards chanting epics.",
            "Matrilineal life-cycle sacraments, bridal Kohbar Ghar fertility murals, and Chhath Aripana accompanied by Maithili songs.",
            "Pardhan bardic priesthood translating three-stringed Bana fiddle songs into visual blessings honoring creator deity Bara Dev.",
            "Consecrated portable temple scrolls (Chalit Mandir) unfurled dusk-to-dawn by Bhopa singers with Rawanhattha; retired in Pushkar.",
        ),
    ]

    confluence_notes = [
        (
            "Warli vs. Madhubani",
            "Warli captures Sahyadri animism through stark geometric minimalism and zero facial features, whereas Madhubani expresses Maithili domestic sacraments through Horror Vacui, vibrant botanical dyes, and double-line contours.",
        ),
        (
            "Kalamkari vs. Phad",
            "Both are monumental cotton textile narrative traditions, yet Kalamkari uses organic mordant chemistry and bamboo pens for temple hangings, while Phad uses ground stone minerals and squirrel-hair brushes for hero epics.",
        ),
        (
            "Gond vs. Warli",
            "Both honor forest cosmologies, yet Warli adheres to monochromatic triangles on mud walls while Gond bursts into fluid trans-species metamorphosis and signature infill textures inspired by the Bana fiddle.",
        ),
    ]

    riddles = [
        (
            1,
            "The Kitchen & The Cowrie",
            "My thirty-foot cotton canvas is stiffened with cooked wheat flour and polished with a sea shell so heavy ground stone crystals never crack when rolled for desert travel. Which tradition am I?",
            "Phad Scroll Painting of Rajasthan (Kalp wheat-flour starch sizing and Mohra cowrie-shell burnishing protect heavy mineral crystals during flexure).",
        ),
        (
            2,
            "The Milk Barrier",
            "Before a single black line is drawn with my wool-wrapped reed pen, my unbleached cloth drinks raw buffalo milk and crushed astringent nuts so twenty-one-day fermented iron ink never bleeds. Which tradition am I?",
            "Srikalahasti Kalamkari of Andhra Pradesh (myrobalan tannins and raw buffalo milk lipids prevent lateral wicking of 21-day fermented Kasimi ink).",
        ),
        (
            3,
            "The Chewable Brush",
            "I reject all curved lines for human bodies, rely on a single white grain ground on a stone mill, and my artists chew green bamboo twigs with their molars to craft fibrous brushes. Which tradition am I?",
            "Warli Tribal Art of Maharashtra (masticated green bamboo kamthi twigs applying stone-ground Tandulache peeth rice paste in geometric forms).",
        ),
        (
            4,
            "The Silent Dread of Empty Space",
            "My artists believe blank spaces invite misfortune, so every inch of cow-dung primed paper is sealed with double outlines, crosshatched scales, or blossoms using soot stabilized by neem gum. Which tradition am I?",
            "Madhubani / Mithila Painting of Bihar (Horror Vacui infill on Gobar-lepan paper using Kajal lampblack stabilized with neem bark gum).",
        ),
    ]

    archives = [
        (
            "Paramparik Karigar",
            "Pan-India",
            "Kalamkari, Gond, Pottery & Traditional Crafts (Artisan Collective, Est. 1996)",
            "An artistic collective founded in 1996 to preserve and promote India's traditional arts and crafts. They support artisans directly, helping them sell their work, conducting workshops, and organizing exhibitions across India featuring authentic Kalamkari, Gond, and pottery.",
            "https://paramparikkarigar.com/",
        ),
        (
            "Dwaraka (Development of Weavers and Rural Artisans in Kalamkari Art)",
            "Srikalahasti, Andhra Pradesh",
            "Hand-Painted Srikalahasti Kalamkari (GI Reg. Srikalahasti Kalamkari)",
            "A non-profit social enterprise focused on reviving hand-painted Kalamkari in Srikalahasti, Andhra Pradesh. They empower women artisans and ensure the lineage of natural-dye, hand-drawn Kalamkari is protected from screen-printed imitations.",
            "https://dwarakacommunity.org/",
        ),
        (
            "Chitrashala by Kalyan Joshi (Joshi Kala Kendra)",
            "Bhilwara, Rajasthan",
            "Phad Painting & Scroll Storytelling (Founded 1960 by Padma Shri Shree Lal Joshi)",
            "Founded as Joshi Kala Kunj in 1960 by Padma Shri Shree Lal Joshi and later rebranded as Chitrashala. Located in Bhilwara, Rajasthan, it is the premier institution preserving Phad painting, led today by master artist Kalyan Joshi.",
            "https://www.phadchitra.com/",
        ),
        (
            "National Institute of Mithila Art (NIMA)",
            "Madhubani, Bihar",
            "Mithila / Madhubani Art (GI Reg. Madhubani Art)",
            "Dedicated to teaching and preserving the authentic styles of Madhubani (Mithila) art through structured certificate courses that ensure stylistic integrity, motifs, and traditional methods pass to new generations without dilution.",
            "https://mithila-art.com/",
        ),
        (
            "Tribes India (TRIFED)",
            "New Delhi & Pan-India",
            "All Tribal Arts: Gond, Warli, Saura, Pithora (Ministry of Tribal Affairs, Govt. of India)",
            "The Tribal Cooperative Marketing Development Federation of India (TRIFED) under the Ministry of Tribal Affairs. Tribes India markets authentic tribal products, ensuring fair prices and sovereign protection for Gond and Warli painters.",
            "https://tribesindia.com/ · https://trifed.tribal.gov.in/",
        ),
        (
            "Dastkari Haat Samiti",
            "New Delhi & Pan-India",
            "Pan-Indian Handicrafts & Handlooms (1,500+ Artisan Collective, Founded by Jaya Jaitly, 1986)",
            "A national association of over 1,500 Indian crafts-people founded by Jaya Jaitly in 1986, providing dignity, fair wages, and direct market access through haats (bazaars) and exhibitions without middlemen.",
            "https://dastkarihaat.com/",
        ),
    ]

    quiz_questions = [
        (
            1,
            "Warli Tribal Art",
            "What do the two inverted triangles forming a Warli human figure represent cosmologically?",
            [
                ("A", "Royal thrones of Maratha rulers"),
                (
                    "B",
                    "The harmonious balance of cosmic elements: upper triangle represents fire and sky (Purusha) and lower triangle represents earth and water (Prakriti)",
                ),
                ("C", "Navigational compass coordinates used by coastal sailors"),
                ("D", "Two sacred hills of the Western Ghats"),
            ],
            "B",
            "Human life joins two triangles: skyward celestial energy (Purusha) and earth-anchored balance (Prakriti).",
        ),
        (
            2,
            "Srikalahasti & Machilipatnam Kalamkari",
            "Why must organic cotton in Srikalahasti Kalamkari be treated with raw buffalo milk prior to painting?",
            [
                ("A", "To impart a glossy white industrial sheen to the fabric"),
                ("B", "To repel desert insects and humidity"),
                (
                    "C",
                    "Milk fat and natural proteins coat the fibers, preventing organic dyes from bleeding and feathering",
                ),
                ("D", "To make the cloth waterproof for temple courtyards"),
            ],
            "C",
            "Raw buffalo milk fats and casein proteins bond with cellulose to block capillary ink bleeding.",
        ),
        (
            3,
            "Madhubani / Mithila Painting",
            "What is the stylistic distinction between 'Kachni' and 'Bharni' styles in Madhubani art?",
            [
                (
                    "A",
                    "Kachni relies exclusively on delicate parallel cross-hatching linework, whereas Bharni utilizes bold, solid color fills",
                ),
                ("B", "Kachni uses synthetic acrylics, while Bharni uses clay minerals"),
                ("C", "Kachni is painted by men and Bharni by children"),
                ("D", "Kachni is painted on wood and Bharni on silk"),
            ],
            "A",
            "Kachni (line) uses fine bamboo-nib hatching; Bharni (filling) uses vibrant solid natural washes.",
        ),
        (
            4,
            "Pardhan Gond Tribal Art",
            "What is the 'Bana', and how is it related to the visual patterns in Gond art?",
            [
                ("A", "A type of woven bamboo hat worn by farmers"),
                ("B", "A natural red berry used for coloring lips"),
                ("C", "A stone mortar used for grinding spices"),
                (
                    "D",
                    "A 3-string bowed fiddle played by Pardhan bards; the rhythmic cadences of its songs inspire the artists' signature infill patterns",
                ),
            ],
            "D",
            "The Bana is the three-stringed bardic fiddle; artists describe stippling as playing its music onto paper.",
        ),
        (
            5,
            "Phad Scroll Painting",
            "What is the sacred ritual of 'Aankh Kholna' (Opening of the Eyes) in Phad scroll making?",
            [
                ("A", "Sprinkling the canvas with blessed holy water"),
                (
                    "B",
                    "The final ceremonial act where the master painter paints the deity's pupils, consecrating the cloth into a living shrine",
                ),
                ("C", "A night prayer before mixing cinnabar mineral pigments"),
                ("D", "Unrolling the scroll for the first time in front of royal patrons"),
            ],
            "B",
            "Painting the deity's eyes last awakens divine presence, transforming cloth into a consecrated temple.",
        ),
    ]

    pages_html = []

    # PAGE 1: FULL-BLEED FRONT COVER
    pages_html.append(f"""
    <section class="sheet sheet-fullbleed cover-front" data-page="1">
      <img class="cover-art-img" src="{img_uri('images/kalamkari/birds.jpg')}" alt="Kalamkari Celestial Peacocks & Kalpavriksha Canopy" />
      <div class="cover-scrim"></div>
      <div class="cover-inner">
        <div>
          <div class="cover-top-meta">
            <span>Complete Edition</span>
            <span>Living Art Heritage</span>
          </div>
          <h1 class="cover-masthead">KalāKathā</h1>
        </div>
        <div class="cover-bottom">
          <p class="cover-subtitle">Indigenous Indian Art as Living Identity</p>
          <div class="cover-lineage-bar">
            <span>Warli · Kalamkari · Madhubani · Pardhan Gond · Phad</span>
            <span>Material Science · Motifs · Studio Canvases</span>
          </div>
        </div>
      </div>
    </section>
    """)

    # PAGE 2: EDITORIAL MASTHEAD, CURATOR'S NOTE & HOW TO USE THIS GUIDE
    pages_html.append(f"""
    <section class="sheet sheet-left" data-page="2">
      <header class="running-head">
        <span class="brand">KalāKathā</span>
        <span>Opening Spread</span>
      </header>

      <div class="intro-masthead">
        <div>
          <span class="kicker" style="color:var(--warli-accent); margin-bottom:1.5mm;">Complete Edition</span>
          <div class="intro-wordmark">KalāKathā</div>
        </div>
        <div style="text-align:right;">
          <div class="serif-italic" style="font-size:12pt; color:var(--ink-secondary);">Indigenous Indian Art as Living Identity</div>
          <div class="meta-micro" style="margin-top:0.8mm;">Maharashtra · Andhra Pradesh · Bihar · Madhya Pradesh · Rajasthan</div>
        </div>
      </div>

      <div style="margin-bottom:6mm;">
        <span class="kicker" style="color:var(--warli-accent); margin-bottom:2mm;">Curator's Note · What KalāKathā Is</span>
        <div class="two-col-essay">
          <p class="editorial-copy dropcap" style="color:var(--ink-charcoal);">
            KalāKathā explores five unbroken indigenous Indian art lineages: Warli, Srikalahasti and Machilipatnam Kalamkari, Madhubani (Mithila), Pardhan Gond, and Phad Scroll Painting. Across the subcontinent, these traditions were never created as passive wall decoration. They grew as sacred domestic liturgies, portable temple shrines, oral song archives, and ecological maps sustained by hereditary communities across five distinct landscapes.
          </p>
          <p class="editorial-copy">
            Each tradition rests on empirical material science, regional pigment chemistry, and community-held symbolism. From stone-ground rice paste stabilized with babool tree gum on Sahyadri mud walls to twenty-one-day fermented iron ink locked into buffalo-milk cotton along the Swarnamukhi River, these art forms carry centuries of observational knowledge. This volume brings that field research off the screen and onto paper so you can read, study close-up motifs, draw directly on studio sheets, test natural pigments, and reflect at your own pace.
          </p>
        </div>
      </div>

      <div style="padding:4.5mm 0; border-top:0.5pt solid var(--hairline); border-bottom:0.5pt solid var(--hairline); margin-bottom:6mm;">
        <p class="serif-italic" style="font-size:14.5pt; line-height:1.36; color:var(--ink-charcoal); max-width:152mm;">
          "Every brushstroke in an indigenous Indian lineage begins in the soil, river water, tree resin, and song of the community that keeps it alive."
        </p>
      </div>

      <div class="tonal-strip" style="margin-top:auto; margin-bottom:3mm;">
        <div class="how-grid">
          <div>
            <span class="kicker" style="color:var(--warli-accent); margin-bottom:1mm;">Field Guide Orientation</span>
            <h2 class="serif-title" style="font-size:18pt; margin-bottom:1.5mm;">How to Use This Guide</h2>
            <p class="caption-micro" style="margin-bottom:1mm;">
              Designed to pair seamlessly with the KalāKathā web portal and Android app. Each spread pairs archival study on the left with hands-on practice on the right.
            </p>
            <div class="how-steps">
              <div>
                <div class="how-step-num">01</div>
                <div class="how-step-title">Chapters &amp; Motif Decoders (Pages 04-12)</div>
                <div class="how-step-body">Study each tradition's lineage, Geographical Indication status, zoomed-in motif crops, and Rasāyana pigment chemistry.</div>
              </div>
              <div>
                <div class="how-step-num">02</div>
                <div class="how-step-title">Studio Canvases (Pages 05-13)</div>
                <div class="how-step-body">Put pencil, ink, or earth wash directly on the page to complete half-drawn templates and match four authentic hues in split test wells.</div>
              </div>
              <div>
                <div class="how-step-num">03</div>
                <div class="how-step-title">Archival Lab &amp; Mastery (Pages 14-19)</div>
                <div class="how-step-body">Compare all five lineages across the Parallel Canvases matrix, solve four chemistry riddles, check your quiz score, and explore verified guilds.</div>
              </div>
              <div>
                <div class="how-step-num">04</div>
                <div class="how-step-title">Community Studio (Pages 16-17)</div>
                <div class="how-step-body">Write reflections and sketch an original tribute on paper, then photograph and publish both to KalāKathā online.</div>
              </div>
            </div>
          </div>

          <div class="qr-block-quiet">
            <img class="qr-img" src="{qr_web}" alt="KalāKathā Portal QR Code" />
            <span class="kicker" style="color:var(--warli-accent); margin-top:2.5mm; font-size:6pt;">Digital Companion</span>
            <div style="font-size:7.3pt; font-weight:600; margin-top:0.6mm; line-height:1.3;">Scan to Open KalāKathā</div>
            <div class="meta-micro" style="margin-top:0.8mm; font-size:5.8pt; white-space:nowrap;">kalaa-kathaa.vercel.app</div>
          </div>
        </div>
      </div>

      <footer class="folio-foot">
        <span class="folio-num">02</span>
        <span>Curator's Note &amp; Orientation</span>
      </footer>
    </section>
    """)

    # PAGE 3: VISUAL TABLE OF CONTENTS & SUBCONTINENTAL LINEAGE INDEX
    toc_left_rows = "".join(
        f'<li class="toc-row"><span class="toc-page">{p}</span><span class="toc-name">{esc(t)}</span></li>'
        for p, t in toc_left
    )
    toc_right_rows = "".join(
        f'<li class="toc-row"><span class="toc-page">{p}</span><span class="toc-name">{esc(t)}</span></li>'
        for p, t in toc_right
    )
    zone_rows = "".join(
        f'<div class="zone-line"><span class="tick-square"></span><span class="meta-micro" style="color:var(--warli-accent); font-weight:600; text-transform:uppercase;">{esc(z)}</span><span style="font-size:7.7pt; font-weight:600;">{esc(name)}</span><span class="meta-micro" style="text-align:right;">{esc(pg)}</span></div>'
        for z, name, pg in zones
    )

    pages_html.append(f"""
    <section class="sheet sheet-right" data-page="3">
      <header class="running-head">
        <span>Contents &amp; Regional Index</span>
        <span class="brand">KalāKathā</span>
      </header>

      <div class="panorama-ribbon">
        <img src="{img_uri('panorama.jpg')}" alt="Five Living Indian Art Lineages Panorama" />
      </div>
      <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:5.5mm;">
        <span class="caption-micro">From left to right: Warli ritual mural, Pardhan Gond sacred tree, Madhubani Kohbar, Srikalahasti Kalamkari, and Phad scroll narrative.</span>
        <span class="meta-micro" style="flex-shrink:0; margin-left:4mm;">SUBCONTINENTAL PANORAMA</span>
      </div>

      <div>
        <span class="kicker" style="color:var(--warli-accent); margin-bottom:1mm;">Volume Structure</span>
        <h2 class="serif-title" style="font-size:21pt;">Table of Contents</h2>
        <div class="toc-columns">
          <ol class="toc-list">{toc_left_rows}</ol>
          <ol class="toc-list">{toc_right_rows}</ol>
        </div>
      </div>

      <div class="zones-strip">
        <div style="display:flex; justify-content:space-between; align-items:baseline;">
          <div>
            <span class="kicker" style="color:var(--warli-accent);">Subcontinental Field Checklist</span>
            <h3 class="serif-title" style="font-size:14pt; margin-top:0.5mm;">Five Regional Zones of Living Custody</h3>
          </div>
          <span class="meta-micro">TICK AS YOU COMPLETE EACH SPREAD</span>
        </div>
        <div class="zones-grid">
          {zone_rows}
        </div>
      </div>

      <footer class="folio-foot">
        <span>Table of Contents</span>
        <span class="folio-num">03</span>
      </footer>
    </section>
    """)

    # PAGES 4–13: FIVE TRADITION SPREADS (LEFT OPENER + RIGHT STUDIO)
    for tr in traditions:
        if tr["hero_mode"] == "obsidian_split":
            hero_block = f"""
            <div class="tradition-hero-split">
              <div class="tradition-hero-split-text">
                <div class="hero-top-bar" style="border-bottom-color:rgba(244,242,236,0.22);">
                  <span>KalāKathā</span>
                  <span>{esc(tr['chapter'])}</span>
                </div>
                <div>
                  <span class="chapter-num" style="color:#E09B38;">{esc(tr['chapter'])}</span>
                  <h1 class="chapter-title" style="font-size:31pt;">{esc(tr['title'])}</h1>
                  <p class="chapter-region">{esc(tr['region'])}</p>
                  <div class="chapter-gi-strip" style="border-top-color:rgba(244,242,236,0.24);">
                    {esc(tr['gi'])}
                  </div>
                </div>
                <div class="meta-micro" style="color:rgba(244,242,236,0.68);">
                  {esc(tr['hero_credit'])}
                </div>
              </div>
              <div class="tradition-hero-split-art">
                <img src="{tr['hero_img']}" alt="{esc(tr['hero_credit'])}" style="object-position:{tr['hero_pos']};" />
              </div>
            </div>
            """
        else:
            hero_block = f"""
            <div class="tradition-hero">
              <img src="{tr['hero_img']}" alt="{esc(tr['hero_credit'])}" style="object-position:{tr['hero_pos']};" />
              <div class="tradition-hero-scrim"></div>
              <div class="tradition-hero-content">
                <div class="hero-top-bar">
                  <span>KalāKathā</span>
                  <span>{esc(tr['chapter'])}</span>
                </div>
                <div>
                  <span class="chapter-num">{esc(tr['chapter'])}</span>
                  <h1 class="chapter-title">{esc(tr['title'])}</h1>
                  <p class="chapter-region">{esc(tr['region'])}</p>
                  <div class="chapter-gi-strip">
                    <span>{esc(tr['gi'])}</span>
                    <span style="display:block; margin-top:0.6mm; opacity:0.85;">Plate: {esc(tr['hero_credit'])}</span>
                  </div>
                </div>
              </div>
            </div>
            """

        motif_html = "".join(
            f"""
            <div class="motif-item">
              <div class="motif-crop-frame">
                <img src="{m['img']}" alt="{esc(m['name'])}" style="object-position:{m['pos']}; transform:scale({m['scale']});" />
              </div>
              <div>
                <span class="kicker" style="color:var(--t-accent); font-size:5.8pt; margin-bottom:0.5mm;">Motif Detail</span>
                <h3 class="motif-name">{esc(m['name'])}</h3>
                <p class="motif-desc">{esc(m['desc'])}</p>
              </div>
            </div>
            """
            for m in tr["motifs"]
        )

        # LEFT PAGE (4, 6, 8, 10, 12)
        pages_html.append(f"""
        <section class="sheet tradition-left" style="{tr['style_vars']}" data-page="{tr['left_page']}">
          {hero_block}
          <div class="tradition-body">
            <div>
              <span class="kicker" style="color:var(--t-accent); margin-bottom:2mm;">Cultural &amp; Historical Lineage</span>
              <div class="tradition-essay-grid">
                <p class="editorial-copy dropcap">{esc(tr['p1'])}</p>
                <p class="editorial-copy">{esc(tr['p2'])}</p>
              </div>
            </div>

            <div class="motif-crops-row">
              {motif_html}
            </div>

            <div class="rasayana-band">
              <div class="rasayana-band-head">
                <span class="rasayana-band-title">Rasāyana · Material Chemistry</span>
                <span class="meta-micro">PIGMENTS · BINDERS · SUBSTRATE</span>
              </div>
              <div class="rasayana-grid">
                <div>
                  <span class="rasayana-field-label">Raw Color Sources</span>
                  <p class="rasayana-field-val">{esc(tr['rasayana']['color'])}</p>
                </div>
                <div>
                  <span class="rasayana-field-label">Ground &amp; Natural Binders</span>
                  <p class="rasayana-field-val">{esc(tr['rasayana']['ground'])}</p>
                </div>
                <div>
                  <span class="rasayana-field-label">Material Chemistry</span>
                  <p class="rasayana-field-val">{esc(tr['rasayana']['chemistry'])}</p>
                </div>
                <div>
                  <span class="rasayana-field-label">Substrate &amp; Tools</span>
                  <p class="rasayana-field-val">{esc(tr['rasayana']['tools'])}</p>
                </div>
              </div>
            </div>

            <footer class="folio-foot">
              <span class="folio-num">{tr['left_page']:02d}</span>
              <span>{esc(tr['section'])}</span>
            </footer>
          </div>
        </section>
        """)

        # RIGHT PAGE (5, 7, 9, 11, 13) — STUDIO CANVAS (PRESERVED DRAWING ASSET)
        swatch_html = "".join(
            f"""
            <div class="swatch-item">
              <div class="swatch-pair">
                <span class="swatch-ref" style="background-color:{hex_c};"></span>
                <span class="swatch-split-well"></span>
              </div>
              <div>
                <div class="swatch-name">{esc(lbl)}</div>
                <span class="swatch-hex">{esc(hex_c.upper())}</span>
              </div>
            </div>
            """
            for lbl, hex_c in tr["swatches"]
        )
        drill_html = "".join(
            f'<li class="drill-step"><span class="drill-step-tag">Step 0{idx}</span><span>{esc(s)}</span></li>'
            for idx, s in enumerate(tr["drill_steps"], start=1)
        )

        pages_html.append(f"""
        <section class="sheet sheet-right studio-page" style="{tr['style_vars']}" data-page="{tr['right_page']}">
          <header class="running-head">
            <span>{esc(tr['studio_section'])}</span>
            <span class="brand">KalāKathā</span>
          </header>

          <div class="studio-header">
            <div>
              <span class="kicker" style="color:var(--t-accent); margin-bottom:0.8mm;">Hands-On Studio Canvas</span>
              <h2 class="studio-title">{esc(tr['canvas_title'])}</h2>
            </div>
            <span class="meta-micro" style="color:var(--t-accent); font-weight:600; flex-shrink:0;">DRAW &amp; COMPLETE DIRECTLY ON PAGE</span>
          </div>

          <p class="studio-instruction">{esc(tr['canvas_instruction'])}</p>

          <div class="studio-canvas-stage">
            <img src="{tr['canvas_img']}" alt="{esc(tr['canvas_title'])}" />
          </div>

          <div class="studio-lower">
            <div>
              <span class="kicker" style="color:var(--t-accent); font-size:6pt;">Pigment Laboratory</span>
              <h3 class="serif-title" style="font-size:12.5pt; margin-top:0.4mm;">Palette Swatch Test</h3>
              <p class="caption-micro" style="font-size:6.5pt; margin-top:0.5mm;">Match each calibrated pigment square in both halves of the split circle.</p>
              <div class="swatch-grid">
                {swatch_html}
              </div>
            </div>

            <div class="drill-col">
              <span class="kicker" style="color:var(--t-accent); font-size:6pt;">Guided Linework</span>
              <h3 class="serif-title" style="font-size:12.5pt; margin-top:0.4mm;">{esc(tr['drill_title'])}</h3>
              <ol class="drill-steps">
                {drill_html}
              </ol>
            </div>
          </div>

          <footer class="folio-foot">
            <span>{esc(tr['studio_section'])}</span>
            <span class="folio-num">{tr['right_page']:02d}</span>
          </footer>
        </section>
        """)

    # PAGE 14: ARCHIVAL LAB — PARALLEL CANVASES MATRIX (PART I)
    p14_rows = "".join(
        f"""
        <tr>
          <td class="lab-dim-cell">{esc(r[0])}</td>
          <td>{esc(r[1])}</td>
          <td>{esc(r[2])}</td>
          <td>{esc(r[3])}</td>
        </tr>
        """
        for r in matrix_rows
    )
    conf_cols = "".join(
        f"""
        <div class="confluence-col">
          <div style="font-size:7.6pt; font-weight:700; color:var(--warli-accent); margin-bottom:1mm;">{esc(pair)}</div>
          <p class="caption-micro" style="font-size:7pt;">{esc(txt)}</p>
        </div>
        """
        for pair, txt in confluence_notes
    )

    pages_html.append(f"""
    <section class="sheet sheet-left lab-sheet" data-page="14">
      <header class="running-head">
        <span class="brand">KalāKathā</span>
        <span>Archival Laboratory · Parallel Canvases</span>
      </header>

      <div style="margin-bottom:2.5mm;">
        <span class="kicker" style="color:var(--warli-accent); margin-bottom:0.8mm;">Comparative Material Study · Part I</span>
        <h2 class="serif-title" style="font-size:21pt;">Parallel Canvases: Five Lineages Side by Side</h2>
        <p class="caption-micro" style="margin-top:1.2mm; max-width:165mm;">
          Read across the center spine from Page 14 to Page 15 to compare all five indigenous traditions by surface, tools, natural pigments, binding chemistry, geometry, and ritual purpose.
        </p>
      </div>

      <table class="lab-table">
        <colgroup>
          <col style="width:22mm;" />
          <col style="width:51mm;" />
          <col style="width:52mm;" />
          <col style="width:52mm;" />
        </colgroup>
        <thead>
          <tr>
            <th>Dimension</th>
            <th>Warli (Maharashtra)</th>
            <th>Kalamkari (Andhra Pradesh)</th>
            <th>Madhubani (Bihar)</th>
          </tr>
        </thead>
        <tbody>
          {p14_rows}
        </tbody>
      </table>

      <div class="confluence-wash">
        <span class="kicker" style="color:var(--warli-accent); font-size:6.2pt;">Curatorial Confluence Notes · Cross-Lineage Contrasts</span>
        <div class="confluence-grid">
          {conf_cols}
        </div>
      </div>

      <footer class="folio-foot">
        <span class="folio-num">14</span>
        <span>Parallel Canvases · Part I</span>
      </footer>
    </section>
    """)

    # PAGE 15: ARCHIVAL LAB — MATRIX (PART II), PIGMENT SPECTRUM & RIDDLES
    p15_rows = "".join(
        f"""
        <tr>
          <td class="lab-dim-cell">{esc(r[0])}</td>
          <td>{esc(r[4])}</td>
          <td>{esc(r[5])}</td>
        </tr>
        """
        for r in matrix_rows
    )

    spectrum_html = "".join(
        f"""
        <div>
          <span class="meta-micro" style="color:var(--ink-charcoal); font-weight:600; text-transform:uppercase;">{esc(tr['title'])}</span>
          <div class="spectrum-chips">
            {''.join(f'<span class="spectrum-chip" style="background:{hx};"></span>' for _, hx in tr['swatches'])}
          </div>
        </div>
        """
        for tr in traditions
    )

    riddles_html = "".join(
        f"""
        <div>
          <div style="font-family:var(--font-mono); font-size:6.3pt; font-weight:600; text-transform:uppercase; color:var(--warli-accent); margin-bottom:0.6mm;">
            Riddle 0{num} · {esc(title)}
          </div>
          <p class="caption-micro" style="font-size:6.9pt; line-height:1.34; color:var(--ink-charcoal);">{esc(q)}</p>
        </div>
        """
        for num, title, q, _ in riddles
    )

    pages_html.append(f"""
    <section class="sheet sheet-right lab-sheet" data-page="15">
      <header class="running-head">
        <span>Archival Laboratory · Parallel Canvases</span>
        <span class="brand">KalāKathā</span>
      </header>

      <div style="margin-bottom:2.5mm;">
        <span class="kicker" style="color:var(--warli-accent); margin-bottom:0.8mm;">Comparative Material Study · Part II</span>
        <h2 class="serif-title" style="font-size:21pt;">Central &amp; North Zones (Continued)</h2>
        <p class="caption-micro" style="margin-top:1.2mm;">
          Continue across from Page 14 to inspect Pardhan Gond and Phad Scroll Painting, compare the twenty natural pigments below, and solve the four material riddles.
        </p>
      </div>

      <table class="lab-table">
        <colgroup>
          <col style="width:22mm;" />
          <col style="width:77mm;" />
          <col style="width:78mm;" />
        </colgroup>
        <thead>
          <tr>
            <th>Dimension</th>
            <th>Pardhan Gond (Madhya Pradesh)</th>
            <th>Phad Scroll Painting (Rajasthan)</th>
          </tr>
        </thead>
        <tbody>
          {p15_rows}
        </tbody>
      </table>

      <div class="spectrum-bar">
        {spectrum_html}
      </div>

      <div class="riddles-wash">
        <div style="display:flex; justify-content:space-between; align-items:baseline;">
          <h3 class="serif-title" style="font-size:13.5pt;">Spot the Connection: Four Material Riddles</h3>
          <span class="meta-micro" style="color:var(--warli-accent); font-weight:600;">ANSWERS ON PAGE 19</span>
        </div>
        <div class="riddles-grid">
          {riddles_html}
        </div>
      </div>

      <footer class="folio-foot">
        <span>Parallel Canvases · Part II</span>
        <span class="folio-num">15</span>
      </footer>
    </section>
    """)

    # PAGE 16: HALL OF LIVING PERSPECTIVES (GUIDED REFLECTION JOURNAL)
    prompts = [
        (
            1,
            "Perspective Shift",
            "Did learning about a technique, pigment chemistry, or sacred story in this guide change how you see an everyday pattern, textile, or household object around you? Describe what you used to overlook and what you notice now.",
        ),
        (
            2,
            "Living Traditions Around You",
            "How is traditional art, seasonal floor drawing, natural dye work, or folk craft practiced, celebrated, or remembered in your own home, neighborhood, or family?",
        ),
        (
            3,
            "Cultural Parallels",
            "Does one of the five lineages here (Warli, Kalamkari, Madhubani, Pardhan Gond, or Phad) remind you of an indigenous art form, oral ballad, or textile craft from another region or country? What shared values connect them?",
        ),
    ]
    prompt_blocks = "".join(
        f"""
        <div class="journal-prompt-block">
          <div>
            <span class="kicker" style="color:var(--warli-accent); font-size:6.2pt; margin-bottom:0.8mm;">Prompt 0{n} · {esc(t)}</span>
            <p style="font-size:8.4pt; font-weight:500; line-height:1.42; color:var(--ink-charcoal);">{esc(body)}</p>
          </div>
          <div class="writing-lines">
            <div class="writing-rule"></div>
            <div class="writing-rule"></div>
            <div class="writing-rule"></div>
            <div class="writing-rule"></div>
            <div class="writing-rule"></div>
          </div>
        </div>
        """
        for n, t, body in prompts
    )

    pages_html.append(f"""
    <section class="sheet sheet-left" data-page="16">
      <header class="running-head">
        <span class="brand">KalāKathā</span>
        <span>Community Studio · Perspectives</span>
      </header>

      <div style="padding-bottom:3.5mm; border-bottom:0.5pt solid var(--hairline); margin-bottom:4.5mm;">
        <span class="kicker" style="color:var(--warli-accent); margin-bottom:0.8mm;">Guided Reflection Journal</span>
        <h2 class="serif-title" style="font-size:23pt;">Hall of Living Perspectives</h2>
        <p class="editorial-copy" style="font-size:8.3pt; color:var(--ink-secondary); margin-top:1.4mm;">
          Indigenous art lives in how we see everyday patterns, remember family crafts, and recognize shared human storytelling across cultures. Draft your reflections below, then publish your story to KalāKathā.
        </p>
      </div>

      <div style="flex:1; display:flex; flex-direction:column; gap:4mm; min-height:0;">
        {prompt_blocks}
      </div>

      <div class="tonal-strip" style="margin-top:4.5mm; margin-bottom:3mm; padding:3.8mm 5mm;">
        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:1mm;">
          <span class="serif-title" style="font-size:12.5pt;">Publish Your Reflection Online</span>
          <span class="meta-micro" style="color:var(--warli-accent); font-weight:600;">KALĀKATHĀ PORTAL</span>
        </div>
        <div class="meta-micro" style="color:var(--ink-charcoal); font-weight:600; font-size:7pt;">
          Open KalāKathā &gt; Prayoga &gt; Hall of Living Perspectives &gt; Click "+ Share Your Story"
        </div>
        <p class="caption-micro" style="margin-top:1mm;">
          Choose your story lens (Perspective Shifts, Living Traditions, or Global Parallels), select the inspiring tradition, enter your reflection, and publish.
        </p>
      </div>

      <footer class="folio-foot">
        <span class="folio-num">16</span>
        <span>Hall of Living Perspectives</span>
      </footer>
    </section>
    """)

    # PAGE 17: HALL OF LIVING LINEAGE (OPEN TRIBUTE STUDIO CANVAS)
    pages_html.append(f"""
    <section class="sheet sheet-right" data-page="17">
      <header class="running-head">
        <span>Community Studio · Lineage</span>
        <span class="brand">KalāKathā</span>
      </header>

      <div style="margin-bottom:4mm;">
        <span class="kicker" style="color:var(--warli-accent); margin-bottom:0.8mm;">Original Tribute Studio Sheet</span>
        <h2 class="serif-title" style="font-size:23pt;">Hall of Living Lineage</h2>
        <p class="editorial-copy" style="font-size:8.3pt; color:var(--ink-secondary); margin-top:1.4mm;">
          Create an original, unguided artwork in the open canvas below inspired by any of the five lineages in this edition. Whether you honor Warli geometry, Gond stippling, Mithila linework, Kalamkari florals, or Phad borders, let your drawing carry your own observation.
        </p>
      </div>

      <div class="studio-mat">
        <div class="studio-drawing-field">
          <span class="crop-tick crop-tl"></span>
          <span class="crop-tick crop-tr"></span>
          <span class="crop-tick crop-bl"></span>
          <span class="crop-tick crop-br"></span>
        </div>
      </div>

      <div style="margin-top:4mm; display:flex; flex-direction:column; gap:2.6mm;">
        <div class="meta-sign-row">
          <span>Artwork Title</span>
          <span class="meta-sign-line"></span>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:5mm;">
          <div class="meta-sign-row">
            <span>Tradition Inspired By</span>
            <span class="meta-sign-line"></span>
          </div>
          <div class="meta-sign-row">
            <span>Medium Used</span>
            <span class="meta-sign-line"></span>
          </div>
        </div>
        <div class="meta-sign-row">
          <span>Artist Name &amp; Date</span>
          <span class="meta-sign-line"></span>
        </div>
      </div>

      <div class="tonal-strip" style="margin-top:4.5mm; margin-bottom:3mm; padding:3.8mm 5mm;">
        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:1mm;">
          <span class="serif-title" style="font-size:12.5pt;">Exhibit Your Tribute Online</span>
          <span class="meta-micro" style="color:var(--warli-accent); font-weight:600;">CREATOR STUDIO</span>
        </div>
        <div class="meta-micro" style="color:var(--ink-charcoal); font-weight:600; font-size:7pt;">
          Open KalāKathā &gt; Prayoga &gt; Hall of Living Lineage &gt; Click "+ Add Your Tribute"
        </div>
        <p class="caption-micro" style="margin-top:1mm;">
          Take a clear, well-lit overhead photograph of your finished canvas, tag your pigment swatches, and drop interactive motif pins for visitors to decode.
        </p>
      </div>

      <footer class="folio-foot">
        <span>Hall of Living Lineage</span>
        <span class="folio-num">17</span>
      </footer>
    </section>
    """)

    # PAGE 18: VERIFIED ARCHIVES (COOPERATIVES & GUILD DIRECTORY, NO EMAILS)
    archive_cards = "".join(
        f"""
        <article class="archive-entry">
          <div>
            <span class="meta-micro" style="color:var(--warli-accent); font-weight:600; text-transform:uppercase;">{esc(reg)}</span>
            <h3 class="serif-title" style="font-size:13pt; line-height:1.12; margin-top:0.8mm;">{esc(name)}</h3>
            <div class="archive-focus">{esc(focus)}</div>
            <p class="caption-micro" style="font-size:7.4pt; line-height:1.42; color:var(--ink-charcoal);">{esc(desc)}</p>
          </div>
          <div style="margin-top:2.5mm; padding-top:1.8mm; border-top:0.5pt solid var(--hairline);">
            <span class="meta-micro" style="display:block; text-transform:uppercase;">Official Website</span>
            <span style="font-family:var(--font-mono); font-size:6.9pt; font-weight:600; color:var(--warli-accent); word-break:break-all;">{esc(url)}</span>
          </div>
        </article>
        """
        for name, reg, focus, desc, url in archives
    )

    pages_html.append(f"""
    <section class="sheet sheet-left" data-page="18">
      <header class="running-head">
        <span class="brand">KalāKathā</span>
        <span>Reference · Verified Archives</span>
      </header>

      <div style="margin-bottom:5.5mm;">
        <span class="kicker" style="color:var(--warli-accent); margin-bottom:0.8mm;">Artisan Governance &amp; GI Protection Registry</span>
        <h2 class="serif-title" style="font-size:23pt;">Verified Archives</h2>
        <p class="editorial-copy" style="font-size:8.4pt; color:var(--ink-secondary); margin-top:1.4mm; max-width:166mm;">
          Supporting indigenous art begins with respecting community ownership and learning directly from authenticated guilds. Each organization below is a verified cooperative, academy, or national craft body indexed in the KalāKathā <span style="font-family:var(--font-mono); color:var(--warli-accent); font-size:7.6pt;">/archives</span> registry.
        </p>
      </div>

      <div class="archive-grid">
        {archive_cards}
      </div>

      <footer class="folio-foot">
        <span class="folio-num">18</span>
        <span>Verified Archives Directory</span>
      </footer>
    </section>
    """)

    # PAGE 19: KNOWLEDGE CHECK & INVERTED ANSWER KEY
    quiz_html = "".join(
        f"""
        <div class="quiz-block">
          <span class="meta-micro" style="color:var(--warli-accent); font-weight:600; text-transform:uppercase;">{esc(trad)}</span>
          <div style="font-size:8pt; font-weight:700; line-height:1.3; margin-top:0.4mm; color:var(--ink-charcoal);">
            <span style="font-family:var(--font-mono); color:var(--warli-accent); margin-right:1.5mm;">Q{num}.</span>{esc(q)}
          </div>
          <div class="quiz-opts">
            {''.join(f'<div class="quiz-opt"><span class="quiz-bubble">{ltr}</span><span>{esc(txt)}</span></div>' for ltr, txt in opts)}
          </div>
        </div>
        """
        for num, trad, q, opts, _, _ in quiz_questions
    )

    quiz_key_html = "".join(
        f'<p style="margin-bottom:0.9mm;"><strong>Q{num}: {ans}.</strong> {esc(expl)}</p>'
        for num, _, _, _, ans, expl in quiz_questions
    )
    riddle_key_html = "".join(
        f'<p style="margin-bottom:0.9mm;"><strong>Riddle {num} ({esc(title)}):</strong> {esc(ans)}</p>'
        for num, title, _, ans in riddles
    )

    pages_html.append(f"""
    <section class="sheet sheet-right" data-page="19">
      <header class="running-head">
        <span>Reference · Knowledge Check</span>
        <span class="brand">KalāKathā</span>
      </header>

      <div style="padding-bottom:2.4mm; border-bottom:0.5pt solid var(--hairline); margin-bottom:2.8mm;">
        <span class="kicker" style="color:var(--warli-accent); margin-bottom:0.6mm;">Cultural Mastery Check</span>
        <h2 class="serif-title" style="font-size:20pt;">Knowledge Check: Five Living Lineages</h2>
        <p class="caption-micro" style="margin-top:0.8mm;">
          Circle one answer per question across all five chapters, then turn the page upside down to verify both the quiz and Page 15 riddles.
        </p>
      </div>

      <div class="quiz-stack">
        {quiz_html}
      </div>

      <div class="answer-key-wash">
        <div class="inverted-key">
          <div style="display:flex; justify-content:space-between; align-items:baseline; padding-bottom:1.2mm; margin-bottom:1.6mm; border-bottom:0.5pt solid var(--hairline);">
            <span class="kicker" style="color:var(--warli-accent); font-size:6.2pt;">Official Answer Key · Turn Page 180° to Read</span>
            <span class="meta-micro">QUIZ (P.19) &amp; RIDDLES (P.15)</span>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:5mm; font-size:6.5pt; line-height:1.3; color:var(--ink-charcoal);">
            <div>
              <div class="meta-micro" style="color:var(--warli-accent); font-weight:600; margin-bottom:1mm;">MASTERY QUIZ (PAGE 19)</div>
              {quiz_key_html}
            </div>
            <div>
              <div class="meta-micro" style="color:var(--warli-accent); font-weight:600; margin-bottom:1mm;">PARALLEL RIDDLES (PAGE 15)</div>
              {riddle_key_html}
            </div>
          </div>
        </div>
      </div>

      <footer class="folio-foot">
        <span>Knowledge Check &amp; Answer Key</span>
        <span class="folio-num">19</span>
      </footer>
    </section>
    """)

    # PAGE 20: UNDERSTATED MUSEUM COLOPHON BACK COVER
    pages_html.append(f"""
    <section class="sheet sheet-fullbleed cover-back" data-page="20">
      <div class="back-top">
        <div style="display:flex; align-items:center; gap:4mm;">
          <div class="back-logo-wrap">
            <img src="{img_uri('logo.png')}" alt="KalāKathā Emblem" />
          </div>
          <div>
            <div style="font-family:var(--font-display); font-size:22pt; font-weight:600; letter-spacing:0.1em; text-transform:uppercase; line-height:0.95; color:#FAF6EE;">KalāKathā</div>
            <div style="font-family:var(--font-display); font-style:italic; font-size:10.5pt; color:rgba(244,239,230,0.78); margin-top:1mm;">Indigenous Indian Art as Living Identity</div>
          </div>
        </div>
        <div style="text-align:right; font-family:var(--font-mono); font-size:6.6pt; letter-spacing:0.18em; text-transform:uppercase; color:#D9A443;">
          Complete Edition
        </div>
      </div>

      <div class="back-feedback-wash">
        <span class="kicker" style="color:#D9A443; margin-bottom:2mm;">Reader Dialogue</span>
        <h2 class="serif-title" style="font-size:24pt; color:#FAF6EE; margin-bottom:2.5mm;">Share Your Feedback</h2>
        <p style="font-size:9pt; line-height:1.58; color:rgba(244,239,230,0.86); max-width:148mm; margin-bottom:4.5mm;">
          Did a motif decoder spark a new question, or did a studio canvas inspire your next sketch? Share your impressions of this volume and the KalāKathā digital platform so we can continue refining our research and studio tools.
        </p>
        <div style="padding-top:3.5mm; border-top:0.5pt solid rgba(244,239,230,0.22);">
          <span style="font-family:var(--font-mono); font-size:6.3pt; letter-spacing:0.16em; text-transform:uppercase; color:rgba(244,239,230,0.62); display:block; margin-bottom:1mm;">How to Submit Feedback Online</span>
          <div style="font-family:var(--font-mono); font-size:7.6pt; color:#D9A443; line-height:1.48;">
            Log in to KalāKathā &gt; Open the main page &gt; Click your Profile icon &gt; Select "Share Feedback" to submit your response.
          </div>
        </div>
      </div>

      <div class="back-colophon-cols">
        <div>
          <span class="kicker" style="color:#D9A443; font-size:6.2pt; margin-bottom:1.5mm;">Research &amp; Provenance Sources</span>
          <p style="font-size:7.5pt; line-height:1.52; color:rgba(244,239,230,0.8);">
            Compiled from verified field documentation, Intellectual Property India Geographical Indications (GI) Registry dossiers, Indira Gandhi National Centre for the Arts (IGNCA), National Crafts Museum (New Delhi), Bharat Bhavan (Bhopal), and open-access conservation chemistry literature.
          </p>
        </div>
        <div>
          <span class="kicker" style="color:#D9A443; font-size:6.2pt; margin-bottom:1.5mm;">Living Custodians Acknowledged</span>
          <p style="font-size:7.5pt; line-height:1.52; color:rgba(244,239,230,0.8);">
            The Warli Savasini and Dhavaleri lineages of Palghar; Srikalahasti and Machilipatnam Kalamkari guilds; Mithila women artists of Bihar; Pardhan Gond bards and painters of Patangarh and Dindori; and the Joshi Phad masters and Bhopa-Bhopi storytellers of Rajasthan.
          </p>
        </div>
      </div>

      <div class="back-publisher-bar">
        <div class="back-qr-row">
          <div class="back-qr-unit">
            <img class="qr-img" src="{qr_web}" alt="KalāKathā Web Portal QR" />
            <div>
              <span style="font-family:var(--font-mono); font-size:6pt; letter-spacing:0.16em; text-transform:uppercase; color:#D9A443; display:block;">Web Portal</span>
              <div style="font-family:var(--font-display); font-size:11pt; color:#FAF6EE; margin-top:0.5mm;">Scan to Open KalāKathā</div>
              <div style="font-family:var(--font-mono); font-size:6.2pt; color:rgba(244,239,230,0.68); margin-top:0.6mm;">kalaa-kathaa.vercel.app</div>
            </div>
          </div>

          <div class="back-qr-unit">
            <img class="qr-img" src="{qr_apk}" alt="KalāKathā Android App QR" />
            <div>
              <span style="font-family:var(--font-mono); font-size:6pt; letter-spacing:0.16em; text-transform:uppercase; color:#D9A443; display:block;">Android App</span>
              <div style="font-family:var(--font-display); font-size:11pt; color:#FAF6EE; margin-top:0.5mm;">Download Android App</div>
              <div style="font-family:var(--font-mono); font-size:6.2pt; color:rgba(244,239,230,0.68); margin-top:0.6mm;">kala-katha.apk</div>
            </div>
          </div>
        </div>

        <div style="text-align:right; font-family:var(--font-mono); font-size:6.4pt; letter-spacing:0.14em; text-transform:uppercase; color:#FAF6EE; font-weight:600; white-space:nowrap;">
          © 2026 KALĀKATHĀ
        </div>
      </div>
    </section>
    """)

    full_doc = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>KalāKathā: Complete Edition (20 Pages)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{css_uri}" />
</head>
<body>
{''.join(pages_html)}
</body>
</html>
"""

    body_part = full_doc.split("<body>", 1)[1]
    assert "<svg" not in body_part.lower(), "SVG element detected in HTML body!"
    assert "\u2014" not in full_doc, "Em-dash detected in HTML document!"
    assert not re.search(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", body_part), "Email address detected in HTML body!"

    out_html = DIST_DIR / "complete-edition.html"
    out_html.write_text(full_doc, encoding="utf-8")
    print(f"WROTE_HTML={out_html}")
    return out_html


if __name__ == "__main__":
    build_html()
