import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { IndiaMap } from '../components/IndiaMap';
import {
  ArtisanBrush,
  AstrolabeCompass,
  KharalMortar,
  MudraVerified,
  OralChant,
  SacredGeometry,
  SpotlightRosette,
  TerritorialPin,
} from '../components/ArchivalIcons';
import { CoverHeritageBorderSvg, MagazineTheme } from '../magazine-complete/StudioCanvasesSvg';
import {
  BOOKLET_BACK_COVER,
  BOOKLET_COVER,
  BOOKLET_PAGE2,
  BOOKLET_PAGE6,
  BOOKLET_PAGE7,
  BOOKLET_STUDIO_PAGES,
  BookletStudioPageData,
} from './magazineCompactContent';

const formatPageNum = (n: number) => `PAGE ${String(n).padStart(2, '0')}`;

const RunningHeader: React.FC<{ sectionTitle: string; side: 'left' | 'right' }> = ({
  sectionTitle,
  side,
}) => (
  <header className="mag8-running-header">
    {side === 'left' ? (
      <>
        <span className="mag8-running-kicker">KALĀKATHĀ</span>
        <span>{sectionTitle}</span>
      </>
    ) : (
      <>
        <span>{sectionTitle}</span>
        <span className="mag8-running-kicker">KALĀKATHĀ</span>
      </>
    )}
  </header>
);

const FolioFooter: React.FC<{ pageNum: number; side: 'left' | 'right'; sectionTitle: string }> = ({
  pageNum,
  side,
  sectionTitle,
}) => (
  <footer className="mag8-folio-footer">
    {side === 'left' ? (
      <>
        <span className="font-bold text-[#181513]">{formatPageNum(pageNum)}</span>
        <span>{sectionTitle}</span>
      </>
    ) : (
      <>
        <span>{sectionTitle}</span>
        <span className="font-bold text-[#181513]">{formatPageNum(pageNum)}</span>
      </>
    )}
  </footer>
);

/** Compact Split Swatch Test Circle (two blank semicircles for two medium match tests) */
const CompactSplitTestCircle: React.FC = () => (
  <svg viewBox="0 0 36 36" className="w-[8.2mm] h-[8.2mm] shrink-0" aria-hidden="true">
    <circle cx="18" cy="18" r="16" fill="#FFFFFF" stroke="#181513" strokeWidth="1.4" />
    <line x1="18" y1="2" x2="18" y2="34" stroke="#181513" strokeWidth="1.1" />
  </svg>
);

/** PAGE 1: Front Cover */
export const Page01Cover: React.FC<{ theme?: MagazineTheme }> = ({
  theme = 'parchment-terracotta',
}) => (
  <section className="mag8-page mag8-page-cover" data-page="1">
    <CoverHeritageBorderSvg variant="front" theme={theme} />

    <div className="relative z-10 flex flex-col justify-between h-full px-[20mm] py-[20mm]">
      <div className="h-[4mm]" aria-hidden="true" />

      {/* Center Editorial Masthead */}
      <div className="flex flex-col items-center text-center my-auto px-[4mm]">
        <div className="w-[24mm] h-[24mm] rounded-[4mm] border border-[#B33925]/55 bg-[#FDFBF7] p-[2.2mm] shadow-sm mb-[6mm] flex items-center justify-center mag8-inset-parchment">
          <img src="/logo.png" alt="KalāKathā Emblem" className="w-full h-full object-contain" />
        </div>

        <h1 className="mag8-serif text-[56pt] leading-[0.98] tracking-[-0.01em] text-[#181513]">
          {BOOKLET_COVER.title}
        </h1>

        <div className="flex items-center gap-[3.5mm] my-[4.5mm] w-[108mm] justify-center">
          <span className="h-[0.75pt] flex-1 bg-[#B33925]/60" />
          <SpotlightRosette size={17} className="text-[#B33925]" />
          <span className="h-[0.75pt] flex-1 bg-[#B33925]/60" />
        </div>

        <p className="font-sans text-[13.5pt] font-medium tracking-[0.06em] text-[#2C241E]">
          {BOOKLET_COVER.subtitle}
        </p>

        {/* Concise 1-Line Tradition Index Strip */}
        <div className="mt-[9mm] px-[5mm] py-[2.4mm] border-y border-[#CBBCA6] inline-flex items-center justify-center gap-[3mm] flex-wrap">
          {BOOKLET_COVER.traditionStrip.map((name, idx) => (
            <React.Fragment key={name}>
              <span className="font-mono text-[8pt] font-semibold uppercase tracking-[0.12em] text-[#3B322C]">
                {name}
              </span>
              {idx < BOOKLET_COVER.traditionStrip.length - 1 && (
                <span className="text-[#B33925] font-bold text-[8pt]" aria-hidden="true">
                  ·
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Bottom-Right Digital Bridge: Single Web Portal QR (Warm Parchment Inset) */}
      <div className="flex items-end justify-end pt-[4mm] border-t border-[#D4C8B6]">
        <div className="mag8-card px-[3.5mm] py-[2.8mm] flex items-center gap-[3.5mm] mag8-inset-parchment">
          <div className="text-right">
            <span className="font-sans text-[8.5pt] font-bold text-[#181513] block leading-tight">
              {BOOKLET_COVER.webLabel}
            </span>
            <span className="font-mono text-[7pt] text-[#B33925] font-semibold block mt-[1mm]">
              {BOOKLET_COVER.webUrl}
            </span>
          </div>
          <div className="bg-white p-[1.4mm] border border-[#D4C8B6] rounded-[1.4mm] shrink-0">
            <QRCodeSVG
              value={BOOKLET_COVER.webUrl}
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

/** PAGE 2: Orientation & Subcontinental Map (Left Page) */
export const Page02OrientationMap: React.FC<{ theme?: MagazineTheme }> = ({
  theme = 'parchment-terracotta',
}) => (
  <section className="mag8-page mag8-page-even" data-page="2">
    <RunningHeader sectionTitle={BOOKLET_PAGE2.sectionTitle} side="left" />

    <div className="flex-1 flex flex-col min-h-0 mb-[1.8mm]">
      {/* UPPER BAND (~34%): What KalāKathā Is + Inside This Booklet */}
      <div className="grid grid-cols-12 gap-[4mm] items-stretch shrink-0">
        <div className="col-span-7 flex flex-col justify-between">
          <div>
            <span className="mag8-eyebrow block mb-[0.8mm]">PLATFORM OVERVIEW</span>
            <h2 className="mag8-serif text-[18pt] leading-[1.06] text-[#181513] mb-[1.8mm]">
              {BOOKLET_PAGE2.whatTitle}
            </h2>
            <div className="space-y-[1.8mm]">
              {BOOKLET_PAGE2.whatParagraphs.map((p, idx) => (
                <p key={idx} className="mag8-body-text text-[8.8pt] leading-[1.4] text-[#181513]">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>

        <aside className="col-span-5 mag8-recessed p-[2.8mm] flex flex-col justify-between">
          <div className="border-b border-[#CBBCA6] pb-[1.2mm] mb-[1.6mm]">
            <span className="mag8-eyebrow text-[6.6pt] block">BOOKLET DIRECTORY</span>
            <h3 className="mag8-serif text-[13pt] text-[#181513] leading-tight">
              {BOOKLET_PAGE2.directoryTitle}
            </h3>
          </div>

          <ul className="space-y-[1.8mm] flex-1 flex flex-col justify-between">
            {BOOKLET_PAGE2.directoryItems.map((item) => (
              <li key={item.pages} className="leading-[1.28]">
                <div className="flex items-baseline justify-between gap-[1.5mm]">
                  <span className="text-[7.7pt] font-bold text-[#181513]">{item.title}</span>
                  <span className="font-mono text-[6.4pt] font-bold text-[#B33925] shrink-0">
                    {item.pages}
                  </span>
                </div>
                <p className="text-[7.1pt] text-[#3B322C] mt-[0.2mm]">{item.detail}</p>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Hairline Divider */}
      <div className="border-t border-[#D4C8B6] my-[2.6mm] shrink-0" />

      {/* LOWER BAND (~62%): Subcontinental Map + 5-Item Regional Zones Checklist */}
      <div className="flex-1 flex flex-col justify-between min-h-0">
        <div>
          <div className="flex items-baseline justify-between mb-[1.2mm]">
            <div>
              <span className="mag8-eyebrow text-[6.7pt] block">{BOOKLET_PAGE2.mapEyebrow}</span>
              <h2 className="mag8-serif text-[15.5pt] leading-[1.06] text-[#181513]">
                {BOOKLET_PAGE2.mapTitle}
              </h2>
            </div>
            <span className="font-mono text-[6.6pt] font-bold uppercase tracking-[0.12em] text-[#B33925]">
              {BOOKLET_PAGE2.projectionRight}
            </span>
          </div>

          <div className="mag8-recessed px-[3mm] pt-[1.8mm] pb-[1.8mm]">
            <div className="flex items-center justify-between text-[6.6pt] font-mono uppercase tracking-[0.12em] text-[#4A3F38] pb-[1.1mm] mb-[1.1mm] border-b border-[#D4C8B6]">
              <span className="inline-flex items-center gap-[1.4mm] font-semibold text-[#181513]">
                <AstrolabeCompass size={11} className="text-[#B33925]" />
                {BOOKLET_PAGE2.projectionLeft}
              </span>
              <span className="text-[#5E4E44]">FIVE REGIONAL EPICENTERS</span>
            </div>

            <div className="mag8-map-print-wrap w-full flex justify-center overflow-visible">
              <IndiaMap onSelectTradition={() => {}} isDark={theme === 'kohl-mustard'} />
            </div>
          </div>
        </div>

        {/* Compact 5-Item Regional Zones Checklist */}
        <div className="mt-[2mm]">
          <div className="flex items-center justify-between mb-[1.2mm]">
            <h3 className="mag8-serif text-[12.5pt] text-[#181513] leading-none">
              {BOOKLET_PAGE2.checklistTitle}
            </h3>
            <span className="font-mono text-[6.4pt] uppercase tracking-[0.12em] text-[#6B574B]">
              TICK BOXES AS YOU EXPLORE
            </span>
          </div>

          <div className="space-y-[1.2mm]">
            {BOOKLET_PAGE2.zones.map((zone) => (
              <div
                key={zone.key}
                className="mag8-card px-[2.6mm] py-[1.35mm] flex items-center gap-[2.4mm]"
              >
                <span
                  className="w-[3.3mm] h-[3.3mm] border-[1.05pt] border-[#181513] rounded-[0.5mm] bg-white shrink-0"
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-[2mm]">
                    <div className="flex items-baseline gap-[1.8mm] min-w-0">
                      <span
                        className="font-mono text-[6.5pt] uppercase tracking-[0.09em] font-bold shrink-0"
                        style={{ color: theme === 'kohl-mustard' ? '#EBB146' : zone.accentHex }}
                      >
                        {zone.zoneLabel}
                      </span>
                      <span className="font-serif text-[10pt] text-[#181513] leading-tight">
                        {zone.title}
                      </span>
                    </div>
                    <span className="font-mono text-[6.5pt] font-bold text-[#5E4E44] shrink-0">
                      {zone.pageRef}
                    </span>
                  </div>
                  <p className="text-[7.1pt] leading-[1.24] text-[#2C241E]">{zone.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>

    <FolioFooter pageNum={2} side="left" sectionTitle={BOOKLET_PAGE2.sectionTitle} />
  </section>
);

/** PAGES 3, 4, 5: Single-Page Hands-On Tradition Studio (3-Band Vertical Architecture) */
export const TraditionSingleStudioPage: React.FC<{ data: BookletStudioPageData }> = ({ data }) => (
  <section
    className={`mag8-page ${data.side === 'left' ? 'mag8-page-even' : 'mag8-page-odd'}`}
    data-page={data.pageNumber}
  >
    <RunningHeader sectionTitle={data.sectionTitle} side={data.side} />

    <div className="flex-1 flex flex-col min-h-0 mb-[1.6mm]">
      {/* TOP BAND (~32%): Knowledge & Reference Split */}
      <div className="grid grid-cols-12 gap-[3.8mm] items-stretch shrink-0">
        {/* Left (~58%): Title + Region + GI + Origin Summary + 1 Decoded Sacred Motif */}
        <div className="col-span-7 flex flex-col justify-between gap-[1.5mm]">
          <div>
            <h1 className="mag8-serif text-[18pt] leading-[1.04] text-[#181513]">{data.title}</h1>
            <p className="text-[7.5pt] font-medium text-[#5E4E44] mt-[0.5mm] flex items-center gap-[1.2mm]">
              <TerritorialPin size={11} className="text-[#B33925] shrink-0" />
              <span>{data.region}</span>
            </p>
            <p className="font-mono text-[6.2pt] leading-[1.28] text-[#B33925] font-semibold mt-[0.5mm] flex items-start gap-[1mm]">
              <MudraVerified size={10} className="shrink-0 mt-[0.2mm]" />
              <span>{data.giTag}</span>
            </p>
          </div>

          <p className="text-[8.1pt] leading-[1.35] text-[#181513]">{data.originSummary}</p>

          <div className="mag8-card px-[2.4mm] py-[1.6mm]">
            <div className="flex items-center gap-[1.2mm] mb-[0.4mm]">
              <SacredGeometry size={11} className="text-[#B33925] shrink-0" />
              <span className="font-mono text-[6.3pt] font-bold uppercase tracking-[0.1em] text-[#B33925]">
                DECODED MOTIF · {data.motif.name}
              </span>
            </div>
            <p className="text-[7.4pt] leading-[1.3] text-[#241E1A]">{data.motif.meaning}</p>
          </div>
        </div>

        {/* Right (~42%): Framed Reference Artwork (unclipped caption) + Compact Rasāyana Note */}
        <div className="col-span-5 flex flex-col justify-between gap-[1.8mm]">
          <figure className="mag8-card p-[2mm] flex flex-col">
            <div className="w-full h-[42mm] rounded-[1.4mm] overflow-hidden border border-[#DDD2C0] bg-[#F4EFE5]">
              <img
                src={data.referenceArtwork.src}
                alt={data.referenceArtwork.caption}
                className="w-full h-full object-cover"
                style={{ objectPosition: data.referenceArtwork.objectPosition || 'center center' }}
              />
            </div>
            <figcaption className="text-[6.5pt] leading-[1.26] text-[#4A3F38] mt-[1.1mm] font-medium">
              {data.referenceArtwork.caption}
            </figcaption>
          </figure>

          <div className="mag8-recessed px-[2.2mm] py-[1.5mm] border-l-[2.2pt] border-l-[#B33925] shrink-0">
            <div className="flex items-center gap-[1.2mm] mb-[0.3mm]">
              <KharalMortar size={10} className="text-[#B33925] shrink-0" />
              <span className="font-mono text-[6.2pt] font-bold uppercase tracking-[0.1em] text-[#B33925]">
                RASĀYANA CHEMISTRY
              </span>
            </div>
            <p className="text-[7.1pt] leading-[1.28] text-[#181513]">{data.rasayanaCompact}</p>
          </div>
        </div>
      </div>

      {/* MIDDLE BAND (~51%): Hands-On Studio Canvas */}
      <div className="flex-1 flex flex-col min-h-0 my-[2.4mm]">
        <div className="flex items-end justify-between gap-[3mm] mb-[1mm] shrink-0">
          <div>
            <span className="mag8-eyebrow text-[6.5pt] block">HANDS-ON STUDIO CANVAS</span>
            <h2 className="mag8-serif text-[14.5pt] leading-[1.05] text-[#181513]">
              {data.canvas.title}
            </h2>
          </div>
          <div className="flex items-center gap-[1.1mm] font-mono text-[6.5pt] uppercase tracking-[0.1em] text-[#5E4E44] shrink-0">
            <ArtisanBrush size={11} className="text-[#B33925]" />
            <span>COLOR &amp; COMPLETE</span>
          </div>
        </div>

        <p className="text-[7.7pt] leading-[1.3] text-[#2C241E] mb-[1.5mm] shrink-0">
          {data.canvas.instruction}
        </p>

        {/* Warm Parchment Studio Box with mix-blend-mode: multiply (preserved in Kohl & Mustard) */}
        <div className="flex-1 min-h-0 bg-[#FAF6EE] border-[1pt] border-[#CBBCA6] rounded-[2.2mm] p-[1.8mm] flex items-center justify-center overflow-hidden mag8-inset-parchment">
          <img
            src={data.canvas.imageSrc}
            alt={data.canvas.title}
            className="w-full h-full object-contain"
            style={{ mixBlendMode: 'multiply' }}
          />
        </div>
      </div>

      {/* BOTTOM BAND (~15%): Compact 4-Across Split Palette Swatch Test (Warm Parchment Inset) */}
      <div className="mag8-recessed px-[2.6mm] py-[2mm] shrink-0 mag8-inset-parchment">
        <div className="flex items-center justify-between border-b border-[#CBBCA6] pb-[1mm] mb-[1.6mm]">
          <span className="font-mono text-[6.5pt] font-bold uppercase tracking-[0.12em] text-[#B33925]">
            ARTWORK-CALIBRATED PALETTE SWATCH TEST
          </span>
          <span className="font-mono text-[6.1pt] uppercase tracking-[0.08em] text-[#5E4E44]">
            MATCH REFERENCE SQUARE · TEST TWO MEDIUMS IN SPLIT CIRCLE
          </span>
        </div>

        <div className="grid grid-cols-4 gap-[2.2mm]">
          {data.swatches.map((sw, idx) => (
            <div key={idx} className="flex flex-col items-center text-center min-w-0">
              <div className="flex items-center justify-center gap-[1.4mm] mb-[0.9mm]">
                <span
                  className="w-[6.4mm] h-[6.4mm] rounded-[0.9mm] shrink-0"
                  style={{
                    backgroundColor: sw.hex,
                    border: '1px solid #181513',
                  }}
                  title={`${sw.label} (${sw.hex.toUpperCase()})`}
                />
                <CompactSplitTestCircle />
              </div>
              <span className="text-[6.2pt] font-semibold leading-[1.16] text-[#181513] block">
                {sw.label}
              </span>
              <span className="font-mono text-[5.9pt] font-semibold text-[#5E4E44] block mt-[0.2mm]">
                {sw.hex.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>

    <FolioFooter pageNum={data.pageNumber} side={data.side} sectionTitle={data.sectionTitle} />
  </section>
);

/** PAGE 6: Kalamkari & Phad Spotlights + Parallel Canvases Quick Matrix (Left Page) */
export const Page06KalamkariPhadMatrix: React.FC = () => (
  <section className="mag8-page mag8-page-even" data-page="6">
    <RunningHeader sectionTitle={BOOKLET_PAGE6.sectionTitle} side="left" />

    <div className="flex-1 flex flex-col min-h-0 mb-[1.6mm]">
      {/* UPPER BAND (~52%): 2-Column Equal-Height Tradition Cards */}
      <div className="grid grid-cols-2 gap-[4mm] items-stretch shrink-0">
        {BOOKLET_PAGE6.spotlights.map((card) => (
          <article key={card.key} className="mag8-card p-[2.6mm] flex flex-col justify-between gap-[1.6mm]">
            <div>
              <h2 className="mag8-serif text-[13.5pt] leading-[1.08] text-[#181513]">
                {card.title}
              </h2>
              <p className="text-[7.2pt] font-medium text-[#5E4E44] mt-[0.4mm] flex items-center gap-[1mm]">
                <TerritorialPin size={10} className="text-[#B33925] shrink-0" />
                <span>{card.region}</span>
              </p>
              <p className="font-mono text-[6pt] leading-[1.26] text-[#B33925] font-semibold mt-[0.4mm]">
                {card.giTag}
              </p>
            </div>

            <figure className="shrink-0">
              <div className="w-full h-[35mm] rounded-[1.4mm] overflow-hidden border border-[#DDD2C0] bg-[#F4EFE5] flex items-center justify-center p-[0.8mm]">
                <img
                  src={card.artworkSrc}
                  alt={card.artworkCaption}
                  className="w-full h-full object-contain"
                />
              </div>
              <figcaption className="text-[6.3pt] leading-[1.22] text-[#4A3F38] mt-[0.8mm] font-medium">
                {card.artworkCaption}
              </figcaption>
            </figure>

            <p className="text-[7.6pt] leading-[1.34] text-[#181513]">{card.narrative}</p>

            <div className="bg-[#FAF6EE] border border-[#E0D7C7] rounded-[1.5mm] px-[2mm] py-[1.4mm]">
              <span className="font-mono text-[6.1pt] font-bold uppercase tracking-[0.09em] text-[#B33925] block">
                KEY MOTIF · {card.motifName}
              </span>
              <p className="text-[7.1pt] leading-[1.28] text-[#241E1A] mt-[0.25mm]">
                {card.motifDetail}
              </p>
            </div>

            <div className="mag8-recessed px-[2mm] py-[1.4mm] border-l-[2pt] border-l-[#B33925]">
              <span className="font-mono text-[6.1pt] font-bold uppercase tracking-[0.09em] text-[#B33925] block">
                RASĀYANA CHEMISTRY
              </span>
              <p className="text-[7pt] leading-[1.27] text-[#181513] mt-[0.2mm]">
                {card.rasayanaNote}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Hairline Divider */}
      <div className="border-t border-[#D4C8B6] my-[2.8mm] shrink-0" />

      {/* LOWER BAND (~45%): Parallel Canvases Quick-Reference Matrix */}
      <div className="flex-1 flex flex-col justify-between min-h-0">
        <div className="mb-[1.6mm] shrink-0">
          <span className="mag8-eyebrow text-[6.8pt] block">{BOOKLET_PAGE6.matrixEyebrow}</span>
          <h2 className="mag8-serif text-[16pt] leading-[1.06] text-[#181513]">
            {BOOKLET_PAGE6.matrixTitle}
          </h2>
        </div>

        <div className="flex-1 flex flex-col justify-center min-h-0">
          <table className="mag8-matrix-table h-full">
            <thead>
              <tr>
                <th style={{ width: '15%' }}>Dimension</th>
                <th style={{ width: '17%' }}>Warli</th>
                <th style={{ width: '17%' }}>Kalamkari</th>
                <th style={{ width: '17%' }}>Madhubani</th>
                <th style={{ width: '17%' }}>Pardhan Gond</th>
                <th style={{ width: '17%' }}>Phad</th>
              </tr>
            </thead>
            <tbody>
              {BOOKLET_PAGE6.matrixRows.map((row) => (
                <tr key={row.dimension}>
                  <td className="mag8-matrix-dim-cell">{row.dimension}</td>
                  <td>{row.warli}</td>
                  <td>{row.kalamkari}</td>
                  <td>{row.madhubani}</td>
                  <td>{row.gond}</td>
                  <td>{row.phad}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <FolioFooter pageNum={6} side="left" sectionTitle={BOOKLET_PAGE6.sectionTitle} />
  </section>
);

/** PAGE 7: Hall of Living Perspectives & Hall of Living Lineage (Right Page) */
export const Page07CommunityStudio: React.FC = () => (
  <section className="mag8-page mag8-page-odd" data-page="7">
    <RunningHeader sectionTitle={BOOKLET_PAGE7.sectionTitle} side="right" />

    <div className="flex-1 flex flex-col min-h-0 mb-[1.6mm]">
      {/* UPPER BAND (~43%): Hall of Living Perspectives */}
      <div className="flex flex-col justify-between shrink-0">
        <div className="mb-[2mm]">
          <div className="flex items-center gap-[1.4mm] mb-[0.4mm]">
            <OralChant size={12} className="text-[#B33925]" />
            <span className="mag8-eyebrow text-[6.7pt]">
              {BOOKLET_PAGE7.perspectives.eyebrow}
            </span>
          </div>
          <h2 className="mag8-serif text-[17.5pt] leading-[1.05] text-[#181513]">
            {BOOKLET_PAGE7.perspectives.heading}
          </h2>
          <p className="text-[8.1pt] leading-[1.34] text-[#3B322C] mt-[0.5mm]">
            {BOOKLET_PAGE7.perspectives.intro}
          </p>
        </div>

        {/* Writing Boxes kept in Warm Parchment Inset Panels for real pen/pencil use */}
        <div className="space-y-[2.4mm]">
          {BOOKLET_PAGE7.perspectives.prompts.map((item) => (
            <div key={item.number} className="mag8-card px-[3mm] py-[2.2mm] mag8-inset-parchment">
              <span className="mag8-eyebrow text-[6.5pt] block mb-[0.35mm]">
                PROMPT {item.number} · {item.title.toUpperCase()}
              </span>
              <p className="text-[8.1pt] font-medium leading-[1.32] text-[#181513]">
                {item.prompt}
              </p>
              <div className="mt-[2mm] space-y-[7.5mm]">
                {[0, 1, 2, 3].map((lineIdx) => (
                  <div key={lineIdx} className="border-b border-[#CFC3B0] h-[1px] w-full" />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-[2mm] mag8-recessed border-l-[2.5pt] border-l-[#B33925] px-[2.8mm] py-[1.5mm] font-mono text-[7pt] font-bold text-[#B33925]">
          {BOOKLET_PAGE7.perspectives.uploadPath}
        </div>
      </div>

      {/* Hairline Divider */}
      <div className="border-t border-[#D4C8B6] my-[2.8mm] shrink-0" />

      {/* LOWER BAND (~54%): Hall of Living Lineage */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="mb-[2mm] shrink-0">
          <div className="flex items-center gap-[1.4mm] mb-[0.4mm]">
            <ArtisanBrush size={12} className="text-[#B33925]" />
            <span className="mag8-eyebrow text-[6.7pt]">{BOOKLET_PAGE7.lineage.eyebrow}</span>
          </div>
          <h2 className="mag8-serif text-[17.5pt] leading-[1.05] text-[#181513]">
            {BOOKLET_PAGE7.lineage.heading}
          </h2>
          <p className="text-[8.1pt] leading-[1.34] text-[#3B322C] mt-[0.5mm]">
            {BOOKLET_PAGE7.lineage.invitation}
          </p>
        </div>

        {/* Large Open Framed Archival Drawing Canvas (Warm Parchment / White Inset) */}
        <div className="flex-1 min-h-0 bg-white border-[1.2pt] border-[#181513] rounded-[1.5mm] relative p-[3.2mm] mag8-inset-parchment">
          <div className="w-full h-full border-[0.5pt] border-[#CBBCA6] relative">
            <span className="absolute -top-[1.6mm] -left-[1.6mm] w-[4.5mm] h-[4.5mm] border-t-[1.4pt] border-l-[1.4pt] border-[#B33925]" />
            <span className="absolute -top-[1.6mm] -right-[1.6mm] w-[4.5mm] h-[4.5mm] border-t-[1.4pt] border-r-[1.4pt] border-[#B33925]" />
            <span className="absolute -bottom-[1.6mm] -left-[1.6mm] w-[4.5mm] h-[4.5mm] border-b-[1.4pt] border-l-[1.4pt] border-[#B33925]" />
            <span className="absolute -bottom-[1.6mm] -right-[1.6mm] w-[4.5mm] h-[4.5mm] border-b-[1.4pt] border-r-[1.4pt] border-[#B33925]" />
          </div>
        </div>

        {/* Single Clean Metadata Bar Directly Beneath Frame */}
        <div className="grid grid-cols-2 gap-[4mm] mt-[2.4mm] font-mono text-[7.3pt] text-[#181513] shrink-0">
          <div className="flex items-end gap-[1.8mm]">
            <span className="font-semibold shrink-0">Artwork Title:</span>
            <span className="flex-1 border-b border-[#8B7D70]" />
          </div>
          <div className="flex items-end gap-[1.8mm]">
            <span className="font-semibold shrink-0">Tradition Inspired By:</span>
            <span className="flex-1 border-b border-[#8B7D70]" />
          </div>
        </div>

        {/* Compact Bottom Upload Strip */}
        <div className="mt-[2.2mm] mag8-recessed border-l-[2.5pt] border-l-[#B33925] px-[2.8mm] py-[1.5mm] font-mono text-[7pt] font-bold text-[#B33925] shrink-0">
          {BOOKLET_PAGE7.lineage.uploadPath}
        </div>
      </div>
    </div>

    <FolioFooter pageNum={7} side="right" sectionTitle={BOOKLET_PAGE7.sectionTitle} />
  </section>
);

/** PAGE 8: Back Cover (NO page break after) */
export const Page08BackCover: React.FC<{ theme?: MagazineTheme }> = ({
  theme = 'parchment-terracotta',
}) => (
  <section className="mag8-page mag8-page-cover mag8-page-last" data-page="8">
    <CoverHeritageBorderSvg variant="back" theme={theme} />

    <div className="relative z-10 flex flex-col justify-between h-full px-[18mm] py-[17mm]">
      {/* Top Masthead Block */}
      <div className="flex items-center justify-between border-b border-[#D4C8B6] pb-[3mm]">
        <div className="flex items-center gap-[3.2mm]">
          <div className="w-[13mm] h-[13mm] rounded-[2.2mm] border border-[#B33925]/50 bg-[#FDFBF7] p-[1mm] flex items-center justify-center mag8-inset-parchment">
            <img src="/logo.png" alt="KalāKathā Emblem" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="mag8-serif text-[20pt] text-[#181513] leading-none block">
              {BOOKLET_BACK_COVER.title}
            </span>
            <span className="font-sans text-[7.8pt] tracking-[0.11em] uppercase text-[#5E4E44] block mt-[0.5mm]">
              {BOOKLET_BACK_COVER.subtitle}
            </span>
          </div>
        </div>
        <span className="font-mono text-[7.4pt] uppercase tracking-[0.14em] text-[#B33925] font-bold">
          PAGE 08
        </span>
      </div>

      {/* Feedback Callout Box */}
      <div className="mag8-card border-l-[3.2pt] border-l-[#B33925] p-[4.5mm]">
        <span className="mag8-eyebrow text-[6.8pt] block mb-[0.8mm]">COMMUNITY FEEDBACK</span>
        <h2 className="mag8-serif text-[19pt] text-[#181513] leading-tight mb-[1.4mm]">
          {BOOKLET_BACK_COVER.feedbackHeading}
        </h2>
        <p className="mag8-body-text text-[8.8pt] leading-[1.42] text-[#241E1A] mb-[2.6mm]">
          {BOOKLET_BACK_COVER.feedbackInvitation}
        </p>

        <div className="mag8-recessed px-[3mm] py-[2.2mm]">
          <span className="font-mono text-[6.5pt] font-bold uppercase tracking-[0.12em] text-[#5E4E44] block mb-[0.6mm]">
            HOW TO SUBMIT FEEDBACK ONLINE
          </span>
          <p className="font-mono text-[7.8pt] font-bold text-[#B33925] leading-[1.4]">
            {BOOKLET_BACK_COVER.feedbackPath}
          </p>
        </div>
      </div>

      {/* Dual Vector QR Code Strip (24mm x 24mm each, Warm Parchment Inset) */}
      <div className="grid grid-cols-2 gap-[4.5mm]">
        <div className="mag8-card p-[3.2mm] flex items-center gap-[3mm] mag8-inset-parchment">
          <div className="bg-white p-[1.3mm] border border-[#D4C8B6] rounded-[1.4mm] shrink-0">
            <QRCodeSVG
              value={BOOKLET_BACK_COVER.webUrl}
              size={90}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#181513"
              style={{ width: '24mm', height: '24mm', display: 'block' }}
            />
          </div>
          <div className="min-w-0">
            <span className="mag8-eyebrow text-[6.5pt] block mb-[0.6mm]">WEB PORTAL</span>
            <h3 className="mag8-serif text-[11pt] text-[#181513] leading-tight">
              {BOOKLET_BACK_COVER.webQrLabel}
            </h3>
            <p className="font-mono text-[6.7pt] text-[#B33925] font-semibold mt-[1.2mm] break-all">
              {BOOKLET_BACK_COVER.webUrl}
            </p>
          </div>
        </div>

        <div className="mag8-card p-[3.2mm] flex items-center gap-[3mm] mag8-inset-parchment">
          <div className="bg-white p-[1.3mm] border border-[#D4C8B6] rounded-[1.4mm] shrink-0">
            <QRCodeSVG
              value={BOOKLET_BACK_COVER.apkUrl}
              size={90}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#181513"
              style={{ width: '24mm', height: '24mm', display: 'block' }}
            />
          </div>
          <div className="min-w-0">
            <span className="mag8-eyebrow text-[6.5pt] block mb-[0.6mm]">ANDROID APP (.APK)</span>
            <h3 className="mag8-serif text-[11pt] text-[#181513] leading-tight">
              {BOOKLET_BACK_COVER.apkQrLabel}
            </h3>
            <p className="font-mono text-[6.5pt] text-[#B33925] font-semibold mt-[1.2mm] break-all">
              {BOOKLET_BACK_COVER.apkUrl}
            </p>
          </div>
        </div>
      </div>

      {/* Compact Verified Archives Directory (6 Public Guild URLs Only, Zero Emails) */}
      <div className="mag8-recessed p-[3.6mm]">
        <div className="flex items-center justify-between border-b border-[#CBBCA6] pb-[1.4mm] mb-[2.2mm]">
          <div className="flex items-center gap-[1.4mm]">
            <MudraVerified size={12} className="text-[#B33925]" />
            <h3 className="mag8-serif text-[12.5pt] text-[#181513] leading-none">
              {BOOKLET_BACK_COVER.archivesHeading}
            </h3>
          </div>
          <span className="font-mono text-[6.4pt] uppercase tracking-[0.1em] text-[#5E4E44]">
            PUBLIC GUILD DIRECTORY
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-[4mm] gap-y-[2mm]">
          {BOOKLET_BACK_COVER.archives.map((org) => (
            <div
              key={org.name}
              className="bg-[#FDFBF7] border border-[#DDD2C0] rounded-[1.5mm] px-[2.4mm] py-[1.5mm]"
            >
              <div className="text-[7.6pt] font-bold text-[#181513] leading-tight">{org.name}</div>
              <div className="flex items-baseline justify-between gap-[1.5mm] mt-[0.4mm]">
                <span className="text-[6.5pt] text-[#5E4E44]">{org.region}</span>
                <span className="font-mono text-[6.7pt] font-bold text-[#B33925] shrink-0">
                  {org.urlDisplay}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Credits & Copyright */}
      <div className="pt-[3mm] border-t border-[#D4C8B6] space-y-[1.8mm]">
        <div className="text-[7.3pt] leading-[1.4] text-[#2C241E]">
          <strong className="text-[#181513]">Research &amp; Provenance Sources: </strong>
          {BOOKLET_BACK_COVER.researchSources}
        </div>
        <div className="text-[7.3pt] leading-[1.4] text-[#2C241E]">
          {BOOKLET_BACK_COVER.custodiansAck}
        </div>
        <div className="pt-[1.8mm] border-t border-[#E5DDD0] flex items-center justify-between font-mono text-[6.9pt] uppercase tracking-[0.12em] text-[#5E4E44]">
          <span>
            {BOOKLET_BACK_COVER.title}: {BOOKLET_BACK_COVER.subtitle}
          </span>
          <span>{BOOKLET_BACK_COVER.copyright}</span>
        </div>
      </div>
    </div>
  </section>
);

export const buildAllCompactMagazinePages = (
  theme: MagazineTheme = 'parchment-terracotta'
): React.ReactNode[] => [
  <Page01Cover key="p1" theme={theme} />,
  <Page02OrientationMap key="p2" theme={theme} />,
  ...BOOKLET_STUDIO_PAGES.map((spread) => (
    <TraditionSingleStudioPage key={`p${spread.pageNumber}`} data={spread} />
  )),
  <Page06KalamkariPhadMatrix key="p6" />,
  <Page07CommunityStudio key="p7" />,
  <Page08BackCover key="p8" theme={theme} />,
];
