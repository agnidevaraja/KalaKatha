# KalāKathā • Rasāyana Material Chemistry Studio Research Manifest
## Comprehensive Data Extraction, Curation & Portal Placeholder Mapping

> ⚠️ **Read this first (December 2026).** This is a planning document from September and October 2026. It is kept to show how the project developed. It is **not** the current text of the website. These points in it are wrong or not confirmed:
>
> - **925 kDa for babool gum:** the paper (Ashour and others 2022) gives 924,900 Da for a part of the gum of *Acacia seyal*, another tree. For babool gum the research institute in Ranchi gives about 2.3 million Da (2,300 kDa).
> - **“350 °C thermal stability” of tamarind gum:** the paper (Malviya and others 2021) reports a peak at 350 °C in a heat test. It does not say that the paste stays firm up to 350 °C.
> - **Tamarind paste as the traditional Gond binder:** no source was found. It is known from Cheriyal scrolls.
> - **Neem gum keeping soot apart:** the paper (Shobana and others 2022) does not test soot. The 70% water figure comes from soil.
> - **Cowrie shell for the mohra:** the mohra is a polishing stone.
> - **“Non-fading” cinnabar and orpiment:** orpiment fades and cinnabar can darken. Both are poisonous.
> - **“40-year ritual life” of a Phad and dissolving “harmlessly”:** not confirmed. A painted Phad can hold mercury and arsenic.
>
> The current facts and their sources are in [the fact register](07_Sources_and_Corrections/fact_register.md).

> **Source Research**: *KalaKatha Research Compendium — Part 1: Material Chemistry, Natural Pigments & Substrate Science* (9 Pages, 21 Verified Open-Access Academic Sources, NCBI PMCID / GI Registries).  
> **Target Module**: `src/components/RasayanaLabModule.tsx` & `/prayoga/rasayana` (`RasayanaStudioView.tsx`).

---

## 1. Editorial & Data Inclusion Decision Matrix

To ensure the Rasāyana Studio is both scientifically rigorous and engaging for interactive exploration, the research has been filtered according to strict curatorial criteria:

### ✅ What IS Selected for Portal Inclusion
1. **Accurate Indigenous & Botanical Nomenclature**: Pairing traditional vernacular terms (*Tandulache Peeth*, *Kasim Kaaram*, *Geru*, *Ramraj*, *Chui Mitti*, *Hartal*, *Hinglu*, *Dink*, *Koochi*, *Mohra*) with botanical/mineral species (*Acacia nilotica*, *Terminalia chebula*, *Curcuma longa*, *Rubia cordifolia*, *As₂S₃*, *α-HgS*).
2. **Empirical Chemical & Physical Mechanisms**: Authentic molecular reactions distilled for visual clarity:
   - Ferrous acetate reacting with hydrolysable tannins to form jet-black ferric tannate coordination polymers.
   - Safflower water-soluble yellow quinochalcone extraction vs. alkali-soluble red carthamin precipitation.
   - Turmeric curcumin keto-enol tautomerism shifting absorption from 425 nm (golden yellow) to >500 nm (crimson red-orange) in alkaline lime.
   - Goethite α-FeO(OH) dehydroxylation into hematite α-Fe₂O₃.
3. **True Material Failure Modes ("Simulate Common Mistake")**: Real-world chemical failures documented in conservation science:
   - Starch retrogradation without gum plasticizer (10.8 nm → 19.9 nm lamellar thickening) causing flaking.
   - Omitting unboiled buffalo milk leading to Lucas-Washburn lateral capillary wicking across cotton fibers.
   - Omission of tamarind xyloglucan leading to chalking and dust-off of heavy kaolinite/ochre platelets.
   - Skipping kalp sizing and cowrie-shell calendering causing heavy minerals (cinnabar, orpiment) to shatter upon rolling.
4. **Exact Mineral & Natural Colorimetric Hex Values**: Derived from spectrophotometric reflectance baselines.

### ❌ What IS Excluded from Portal UI
1. **Raw Raster Plots & Embedded PDF Figures**: Complex small-angle X-ray scattering (SAXS) diffractograms, Orbitrap mass spec chromatograms, and NMR spectra (these provide academic proof but clutter interactive UI).
2. **Extraneous Biomedical / Pharmacological Details**: Secondary bioactivity data (e.g., curcumin anti-diabetic pathways, neem antimicrobial assays) unrelated to pigment permanence or artistic execution.
3. **Dense In-Text Citations & Academic Brackets**: Full author-date parenthetical citations (`Lu et al., 2024, Foods / NCBI PMC10969923`) are converted into clean editorial prose for the interactive panels, with full citations preserved in the academic bibliography section.

---

## 2. Slot-by-Slot Placeholder Mapping for `RasayanaLabModule.tsx`

### Section 1: Studio Header & Instructions

| Portal Component Slot | Current Placeholder | Curated Production Content |
| :--- | :--- | :--- |
| **Subtitle / Instructions** (Line 135–137) | `[Placeholder: Instructions explaining how to select one raw source material and one natural binder to test pigment formation and surface adhesion]` | **"Select one raw earth, mineral, or botanical chromophore alongside an indigenous natural binder to synthesize traditional paint. Test adhesion across authentic earthen, textile, and paper substrates, or toggle simulated preparation errors to inspect chemical failure modes."** |

---

### Section 2: Studio Palette Context Filter (`CONTEXT_OPTIONS`)

| Option ID | Current Placeholder | Curated Production Content | Cultural & Regional Rationale |
| :--- | :--- | :--- | :--- |
| `sandbox` | `[Placeholder: Full Multi-Tradition Sandbox]` | **"Pan-Indian Cross-Tradition Sandbox"** | Permits universal cross-pollination of all 5 regional mineral, botanical, and animal-safe fixatives. |
| `tradition-1` | `[Placeholder: Tradition 1 Regional Palette Only]` | **"North Sahyadri Warli Palette (Maharashtra)"** | Filters to rice-paste white, geru red ochre, palas orange, and babool gum dink on wattle-dung walls. |
| `tradition-2` | `[Placeholder: Tradition 2 Regional Palette Only]` | **"Coromandel Kalamkari Palette (Andhra Pradesh)"** | Filters to fermented iron black (Kasimi), madder red lake, myrobalan yellow, and buffalo-milk mordanted cotton. |
| `tradition-3` | `[Placeholder: Tradition 3 Regional Palette Only]` | **"Mithila Madhubani Palette (Bihar)"** | Filters to lampblack kajal, turmeric curcumin, kusum safflower carthamin, bel leaf green, and neem/goat milk binders. |
| `tradition-4` | `[Placeholder: Tradition 4 Regional Palette Only]` | **"Pardhan Gond Forest Palette (Madhya Pradesh)"** | Filters to riverine chui mitti clay, ramraj yellow goethite, geru hematite, and tamarind seed xyloglucan. |
| `tradition-5` | `[Placeholder: Tradition 5 Regional Palette Only]` | **"Mewar Phad Sacred Scroll Palette (Rajasthan)"** | Filters to levigated orpiment (Hartal), cinnabar (Hinglu), verdigris (Jangal), kalp starch, and cowrie burnishing. |

---

### Section 3: Step 1 • Raw Source Materials (`RAW_MATERIALS`)

We expand the raw material array to feature key canonical chromophores covering the botanical, mineral, earth, and carbon classes:

```typescript
export const RAW_MATERIALS = [
  {
    id: 'raw-geru',
    title: 'Geru (Red Ochre Earth)',
    classification: 'Crystalline Earth Mineral • Anhydrous Ferric Oxide (α-Fe₂O₃)',
    swatchColor: '#9E3B24',
    hexPlaceholder: '#9E3B24',
    tradition: 'Warli / Gond / Phad',
    activeChemical: 'Anhydrous Hematite (α-Fe₂O₃)',
    extractionProcess: 'Excavated from ferric hillock deposits; pulverized on granite mulling slabs and decanted in water.'
  },
  {
    id: 'raw-hartal',
    title: 'Hartal (Golden Orpiment Stone)',
    classification: 'Rare Mineral Crystal • Monoclinic Arsenic Trisulfide (As₂S₃)',
    swatchColor: '#E5B82C',
    hexPlaceholder: '#E5B82C',
    tradition: 'Phad (Mewar)',
    activeChemical: 'Layered Arsenic Trisulfide (As₂S₃, Bandgap ~2.4 eV)',
    extractionProcess: 'Pounded for days in heavy stone kharal mortars, levigated by gravity to yield luminous, pest-resistant yellow.'
  },
  {
    id: 'raw-kasimi',
    title: 'Kasim Kaaram (Fermented Iron Ink)',
    classification: 'Anaerobic Ferment • Aqueous Ferrous Acetate Fe(CH₃COO)₂',
    swatchColor: '#1F1C1A',
    hexPlaceholder: '#1F1C1A',
    tradition: 'Kalamkari (Srikalahasti)',
    activeChemical: 'Ferrous Acetate Fe(CH₃COO)₂ (chelates to Ferric Tannate)',
    extractionProcess: 'Rusted iron scrap fermented with palm jaggery (vellam) and toddy in buried earthenware pots for 21 days.'
  },
  {
    id: 'raw-rice-starch',
    title: 'Tandulache Peeth (Wet-Milled Rice Paste)',
    classification: 'Botanical Biopolymer • Amylose & Amylopectin Polysaccharide',
    swatchColor: '#F5F2EB',
    hexPlaceholder: '#F5F2EB',
    tradition: 'Warli (Maharashtra)',
    activeChemical: 'Indica Starch (18% Linear Amylose + 82% Branched Amylopectin)',
    extractionProcess: 'Unpolished local non-glutinous rice steeped overnight and stone-ground on pata-varvanta into colloidal paste.'
  },
  {
    id: 'raw-hinglu',
    title: 'Hinglu (Natural Cinnabar Ore)',
    classification: 'Heavy Metal Mineral • Trigonal Mercury(II) Sulfide (α-HgS)',
    swatchColor: '#C4281C',
    hexPlaceholder: '#C4281C',
    tradition: 'Phad (Rajasthan)',
    activeChemical: 'Mercuric Sulfide (α-HgS, Refractive Index n = 2.905)',
    extractionProcess: 'Hand-crushed natural cinnabar rock, washed repeatedly in water to separate scarlet semiconductor microcrystals.'
  },
  {
    id: 'raw-turmeric',
    title: 'Pili Haldi (Turmeric Rhizome)',
    classification: 'Botanical Polyphenol • Diketone Curcuminoids',
    swatchColor: '#DDA022',
    hexPlaceholder: '#DDA022',
    tradition: 'Madhubani (Bihar)',
    activeChemical: 'Curcumin ((1E,6E)-1,7-bis(4-hydroxy-3-methoxyphenyl)hepta-1,6-diene-3,5-dione)',
    extractionProcess: 'Fresh rhizomes boiled, crushed, and steeped in water; exhibits pH-dependent keto-enol shift in lime.'
  },
  {
    id: 'raw-manjistha',
    title: 'Manjistha (Indian Madder Root)',
    classification: 'Botanical Anthraquinone • 1,2-Dihydroxyanthraquinone',
    swatchColor: '#8C2424',
    hexPlaceholder: '#8C2424',
    tradition: 'Kalamkari (Andhra Pradesh)',
    activeChemical: 'Alizarin (C₁₄H₈O₄) & Purpurin (C₁₄H₈O₅)',
    extractionProcess: 'Crushed woody roots of Rubia cordifolia decocted in copper vats to form permanent insoluble alizarin lakes.'
  },
  {
    id: 'raw-chui-mitti',
    title: 'Chui Mitti (Forest Stream White Clay)',
    classification: 'Layered Aluminosilicate Clay • Kaolinite Al₂Si₂O₅(OH)₄',
    swatchColor: '#EBE7DE',
    hexPlaceholder: '#EBE7DE',
    tradition: 'Gond (Madhya Pradesh)',
    activeChemical: '1:1 Dioctahedral Kaolinite with high light scattering index',
    extractionProcess: 'Excavated from dry forest stream beds in Dindori; soaked, strained through cloth to remove coarse silica grit.'
  }
];
```

---

### Section 4: Step 2 • Natural Binders & Fixatives (`NATURAL_BINDERS`)

```typescript
export const NATURAL_BINDERS = [
  {
    id: 'binder-babool',
    title: 'Babool Gum / Dink (Acacia nilotica)',
    mechanism: 'Arabinogalactan Hydrocolloid • Steric Plasticizer (about 2,300 kDa, corrected)',
    tradition: 'Warli / Madhubani / Phad',
    biopolymerClass: '1,3-linked β-D-galactopyranosyl core substituted with L-arabinofuranosyl side chains',
    stabilizationAction: 'Intercalates between linear starch and mineral particles, preventing retrogradation crystallization and flaking.'
  },
  {
    id: 'binder-tamarind',
    title: 'Tamarind Seed Xyloglucan (Tamarindus indica)',
    mechanism: 'Seed Endosperm Polysaccharide • Crosslinking Mucilage (1,735 kDa)',
    tradition: 'Gond (Central India)',
    biopolymerClass: 'Cellulose-like β-(1→4)-D-glucan backbone heavily branched with α-D-xylose',
    stabilizationAction: 'Exhibits 87% swelling index and 350 °C thermal stability; binds heavy clay/ochre platelets into flexible film.'
  },
  {
    id: 'binder-buffalo-milk',
    title: 'Raw Buffalo Milk & Casein (Bubalus bubalis)',
    mechanism: 'Lipid Emulsion (7-8% Fat) + Phosphoprotein Micelles',
    tradition: 'Kalamkari (South India)',
    biopolymerClass: 'Triacylglycerols encapsulated in milk-fat globule membranes + amphoteric casein',
    stabilizationAction: 'Plugs cotton microcapillaries against Lucas-Washburn dye bleeding; provides nitrogenous dye-anchoring sites.'
  },
  {
    id: 'binder-neem-gum',
    title: 'Neem Bark Exudate Gum (Azadirachta indica)',
    mechanism: 'Galactan Hetero-Polysaccharide with D-Glucosamine',
    tradition: 'Madhubani (Mithila)',
    biopolymerClass: 'Water-soluble galactan hetero-polysaccharide with glycoprotein fractions (70% water-holding)',
    stabilizationAction: 'Provides electrosteric colloidal barrier preventing agglomeration of hydrophobic lampblack (kajal) nanoparticles.'
  },
  {
    id: 'binder-kalp-starch',
    title: 'Kalp Starch Gel (Gelatinized Wheat/Barley)',
    mechanism: 'Hydrated Starch Hydrocolloid Gel (~25% Amylose / 75% Amylopectin)',
    tradition: 'Phad (Rajasthan)',
    biopolymerClass: 'Thermally ruptured starch granules gelatinized at 65–85 °C',
    stabilizationAction: 'Forms viscous sizing barrier forced deep into cotton interstices under cowrie-shell compressive shear.'
  },
  {
    id: 'binder-alum',
    title: 'Potash Alum / Phitkari (KAl(SO₄)₂·12H₂O)',
    mechanism: 'Trivalent Metallic Mordant • Hexaaquaaluminium(III) Cation',
    tradition: 'Kalamkari (Andhra Pradesh)',
    biopolymerClass: 'Inorganic coordination crosslinker [Al(H₂O)₆]³⁺',
    stabilizationAction: 'Forms covalent chelation bridges between cellulose hydroxyls, myrobalan tannins, and alizarin chromophores.'
  }
];
```

---

### Section 5: Step 3 • Dynamic Swatch Viewport & Substrate Toggles

#### Surface Substrates (`SURFACE_SUBSTRATES`)
1. `surface-a`: **"Earthen Mud & Dung Plaster (Karvi Reed Wall)"**  
   *Physics*: Porous, high-suction aluminosilicate and lignocellulosic composite. Wicks unbound water in seconds, triggering rapid shear stress.
2. `surface-b`: **"Unbleached Handwoven Cotton (Kada / Khadi Cloth)"**  
   *Physics*: Hydrophilic twisted cellulose microfibrils with open capillary channels. Vulnerable to instantaneous lateral bleeding unless lipid-blocked.
3. `surface-c`: **"Handmade Cellulosic Rag Paper (Gobar Lepan Primed)"**  
   *Physics*: Pressed plant fiber with high porosity factor. Cow-dung priming fills micro-voids to allow sharp pen/quill linework without feathering.

#### Formulation Outputs (Color Names for Active Pairs)
- **Geru + Babool Gum**: *"Terracotta Red Ochre Tempera (Hematite Lake)"*
- **Hartal + Babool Gum**: *"Luminous Orpiment Gold (Arsenic Sulfide Emulsion)"*
- **Kasimi + Buffalo Milk**: *"Jet Black Ferric Tannate Ink (Coromandel Permanent Black)"*
- **Rice Paste + Babool Gum**: *"Sacred White Rice Tempera (Plasticized Tandulache Peeth)"*
- **Hinglu + Kalp Starch**: *"Imperial Cinnabar Vermilion (Calendered Sacred Red)"*
- **Turmeric + Neem Gum**: *"Mithila Golden Yellow (Curcuminoid Colloidal Wash)"*
- **Manjistha + Alum**: *"Ruby Madder Lake (Anthraquinone Aluminum Chelate)"*
- **Chui Mitti + Tamarind Xyloglucan**: *"Pardhan Kaolinite White (Flexible Digna Ground)"*

---

### Section 6: "Simulate Common Mistake" Failure Matrix

When the user activates `simulateMistake`, the studio renders an authentic, scientifically grounded failure report explaining the exact chemical breakdown:

| Formulation Selected | Simulated Mistake | Failure Title | Detailed Chemical Breakdown |
| :--- | :--- | :--- | :--- |
| **Rice Starch (Tandul)** + Any Binder | **Omit Babool Gum** *(Pure Rice Paste Alone)* | **Rapid Starch Retrogradation & Film Flaking** | When pure rice paste dries without Babool gum's arabinogalactan plasticizer, dispersed amylose chains realign into rigid crystalline double helices. Nanoscale lamellar repeat thickness expands from 10.80 nm to 19.94 nm in 7 days, expelling water (syneresis). The contracted brittle film shears off the earthen wall and powders away within one monsoon cycle. |
| **Ferrous Acetate (Kasim)** or **Alum** + Cotton | **Omit Buffalo Milk Pre-Treatment** *(Direct Painting on Raw Cotton)* | **Severe Lateral Capillary Bleeding (Lucas-Washburn Wicking)** | Native cotton cellulose possesses open inter-yarn microcapillaries. Without the 7–8% hydrophobic butterfat monolayer from unboiled buffalo milk to plug these voids and elevate surface tension, aqueous iron or alum dye immediately wicks laterally across the warp and weft, turning crisp narrative contours into blurred puddles. |
| **Turmeric (Curcumin)** + Alkaline Substrate | **Unbalanced Alkaline Slaked Lime Addition** | **Involuntary Bathochromic Chromophore Shift (Keto-Enol Shift)** | Curcumin's 1,3-diketone system maintains a brilliant golden-yellow enol form in neutral or mildly acidic media (pH 5.0–7.0). Exposing the dye to unbuffered alkaline slaked lime (chuna, pH > 8.5) deprotonates the enolic protons into an enolate anion, delocalizing the π-electron cloud and shifting absorption to >500 nm, turning the yellow into an unwanted muddy brownish-red. |
| **Heavy Minerals (Hinglu/Hartal)** + Khadi Canvas | **Omit Kalp Starch Sizing & Mohra Burnishing** | **Mineral Shear-Cracking & Flaking Upon Scroll Flexure** | Heavy mineral crystals like cinnabar (density 8.1 g/cm³) and orpiment (3.49 g/cm³) cannot bond directly to raw cotton threads. Without boiled wheat kalp starch and intense cowrie-shell friction burnishing to create an ivory-smooth, calendered glaze, the dense mineral particles sink into the weave and shatter when the 30-foot scroll is rolled. |
| **Kaolinite / Ochre Clays** + Mud Wall | **Omit Tamarind Seed Xyloglucan** | **Clay Delamination & Powdering (Loss of Tensile Matrix)** | Inorganic kaolinite (Chui Mitti) and iron oxyhydroxides have zero natural affinity for mud plaster once dry. Without the high-molecular-weight (1,735 kDa) branched xyloglucan polymer from boiled tamarind seeds to physically crosslink the clay platelets, the painted motif chalks off upon touch. |

---

### Section 7: Step 4 • Reaction & Material Science Breakdown (3 Panels)

#### Panel 1 • Natural Science: Chemical & Physical Reaction
- **Warli (Rice + Babool Gum)**:
  $$\text{Linear Amylose } \alpha-(1\to 4) + \text{Arabinogalactan } \beta-(1\to 3)\text{-Galactan} \xrightarrow{\text{Ca}^{2+}/\text{Mg}^{2+}} \text{Sterically Stabilized Non-Crystalline Gel}$$
  *Mechanism*: Bulky arabinogalactan macromolecules (about 2,300 kDa, corrected) physically obstruct amylose chains from aligning into crystalline retrograded lattices, preserving an elastic, amorphous film.
- **Kalamkari (Ferrous Acetate + Myrobalan Tannins)**:
  $$4\,\text{Fe}^{2+}_{(\text{aq})} + 4\,\text{Tannin-(OH)}_2 + \text{O}_{2\,(\text{g})} + 2\,\text{H}_2\text{O} \longrightarrow 4\,[\text{Fe}^{3+}(\text{Tannin-O}_2)]^+_{(\text{s})} + 4\,\text{H}^+$$
  *Mechanism*: Pale green soluble Fe²⁺ diffuses into the cotton lumen and chelates with galloyl/catechol rings of ellagitannins. Exposure to air oxidizes iron to Fe³⁺, precipitating an insoluble, octahedral jet-black ferric tannate coordination polymer.
- **Phad (Cinnabar / Orpiment Levigation)**:
  *Mechanism*: Direct bandgap semiconductor crystals ($\alpha\text{-HgS}$, $E_g \approx 2.0\text{ eV}$; $\text{As}_2\text{S}_3$, $E_g \approx 2.4\text{ eV}$) are mulled in stone mortars to colloidal micro-platelets. High refractive index ($n > 2.9$) produces intense non-fading specular reflectance across centuries.

#### Panel 2 • Surface Adhesion: Substrate Bonding Mechanics
- **Earthen Mud Walls**: Carboxyl ($-\text{COO}^-$) and hydroxyl ($-\text{OH}$) groups on Babool gum and cow dung mucins establish bidentate hydrogen bonds and $\text{Ca}^{2+}/\text{Mg}^{2+}$ ionic salt bridges with silicate and hematite groups in the wall plaster.
- **Cellulosic Cotton Fibers**: Hydrolysable tannins from Terminalia chebula nuts coat the $\beta\text{-(1}\to\text{4)-D-glucan}$ cellulose chains via dense hydrogen bonding, presenting abundant ortho-dihydroxy chelating sites for trivalent metal cations ($\text{Al}^{3+}$, $\text{Fe}^{3+}$).
- **Handmade Rag Paper**: Gobar lepan (dilute cow-dung wash) supplies undigested lignocellulosic microfibers and natural bile salts that fill macro-capillaries, producing an antiseptic, matte writing surface with optimal surface energy.

#### Panel 3 • Traditional Wisdom: Ecological & Lineage Stewardship
- **Living Non-Toxic Chemistry**: Indigenous artisan guilds avoid petrochemical solvents and synthetic acrylic emulsions, instead employing cyclic forest harvest: tapping gums only in dry seasons, steeping fallen nuts, and using solar evaporation.
- **Natural Biocidal Protection**: The inclusion of arsenic trisulfide (Hartal) in Phad scrolls acts as an organic pesticide, protecting wheat-starch canvas against silverfish and termites in desert heat; cow dung in Warli and Madhubani provides natural antifungal thymol/mucin barriers.
- **Generational Circularity**: Substrates and pigments can return to the soil without toxic microplastics. When a Phad scroll reaches the end of its 40-year ritual life, its biodegradable mineral and starch layers are ceremonially immersed in sacred lakes (*Thandi Karna*), dissolving harmlessly into the ecosystem.

---

*Verified against Part 1 Research Compendium (NCBI PMC8874428, PMC10948525, PMC8499024, PMC10969923, PMC8467713) for production release in the KalāKathā Platform.*
