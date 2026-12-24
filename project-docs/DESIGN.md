# Design notes for KalāKathā

The current design is the base. Change it with small, targeted edits, not remakes.

## The most important rule
Keep every piece of information. The wording may become simpler, but no fact, step, name or number may get lost. The full original is in commit `28c557e`.

## Language
- Simple, calm and cultural. Short sentences that a school student or a grandparent can follow. No difficult scientific or museum words when a plain word says the same.
- Do not make texts shorter by leaving things out.
- Titles that work as a name stay, such as "Rasāyana · Material Chemistry", Motif Pin Studio, Continue the Lineage and the names of the paints. Only headings that explain something become simpler. The plain heading can be the big one, with the name smaller below it.
- Words of the arts stay (geru, kohbar, kalam, kalp), with a short explanation next to them.
- These never change: "Indigenous Indian Art as Living Identity", the names of the pages, the arts, the artworks and the motifs in the motif decoder.
- The quiz stays as it is. Only the first Warli question got a new right answer in December 2026, because Purusha and Prakriti had no source. The right answers are spread over A to D and all options have a similar length.
- `frontend/scripts/checkOriginalContent.mjs` checks that names, titles, pictures, motif places, colours and the quiz are still the original ones.
- The buttons are always called "Share Your Artwork" and "Share Your Story". Visitors "log in" and "log out".

## Facts and sources
- Every fact needs a source. The full list is `information platform/07_Sources_and_Corrections/fact_register.md`. The sources that visitors see are in `frontend/src/data/sources.ts` and stand at the end of the page of each art (`SourceList.tsx`).
- A new or changed fact is changed in all of these: the website data, the magazine texts, Ask AI, the fact register and the correction log.
- These had no source and must not come back: 52 battles of Pabuji, enemies who look outwards, porcupine quills, pigeon or eagle quills, 21 washings, marks of 0.1 mm, tamarind paste as the traditional Gond binder, 925 kDa for babool gum, empty spaces that bring bad luck.
- The pictures made for this project are never dated or described as old artworks. The line under a picture says "Materials of this style".

## Facts that were corrected
- Orpiment slowly fades in light and cinnabar can darken. Both are poisonous. Do not write that they last forever.
- GI: Srikalahasti Kalamkari No. 28, Machilipatnam Kalamkari No. 90, Madhubani No. 37, Warli No. 239, Gond No. 701. Phad has only applied (No. 1265, filed in 2024).
- The mohra that polishes a Phad is a heavy stone.
- The figure with five heads or no head in the Warli wedding square is a guardian god beside Palghat, not Palghat.
- Gallery texts and motif lists describe what the picture really shows.
- A painting by a known artist always carries that artist's name, also in example entries.

## Look
- Warm paper in light mode, near-black in dark mode, with the soft grain over both. The visitor's choice of mode is remembered.
- Colours are tokens in `frontend/src/index.css` (`@theme`): `paper`, `mist`, `line`, `ink` for light; `night-*`, `moon` for dark; `madder` as the accent in light, `marigold` in dark.
- Each art also has its own colour. It is used on the home page strip and on the top of that art's page only.
- Headings use Rozha One. Everything else uses Plus Jakarta Sans, with Hind for Indian scripts.
- Cards have rounded corners and one thin line. Shared classes are in `frontend/src/lib/ui.ts`.

## Pictures
- The originals are in `frontend/public/images/<art>/`. Never change or overwrite them.
- Cards and pages use lighter copies from `frontend/public/images/light/`, made with `frontend/scripts/makeLightPictures.mjs`. The original is only loaded when a picture is opened.
- An opened gallery picture can be zoomed with buttons, wheel, keys and pinch (`ZoomablePicture.tsx`).
- The photos in `frontend/public/art/` are only for Parallel Canvases and the woman painting on the home page.
- Every picture that comes from Wikimedia Commons has a small credit line next to it. The details are in `frontend/src/data/pictureCredits.ts`. There is no separate credits page. Where nobody knows the painter, the line says so. A picture without a known source is not used.
- "Colours in this artwork" are measured in the picture, never guessed. They show the main colours, the largest area first. When a picture changes, measure its colours again.
- Photos from earlier versions that the site no longer uses are in `earlier-version/images/`. They are kept, but not published.
- `frontend/public/og-preview.png` is the picture people see when a link to the site is shared.

## Home page
- Five original artworks side by side. The one under the pointer grows. They stack below 1024px.
- The India map shows the art on hover. Its picture card sits in the corner, off the map.
- Hall of Living Lineage and Hall of Living Perspectives drift slowly. They pause under the pointer, can be moved with the arrows, and stay still for people who ask for less motion. All cards in both rows have the same size.
- The Lineage row shows real posts first, then studio artworks. The Perspectives row alternates one reflection and one prompt.

## Forms
- Dropdowns are always `CustomSelect.tsx`, never a plain browser `<select>`.
- Labels are in normal letters and plain words. Values saved in the database keep their old wording; only the label changes.

## Magazines
- The texts are in `scripts/editorial-magazine/magazine_content.py`, the look is in `magazine.css`. `python render.py` in that folder makes the PDFs, the page pictures for the reader and the texts for Ask AI. Never change those by hand.
- Colour and pictures run to every edge of the page. No borders around a page.
- Backgrounds are earth colours: warm cream and sandstone, and the deep colour of each art. No pink or peach.
- Main text at least 9.5 points, small text at least 7.6.
- No issue number or date. Credits only for pictures that need one, and one short text with the sources.
- The normal PDFs are A4, for reading and for home printers. The files that end in `_PRINT` are for a print shop: 3 mm more on every side, with the cutting line stored in the PDF. `render.py` makes all of them. Keep words at least 5 mm away from the edge.
- Download gives the normal copy. Print opens the page Print the Magazine (`MagazinePrintView.tsx`), where visitors switch between low cost and better cover, for the 20 and for the 8 pages. Paper, files and costs are in `frontend/src/data/printSettings.ts`.
- People draw and write in both magazines, so the paper inside must be uncoated, never glossy. The costs are estimates from December 2026.
- Every magazine has something to do with your hands. In the 8 pages this is page 4 (a drawing and a story) and the colour tests on pages 3, 5 and 6. These pages stay on the inner sheet, so that the cover can be card. Do not remove them.
- The magazines from before the new layout are in `earlier-version/magazines/`.

## Keep out
- Pill labels, small capital labels above headings, borders inside borders, and buttons that repeat each other.
- "Homepage Exhibition Spotlight" notices and A / B / C section letters.
- Anything floating over the text. Ask AI lives in the header.
- Example reflections by invented people.

## Names that stay exactly as they are
KalāKathā, Hall of Living Lineage, Hall of Living Perspectives, Parallel Canvases, Rasāyana Studio, Verified Archives.

## Always check
Light and dark, phone width and up, no sideways page scroll, keyboard focus visible, and every page has a way back.
