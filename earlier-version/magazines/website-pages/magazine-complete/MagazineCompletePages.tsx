import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { IndiaMap } from '../components/IndiaMap';
import {
  AstrolabeCompass,
  ArtisanBrush,
  KalamNib,
  KharalMortar,
  Layers,
  MudraVerified,
  OralChant,
  SacredGeometry,
  SpotlightRosette,
  TalapatraScroll,
  TerritorialPin,
} from '../components/ArchivalIcons';
import {
  BACK_COVER_DATA,
  COVER_DATA,
  PAGE16_PERSPECTIVES,
  PAGE17_LINEAGE,
  PAGE18_ARCHIVES,
  PAGE19_QUIZ,
  PAGE2_INTRO,
  PAGE3_MAP_DATA,
  PARALLEL_CANVASES_DATA,
  TRADITION_SPREADS,
  TraditionSpreadContent,
} from './magazineCompleteContent';
import {
  CoverHeritageBorderSvg,
  MagazineTheme,
  MotifDrillSvg,
  SplitTestCircleSvg,
} from './StudioCanvasesSvg';

const RunningHeader: React.FC<{ sectionTitle: string; side: 'left' | 'right' }> = ({
  sectionTitle,
  side,
}) => (
  <header className="mag-running-header">
    {side === 'left' ? (
      <>
        <span className="mag-running-kicker">{sectionTitle}</span>
        <span>KALĀKATHĀ</span>
      </>
    ) : (
      <>
        <span>KALĀKATHĀ</span>
        <span className="mag-running-kicker">{sectionTitle}</span>
      </>
    )}
  </header>
);

const FolioFooter: React.FC<{ pageNum: number; side: 'left' | 'right'; sectionTitle: string }> = ({
  pageNum,
  side,
  sectionTitle,
}) => (
  <footer className="mag-folio-footer">
    {side === 'left' ? (
      <>
        <span className="font-bold text-[#181513]">PAGE {String(pageNum).padStart(2, '0')}</span>
        <span>{sectionTitle}</span>
      </>
    ) : (
      <>
        <span>{sectionTitle}</span>
        <span className="font-bold text-[#181513]">PAGE {String(pageNum).padStart(2, '0')}</span>
      </>
    )}
  </footer>
);

/** PAGE 1: Front Cover */
export const Page01FrontCover: React.FC<{ theme?: MagazineTheme }> = ({
  theme = 'parchment-terracotta',
}) => (
  <section className="mag-page mag-page-cover" data-page="1">
    <CoverHeritageBorderSvg variant="front" theme={theme} />

    <div className="relative z-10 flex flex-col justify-between h-full px-[20mm] py-[20mm]">
      {/* Centered Masthead Lockup */}
      <div className="flex flex-col items-center text-center my-auto py-[8mm]">
        {/* Official Logo Mark */}
        <div className="w-[36mm] h-[36mm] rounded-[4mm] border border-[#B33925]/55 bg-[#FDFBF7] p-[2mm] shadow-sm flex items-center justify-center mb-[8mm] mag-inset-parchment">
          <img
            src="/logo.png"
            alt="KalāKathā Kalpavriksha Emblem"
            className="w-full h-full object-contain"
          />
        </div>

        {/* Title (No trailing dot) */}
        <h1 className="mag-serif text-[54pt] leading-none tracking-tight text-[#181513] mb-[3mm]">
          {COVER_DATA.title}
        </h1>

        {/* Exact Subtitle */}
        <p className="font-sans text-[11.5pt] uppercase tracking-[0.22em] font-semibold text-[#B33925] mb-[8mm]">
          {COVER_DATA.subtitle}
        </p>

        {/* Subtle Five-Lineage Divider */}
        <div className="w-[128mm] border-t border-b border-[#D4C8B6] py-[3.5mm] px-[4mm] bg-[#FDFBF7]/85">
          <p className="font-mono text-[7.3pt] uppercase tracking-[0.14em] text-[#5E4E44] leading-[1.65]">
            {COVER_DATA.lineageStrip.join('  ·  ')}
          </p>
        </div>
      </div>

      {/* Bottom Corner Digital Bridge (Web Portal QR ONLY on Front Cover) */}
      <div className="flex items-end justify-between gap-[6mm] pt-[4mm] border-t border-[#D4C8B6]">
        <div className="max-w-[102mm]">
          <span className="mag-eyebrow text-[7.2pt] block mb-[1mm]">
            FIVE LINEAGES · MATERIAL SCIENCE · STUDIO CANVASES
          </span>
          <p className="text-[8.5pt] leading-[1.45] text-[#4A3F38]">
            Decoding sacred geometries, natural pigment chemistry, and living artisan custody across
            Maharashtra, Andhra Pradesh, Bihar, Madhya Pradesh, and Rajasthan.
          </p>
        </div>

        {/* Bottom-Right Web Portal QR Card (24mm x 24mm vector QR) */}
        <div className="flex items-center gap-[3.5mm] bg-[#FDFBF7] border border-[#CBBCA6] rounded-[2.5mm] p-[2.8mm] shrink-0 mag-inset-parchment">
          <div className="text-right">
            <span className="font-mono text-[6.8pt] font-bold uppercase tracking-[0.14em] text-[#B33925] block">
              {COVER_DATA.digitalSectionLabel}
            </span>
            <span className="font-serif text-[10pt] text-[#181513] block leading-tight mt-[0.5mm]">
              {COVER_DATA.webLabel}
            </span>
            <span className="font-mono text-[6.8pt] text-[#4A3F38] block mt-[0.8mm]">
              {COVER_DATA.webUrl}
            </span>
          </div>
          <div className="bg-white p-[1.5mm] border border-[#E0D7C7] rounded-[1.5mm] shrink-0">
            <QRCodeSVG
              value={COVER_DATA.webUrl}
              size={90}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#181513"
              style={{ width: '24mm', height: '24mm', display: 'block' }}
            />
          </div>
        </div>
      </div>
    </div>
  </section>
);

/** PAGE 2: Introduction & How to Use (Left of Orientation Spread) */
export const Page02OrientationIntro: React.FC = () => (
  <section className="mag-page mag-page-even" data-page="2">
    <RunningHeader sectionTitle={PAGE2_INTRO.sectionTitle} side="left" />

    <div className="grid grid-cols-12 gap-[5.5mm] flex-1 min-h-0 mb-[2mm]">
      {/* Left 7 Cols: What KalāKathā Is & How to Use */}
      <div className="col-span-7 flex flex-col justify-between min-h-0">
        <div>
          <span className="mag-eyebrow block mb-[1mm]">INTRODUCTION</span>
          <h2 className="mag-serif text-[21pt] leading-[1.12] text-[#181513] mb-[2.5mm]">
            {PAGE2_INTRO.whatTitle}
          </h2>
          <div className="space-y-[2.5mm]">
            {PAGE2_INTRO.whatParagraphs.map((para, idx) => (
              <p key={idx} className="mag-body-text text-[9.3pt] leading-[1.46] text-[#241E1A]">
                {para}
              </p>
            ))}
          </div>
        </div>

        <div className="mt-[4mm] pt-[3.5mm] border-t border-[#D4C8B6]">
          <span className="mag-eyebrow block mb-[1mm]">WALKTHROUGH</span>
          <h2 className="mag-serif text-[17.5pt] leading-[1.12] text-[#181513] mb-[1.5mm]">
            {PAGE2_INTRO.howTitle}
          </h2>
          <p className="text-[8.6pt] leading-[1.4] text-[#4A3F38] mb-[2.8mm]">
            {PAGE2_INTRO.howLead}
          </p>

          <div className="space-y-[2.3mm]">
            {PAGE2_INTRO.howSteps.map((step) => (
              <div
                key={step.num}
                className="mag-card p-[2.6mm] flex items-start gap-[2.5mm]"
              >
                <span className="w-[5.5mm] h-[5.5mm] rounded-full bg-[#B33925] text-[#FAF6EE] font-mono text-[8pt] font-bold flex items-center justify-center shrink-0 mt-[0.4mm]">
                  {step.num}
                </span>
                <div>
                  <h3 className="font-sans font-bold text-[8.4pt] text-[#181513] leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-[7.9pt] leading-[1.38] text-[#3B322C] mt-[0.5mm]">
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right 5 Cols: Ruled Table of Contents */}
      <aside className="col-span-5 mag-recessed p-[3.8mm] flex flex-col justify-between min-h-0">
        <div>
          <div className="flex items-center justify-between border-b border-[#CBBCA6] pb-[2mm] mb-[2.5mm]">
            <div>
              <span className="mag-eyebrow text-[6.8pt] block">EDITION DIRECTORY</span>
              <h2 className="mag-serif text-[15.5pt] leading-tight text-[#181513]">
                {PAGE2_INTRO.tocTitle}
              </h2>
            </div>
            <TalapatraScroll size={18} className="text-[#B33925] shrink-0" />
          </div>

          <ol className="divide-y divide-[#DDD2C0]">
            {PAGE2_INTRO.tocEntries.map((item) => (
              <li
                key={item.page}
                className="py-[1.6mm] flex items-baseline gap-[2mm] text-[7.6pt] leading-[1.28]"
              >
                <span className="font-mono font-bold text-[#B33925] w-[5.2mm] shrink-0">
                  {item.page}
                </span>
                <span className="text-[#181513] font-medium">{item.title}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-[2.5mm] pt-[2mm] border-t border-[#CBBCA6] text-[7.2pt] text-[#4A3F38] leading-[1.35]">
          <strong className="text-[#181513]">Studio Note:</strong> All five Studio Canvases (Pages
          5, 7, 9, 11, 13) and Page 17 use high-contrast black ink line art suited for pencil, ink,
          or natural earth washes.
        </div>
      </aside>
    </div>

    <FolioFooter pageNum={2} side="left" sectionTitle={PAGE2_INTRO.sectionTitle} />
  </section>
);

/** PAGE 3: Subcontinental Map & 5 Regional Zones Field Checklist */
export const Page03OrientationMap: React.FC<{ theme?: MagazineTheme }> = ({
  theme = 'parchment-terracotta',
}) => (
  <section className="mag-page mag-page-odd" data-page="3">
    <RunningHeader sectionTitle={PAGE3_MAP_DATA.sectionTitle} side="right" />

    {/* Top Section: Header + Interactive Map Mirrored Cleanly */}
    <div className="mb-[3mm]">
      <div className="flex items-end justify-between gap-[4mm] mb-[2mm]">
        <div>
          <span className="mag-eyebrow block">{PAGE3_MAP_DATA.eyebrow}</span>
          <h2 className="mag-serif text-[20pt] leading-[1.08] text-[#181513]">
            {PAGE3_MAP_DATA.title}
          </h2>
        </div>
        <p className="text-[7.5pt] leading-[1.35] text-[#4A3F38] max-w-[66mm] text-right">
          {PAGE3_MAP_DATA.mapCaption}
        </p>
      </div>

      <div className="mag-recessed px-[3.5mm] pt-[2.5mm] pb-[2.2mm]">
        <div className="flex items-center justify-between text-[7pt] font-mono uppercase tracking-[0.12em] text-[#4A3F38] pb-[1.5mm] mb-[1.5mm] border-b border-[#D4C8B6]">
          <span className="inline-flex items-center gap-[1.5mm] font-semibold text-[#181513]">
            <AstrolabeCompass size={12} className="text-[#B33925]" />
            {PAGE3_MAP_DATA.projectionLeft}
          </span>
          <span className="font-bold text-[#B33925]">{PAGE3_MAP_DATA.projectionRight}</span>
        </div>

        <div className="mag-map-print-wrap w-full flex justify-center overflow-hidden">
          <IndiaMap onSelectTradition={() => {}} isDark={theme === 'kohl-mustard'} />
        </div>
      </div>
    </div>

    {/* Bottom Section: 5 Regional Zones Field Checklist (Strictly Ordered Pages 4 to 13) */}
    <div className="flex-1 flex flex-col justify-between min-h-0 mb-[2mm]">
      <div className="flex items-center justify-between mb-[2mm]">
        <h3 className="mag-serif text-[14.5pt] text-[#181513] leading-none">
          {PAGE3_MAP_DATA.checklistTitle}
        </h3>
        <span className="font-mono text-[6.8pt] uppercase tracking-[0.14em] text-[#6B574B]">
          TICK BOXES AS YOU COMPLETE EACH SPREAD
        </span>
      </div>

      <div className="grid grid-cols-1 gap-[1.8mm]">
        {PAGE3_MAP_DATA.zones.map((zone) => (
          <div
            key={zone.key}
            className="mag-card px-[3mm] py-[2mm] flex items-start gap-[2.8mm]"
          >
            <span
              className="w-[3.6mm] h-[3.6mm] border-[1.1pt] border-[#181513] rounded-[0.6mm] bg-white shrink-0 mt-[0.8mm]"
              aria-hidden="true"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-[2mm]">
                <div className="flex items-baseline gap-[2mm]">
                  <span
                    className="font-mono text-[7pt] uppercase tracking-[0.1em] font-bold"
                    style={{ color: theme === 'kohl-mustard' ? '#EBB146' : zone.accentHex }}
                  >
                    {zone.zoneLabel}
                  </span>
                  <span className="font-serif text-[11pt] text-[#181513] leading-tight">
                    {zone.title}
                  </span>
                </div>
                <span className="font-mono text-[6.8pt] font-semibold text-[#5E4E44] shrink-0">
                  {zone.pages}
                </span>
              </div>
              <p className="text-[7.7pt] leading-[1.34] text-[#2C241E] mt-[0.4mm]">
                {zone.summary}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>

    <FolioFooter pageNum={3} side="right" sectionTitle={PAGE3_MAP_DATA.sectionTitle} />
  </section>
);

/** PAGES 4, 6, 8, 10, 12: Tradition Knowledge & Motif Decoder (Left Page) */
export const TraditionKnowledgePage: React.FC<{ data: TraditionSpreadContent }> = ({ data }) => (
  <section className="mag-page mag-page-even" data-page={data.leftPageNumber}>
    <RunningHeader sectionTitle={data.sectionTitle} side="left" />

    {/* Tradition Masthead Block */}
    <div className="border-b border-[#CBBCA6] pb-[2.5mm] mb-[3.5mm]">
      <div className="flex items-center justify-between gap-[3mm]">
        <div>
          <h1 className="mag-serif text-[22pt] leading-[1.08] text-[#181513]">{data.title}</h1>
          <p className="text-[8.4pt] font-medium text-[#5E4E44] mt-[0.6mm] flex items-center gap-[1.5mm]">
            <TerritorialPin size={12} className="text-[#B33925] shrink-0" />
            <span>{data.region}</span>
          </p>
        </div>
        <SpotlightRosette size={22} className="text-[#181513] shrink-0" />
      </div>
    </div>

    {/* Balanced Two-Band Editorial Grid (Zero Dead Space, Flush Top/Bottom Alignment) */}
    <div className="flex-1 flex flex-col min-h-0 mb-[2mm]">
      {/* UPPER BAND (~42%): Left Narrative + Right Framed Reference Artwork & GI Strip */}
      <div className="grid grid-cols-12 gap-[4.5mm] items-stretch shrink-0">
        {/* Left (~58%): Cultural & Historical Lineage */}
        <div className="col-span-7 flex flex-col justify-between">
          <div>
            <span className="mag-eyebrow block mb-[1.4mm]">CULTURAL &amp; HISTORICAL LINEAGE</span>
            <div className="space-y-[2.2mm]">
              {data.narrativeParagraphs.map((p, idx) => (
                <p key={idx} className="mag-body-text text-[8.9pt] leading-[1.42] text-[#181513]">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Right (~42%): Framed Reference Artwork + Compact GI Status Strip */}
        <div className="col-span-5 flex flex-col justify-between gap-[2mm]">
          <figure className="mag-card p-[2mm] flex-1 flex flex-col min-h-0">
            <div className="w-full flex-1 min-h-[46mm] max-h-[56mm] rounded-[1.5mm] overflow-hidden border border-[#DDD2C0] bg-[#F4EFE5]">
              <img
                src={data.referenceArtwork.src}
                alt={data.referenceArtwork.caption}
                className="w-full h-full object-cover"
                style={{ objectPosition: data.referenceArtwork.objectPosition || 'center center' }}
              />
            </div>
            <figcaption className="text-[6.7pt] leading-[1.26] text-[#4A3F38] mt-[1.2mm] font-medium shrink-0">
              {data.referenceArtwork.caption}
            </figcaption>
          </figure>

          <div className="mag-card px-[2.4mm] py-[1.7mm] border-l-[2.5pt] border-l-[#B33925] shrink-0">
            <div className="flex items-center gap-[1.3mm] mb-[0.5mm]">
              <MudraVerified size={11} className="text-[#B33925] shrink-0" />
              <span className="mag-eyebrow text-[6.5pt]">PROVENANCE &amp; GI STATUS</span>
            </div>
            <p className="font-mono text-[6.7pt] leading-[1.32] text-[#181513]">{data.giTag}</p>
          </div>
        </div>
      </div>

      {/* Crisp Hairline Horizontal Rule */}
      <div className="border-t border-[#D4C8B6] my-[3mm] shrink-0" />

      {/* LOWER BAND (~54%): Left Motif Spotlight + Right Rasāyana Pigment Box & Color Palette */}
      <div className="grid grid-cols-2 gap-[4.5mm] items-stretch flex-1 min-h-0">
        {/* Left (50%): Motif Spotlight (2 Equal-Stretch Cards) */}
        <div className="flex flex-col min-h-0">
          <div className="flex items-center gap-[1.5mm] mb-[1.8mm] shrink-0">
            <SacredGeometry size={13} className="text-[#B33925]" />
            <span className="mag-eyebrow">MOTIF SPOTLIGHT · SYMBOLIC DECODER</span>
          </div>

          <div className="flex-1 flex flex-col gap-[2.4mm] min-h-0">
            {data.motifs.map((motif, idx) => (
              <article
                key={idx}
                className="mag-card p-[2.8mm] flex-1 flex flex-col justify-center"
              >
                <h3 className="mag-serif text-[11.5pt] text-[#181513] leading-tight mb-[1mm]">
                  {idx + 1}. {motif.name}
                </h3>
                <p className="text-[7.7pt] leading-[1.36] text-[#2B231E] mb-[0.9mm]">
                  <strong className="text-[#B33925] font-semibold">Visual Form: </strong>
                  {motif.visualDescription}
                </p>
                <p className="text-[7.7pt] leading-[1.36] text-[#2B231E]">
                  <strong className="text-[#181513] font-semibold">Symbolic Meaning: </strong>
                  {motif.symbolicMeaning}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Right (50%): Rasāyana Pigment Box + Artwork Color Palette with #HEX Codes */}
        <aside className="mag-recessed p-[2.8mm] flex flex-col justify-between min-h-0">
          <div>
            <div className="flex items-center gap-[1.4mm] border-b border-[#CBBCA6] pb-[1.3mm] mb-[1.6mm]">
              <KharalMortar size={13} className="text-[#B33925] shrink-0" />
              <h3 className="mag-serif text-[11.8pt] text-[#181513] leading-none">
                Rasāyana Pigment Box
              </h3>
            </div>

            <div className="space-y-[1.6mm] text-[7.3pt] leading-[1.33] text-[#241E1A]">
              <div>
                <span className="font-mono text-[6.4pt] font-bold uppercase tracking-[0.09em] text-[#B33925] block">
                  Raw Color Sources
                </span>
                <p>{data.rasayana.primaryColorSource}</p>
              </div>

              <div>
                <span className="font-mono text-[6.4pt] font-bold uppercase tracking-[0.09em] text-[#B33925] block">
                  Ground &amp; Natural Binders
                </span>
                <p>{data.rasayana.groundOrSecondary}</p>
              </div>

              <div>
                <span className="font-mono text-[6.4pt] font-bold uppercase tracking-[0.09em] text-[#B33925] block">
                  Material Chemistry
                </span>
                <p>{data.rasayana.naturalBinderChemistry}</p>
              </div>

              <div>
                <span className="font-mono text-[6.4pt] font-bold uppercase tracking-[0.09em] text-[#B33925] block">
                  Substrate &amp; Tools
                </span>
                <p>{data.rasayana.substrateAndTools}</p>
              </div>
            </div>
          </div>

          {/* Bottom-Anchored Artwork Color Palette Strip (Synced with Facing Studio Canvas) */}
          <div className="pt-[2mm] mt-[2mm] border-t border-[#CBBCA6] shrink-0">
            <span className="font-mono text-[6.3pt] font-bold uppercase tracking-[0.11em] text-[#5E4E44] block mb-[1.4mm]">
              ARTWORK COLOR PALETTE
            </span>
            <div className="grid grid-cols-2 gap-x-[2.2mm] gap-y-[1.5mm]">
              {data.paletteTest.swatches.map((sw, idx) => (
                <div key={idx} className="flex items-start gap-[1.6mm] min-w-0">
                  <span
                    className="w-[5.2mm] h-[5.2mm] rounded-[0.8mm] border-[0.75pt] border-[#181513] shrink-0 mt-[0.2mm]"
                    style={{ backgroundColor: sw.hex }}
                    title={`${sw.label} (${sw.hex.toUpperCase()})`}
                  />
                  <div className="min-w-0 leading-[1.15]">
                    <span className="text-[6.5pt] font-semibold text-[#181513] block">
                      {sw.label}
                    </span>
                    <span className="font-mono text-[6.1pt] font-semibold text-[#5E4E44] block mt-[0.2mm]">
                      {sw.hex.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>

    <FolioFooter pageNum={data.leftPageNumber} side="left" sectionTitle={data.sectionTitle} />
  </section>
);

/** PAGES 5, 7, 9, 11, 13: The Studio Canvas (Right Page) */
export const TraditionStudioPage: React.FC<{ data: TraditionSpreadContent }> = ({ data }) => (
  <section className="mag-page mag-page-odd" data-page={data.rightPageNumber}>
    <RunningHeader sectionTitle={data.studioSectionTitle} side="right" />

    {/* Top ~71% Area: Nano Banana Line-Art Coloring & Completion Canvas */}
    <div className="flex flex-col flex-1 min-h-0 mb-[3mm]">
      <div className="flex items-end justify-between gap-[4mm] mb-[1.6mm]">
        <div>
          <span className="mag-eyebrow block">HANDS-ON STUDIO TEMPLATE</span>
          <h2 className="mag-serif text-[18.5pt] leading-[1.08] text-[#181513]">
            {data.canvas.title}
          </h2>
        </div>
        <div className="flex items-center gap-[1.2mm] font-mono text-[7pt] uppercase tracking-[0.1em] text-[#5E4E44] shrink-0">
          <ArtisanBrush size={12} className="text-[#B33925]" />
          <span>COLOR &amp; COMPLETE</span>
        </div>
      </div>

      <p className="text-[8.4pt] leading-[1.36] text-[#2C241E] mb-[2.2mm]">
        {data.canvas.instruction}
      </p>

      {/* Warm Parchment Studio Box with mix-blend-mode: multiply (preserved in Kohl & Mustard) */}
      <div className="flex-1 min-h-0 bg-[#FAF6EE] border-[1pt] border-[#CBBCA6] rounded-[2.5mm] p-[2mm] flex items-center justify-center overflow-hidden mag-inset-parchment">
        <img
          src={data.canvas.imageSrc}
          alt={data.canvas.title}
          className="w-full h-full object-contain"
          style={{ mixBlendMode: 'multiply' }}
        />
      </div>
    </div>

    {/* Bottom ~26% Area: Split Activity Strip (Warm Parchment Inset Panels for physical testing) */}
    <div className="grid grid-cols-12 gap-[3.5mm] h-[68mm] shrink-0 mb-[2mm]">
      {/* Left Box: Upgraded Two-Part Palette Swatch Test (5 Cols) */}
      <div className="col-span-5 mag-recessed p-[2.6mm] flex flex-col justify-between mag-inset-parchment">
        <div>
          <span className="mag-eyebrow text-[6.6pt] block">PIGMENT LABORATORY</span>
          <h3 className="mag-serif text-[12pt] text-[#181513] leading-tight">
            {data.paletteTest.heading}
          </h3>
          <p className="text-[6.8pt] leading-[1.25] text-[#4A3F38] mt-[0.3mm]">
            {data.paletteTest.caption}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-[2mm] gap-y-[1.8mm] mt-[1.2mm]">
          {data.paletteTest.swatches.map((sw, idx) => (
            <div key={idx} className="flex flex-col items-center text-center">
              <div className="flex items-center justify-center gap-[1.5mm] mb-[0.8mm]">
                {/* Filled Reference Color Square */}
                <span
                  className="w-[7mm] h-[7mm] rounded-[1mm] border-[1px] border-[#181513] shrink-0"
                  style={{ backgroundColor: sw.hex }}
                  title={sw.label}
                />
                {/* Split Test Circle (Two Blank Semicircles) */}
                <SplitTestCircleSvg />
              </div>
              <span className="text-[6.1pt] font-semibold leading-[1.14] text-[#181513] block">
                {sw.label}
              </span>
              <span className="font-mono text-[5.7pt] font-semibold leading-[1.1] text-[#5E4E44] block mt-[0.2mm]">
                {sw.hex.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Box: 3-Step Motif Drill (7 Cols) */}
      <div className="col-span-7 mag-card p-[2.8mm] flex flex-col justify-between mag-inset-parchment">
        <div className="flex items-center justify-between border-b border-[#E0D7C7] pb-[1.2mm]">
          <div>
            <span className="mag-eyebrow text-[6.6pt] block">GUIDED LINEWORK</span>
            <h3 className="mag-serif text-[12pt] text-[#181513] leading-tight">
              {data.motifDrill.heading}
            </h3>
          </div>
          <KalamNib size={14} className="text-[#B33925] shrink-0" />
        </div>

        <div className="grid grid-cols-3 gap-[2.4mm] flex-1 pt-[1.8mm]">
          {([1, 2, 3] as const).map((stepNum) => (
            <div key={stepNum} className="flex flex-col">
              <div className="h-[16.5mm] bg-white border border-[#D8CBB8] rounded-[1.5mm] p-[1mm] mb-[1mm] flex items-center justify-center">
                <MotifDrillSvg traditionKey={data.key} step={stepNum} />
              </div>
              <span className="font-mono text-[6.5pt] font-bold uppercase tracking-[0.08em] text-[#B33925] block mb-[0.3mm]">
                Step {stepNum}
              </span>
              <p className="text-[6.7pt] leading-[1.24] text-[#241E1A]">
                {data.motifDrill.steps[stepNum - 1]}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>

    <FolioFooter
      pageNum={data.rightPageNumber}
      side="right"
      sectionTitle={data.studioSectionTitle}
    />
  </section>
);

/** PAGE 14: Parallel Canvases Matrix (Left Page: Dimension + Warli, Kalamkari, Madhubani) */
export const Page14ParallelLeft: React.FC = () => (
  <section className="mag-page mag-page-even" data-page="14">
    <RunningHeader sectionTitle={PARALLEL_CANVASES_DATA.sectionTitle} side="left" />

    <div className="h-[31mm] flex flex-col justify-between pb-[2.2mm] shrink-0">
      <div>
        <div className="flex items-center gap-[1.8mm]">
          <Layers size={13} className="text-[#B33925]" />
          <span className="mag-eyebrow">{PARALLEL_CANVASES_DATA.eyebrow}</span>
        </div>
        <h2 className="mag-serif text-[19.5pt] leading-[1.08] text-[#181513] mt-[0.4mm]">
          {PARALLEL_CANVASES_DATA.heading}
        </h2>
      </div>
      <p className="text-[8.2pt] leading-[1.36] text-[#3B322C]">
        {PARALLEL_CANVASES_DATA.intro}
      </p>
    </div>

    <table className="mag-matrix-table">
      <colgroup>
        <col style={{ width: '26mm' }} />
        <col style={{ width: '50mm' }} />
        <col style={{ width: '50mm' }} />
        <col style={{ width: '50mm' }} />
      </colgroup>
      <thead>
        <tr>
          <th className="font-mono text-[7.4pt] uppercase tracking-wider">Dimension</th>
          <th>Warli (Maharashtra)</th>
          <th>Kalamkari (Andhra Pradesh)</th>
          <th>Madhubani (Bihar)</th>
        </tr>
      </thead>
      <tbody>
        {PARALLEL_CANVASES_DATA.rows.map((row) => (
          <tr key={row.dimension}>
            <td className="mag-matrix-dim-cell">{row.dimension}</td>
            <td>{row.warli}</td>
            <td>{row.kalamkari}</td>
            <td>{row.madhubani}</td>
          </tr>
        ))}
      </tbody>
    </table>

    <div className="mt-[3.5mm] mb-[2mm] flex-1 flex flex-col justify-end min-h-0">
      <div className="mag-recessed p-[3mm]">
        <span className="mag-eyebrow text-[6.9pt] block mb-[1.5mm]">
          CURATORIAL CONFLUENCE NOTES · CROSS-LINEAGE CONTRASTS
        </span>
        <div className="grid grid-cols-3 gap-[2.8mm]">
          {PARALLEL_CANVASES_DATA.confluenceNotes.map((note) => (
            <div key={note.pair} className="bg-[#FDFBF7] border border-[#DDD2C0] rounded-[2mm] p-[2.2mm]">
              <h4 className="font-sans font-bold text-[8.4pt] text-[#B33925] leading-tight mb-[0.8mm]">
                {note.pair}
              </h4>
              <p className="text-[7.2pt] leading-[1.32] text-[#241E1A]">{note.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>

    <FolioFooter pageNum={14} side="left" sectionTitle={PARALLEL_CANVASES_DATA.sectionTitle} />
  </section>
);

/** PAGE 15: Parallel Canvases Matrix Continuation (Pardhan Gond & Phad) + 4 Riddles */
export const Page15ParallelRight: React.FC = () => (
  <section className="mag-page mag-page-odd" data-page="15">
    <RunningHeader sectionTitle={PARALLEL_CANVASES_DATA.sectionTitle} side="right" />

    <div className="h-[31mm] flex flex-col justify-between pb-[2.2mm] shrink-0">
      <div>
        <span className="mag-eyebrow">CENTRAL &amp; NORTH ZONES</span>
        <h2 className="mag-serif text-[19.5pt] leading-[1.08] text-[#181513] mt-[0.4mm]">
          Comparative Matrix (Continued)
        </h2>
      </div>
      <p className="text-[8.2pt] leading-[1.36] text-[#3B322C]">
        Read straight across the center spine from Page 14 to compare Pardhan Gond and Phad Scroll
        Painting across the same six material and cosmological dimensions.
      </p>
    </div>

    <table className="mag-matrix-table">
      <colgroup>
        <col style={{ width: '26mm' }} />
        <col style={{ width: '75mm' }} />
        <col style={{ width: '75mm' }} />
      </colgroup>
      <thead>
        <tr>
          <th className="font-mono text-[7.4pt] uppercase tracking-wider">Dimension</th>
          <th>Pardhan Gond (Madhya Pradesh)</th>
          <th>Phad Scroll Painting (Rajasthan)</th>
        </tr>
      </thead>
      <tbody>
        {PARALLEL_CANVASES_DATA.rows.map((row) => (
          <tr key={row.dimension}>
            <td className="mag-matrix-dim-cell">{row.dimension}</td>
            <td>{row.gond}</td>
            <td>{row.phad}</td>
          </tr>
        ))}
      </tbody>
    </table>

    <div className="mt-[3.5mm] mb-[2mm] flex-1 flex flex-col justify-end min-h-0">
      <div className="mag-card border-[1pt] border-[#B33925]/45 p-[2.8mm]">
        <div className="flex items-center justify-between mb-[1.2mm]">
          <h3 className="mag-serif text-[12.5pt] text-[#181513] leading-none">
            {PARALLEL_CANVASES_DATA.riddlesHeading}
          </h3>
          <span className="font-mono text-[6.7pt] text-[#B33925] font-semibold">
            ANSWERS ON PAGE 19
          </span>
        </div>
        <p className="text-[7.2pt] text-[#4A3F38] mb-[1.6mm]">
          {PARALLEL_CANVASES_DATA.riddlesIntro}
        </p>

        <div className="grid grid-cols-2 gap-[2.2mm]">
          {PARALLEL_CANVASES_DATA.riddles.map((r) => (
            <div key={r.number} className="mag-recessed px-[2.4mm] py-[1.6mm]">
              <span className="font-mono text-[6.8pt] font-bold uppercase tracking-[0.08em] text-[#B33925] block">
                Riddle {r.number}: {r.title}
              </span>
              <p className="text-[7pt] leading-[1.27] text-[#181513] mt-[0.35mm]">
                {r.question}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>

    <FolioFooter pageNum={15} side="right" sectionTitle={PARALLEL_CANVASES_DATA.sectionTitle} />
  </section>
);

/** PAGE 16: Hall of Living Perspectives (Left of Community Spread) */
export const Page16Perspectives: React.FC = () => (
  <section className="mag-page mag-page-even" data-page="16">
    <RunningHeader sectionTitle={PAGE16_PERSPECTIVES.sectionTitle} side="left" />

    <div className="border-b border-[#CBBCA6] pb-[2.8mm] mb-[4mm]">
      <div className="flex items-center gap-[1.8mm] mb-[0.8mm]">
        <OralChant size={14} className="text-[#B33925]" />
        <span className="mag-eyebrow">{PAGE16_PERSPECTIVES.eyebrow}</span>
      </div>
      <h2 className="mag-serif text-[22.5pt] leading-[1.08] text-[#181513]">
        {PAGE16_PERSPECTIVES.heading}
      </h2>
      <p className="mag-body-text text-[8.9pt] leading-[1.44] text-[#3B322C] mt-[1.4mm]">
        {PAGE16_PERSPECTIVES.intro}
      </p>
    </div>

    {/* Writing boxes kept in Warm Parchment Inset Panels for real pen/pencil use */}
    <div className="flex-1 flex flex-col justify-between gap-[3.8mm] min-h-0">
      {PAGE16_PERSPECTIVES.prompts.map((item) => (
        <div
          key={item.number}
          className="mag-card p-[3.2mm] flex flex-col justify-between flex-1 mag-inset-parchment"
        >
          <div>
            <span className="mag-eyebrow text-[7pt] block mb-[0.6mm]">
              PROMPT {item.number} · {item.title.toUpperCase()}
            </span>
            <p className="text-[8.7pt] font-medium leading-[1.38] text-[#181513]">
              {item.prompt}
            </p>
          </div>

          <div className="mt-[2.5mm] space-y-[7mm]">
            {[0, 1, 2, 3, 4].map((lineIdx) => (
              <div key={lineIdx} className="border-b border-[#CFC3B0] h-[1px] w-full" />
            ))}
          </div>
        </div>
      ))}
    </div>

    <div className="mt-[4mm] mb-[2mm] mag-recessed border-l-[3pt] border-l-[#B33925] p-[3.4mm]">
      <h3 className="mag-serif text-[13pt] text-[#181513] leading-tight">
        {PAGE16_PERSPECTIVES.ctaHeading}
      </h3>
      <p className="text-[8pt] leading-[1.38] text-[#3B322C] mt-[0.8mm]">
        {PAGE16_PERSPECTIVES.ctaCopy}
      </p>
      <div className="mt-[1.8mm] bg-[#FDFBF7] border border-[#D4C8B6] rounded-[1.5mm] px-[3mm] py-[1.5mm] font-mono text-[7.6pt] font-bold text-[#B33925]">
        {PAGE16_PERSPECTIVES.ctaPath}
      </div>
      <p className="text-[7.5pt] leading-[1.35] text-[#4A3F38] mt-[1.3mm]">
        {PAGE16_PERSPECTIVES.ctaNote}
      </p>
    </div>

    <FolioFooter pageNum={16} side="left" sectionTitle={PAGE16_PERSPECTIVES.sectionTitle} />
  </section>
);

/** PAGE 17: Hall of Living Lineage (Right of Community Spread) */
export const Page17Lineage: React.FC = () => (
  <section className="mag-page mag-page-odd" data-page="17">
    <RunningHeader sectionTitle={PAGE17_LINEAGE.sectionTitle} side="right" />

    <div className="mb-[3.5mm]">
      <div className="flex items-center gap-[1.8mm] mb-[0.8mm]">
        <ArtisanBrush size={14} className="text-[#B33925]" />
        <span className="mag-eyebrow">{PAGE17_LINEAGE.eyebrow}</span>
      </div>
      <h2 className="mag-serif text-[22.5pt] leading-[1.08] text-[#181513]">
        {PAGE17_LINEAGE.heading}
      </h2>
      <p className="mag-body-text text-[8.8pt] leading-[1.44] text-[#2B231E] mt-[1.4mm]">
        {PAGE17_LINEAGE.invitation}
      </p>
    </div>

    <div className="flex-1 min-h-0 flex flex-col">
      {/* Open Drawing Canvas kept crisp Warm Parchment / White for real physical sketching */}
      <div className="flex-1 bg-white border-[1.2pt] border-[#181513] rounded-[1.5mm] relative p-[4mm] mag-inset-parchment">
        <div className="w-full h-full border-[0.5pt] border-[#CBBCA6] relative">
          <span className="absolute -top-[2mm] -left-[2mm] w-[5mm] h-[5mm] border-t-[1.4pt] border-l-[1.4pt] border-[#B33925]" />
          <span className="absolute -top-[2mm] -right-[2mm] w-[5mm] h-[5mm] border-t-[1.4pt] border-r-[1.4pt] border-[#B33925]" />
          <span className="absolute -bottom-[2mm] -left-[2mm] w-[5mm] h-[5mm] border-b-[1.4pt] border-l-[1.4pt] border-[#B33925]" />
          <span className="absolute -bottom-[2mm] -right-[2mm] w-[5mm] h-[5mm] border-b-[1.4pt] border-r-[1.4pt] border-[#B33925]" />
        </div>
      </div>

      <div className="mt-[3.5mm] space-y-[2.8mm] font-mono text-[7.6pt] text-[#181513]">
        <div className="flex items-end gap-[2mm]">
          <span className="font-semibold shrink-0">{PAGE17_LINEAGE.metadataLabels.title}</span>
          <span className="flex-1 border-b border-[#8B7D70]" />
        </div>
        <div className="grid grid-cols-2 gap-[4mm]">
          <div className="flex items-end gap-[2mm]">
            <span className="font-semibold shrink-0">{PAGE17_LINEAGE.metadataLabels.tradition}</span>
            <span className="flex-1 border-b border-[#8B7D70]" />
          </div>
          <div className="flex items-end gap-[2mm]">
            <span className="font-semibold shrink-0">{PAGE17_LINEAGE.metadataLabels.medium}</span>
            <span className="flex-1 border-b border-[#8B7D70]" />
          </div>
        </div>
        <div className="flex items-end gap-[2mm]">
          <span className="font-semibold shrink-0">{PAGE17_LINEAGE.metadataLabels.signature}</span>
          <span className="flex-1 border-b border-[#8B7D70]" />
        </div>
      </div>
    </div>

    <div className="mt-[3.8mm] mb-[2mm] mag-recessed border-l-[3pt] border-l-[#B33925] p-[3.2mm]">
      <h3 className="mag-serif text-[12.5pt] text-[#181513] leading-tight">
        {PAGE17_LINEAGE.ctaHeading}
      </h3>
      <p className="text-[7.8pt] leading-[1.36] text-[#3B322C] mt-[0.6mm]">
        {PAGE17_LINEAGE.ctaCopy}
      </p>
      <div className="mt-[1.8mm] bg-[#FDFBF7] border border-[#D4C8B6] rounded-[1.5mm] px-[3mm] py-[1.4mm] font-mono text-[7.6pt] font-bold text-[#B33925]">
        {PAGE17_LINEAGE.ctaPath}
      </div>
      <p className="text-[7.4pt] leading-[1.34] text-[#4A3F38] mt-[1.2mm]">
        {PAGE17_LINEAGE.ctaTip}
      </p>
    </div>

    <FolioFooter pageNum={17} side="right" sectionTitle={PAGE17_LINEAGE.sectionTitle} />
  </section>
);

/** PAGE 18: Verified Archives (Left of Reference Spread, NO EMAILS) */
export const Page18Archives: React.FC = () => (
  <section className="mag-page mag-page-even" data-page="18">
    <RunningHeader sectionTitle={PAGE18_ARCHIVES.sectionTitle} side="left" />

    <div className="border-b border-[#CBBCA6] pb-[2.2mm] mb-[3mm]">
      <div className="flex items-center gap-[1.8mm] mb-[0.6mm]">
        <MudraVerified size={14} className="text-[#B33925]" />
        <span className="mag-eyebrow">{PAGE18_ARCHIVES.eyebrow}</span>
      </div>
      <h2 className="mag-serif text-[21pt] leading-[1.06] text-[#181513]">
        {PAGE18_ARCHIVES.heading}
      </h2>
      <p className="mag-body-text text-[8.6pt] leading-[1.4] text-[#3B322C] mt-[1mm]">
        {PAGE18_ARCHIVES.introPrefix}
        <span className="font-mono text-[#B33925] font-semibold">
          {PAGE18_ARCHIVES.introRoute}
        </span>
      </p>
    </div>

    <div className="grid grid-cols-2 gap-[3.2mm] flex-1 min-h-0 mb-[2mm]">
      {PAGE18_ARCHIVES.organizations.map((org) => (
        <article
          key={org.id}
          className="mag-card p-[3mm] flex flex-col justify-between"
        >
          <div>
            <div className="flex items-start justify-between gap-[2mm] mb-[1mm]">
              <h3 className="mag-serif text-[12.2pt] leading-[1.15] text-[#181513]">
                {org.name}
              </h3>
              <MudraVerified size={13} className="text-[#B33925] shrink-0 mt-[0.5mm]" />
            </div>

            <div className="font-mono text-[6.7pt] uppercase tracking-[0.09em] text-[#5E4E44] mb-[1mm]">
              {org.region}
            </div>

            <div className="bg-[#F4EFE5] border border-[#E0D7C7] rounded-[1.5mm] px-[2mm] py-[1mm] text-[7pt] font-semibold text-[#B33925] leading-[1.28] mb-[1.6mm]">
              {org.craftFocus}
            </div>

            <p className="text-[7.5pt] leading-[1.36] text-[#241E1A]">{org.description}</p>
          </div>

          <div className="pt-[1.4mm] mt-[1.4mm] border-t border-[#E5DDD0]">
            <span className="font-mono text-[6.3pt] uppercase tracking-[0.1em] text-[#5E4E44] block">
              Official Website
            </span>
            <div className="font-mono text-[7pt] font-bold text-[#B33925] leading-[1.3] break-all">
              {org.websites.join(' · ')}
            </div>
          </div>
        </article>
      ))}
    </div>

    <FolioFooter pageNum={18} side="left" sectionTitle={PAGE18_ARCHIVES.sectionTitle} />
  </section>
);

/** PAGE 19: Knowledge Check & Inverted Answer Key (Strict Vertical A/B/C/D Order) */
export const Page19QuizAndKey: React.FC = () => (
  <section className="mag-page mag-page-odd" data-page="19">
    <RunningHeader sectionTitle={PAGE19_QUIZ.sectionTitle} side="right" />

    <div className="border-b border-[#CBBCA6] pb-[2mm] mb-[2.4mm]">
      <span className="mag-eyebrow block">{PAGE19_QUIZ.eyebrow}</span>
      <h2 className="mag-serif text-[20pt] leading-[1.06] text-[#181513]">
        {PAGE19_QUIZ.heading}
      </h2>
      <p className="text-[8.1pt] leading-[1.35] text-[#3B322C] mt-[0.5mm]">
        {PAGE19_QUIZ.intro}
      </p>
    </div>

    {/* 5 Questions with Clean Vertical A, B, C, D Option Reading Order */}
    <div className="space-y-[2mm] flex-1 min-h-0">
      {PAGE19_QUIZ.questions.map((q) => (
        <div key={q.number} className="mag-card px-[3mm] py-[1.7mm]">
          <div className="mb-[0.65mm]">
            <span className="font-mono text-[6.1pt] uppercase tracking-[0.1em] text-[#6B574B] block mb-[0.3mm]">
              {q.tradition.split('(')[0].trim()}
            </span>
            <h3 className="text-[8.1pt] font-bold text-[#181513] leading-[1.24]">
              <span className="text-[#B33925] font-mono mr-[1.4mm]">Q{q.number}.</span>
              {q.question}
            </h3>
          </div>

          <div className="space-y-[0.75mm]">
            {q.options.map((opt) => (
              <div
                key={opt.letter}
                className="flex items-start gap-[1.8mm] text-[7.05pt] leading-[1.24] text-[#241E1A]"
              >
                <span className="mag-quiz-opt-circle w-[3.5mm] h-[3.5mm] rounded-full border border-[#181513] bg-white font-mono text-[6.5pt] font-bold flex items-center justify-center shrink-0 mt-[0.1mm]">
                  {opt.letter}
                </span>
                <span>{opt.text}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>

    {/* Bottom Inverted 180-Degree Ruled Archival Answer Key */}
    <div className="mt-[2.8mm] mb-[2mm] mag-recessed border-[1pt] border-[#B33925]/55 p-[2.6mm] shrink-0">
      <div className="mag-inverted-key">
        <div className="flex items-center justify-between border-b border-[#CBBCA6] pb-[1mm] mb-[1.3mm]">
          <span className="font-mono text-[6.9pt] font-bold uppercase tracking-[0.14em] text-[#B33925]">
            OFFICIAL ANSWER KEY · TURN PAGE 180° TO READ
          </span>
          <span className="font-mono text-[6.6pt] text-[#5E4E44]">
            MASTERY QUIZ (P.19) &amp; PARALLEL RIDDLES (P.15)
          </span>
        </div>

        <div className="grid grid-cols-2 gap-[3.5mm] text-[6.65pt] leading-[1.24] text-[#181513]">
          <div className="space-y-[0.85mm]">
            <span className="font-mono font-bold uppercase tracking-[0.08em] text-[#B33925] block">
              Mastery Quiz Answers (Page 19)
            </span>
            {PAGE19_QUIZ.questions.map((q) => (
              <p key={q.number}>
                <strong className="text-[#181513]">
                  Q{q.number}: {q.correctLetter}.
                </strong>{' '}
                {q.explanation}
              </p>
            ))}
          </div>

          <div className="space-y-[0.95mm]">
            <span className="font-mono font-bold uppercase tracking-[0.08em] text-[#B33925] block">
              Parallel Canvases Riddles (Page 15)
            </span>
            {PARALLEL_CANVASES_DATA.riddles.map((r) => (
              <p key={r.number}>
                <strong className="text-[#181513]">
                  Riddle {r.number} ({r.title}):
                </strong>{' '}
                {r.answer}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>

    <FolioFooter pageNum={19} side="right" sectionTitle={PAGE19_QUIZ.sectionTitle} />
  </section>
);

/** PAGE 20: Back Cover (NO page break after) */
export const Page20BackCover: React.FC<{ theme?: MagazineTheme }> = ({
  theme = 'parchment-terracotta',
}) => (
  <section className="mag-page mag-page-cover mag-page-last" data-page="20">
    <CoverHeritageBorderSvg variant="back" theme={theme} />

    <div className="relative z-10 flex flex-col justify-between h-full px-[20mm] py-[20mm]">
      {/* Top Lockup (No trailing dot beside KalāKathā) */}
      <div className="flex items-center justify-between border-b border-[#D4C8B6] pb-[3.5mm]">
        <div className="flex items-center gap-[3.5mm]">
          <div className="w-[14mm] h-[14mm] rounded-[2.5mm] border border-[#B33925]/50 bg-[#FDFBF7] p-[1mm] flex items-center justify-center mag-inset-parchment">
            <img src="/logo.png" alt="KalāKathā Emblem" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="mag-serif text-[20pt] text-[#181513] leading-none block">
              KalāKathā
            </span>
            <span className="font-sans text-[8pt] tracking-[0.12em] uppercase text-[#5E4E44] block mt-[0.5mm]">
              Indigenous Indian Art as Living Identity
            </span>
          </div>
        </div>
        <span className="font-mono text-[7.5pt] uppercase tracking-[0.14em] text-[#B33925] font-bold">
          PAGE 20
        </span>
      </div>

      {/* 1. Reader Feedback Callout Box */}
      <div className="mag-card border-l-[3.5pt] border-l-[#B33925] p-[6mm] my-auto">
        <span className="mag-eyebrow block mb-[1.5mm]">COMMUNITY FEEDBACK LOOP</span>
        <h2 className="mag-serif text-[22pt] text-[#181513] leading-tight mb-[2mm]">
          {BACK_COVER_DATA.feedbackHeading}
        </h2>
        <p className="mag-body-text text-[9.6pt] leading-[1.5] text-[#241E1A] mb-[3.5mm]">
          {BACK_COVER_DATA.feedbackInvitation}
        </p>

        <div className="mag-recessed p-[3.5mm]">
          <span className="font-mono text-[7pt] font-bold uppercase tracking-[0.12em] text-[#5E4E44] block mb-[1mm]">
            HOW TO SUBMIT FEEDBACK ONLINE
          </span>
          <p className="font-mono text-[8.4pt] font-bold text-[#B33925] leading-[1.45]">
            {BACK_COVER_DATA.feedbackInstructions}
          </p>
        </div>
      </div>

      {/* 2. Side-by-Side Digital Bridge: BOTH Web Portal QR & Android App QR (Warm Parchment Inset) */}
      <div className="grid grid-cols-2 gap-[5mm] my-auto">
        <div className="mag-card p-[4mm] flex items-center gap-[3.5mm] mag-inset-parchment">
          <div className="bg-white p-[1.5mm] border border-[#D4C8B6] rounded-[1.5mm] shrink-0">
            <QRCodeSVG
              value={BACK_COVER_DATA.webUrl}
              size={90}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#181513"
              style={{ width: '24mm', height: '24mm', display: 'block' }}
            />
          </div>
          <div className="min-w-0">
            <span className="mag-eyebrow text-[6.8pt] block mb-[0.8mm]">WEB PORTAL</span>
            <h3 className="mag-serif text-[11.5pt] text-[#181513] leading-tight">
              {BACK_COVER_DATA.webQrLabel}
            </h3>
            <p className="font-mono text-[7pt] text-[#B33925] font-semibold mt-[1.5mm] break-all">
              {BACK_COVER_DATA.webUrl}
            </p>
          </div>
        </div>

        <div className="mag-card p-[4mm] flex items-center gap-[3.5mm] mag-inset-parchment">
          <div className="bg-white p-[1.5mm] border border-[#D4C8B6] rounded-[1.5mm] shrink-0">
            <QRCodeSVG
              value={BACK_COVER_DATA.apkUrl}
              size={90}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#181513"
              style={{ width: '24mm', height: '24mm', display: 'block' }}
            />
          </div>
          <div className="min-w-0">
            <span className="mag-eyebrow text-[6.8pt] block mb-[0.8mm]">ANDROID APP (.APK)</span>
            <h3 className="mag-serif text-[11.5pt] text-[#181513] leading-tight">
              {BACK_COVER_DATA.apkQrLabel}
            </h3>
            <p className="font-mono text-[6.8pt] text-[#B33925] font-semibold mt-[1.5mm] break-all">
              {BACK_COVER_DATA.apkUrl}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Concise Acknowledgments & Copyright */}
      <div className="pt-[4mm] border-t border-[#D4C8B6] space-y-[2.2mm]">
        <div className="text-[7.7pt] leading-[1.45] text-[#2C241E]">
          <strong className="text-[#181513]">Research &amp; Provenance Sources: </strong>
          {BACK_COVER_DATA.researchSources}
        </div>
        <div className="text-[7.7pt] leading-[1.45] text-[#2C241E]">
          {BACK_COVER_DATA.custodiansAck}
        </div>
        <div className="pt-[2mm] border-t border-[#E5DDD0] flex items-center justify-between font-mono text-[7pt] uppercase tracking-[0.12em] text-[#5E4E44]">
          <span>{BACK_COVER_DATA.projectCredit}</span>
          <span>{BACK_COVER_DATA.copyright}</span>
        </div>
      </div>
    </div>
  </section>
);

export const buildAllCompleteMagazinePages = (
  theme: MagazineTheme = 'parchment-terracotta'
): React.ReactNode[] => {
  const pages: React.ReactNode[] = [
    <Page01FrontCover key="p1" theme={theme} />,
    <Page02OrientationIntro key="p2" />,
    <Page03OrientationMap key="p3" theme={theme} />,
  ];

  TRADITION_SPREADS.forEach((spread) => {
    pages.push(<TraditionKnowledgePage key={`p${spread.leftPageNumber}`} data={spread} />);
    pages.push(<TraditionStudioPage key={`p${spread.rightPageNumber}`} data={spread} />);
  });

  pages.push(
    <Page14ParallelLeft key="p14" />,
    <Page15ParallelRight key="p15" />,
    <Page16Perspectives key="p16" />,
    <Page17Lineage key="p17" />,
    <Page18Archives key="p18" />,
    <Page19QuizAndKey key="p19" />,
    <Page20BackCover key="p20" theme={theme} />
  );

  return pages;
};
