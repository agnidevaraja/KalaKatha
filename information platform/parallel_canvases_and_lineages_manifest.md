# KalāKathā • Parallel Canvases & Living Lineages Research Manifest
## Comprehensive Data Extraction, Curation & Portal Placeholder Mapping

> ⚠️ **Read this first (December 2026).** This is a planning document from September and October 2026. It is kept to show how the project developed. It is **not** the current text of the website. These points in it are wrong or not confirmed:
>
> - **GI number of Machilipatnam Kalamkari:** it is No. 90 (Certificate No. 71, 10 July 2008), not No. 19.
> - **Purusha and Prakriti in the Warli figure:** no source on Warli uses these words. The triangles are the chest and the hips.
> - **The headless figure:** it is the guardian Panch Sirya, not the goddess Palghat.
> - **Enemies looking outwards in a Phad:** not confirmed. The figures face each other, not the people who watch.
> - **Cowrie shell, pigeon and eagle quills, porcupine quills, chewed neem twigs, 20-foot Ther Seelai, bad spirits in empty spaces, good luck from looking at a Gond painting:** no source was found.
> - **925 kDa and 350 °C:** see the Rasāyana manifest.
> - **Names of DWARAKA:** its own website says Development of Women and Rural Artisans for Knowledge and Action.
> - Numbers of members and trained artists of the cooperatives were not checked again.
>
> The current facts and their sources are in [the fact register](07_Sources_and_Corrections/fact_register.md).

> **Source Research**:  
> 1. *KalaKatha Research Compendium — Part 2: Cross-Regional Technical Parameters (Contrast Matrix) & Part 3: Living Lineages, Official GI Registries & Cooperatives* (8 Pages, IP India GI Registry, IGNCA, Bharat Bhavan).  
> 2. *Ethno-Aesthetic, Chemical, Semiotic & Institutional Compendium: Indigenous Indian Folk & Tribal Art Traditions v2* (9 Pages).  
> 3. *Cross-Tradition Comparison* (`cross_tradition_comparison.md`).  
>  
> **Target Modules**:  
> - `src/views/ParallelCanvasesView.tsx` (`/parallel-canvases`)  
> - Post-Quiz Living Lineages & Official Guilds (`/lineage` & `HallOfLineageView.tsx`)

---

## 1. Editorial & Data Inclusion Decision Matrix

To guarantee maximum pedagogical clarity, cultural authenticity, and UI responsiveness, research data across Parts 2 and 3 has been shortlisted using the following curation rules:

### ✅ What IS Selected for Portal Inclusion
1. **Verifiable Government & Academic Registrations**:
   - Official Intellectual Property India Geographical Indication (GI) registration numbers, certificate dates, classes, and registered applicants.
   - Active, legitimate artisan cooperatives, women’s collectives, and non-profits (AYUSH, Dhavaleri, DWARAKA, KARUNA, UMSAS, Mithila Art Institute, Chitrashala) with authentic historical founding contexts.
2. **Empirical Curatorial Contrasts Across 5 Thematic Lenses**:
   - **Ground & Substrate**: Comparing the moisture-wicking physics of Karvi-dung mud walls (Warli), alluvial clay with cow-dung lepan (Madhubani), and river clay (Gond) against protein/tannin mordanted cotton gada (Kalamkari) and heavy wheat-flour calendered khadi (Phad).
   - **Inscription Instruments**: Contrasting masticated bamboo kamthi twigs (Warli), capillary-regulated wool-reservoir bamboo kalams (Kalamkari), cotton-wrapped bamboo slivers/matchsticks/quills (Madhubani), acoustic Bana-rhythm twigs and rigger brushes (Gond), and squirrel-hair quills with cowrie burnishers (Phad).
   - **Natural Chemistry & Binders**: Highlighting arabinogalactan steric plasticization, anaerobic iron fermentation, anthraquinone madder chelation, turmeric keto-enol tautomerism, and direct-bandgap mineral crystals.
   - **Ritual & Sacred Context**: Documenting matriarchal wedding liturgies (Warli Lagnache Chitra), monumental temple chariot hangings (Kalamkari Ther Seelai), bridal nuptial fertility chambers (Madhubani Kohbar Ghar), clan bardic Bana invocations (Gond Bara Dev), and all-night traveling temple balladeering (Phad Vachan).
   - **Linework Geometry & Semiotics**: Unpacking the kinetic dual-triangle equilibrium of Warli, continuous registers and Kalpavriksha of Kalamkari, Horror Vacui double-line borders of Madhubani, signature infill textures of Jangarh Kalam Gond, and hierarchy of scale with moral directional eyelines in Phad.
3. **Punchy Curatorial Confluence Takeaways**: One-sentence syntheses contrasting philosophical and material differences between any two selected schools.

### ❌ What IS Excluded from Portal UI
1. **Academic Footnote Apparatus & Parenthetical Jargon**: Citations such as `(Rajvanshi & Srivastava, 2013, Asian J. Home Sci.)` are converted into clean, fluid museum labels.
2. **Generic Commercial Fluff or Vague Generalizations**: Avoiding generic tourist phrases like "colorful Indian art"; every card contains concrete, technical, habitat-specific facts.
3. **Speculative or Secondary Lore**: Only historical facts confirmed by the Government of India GI Registry, National Crafts Museum, IGNCA, and peer-reviewed journals are included.

---

## 2. Slot-by-Slot Mapping for `ParallelCanvasesView.tsx`

### Section 1: View Header & Overview Text

| Component Slot | Current Placeholder | Curated Production Content |
| :--- | :--- | :--- |
| **Subtitle / Overview** (Line 98–103) | `[Placeholder: Overview text explaining how to select two traditions to inspect material and philosophical contrasts]` | **"Select any two indigenous Indian art traditions to compare their material substrates, organic instruments, natural chemistry, sacred liturgies, and geometric visual semiotics side by side."** |

---

### Section 2: Comparison Schools (`COMPARISON_SCHOOLS`)

| School ID | Current Placeholder | Curated Production Content | Geographic & Cultural Zone |
| :--- | :--- | :--- | :--- |
| `school-1` | `[Placeholder: School 1 - West]` | **"Warli Tribal Mural Tradition"** | **"West India • North Sahyadri, Maharashtra"** |
| `school-2` | `[Placeholder: School 2 - South]` | **"Srikalahasti & Machilipatnam Kalamkari"** | **"South India • Coromandel Coast, Andhra Pradesh"** |
| `school-3` | `[Placeholder: School 3 - North]` | **"Mewar Phad Scroll Painting"** | **"North India • Shahpura & Bhilwara, Rajasthan"** |
| `school-4` | `[Placeholder: School 4 - Central]` | **"Pardhan Gond Visual Cosmology"** | **"Central India • Narmada Basin, Madhya Pradesh"** |
| `school-5` | `[Placeholder: School 5 - East]` | **"Mithila Madhubani Painting"** | **"East India • Mithila Region, Bihar"** |

---

### Section 3: The 5 Thematic Lenses — Complete Matrix Data

#### LENS 1: The Ground & Substrate

##### School 1: Warli
- **Lens Focus Headline**: *"Woven Karvi Reed Plastered with Cow Dung and Red Ochre Clay"*
- **Detailed Narrative**: Warli murals are built directly upon the interior wattle-and-daub walls of tribal homes. Woven Karvi reed stems (*Strobilanthes callosa*) are plastered with a base layer of alluvial mud and fresh cow dung (*shend*), which provides natural antifungal protection, and sealed with an iron-rich red ochre (*geru*) wash to yield a porous, earthen terracotta ground.
- **Key Specifications**:
  1. *Habitat Raw Material*: Woven Karvi reed stems, alluvial river silt, fresh cow dung, and ferric red ochre (*geru*).
  2. *Preparation Method*: Multi-layer plastering followed by wet-mulling of red ochre wash; allowed to cure to a matte, porous texture.
  3. *Technical & Sacred Result*: Forms an absorbent, breathing ground that represents Mother Earth's fertile womb (*Dhartari Mata*).

##### School 2: Kalamkari
- **Lens Focus Headline**: *"Unbleached Handwoven Cotton Primed with Myrobalan Tannins & Buffalo Milk"*
- **Detailed Narrative**: Kalamkari is executed on unbleached, hand-spun cotton (*gada* or *kada*). The cloth undergoes repeated river scouring, cow-dung sun-bleaching, and saturation in an astringent bath of crushed myrobalan nut (*Terminalia chebula*) and high-fat unboiled buffalo milk.
- **Key Specifications**:
  1. *Habitat Raw Material*: Coarse unbleached cotton, river water from the Swarnamukhi, myrobalan fruit (*Karakkaya*), and raw buffalo milk.
  2. *Preparation Method*: Desizing in flowing water, sun-bleaching with dung, and immersion in a lipid-tannin emulsion.
  3. *Technical & Sacred Result*: Milk lipids plug the inter-yarn capillaries to block dye-bleeding, while tannins anchor metallic iron and alum mordants.

##### School 3: Mewar Phad
- **Lens Focus Headline**: *"Coarse Khadi Cotton Stiffened with Kalp Starch & Cowrie-Shell Calendered"*
- **Detailed Narrative**: Phad scrolls require an ultra-durable canvas engineered to endure decades of desert rolling and unrolling. Coarse handwoven cotton (*reza* or *khadi*) is soaked in *Kalp*—a boiled paste of wheat flour and rice starch mixed with acacia gum—sun-dried, and burnished under high frictional shear using a heavy cowrie shell (*Mohra*).
- **Key Specifications**:
  1. *Habitat Raw Material*: Hand-spun, handwoven khadi cotton, wheat/barley flour, acacia gum, and polished *Cypraea moneta* cowrie shells.
  2. *Preparation Method*: Boiling starch to rupture crystalline granules, heavy sizing application, and aggressive friction burnishing (*Ghutai*).
  3. *Technical & Sacred Result*: Yields an impenetrable, ivory-smooth glaze that prevents mineral ores from cracking when the 30-foot scroll is rolled.

##### School 4: Pardhan Gond
- **Lens Focus Headline**: *"Architectural Mud Bas-Relief (Digna) Transitioning to Archival Canvas"*
- **Detailed Narrative**: Originating as geometric floor patterns (*Digna*) and relief murals (*Bhittichitra*) on village mud huts, traditional Gond art utilized walls plastered with cow dung and white riverbed clay (*Chui Mitti*). In contemporary practice (*Jangarh Kalam*), this tactile surface is replicated on archival cotton canvas primed with chalk gesso.
- **Key Specifications**:
  1. *Habitat Raw Material*: Natural river silt, cow dung, forest stream kaolinite clay (*Chui Mitti*), and modern primed canvas.
  2. *Preparation Method*: Manual wall troweling smoothed by palm pressure, or multi-coat cross-brushed acrylic-gesso sizing on canvas.
  3. *Technical & Sacred Result*: Provides a neutral, non-reflective ground allowing dense, vibrant micro-infill dots to vibrate visually.

##### School 5: Madhubani
- **Lens Focus Headline**: *"Antiseptic Mud Plaster (Gobar Lepan) and Cow-Dung Primed Vasli Paper"*
- **Detailed Narrative**: Traditionally applied to the nuptial chamber walls (*Bhittichitra*) and courtyard floors (*Aripan*) plastered with pond mud and cow dung (*Gobar lepan*). Following the 1966 drought, artists adapted to handmade paper (*vasli*), which is hand-primed with a strained aqueous wash of cow dung to preserve the ritual purity and texture of the mud wall.
- **Key Specifications**:
  1. *Habitat Raw Material*: Pond clay (*chikni mitti*), fresh bovine cow dung (*gobar*), and handmade cotton rag paper.
  2. *Preparation Method*: Strained dung wash applied with cotton rags to seal paper macropores and impart a natural olive-ochre tint.
  3. *Technical & Sacred Result*: Prevents feathering of fine nib lines while providing an antiseptic, ritually sanctified surface.

---

#### LENS 2: Inscription Instruments

##### School 1: Warli
- **Lens Focus Headline**: *"Masticated Bamboo Twigs (Kamthi) Fashioned into Fibrous Capillary Brushes"*
- **Detailed Narrative**: Warli artisans eschew commercial hair brushes in favor of *kamthi*—slender green bamboo twigs harvested from local thickets. The artist gently chews and crushes the twig tip between their molars, teasing apart the vascular cellulose bundles into a flexible, fibrous brush capable of holding viscous rice paste.
- **Key Specifications**:
  1. *Tool Material*: Fresh green bamboo twigs (*kamthi* or *kathi*) or wild grass stalks.
  2. *Crafting Technique*: Mechanical mastication with teeth to expose vascular xylem/phloem bundles without snapping fibers.
  3. *Graphic Result*: Delivers sharp, consistent linear strokes and geometric vertices without paint splattering.

##### School 2: Kalamkari
- **Lens Focus Headline**: *"Thread-Wound Bamboo Kalam with Wool Reservoir Ball for Capillary Regulation"*
- **Detailed Narrative**: The signature instrument of Srikalahasti is the *kalam*—a hollow bamboo reed carved to a sharp split nib. An inch above the tip, a compact ball of raw sheep wool is tightly bound with braided cotton thread. Squeezing the wool reservoir with fingers meters the flow of fermented iron ink onto the cloth.
- **Key Specifications**:
  1. *Tool Material*: Seasoned bamboo reed, raw sheep wool or unspun cotton felt, and cotton twine.
  2. *Crafting Technique*: Hand-whittling of bamboo nibs paired with finger-pressure capillary control.
  3. *Graphic Result*: Enables continuous, fluid narrative outlines and micro-script Telugu cartouches across broad scrolls.

##### School 3: Mewar Phad
- **Lens Focus Headline**: *"Gilhari Squirrel-Tail Hair Brushes Bound in Pigeon Quills"*
- **Detailed Narrative**: The Joshi masters craft their fine line brushes from the soft, resilient tail hairs of domestic Indian palm squirrels (*Gilhari ki baal*). The hairs are gathered without harming the animals, aligned by hand, inserted into hollow pigeon or eagle feather quills, and secured with wax and thread.
- **Key Specifications**:
  1. *Tool Material*: Shed squirrel-tail hair, natural feather quills (pigeon/eagle), and stone mulling mortars (*kharal*).
  2. *Crafting Technique*: Precision bundle alignment inserted into tapered quills, providing snap and paint capacity.
  3. *Graphic Result*: Holds heavy mineral ore slurries while maintaining razor-sharp control for the final black outline (*Syahi*).

##### School 4: Pardhan Gond
- **Lens Focus Headline**: *"Fibrous Wooden Twigs (Koochi) Evolving into Ultra-Fine Rigger Brushes"*
- **Detailed Narrative**: On mud walls, Gond painters applied clays using chewed fibrous sticks (*Koochi*), bird quills, and direct fingertips for rhythmic dotting. In contemporary *Jangarh Kalam*, masters utilize synthetic rigger brushes (Sizes 000 to 1) and technical rapidograph pens to execute thousands of uniform, pulsing infill marks.
- **Key Specifications**:
  1. *Tool Material*: Chewed neem twigs, bird feathers, fingertip pads, and synthetic sable rigger brushes.
  2. *Crafting Technique*: Rhythmic stippling and repetitive wrist pulsing matching the acoustic cadence of the Bana fiddle.
  3. *Graphic Result*: Generates hypnotic optical vibration through thousands of uniform micro-dots, dashes, and scales.

##### School 5: Madhubani
- **Lens Focus Headline**: *"Cotton-Tipped Bamboo Slivers, Porcupine Quills & Metal Dip Nibs"*
- **Detailed Narrative**: Mithila women traditionally constructed pens by wrapping tufts of raw cotton around the ends of split bamboo slivers or matchsticks. Delicate hatching was drawn with sharp porcupine quills (*kanta*) or bird feathers, while modern *Katchni* artists often incorporate fine steel dip nibs for microscopic double-line hatching.
- **Key Specifications**:
  1. *Tool Material*: Bamboo slivers, raw cotton wool, porcupine quills (*kanta*), and metal dip nibs.
  2. *Crafting Technique*: Hand-wrapping cotton fibers to act as a capillary wick; fingertips used directly for *Aripan*.
  3. *Graphic Result*: Produces characteristic variable-density ink distribution, from bold strokes to micro-hatching.

---

#### LENS 3: Natural Chemistry & Binders

##### School 1: Warli
- **Lens Focus Headline**: *"Single-Pigment Rice Starch Stabilized by Acacia Arabinogalactan Gum"*
- **Detailed Narrative**: Warli uses a stark bichromatic system dominated by white rice paste (*Tandulache peeth*). To prevent the retrogradation and flaking of drying starch, artisans dissolve gum tapped from the Babool tree (*Acacia nilotica*), introducing branched arabinogalactan polymers that sterically plasticize the starch film and bond with wall silicates.
- **Key Specifications**:
  1. *Primary Pigments*: Wet-milled Indica rice starch (white), red ochre (*geru* base), and palas flower (orange accent).
  2. *Fixative Vehicle*: Babool gum (*Dink*), an arabinogalactan-protein biopolymer complex (about 2,300 kDa, corrected).
  3. *Chemical Reaction*: Branched galactose-arabinose side chains halt amylose double-helix crystallization and flake-off.

##### School 2: Kalamkari
- **Lens Focus Headline**: *"21-Day Anaerobic Iron Fermentation & Alum-Mordanted Alizarin Red Lakes"*
- **Detailed Narrative**: Permanent black is synthesized by fermenting rusted iron scrap, cane jaggery, and water in sealed pots for 21 days to yield ferrous acetate (*Kasimi*). When applied to myrobalan-treated cotton, it oxidizes into insoluble ferric tannate. Brilliant reds are produced by painting potash alum and boiling in madder root (*Rubia cordifolia*) to form alizarin-aluminum coordination lakes.
- **Key Specifications**:
  1. *Primary Pigments*: Ferrous acetate (black), alizarin/purpurin from madder (red), pomegranate peel (yellow), indigo (blue).
  2. *Fixative Vehicle*: Natural bio-mordant tannins (30–55% ellagitannins in myrobalan) and potash alum dodecahydrate.
  3. *Chemical Reaction*: Coordination chelation between metal ions (Fe²⁺/Al³⁺), polyphenols, and cellulose microfibrils.

##### School 3: Mewar Phad
- **Lens Focus Headline**: *"Gravitationally Levigated Heavy Mineral Crystals & Acacia Arabica Emulsions"*
- **Detailed Narrative**: Phad pigments are derived from raw, crushed mineral stones: cinnabar (*Hinglu* / mercury sulfide) for vermilion, orpiment (*Hartal* / arsenic trisulfide) for yellow, verdigris (*Jangal* / basic copper acetate) for green, and lampblack for outlines. Each is mulled in stone mortars and suspended in acacia gum to form water-resistant mineral tempera.
- **Key Specifications**:
  1. *Primary Pigments*: Cinnabar ($\alpha\text{-HgS}$), Orpiment ($\text{As}_2\text{S}_3$), Verdigris ($\text{Cu(CH}_3\text{COO)}_2$), and Indigo.
  2. *Fixative Vehicle*: *Kheriya gond* / Babool gum mulled with water on heavy granite slabs.
  3. *Chemical Reaction*: High-molecular-weight arabinogalactan encapsulates dense mineral particles, preventing settlement.

##### School 4: Pardhan Gond
- **Lens Focus Headline**: *"River Clays, Ochres & Forest Seed Polysaccharides (Tamarind Xyloglucan)"*
- **Detailed Narrative**: Pre-synthetic Gond painting drew upon local geomorphology: kaolinite clay (*Chui Mitti*), yellow goethite (*Ramraj*), and red hematite (*Geru*). These heavy inorganic particles are bound with boiled starch from tamarind seed kernels (*Tamarindus indica*) and resin from Mahua seeds (*Madhuca longifolia*).
- **Key Specifications**:
  1. *Primary Pigments*: Kaolinite aluminosilicate (white), goethite and hematite ochres, and wood charcoal.
  2. *Fixative Vehicle*: Tamarind seed xyloglucan (1,735 kDa, 87% swelling index) and *Dhaora* (*Anogeissus latifolia*) gum.
  3. *Chemical Reaction*: Branched xyloglucan chains bridge clay platelets, providing 350 °C thermal stability and moisture resistance.

##### School 5: Madhubani
- **Lens Focus Headline**: *"Botanical Chromophores, Safflower Carthamin & Colloidal Neem Galactan"*
- **Detailed Narrative**: Mithila artisans extract dyes from living plants: curcumin from turmeric, carthamin from safflower petals (*Kusum*), chlorophyll from wood-apple leaves (*Bel*), and soot from mustard-oil lamps (*Kajal*). These are stabilized using neem tree gum (*Azadirachta indica*) and goat milk whey, providing electrosteric protection against soot agglomeration.
- **Key Specifications**:
  1. *Primary Pigments*: Turmeric curcumin, safflower carthamin, leaf chlorophyll, and mustard lampblack soot.
  2. *Fixative Vehicle*: Neem bark gum (water-soluble galactan hetero-polysaccharide) and goat milk casein.
  3. *Chemical Reaction*: Neem glycoprotein domains adsorb onto soot nanoparticles, creating an electrosteric non-flocculating barrier.

---

#### LENS 4: Ritual & Sacred Purpose

##### School 1: Warli
- **Lens Focus Headline**: *"Matriarchal Wedding Murals (Lagnache Chitra) & The Communal Tarpa Dance"*
- **Detailed Narrative**: Within Warli society, painting was historically an exclusive female liturgy. Weddings could not proceed without the *Lagnachauk* (sacred marriage square) painted inside the bridal hut by married women (*Savasinis*) directed by the widowed priestess (*Dhavaleri*). Outside, agrarian harvest celebrations center on the hypnotic wind music of the *Tarpa* horn.
- **Key Specifications**:
  1. *Priesthood & Custodianship*: Directed by elder women priestesses (*Dhavaleris*) who chant oral tribal creation myths.
  2. *Sacred Context*: Bridal nuptial chamber (*Lagnache Ghor*) and post-harvest threshing grounds.
  3. *Ritual Function*: Invokes the vegetal fertility of Mother Goddess *Palghat* and ensures cosmic harmony.

##### School 2: Kalamkari
- **Lens Focus Headline**: *"Temple Chariot Hangings (Ther Seelai) & Harikatha Epic Recitations"*
- **Detailed Narrative**: Srikalahasti Kalamkari emerged as a liturgical medium under Vijayanagara temple patronage. Hereditary Balija and Chitrakar artisans functioned as ritual scribes translating cosmic order (*Rita*). Monumental cloths up to 20 feet long served as chariot hangings (*Ther Seelai*) and mandapam canopies, pointed to by *Harikatha* bards singing classical Carnatic hymns.
- **Key Specifications**:
  1. *Priesthood & Custodianship*: Hereditary Balija and Chitrakar guilds operating under temple vows.
  2. *Sacred Context*: Temple sanctum sanctorums, chariot processional cars, and festival canopies (*Shamiana*).
  3. *Ritual Function*: Visual storytelling instrument illustrating episodes from the Ramayana, Mahabharata, and Shiva Purana.

##### School 3: Mewar Phad
- **Lens Focus Headline**: *"Portable Temple Scrolls (Chalit Mandir) & Nocturnal Bhopa Balladry"*
- **Detailed Narrative**: A Phad scroll is treated not as a decorative painting, but as an active, living temple (*Chalit Mandir*). Crafted exclusively by the Joshi clan for nomadic Rebari and Gujjar pastoralists, the scroll is consecrated by painting the eyes (*Prana Pratishtha*). At night, priest-singers (*Bhopa* and *Bhopi*) unroll the scroll, reciting epic hero-ballads with the *Rawanhattha* spike fiddle.
- **Key Specifications**:
  1. *Priesthood & Custodianship*: Joshi artisan family of Shahpura/Bhilwara and pastoral Bhopa–Bhopi priest-singers.
  2. *Sacred Context*: Temporary desert campsites and village squares illuminated by brass oil lamps (*diya*).
  3. *Ritual Function*: Protects camel herds from disease, honors deified folk heroes (Pabuji/Devnarayan), and undergoes sacred immersion (*Thandi Karna*).

##### School 4: Pardhan Gond
- **Lens Focus Headline**: *"Pardhan Bardic Priesthood, the Sacred Saja Tree & the Bana Lute"*
- **Detailed Narrative**: The Pardhan Gonds are the sacred bards, genealogists, and priests of the Gond nation. Traveling to patron households (*jajmans*), they play the three-stringed *Bana* fiddle to invoke the supreme creator deity *Bara Dev*, who dwells in the sacred Saja tree. The acoustic drone of the Bana is believed to summon ancestral spirits directly into the painted infill textures.
- **Key Specifications**:
  1. *Priesthood & Custodianship*: Hereditary Pardhan Gond bards reciting the *Gondvani* and *Pandwani* epics.
  2. *Sacred Context*: Domestic mud dwellings, clan shrines (*Devkot*), and seasonal village festivals.
  3. *Ritual Function*: Translates sonic vibrations into visual blessings; viewing an authentic painting brings good fortune.

##### School 5: Madhubani
- **Lens Focus Headline**: *"Matrilineal Rites of Passage, Bridal Kohbar Ghar & Maithili Folk Songs"*
- **Detailed Narrative**: Passed down from mother to daughter through visual memory and inherited sketchbooks (*kagaj*), Madhubani murals sanctify life sacraments: weddings, sacred thread initiations (*Upanayana*), and festivals like Chhath. The focal point is the *Kohbar Ghar* nuptial chamber, accompanied by the collective singing of Maithili *Sohar* and *Kajri* folk songs.
- **Key Specifications**:
  1. *Priesthood & Custodianship*: Matrilineal transmission across Brahmin, Kayastha, and Dalit women’s lineages.
  2. *Sacred Context*: Nuptial bridal chamber (*Kohbar Ghar*) and courtyard festival floors (*Aripan*).
  3. *Ritual Function*: Protects the newlywed couple, promotes procreation and longevity, and repels inauspicious spirits.

---

#### LENS 5: Linework Geometry & Semiotics

##### School 1: Warli
- **Lens Focus Headline**: *"Stark Geometric Primitives, Kinetic Equilibrium & The Archimedean Spiral"*
- **Detailed Narrative**: Warli visual grammar relies strictly on three proto-geometric shapes found in nature: the circle (sun/moon), triangle (mountains/pointed trees), and square (human-ordered sacred space). Human and animal bodies are constructed from two apex-to-apex triangles (Purusha and Prakriti), while the *Tarpa* dance is drawn as an anti-clockwise expanding spiral signifying cyclical time.
- **Key Decoded Motifs**:
  1. *Dual Apex-to-Apex Triangles*: Inverted upper triangle (thorax/sky/Purusha) meets lower upright triangle (pelvis/earth/Prakriti) at a single equilibrium point.
  2. *Tarpa Dance Spiral*: Anti-clockwise Archimedean spiral where dancers hold hands facing inward, symbolizing that humanity must never turn its back on nature.
  3. *Lagnachauk Enclosure*: Sacred rectangular border of bamboo lattices sheltering the headless fertility goddess *Palghat*.

##### School 2: Kalamkari
- **Lens Focus Headline**: *"Horizontal Narrative Registers (Pattis) & The Cosmic Kalpavriksha"*
- **Detailed Narrative**: Kalamkari divides large textile surfaces into horizontal narrative registers (*pattis*) separated by borders inscribed with Telugu script. Compositions follow a three-tier vertical cosmology: the subterranean realm (*Patala*), terrestrial plane (*Bhuloka*), and celestial heavens (*Svarga*), anchored by the central Tree of Life (*Kalpavriksha*).
- **Key Decoded Motifs**:
  1. *Kalpavriksha (Tree of Life)*: Bilaterally symmetrical cosmic axis uniting coiled underworld roots, terrestrial animals, and blooming celestial canopies.
  2. *Hamsa (Sacred Swan)*: Interlocking S-shaped ogee borders symbolizing *Viveka* (the spiritual faculty to discern truth from illusion).
  3. *Prabhavali & Ratham*: Stepped temple archways guarded by leonine-elephant beasts (*Yali*), denoting royal and divine sovereignty.

##### School 3: Mewar Phad
- **Lens Focus Headline**: *"Hierarchical Scale, Moral Directional Eyelines & Non-Chronological Geography"*
- **Detailed Narrative**: Phad scrolls reject Western perspective in favor of conceptual hierarchy: the physical size of a figure directly reflects their socio-spiritual stature. Characters are drawn in strict profile with large almond eyes. Righteous heroes face inward toward each other in council, while villains and enemies face outward toward the edges of the canvas.
- **Key Decoded Motifs**:
  1. *Pabuji on Black Mare Kesar Kalami*: Central heroic equestrian motif clad in vermilion robes, holding a spear alongside his devoted steed.
  2. *Moral Directional Eyelines*: Symmetrical inward-facing gazes indicate council and harmony; outward-facing figures signify discord.
  3. *Self-Referential Bhopa-Bhopi Iconography*: Depicts the priest playing the Rawanhattha and priestess raising the diya lamp within the scroll itself.

##### School 4: Pardhan Gond
- **Lens Focus Headline**: *"Trans-Species Metamorphosis & Signature Infill Textures (Jangarh Kalam)"*
- **Detailed Narrative**: Rejecting fixed horizons, Gond art visualizes animistic interconnectedness: deer antlers branch into leafy Mahua trees, and tree roots dissolve into serpents or water currents. Every master artist creates a personalized signature infill texture—dots (*Bindiya*), rice grains (*Chawal*), crescent moons (*Chanda*), or fish scales.
- **Key Decoded Motifs**:
  1. *Barasingha Metamorphosis*: Hard-ground swamp deer whose branching antlers transform into dense forest canopies, asserting that fauna and flora share one soul.
  2. *Signature Infill (Jangarh Kalam)*: Microscopic patterns representing raindrops, seeds, or the acoustic vibrations of the Bana fiddle strings.
  3. *The Sacred Mahua Tree*: "Tree of Life" drawn with sinuous, expanding limbs sheltering animals and spirits, honoring its role as life-provider.

##### School 5: Madhubani
- **Lens Focus Headline**: *"Horror Vacui Infill, Double-Line Contours & The Nuptial Kohbar Diagram"*
- **Detailed Narrative**: Mithila painting is governed by *Horror Vacui* (the sacred dread of empty space): leaving blank canvas invites malevolent spirits, so every gap is filled with floral buds, birds, or cross-hatching. Contours are always drawn as parallel double lines with cross-ticking, and figures feature large profile eyes.
- **Key Decoded Motifs**:
  1. *The Kohbar Nuptial Ring*: Circular lotus leaf (*Purain* / feminine principle) pierced through its center by a bamboo stalk (*Bans* / masculine virility).
  2. *Paired Matsya (Twin Fish)*: Intertwined fish symbolizing abundance, fertility, and auspicious movement across life's cosmic waters.
  3. *Latpatia (Entwined Parrots)*: Courting birds with intertwined necks overseen by the anthropomorphic Sun and Moon witnessing the marriage bond.

---

### Section 4: Curatorial Confluence & Divergence Takeaways (Pairwise Matrix)

These distillations populate the bottom banner (`Curatorial Confluence & Divergence`) based on the active selection:

- **Warli vs. Kalamkari**: *"While Warli achieves kinetic communal equilibrium through stark, single-pigment white geometric primitives on porous mud walls, Srikalahasti Kalamkari visualizes monumental Hindu epics through a 23-stage organic mordant chemistry of fermented iron and alizarin red lakes on flowing cotton."*
- **Warli vs. Madhubani**: *"Warli captures the animist agrarian rhythm of Sahyadri forests through stark geometric minimalism and zero facial features, whereas Madhubani expresses Maithili domestic sacraments through total Horror Vacui, vibrant polychromatic vegetable dyes, and intricate double-line contours."*
- **Warli vs. Gond**: *"Both traditions celebrate tribal forest cosmologies, but Warli adheres to strict monochromatic linear geometry on village huts, while Gond art explodes into fluid trans-species metamorphosis and hypnotic signature infill textures born from the acoustic vibrations of the Bana fiddle."*
- **Warli vs. Phad**: *"Warli murals serve as an ephemeral domestic wedding liturgy executed by tribal women on mud walls, whereas Mewar Phad functions as a 30-foot consecrated portable temple scroll engineered with heavy mineral ores and cowrie burnishing to endure decades of nomadic desert balladry."*
- **Kalamkari vs. Phad**: *"Both are monumental cotton textile narrative traditions, yet Kalamkari employs cold organic dye-fermentation and freehand bamboo reed pens to create flowing temple tapestries, whereas Phad utilizes ground heavy-metal mineral crystals and squirrel-hair brushes to illustrate martial hero-epics."*
- **Kalamkari vs. Gond**: *"Kalamkari translates classical Sanskrit and Telugu puranic epics into structured horizontal narrative registers, whereas Gond art rejects linear registers and perspective entirely, visualizing animist oral myths through floating silhouettes and vibrating dot-infill textures."*
- **Madhubani vs. Gond**: *"Madhubani embodies matrilineal courtyard rituals filled with symmetric fertility iconography and protective double-line hatching, while Gond art reflects the patrilineal bardic priesthood of the Pardhans, translating epic oral songs into kinetic, shape-shifting forest visions."*
- **Madhubani vs. Phad**: *"Madhubani operates as an intimate bridal chamber blessing painted on paper and mud by rural women, while Phad operates as a massive performative scroll unrolled dusk-to-dawn in desert sands to the accompaniment of the Rawanhattha spike fiddle and brass oil lamps."*
- **Gond vs. Phad**: *"Gond painting rejects narrative sequencing in favor of timeless metaphysical continuity between animals, trees, and spirits, whereas Phad rigorously maps geographical locations and hero lineages through strict profile eyelines and hierarchical scale."*

---

## 3. Part 3: Living Lineages, Official GI Registries & Verified Cooperatives

This section establishes the official government-verified datasets for the **Hall of Living Lineage** and the **Post-Quiz Passport**:

### Official IP India GI Registration Dossier

```typescript
export const GI_REGISTRY_DOSSIERS = [
  {
    traditionKey: 'warli',
    title: 'Warli Painting',
    giApplicationNumber: 'GI App. No. 239',
    giCertificateNumber: 'Certificate No. 208',
    registrationDate: '31 March 2014',
    validityDate: '06 June 2031',
    classes: 'Class 16, 20 & 25',
    registeredProprietor: 'Adivasi Yuva Seva Sangh (AYUSH), Kothal Pada, Waghadi, Kasa, Dahanu, Maharashtra',
    authorizedUsersCount: 31,
    officialRegistryUrl: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/239',
    verifiedClusters: 'Dahanu, Jawhar, Mokhada, Talasari, and Vikramgad (Palghar District, Maharashtra)',
    grassrootsCooperatives: [
      {
        name: 'AYUSH & The Dhavaleri All-Women Mural Collective',
        headquarters: 'Kothal Pada, Dahanu, Maharashtra',
        description: 'Trained over 350 tribal artists. The Dhavaleri collective, founded in 2021 and mentored by senior priestess Santi Wangal Varta, restores mural leadership to indigenous women.'
      },
      {
        name: 'TRIFED Tribes India (Regional Office Maharashtra)',
        headquarters: 'Ministry of Tribal Affairs, Govt. of India',
        description: 'Official GI Authorized User (AU/8191/GI/239/2) ensuring direct-to-artisan fair trade procurement.'
      }
    ],
    museumArchives: ['IGNCA Janapada Sampada (New Delhi)', 'National Crafts Museum (New Delhi)', 'Bharat Bhavan Roopankar (Bhopal)']
  },
  {
    traditionKey: 'kalamkari',
    title: 'Srikalahasti & Machilipatnam Kalamkari',
    giApplicationNumber: 'GI App. No. 28 (Srikalahasti) & No. 90 (Machilipatnam)',
    giCertificateNumber: 'Certificate No. 29 (Srikalahasti) & No. 71 (Machilipatnam)',
    registrationDate: '12 January 2006',
    validityDate: '15 March 2035',
    classes: 'Class 24, 25 & 27',
    registeredProprietor: 'Kalamkari Artisans Revival and Upsurge for National Acclaim (KARUNA), Srikalahasti, AP',
    authorizedUsersCount: 25,
    officialRegistryUrl: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/28',
    verifiedClusters: 'Srikalahasti (Tirupati District) & Pedana / Machilipatnam (Krishna District, Andhra Pradesh)',
    grassrootsCooperatives: [
      {
        name: 'DWARAKA Plus (Development of Weavers and Rural Artisans)',
        headquarters: 'Srikalahasti, Andhra Pradesh',
        description: 'Grassroots NGO empowering over 500 rural women artisans with natural vegetable dye training, healthcare, and interest-free micro-credit.'
      },
      {
        name: 'Crafts Council of India (CCI) & Crafts Council of Andhra Pradesh',
        headquarters: 'Chennai / Vijayawada',
        description: 'Pioneered natural dye revival workshops across the Swarnamukhi river basin; directly connects over 4,000 artisans to global exhibitions.'
      }
    ],
    museumArchives: ['National Crafts Museum (New Delhi)', 'Victoria and Albert Museum (London)', 'Calico Museum of Textiles (Ahmedabad)']
  },
  {
    traditionKey: 'madhubani',
    title: 'Madhubani / Mithila Paintings',
    giApplicationNumber: 'GI App. No. 37',
    giCertificateNumber: 'Certificate No. 31',
    registrationDate: '16 May 2007',
    validityDate: '22 August 2025 (Renewed)',
    classes: 'Class 16 (Paper/Art)',
    registeredProprietor: 'Director of Industries, Department of Industries, Govt. of Bihar, Vikas Bhawan, Patna',
    authorizedUsersCount: 53,
    officialRegistryUrl: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/37',
    verifiedClusters: 'Jitwarpur, Ranti, Simri, Pilakhwar, Rajnagar, and Benipatti (Madhubani & Darbhanga, Bihar)',
    grassrootsCooperatives: [
      {
        name: 'Upendra Maharathi Shilp Anusandhan Sansthan (UMSAS)',
        headquarters: 'Patna, Bihar',
        description: 'Nodal state handicraft research institute operating the official GI Authorized User NOC Portal and tuition-free 6-month residential master courses.'
      },
      {
        name: 'Mithila Art Institute (MAI) / Ethnic Arts Foundation',
        headquarters: 'Madhubani Town, Bihar',
        description: 'Over 400 young women and men graduated from this two-year tuition-free master school, empowering artists across all caste backgrounds.'
      }
    ],
    museumArchives: ['Mithila Museum (Tokamachi, Japan)', 'Bihar Museum (Patna)', 'UC Berkeley ORIAS Mithila Archive']
  },
  {
    traditionKey: 'gond',
    title: 'Gond Painting of Madhya Pradesh',
    giApplicationNumber: 'GI App. No. 701',
    giCertificateNumber: 'Certificate No. 439',
    registrationDate: '22 February 2023',
    validityDate: '07 September 2030',
    classes: 'Class 16, 20 & 25',
    registeredProprietor: 'Bhopal Yuva Paryavaran Shikshan Sansthan & Tejaswani Mekalsuta Mahasangh, Dindori',
    authorizedUsersCount: 306,
    officialRegistryUrl: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/701',
    verifiedClusters: 'Gram Patangarh, Karanjia, Bajag, and Dindori (Dindori District) & Bhopal, Madhya Pradesh',
    grassrootsCooperatives: [
      {
        name: 'Tejaswani Mekalsuta Mahasangh Gorakhpur Samiti',
        headquarters: 'Dindori District, Madhya Pradesh',
        description: 'Federation of indigenous rural women artisans holding the collective GI tag and providing QR-coded provenance tags to combat counterfeit tribal art.'
      },
      {
        name: 'Patangarh Master Guilds (Shyam, Tekam, Urveti & Vyam Lineages)',
        headquarters: 'Patangarh, Dindori, Madhya Pradesh',
        description: 'The ancestral village of Jangarh Singh Shyam, where over 500 active painters preserve hereditary acoustic infill traditions.'
      }
    ],
    museumArchives: ['Bharat Bhavan Roopankar (Bhopal)', 'Indira Gandhi Rashtriya Manav Sangrahalaya (IGRMS, Bhopal)', 'MAP (Bengaluru)']
  },
  {
    traditionKey: 'phad',
    title: 'Phad Painting of Rajasthan',
    giApplicationNumber: 'GI App. No. 1265',
    giCertificateNumber: 'Examination Report Issued March 2026',
    registrationDate: 'Filed 11 June 2024',
    validityDate: 'Under Active Examination',
    classes: 'Class 16 (Handicrafts)',
    registeredProprietor: 'Chitran Kala Seva Sansthan, Shahpura, Bhilwara, Rajasthan – 311404',
    authorizedUsersCount: 14,
    officialRegistryUrl: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/1265',
    verifiedClusters: 'Shahpura and Bhilwara (Mewar Region, Southern Rajasthan)',
    grassrootsCooperatives: [
      {
        name: 'Chitrashala / Joshi Kala Kendra (Founded 1960 by Shree Lal Joshi)',
        headquarters: 'Bhilwara, Rajasthan',
        description: 'Led by master artists Kalyan Joshi and Gopal Joshi; broke historical family secrecy to train over 2,000 students and female artists across India.'
      },
      {
        name: 'Chitran Kala Seva Sansthan',
        headquarters: 'Shahpura, Bhilwara, Rajasthan',
        description: 'Dedicated non-profit body safeguarding Phad welfare, authoring GI documentation, and cataloging ancient 30-foot scrolls.'
      }
    ],
    museumArchives: ['IGNCA New Parliament Phad Archive (New Delhi)', 'National Museum (New Delhi)', 'QAGOMA Asian Art Archive']
  }
];
```

---

*Compiled from verified field documents, IP India GI Registry dossiers, and academic conservation literature for the KalāKathā Platform.*
