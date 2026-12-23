# Design spec: KalāKathā (कलाकथा)

## The idea
Every art on this site started on a wall, a floor or a cloth. So each page is a painted wall: one flat, strong colour, big plain letters, and a real artwork doing the talking. The design stays quiet so that the art is the loudest thing on the page.

Tokens live in `frontend/src/index.css`. Shared button, field and label styles live in `frontend/src/lib/ui.ts`. The colour, picture and native name of each art live in `frontend/src/data/artTheme.ts`. Use those before writing new classes.

## Colours

### Light mode
| Token | Hex | Use |
|---|---|---|
| `paper` | `#FFFFFF` | Page and dialogs |
| `mist` | `#F3F1FA` | Quiet blocks, unselected choices |
| `mist-deep` | `#E4E0F2` | Hover on a quiet block |
| `line`, `line-strong` | `#D9D5E8`, `#B9B3D1` | Dividers, field borders |
| `ink` | `#1D1A3D` | Text, main button |
| `ink-soft` | `#35307A` | Hover on the main button |

### Dark mode
Dark mode is an indigo night, not the light mode turned upside down.

| Token | Hex | Use |
|---|---|---|
| `night` | `#14122B` | Page |
| `night-well` | `#1A1835` | Sunk areas |
| `night-card` | `#211E42` | Blocks and dialogs |
| `night-raised` | `#2C2857` | Hover, menus |
| `night-line` | `#3B3669` | Dividers, field borders |
| `moon` | `#E8E5F6` | Text |

The main button is `marigold` with `night` text.

### Paint colours, both modes
`marigold` `#F2A900`, `marigold-deep` `#D18F00`, `sun` `#FFD23F`, `coral` `#FF9A85`, `leaf` `#0B7A45`, `madder` `#B3201A`, `geru` `#6E2A17`.

### One wall colour for each art
| Art | Wall | Text on it |
|---|---|---|
| Warli | `#6E2A17` red earth | white |
| Madhubani | `#FFD23F` turmeric | ink |
| Gond | `#0B7A45` leaf green | white |
| Kalamkari | `#1D1A3D` indigo | white |
| Phad | `#B3201A` red | white |

Text needs a contrast of at least 4.5 to 1. Never put `marigold`, `sun` or `coral` text on white.

### Choosing a mode
Light, Dark, or Match my device. The choice is saved in the browser (`frontend/src/lib/themeChoice.ts`).

## Letters
- One family: **Anek** (Latin, Devanagari, Telugu), so that names in Hindi, Marathi and Telugu match the English.
- Headings are weight 800 with tight spacing. Text is 400, labels and buttons 600.
- Body text is 17px or larger. Nothing smaller than 15px on a page.
- Sentence case everywhere. No all-capitals labels and no small label above a heading.
- Keep a line of text under about 75 characters.

## Shape and space
- Straight edges. Corners are not rounded, except number pins and radio dots, which are circles.
- No shadows and no gradients. Blocks are told apart by colour.
- Page width: `max-w-340`, with `px-4 sm:px-6 lg:px-12`.
- Touch targets are at least 44px.

## Parts
- **Page top:** `PageHeader` gives the colour block, the way back, the title and one or two sentences.
- **Buttons:** `primaryButton` for the one main action, `quietButton` for the rest, `dangerButton` only for deleting.
- **Forms:** `FormParts.tsx`. Every field has a visible label. An error says what to do next, beside the field.
- **Dialogs:** fit the screen, scroll inside, close with the button or Escape.
- **Lists of data:** always have a loading, an empty and an error state.
- **Logo:** in the menu bar and on the certificate, not repeated down the page.

## Pictures
- Use photos of real artworks, with the photographer and licence credited in `pictureCredits.ts` and shown on the Picture credits page.
- A picture made with AI is never captioned as a traditional work.
- Alt text says what is in the picture.

## Movement
- Movement answers something the person did: a door widening, a panel opening. Nothing scrolls or pulses by itself.
- Respect the reduced motion setting.

## Words
- Write the way you would explain it to a classmate. Short sentences, everyday words.
- A name from an Indian language gets a plain meaning beside it the first time.
- A button says what happens: "Share the story", not "Submit".
- No marketing words, no invented quotes or people, and no sample posts pretending to be real.
- Page names stay as they are: Rasāyana Studio, Parallel Canvases, Hall of Living Lineage, Hall of Living Perspectives, Verified Archives.

## Never
- Never let a page scroll sideways or a dialog go past the screen.
- Never call something "verified" unless somebody really checked it.
- Never show placeholder or developer text on a page.
- Never put secrets or keys in the code.
