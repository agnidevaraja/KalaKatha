# Design Spec — KalāKathā (कलकथा)

## Feel
Sacred, curatorial, decolonial, archival, tactile, museum-grade.
Reference: A living cultural sanctuary balancing classical Indian manuscript illumination with contemporary museum curation. Visual aesthetic transitions seamlessly between warm handspun organic cotton parchment ("Parchment Light Mode") and consecrated temple sanctuary obsidian ("Sanctum Dark Mode"), textured with delicate subtle background grain overlays (`parchment-grain` and `sanctum-grain`).

## Colors

### Light mode (Parchment Sanctuary):
- Background: `#FAF6EE` (Warm Parchment / Kora Cotton Canvas)
- Surface / cards: `#FAF6EE` (Primary Card), `#FDFBF7` / `#FDFBF6` (Input Wells), `#F2ECE1` / `#F4EFE5` / `#F6F1E8` (Recessed Panels, Secondary Button Chips, Table Headers)
- Text: `#181513` (Deep Soot Charcoal / Lampblack)
- Muted text: `#181513`/75 (Secondary text), `#181513`/60 (Captions / Dates), `#181513`/40 (Placeholders)
- Border: `#E0D7C7` (Standard Card & Input Borders), `#E2DACD` (Nav & Footer Dividers), `#E5DDD0` (Map Frame)
- Accent (Primary): `#B33925` (Madder Red / Sindoor / Cinnabar Terracotta)
- Accent Hover / Active: `#C9422D` (Hover), `#9E311F` (Active / Pressed)
- Accent Focus Ring: `rgba(179, 57, 37, 0.15)` (`ring-[#B33925]/15`)
- Success / Warning / Error:
  - Success: `#059669` / `emerald-600` (Badge text: `emerald-800`, bg: `emerald-50`, border: `emerald-300`)
  - Warning: `#D97706` / `amber-500` (Badge text: `amber-900`, bg: `amber-50`, border: `amber-300`)
  - Error: `#B33925` / `rose-600` (Badge text: `rose-700` / `#B33925`, bg: `rose-50`, border: `rose-300`)
- Selection: Background `#B33925`, Text `#FAF6EE`

### Dark mode (Sanctum Obsidian):
- Background: `#0D0C0B` (Sanctum Obsidian / Raw Iron Kasimi Charcoal)
- Surface / cards: `#181614` (Primary Card Surface), `#141210` (Recessed Wells, Table Headers, Map Inset), `#1E1B18` / `#221F1C` (Hover States, Input Backgrounds, Drawer Panels)
- Text: `#FAF6EE` (Headings & High-Contrast Titles), `#EDE5D8` (Body & Card Text)
- Muted text: `#EDE5D8`/75 (Secondary text), `#EDE5D8`/60 (Captions / Dates), `#EDE5D8`/40 (Placeholders)
- Border: `#2C2621` (Standard Card & Section Dividers), `#3A332C` (Input & Ribbon Borders)
- Accent (Primary): `#EBB146` (Temple Gold / Brass / Marigold / Kasimi Yellow)
- Accent Secondary: `#E05A47` (Warm Cinnabar Coral / Category Section Badges)
- Accent Hover / Active: `#F2BE5E` (Hover), `#D99C2E` (Active / Pressed)
- Accent Focus Ring: `rgba(235, 177, 70, 0.20)` (`ring-[#EBB146]/20`)
- Success / Warning / Error:
  - Success: `emerald-400` (Badge text: `emerald-300`, bg: `emerald-950/40`, border: `emerald-800`)
  - Warning: `amber-400` (Badge text: `amber-200`, bg: `amber-950/30`, border: `amber-500/40`)
  - Error: `rose-400` / `rose-500` (Badge text: `rose-300`, bg: `rose-950/40`, border: `rose-500/40`)
- Selection: Background `#B33925`, Text `#FAF6EE`

### Tradition-Specific Regional Palettes:
- **Phad (North Zone • Rajasthan)**:
  - Light: Fill `#EFE4D6`, Stroke `#B33925` (Mineral Cinnabar), Accent `#B33925`
  - Dark: Fill `#261D19`, Stroke `#E05A47`, Accent `#E05A47`
- **Warli (West Zone • Maharashtra)**:
  - Light: Fill `#E9E2D7`, Stroke `#8B5E3C` (Geru Earth Brown), Accent `#8B5E3C`
  - Dark: Fill `#221F1B`, Stroke `#EDE5D8` (Rice Flour White), Accent `#EDE5D8`
- **Gond (Central Zone • Madhya Pradesh)**:
  - Light: Fill `#ECE2D1`, Stroke `#B86B27` (Raw Ochre Yellow), Accent `#B86B27`
  - Dark: Fill `#272017`, Stroke `#EBB146` (Temple Gold), Accent `#EBB146`
- **Madhubani (East Zone • Bihar)**:
  - Light: Fill `#F2E6DA`, Stroke `#C2410C` (Vermilion / Orange Ochre), Accent `#C2410C`
  - Dark: Fill `#291C1B`, Stroke `#F97316` (Warm Tangerine), Accent `#F97316`
- **Kalamkari (South Zone • Andhra Pradesh)**:
  - Light: Fill `#EFE1D2`, Stroke `#9A3412` (Myrobalan & Chay Root Alizarin), Accent `#9A3412`
  - Dark: Fill `#231B16`, Stroke `#EBB146` (Temple Gold), Accent `#EBB146`

## Typography
- Headings: `Rozha One`, Georgia, serif (`--font-serif`, `--font-heading`). Weight: 400 (`font-normal`). Used for brand logotype, view titles, section headers, card titles, and curatorial monograph pull-quotes.
- Body: `Plus Jakarta Sans`, `Hind`, sans-serif (`--font-sans`, `--font-body`). Weights: 300 (light), 400 (normal), 500 (medium), 600 (semibold), 700 (bold). Base size: 16px (`text-base`).
- Numbers / Code / Metadata: Monospace (`font-mono`). Used for Geographical Indication (GI) registration numbers, question indicators, coordinate pins, timestamps, hex codes, statistics, and system logs.
- Type Scale:
  - 9px (`text-[9px]`): Super-compact status tags and thumbnail chips.
  - 10px (`text-[10px]`): Category pre-headers and zone badges (uppercase, tracking-wider).
  - 11px (`text-[11px]`): Section eyebrow labels, character counter indicators, form labels (uppercase, tracking-widest, font-semibold).
  - 12px (`text-xs`): Buttons, breadcrumbs, table headers, timestamp metadata, navigation links (uppercase, tracking-widest).
  - 14px (`text-sm`): Card summaries, form field inputs, secondary descriptions, table cell text.
  - 16px (`text-base`): Default body text, artwork card titles, dropdown items.
  - 18px (`text-lg`): Monograph introduction lead text, large statistic values.
  - 20px / 24px (`text-xl` / `text-2xl`): Card headlines, modal headers, subsection titles.
  - 28px - 32px (`text-2xl sm:text-3xl`): Major section headings and overview headlines.
  - 36px - 48px (`text-3xl sm:text-4xl md:text-5xl`): View titles and primary page headers.
  - 60px - 72px (`text-5xl sm:text-6xl md:text-7xl`): Landing cover hero title (`KalāKathā`).

## Shape and Spacing
- Corner Radius:
  - Small (4px - 6px): `rounded` (4px), `rounded-md` (6px) — compact tags, swatch badges, pin indicators.
  - Medium (8px - 12px): `rounded-lg` (8px), `rounded-xl` (12px) — standard buttons, inputs, dropdown menus, image thumbnails, toast alerts.
  - Large (16px): `rounded-2xl` (16px) — primary cards, modal dialogs, map containers, account drawer, hero cards.
  - Full (9999px): `rounded-full` — avatar circles, theme toggle buttons, floating action buttons, interactive hotspot pins, filter pills.
- Spacing Scale:
  - 4px (1), 8px (2), 12px (3), 16px (4), 20px (5), 24px (6), 32px (8), 40px (10), 48px (12), 64px (16), 96px (24).
- Page Max Width:
  - Full Canvas Viewports: `max-w-340` (85rem / 1360px) with horizontal gutter `px-4 sm:px-6 lg:px-12`.
  - Focused Creative Studios (Tribute Form, Login): `max-w-275` (68.75rem / 1100px) and `max-w-xl` (576px).
  - Monograph Text & Article Sections: `max-w-3xl` (768px) to `max-w-4xl` (896px).
- Borders:
  - Standard container: `1px solid` (`border`).
  - Active pins, focused controls, selection rings: `1.5px` to `2px solid` (`border-2`).
  - Colors: Light `#E0D7C7` / `#E2DACD`, Dark `#2C2621` / `#3A332C`.
- Shadows:
  - Standard card: `shadow-sm` / `shadow-md`.
  - Floating panels / Dropdowns / Modals: `shadow-2xl` (`shadow-[0_12px_40px_rgba(24,21,19,0.12)]` in light; `shadow-[0_4px_24px_rgba(0,0,0,0.7)]` in dark).
  - Ambient Gold Glow: `shadow-[0_0_12px_rgba(235,177,70,0.18)]`, `shadow-[0_0_20px_#EBB146]`.
  - Ambient Terracotta Glow: `shadow-[0_4px_24px_rgba(179,57,37,0.5)]`.
  - Parchment Texture Overlays:
    - `.parchment-grain`: `radial-gradient(rgba(0, 0, 0, 0.03) 1px, transparent 0)` with size `24px 24px`.
    - `.sanctum-grain`: `radial-gradient(rgba(235, 177, 70, 0.02) 1px, transparent 0)` with size `24px 24px`.

## Components
- Buttons:
  - Primary (Light): `bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D] shadow-sm font-bold uppercase tracking-wider text-xs px-5 py-2.5 rounded-lg`.
  - Primary (Dark): `bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E] shadow-sm font-bold uppercase tracking-wider text-xs px-5 py-2.5 rounded-lg`.
  - Secondary Outline: Bordered `border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10` (Light); `border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10` (Dark).
  - Ghost / Circle Icon: `w-10 h-10 rounded-full border flex items-center justify-center hover:bg-current/10 transition-colors`.
  - Disabled: `opacity-50 cursor-not-allowed pointer-events-none`.
- Cards:
  - Surface: `rounded-2xl border p-5 sm:p-7 shadow-sm transition-all duration-300 hover:-translate-y-1`.
  - Light Card: `bg-[#FAF6EE] border-[#E0D7C7] hover:border-[#B33925]/40 hover:bg-[#FDFBF7]`.
  - Dark Card: `bg-[#181614] border-[#2C2621] hover:border-[#EBB146]/50 hover:bg-[#1E1B18]`.
  - Recessed Well (Inner Card): Light `bg-[#F4EFE5] border-[#E2DACD]`; Dark `bg-[#141210] border-[#2C2621]`.
- Inputs & Selects:
  - Height & Padding: `px-3.5 py-2.5` to `px-4 py-3`, `rounded-lg`, `text-sm`.
  - Light Input: `bg-[#FDFBF7] border-[#E0D7C7] text-[#181513] placeholder:text-[#181513]/40 focus:border-[#B33925] focus:ring-2 focus:ring-[#B33925]/15`.
  - Dark Input: `bg-[#141210] border-[#2C2621] text-[#EDE5D8] placeholder:text-[#EDE5D8]/40 focus:border-[#EBB146] focus:ring-2 focus:ring-[#EBB146]/20`.
  - Dynamic Border Character Glow: Smooth transition from neutral to amber at 85% capacity, and rose ring at 100% capacity.
  - Dropdown (`CustomSelect`): Styled parchment trigger button with rotating chevron, fully custom listbox popup, keyboard accessibility (`ArrowUp`/`ArrowDown`/`Enter`/`Escape`).
- Modals & Dialogs:
  - Dimensions: Viewport contained (`max-h-[90vh]`), scrollable internally (`overflow-y-auto`). Max widths: `max-w-md` (Passcode / Confirm), `max-w-xl` (Feedback), `max-w-3xl` (Artwork Inspection / Dossier).
  - Overlay: Dark backdrop blur `bg-black/60` to `bg-black/85` with `backdrop-blur-md`.
  - Close button: Absolute top-right (`top-4 right-4`), circular `w-9 h-9`, accessible `aria-label`, smooth hover scale.
- Navigation:
  - Navbar: Sticky top (`sticky top-0 z-50 backdrop-blur-xl border-b`), height `h-20`, containing responsive brand lockup and theme toggle.
  - Active Route: `border-b-2` indicator with `border-[#B33925]` (Light) or `border-[#EBB146]` (Dark), uppercase tracking-widest font-semibold.
  - Breadcrumbs: Top-aligned `inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold` with hover arrow translation (`group-hover:-translate-x-1`).
- Tables & Data Lists:
  - Layout: Full width, horizontal scroll wrapper (`overflow-x-auto`), `divide-y divide-current/10`.
  - Header: Uppercase `text-[11px] tracking-wider font-bold`, py-3.5 px-4, Light `bg-[#F4EFE5] border-[#E0D7C7] text-[#181513]/70`, Dark `bg-[#141210] border-[#2C2621] text-[#EDE5D8]/70`.
  - Row Hover: Light `hover:bg-[#F5EFE4]/60`, Dark `hover:bg-[#1E1B18]`.
- Motif Explorer Canvas:
  - 7:5 responsive grid pairing high-resolution artwork canvas with right-hand curatorial inspection card.
  - Numbered hotspot pins (32px / `w-8 h-8 rounded-full`) with uninspected ping pulse animation, emerald checked state upon discovery, and glowing active selection ring.
- Charts & Telemetry Visualizations:
  - Native accessible SVG / Tailwind progress meters and KPI counters.
  - Accent colors: Temple Gold (`#EBB146`) and Terracotta (`#B33925`), with Emerald (`#10B981`) for mastery passing threshold (≥80%).

## Icons and Imagery
- Icon Set: `lucide-react` (primary) and `@heroicons/react`.
  - Standard sizes: 14px (inline labels), 16px (buttons/navigation), 18px (controls/cards), 20px–24px (section headers), 36px (avatars).
  - Stroke width: 1.5 (default) to 2.5 (accents / checkmarks).
- Images:
  - Source rules: Authentic high-resolution photography of indigenous artwork, sacred scrolls, handspun textiles, and natural pigments from verified cooperatives and museum collections.
  - Aspect ratios: `aspect-4/3` (gallery thumbnails), dynamic ratio for canonical masterworks (`1200/896`, `1280/960`, `1280/1707`), `object-contain` for modal artwork viewer.
  - Alt text: Mandatory descriptive alt text on all artworks specifying tradition, subject matter, and motifs.
  - Loading State: Pulse skeleton placeholder (`animate-pulse bg-stone-200 dark:bg-stone-800`) transitioning smoothly to opacity-100 on load.

## Motion
- Transitions: Base `transition-all duration-200` to `duration-300` using `cubic-bezier(0.16, 1, 0.3, 1)`.
- Keyframe Animations:
  - `fadeIn`: `0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards` (`.animate-fade-in`).
  - `panoramaLoop`: `55s linear infinite` continuous horizontal background scroll on landing cover (`.animate-panorama-loop`).
  - `ping` / `pulse`: Hotspot pin attention cue on undiscovered motifs.
- Reduced Motion: Always respect `motion-reduce:animate-none` on continuous animations and pulse pings.

## Copy Tone
- Tone: Reverent, sacred, scholarly, decolonial, celebratory, educational, and respectful of unbroken living lineages.
- Nomenclature: Emphasize "Living Traditions", "Sacred Custody", "Empirical Pigment Science", "Oral Transmission", "Sovereign Artisans", and "Canonical Motifs".
- Never use: "Dead art", "primitive", "folk craft", "rustic curio", "commercial merchandise", "obsolete", "lorem ipsum", "mock", "demo", "placeholder", or developer debugging labels in the user interface.

## Never Do
- Never use neon gradients, purple tech accents, or generic corporate SaaS blue.
- Never use modern geometric sans-serif fonts for titles or headings (always use `Rozha One` / serif).
- Never render raw unstyled browser select elements or default operating system alert dialogs.
- Never allow horizontal page scroll or modals that overflow outside the viewport.
- Never label AI-generated curatorial descriptions as "verified" unless confirmed against authentic archival records.
- Never hardcode secrets, API keys, or private administrative tokens in client bundles.
