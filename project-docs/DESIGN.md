# Design notes for KalāKathā

The current design is the base. Change it with small, targeted edits, not remakes.

## The most important rule
Change how things look, never what they say. The text, pictures, form questions and options in commit `28c557e` are the original content. Do not shorten, simplify, rewrite, rename or remove any of it. `frontend/scripts/checkOriginalContent.mjs` compares the five art pages with that version.

These differences from the original are on purpose:
- Quiz: the right answers are spread over A to D and all options have a similar length, so nobody can guess from the length. The questions are the original ones, including one picture close-up for each art.
- Rasāyana Studio: orpiment and cinnabar carry a warning that they are poisonous.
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
- Every picture that comes from Wikimedia Commons has a small credit line next to it. The details are in `frontend/src/data/pictureCredits.ts`. There is no separate credits page.

## Home page
- Five original artworks side by side. The one under the pointer grows. They stack below 1024px.
- The India map shows the art on hover. Its picture card sits in the corner, off the map.
- Hall of Living Lineage and Hall of Living Perspectives drift slowly. They pause under the pointer, can be moved with the arrows, and stay still for people who ask for less motion. All cards in both rows have the same size.
- The Lineage row shows real posts first, then studio artworks. The Perspectives row alternates one reflection and one prompt.

## Forms
- Dropdowns are always `CustomSelect.tsx`, never a plain browser `<select>`.
- Labels are in normal letters, with the original wording.

## Keep out
- Pill labels, small capital labels above headings, borders inside borders, and buttons that repeat each other.
- "Homepage Exhibition Spotlight" notices and A / B / C section letters.
- Anything floating over the text. Ask AI lives in the header.
- Example reflections by invented people.

## Names that stay exactly as they are
KalāKathā, Hall of Living Lineage, Hall of Living Perspectives, Parallel Canvases, Rasāyana Studio, Verified Archives.

## Always check
Light and dark, phone width and up, no sideways page scroll, keyboard focus visible, and every page has a way back.
