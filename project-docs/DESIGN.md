# Design notes for KalāKathā

The earlier design is the base. Change it with small, targeted edits, not remakes.

## Look
- Warm paper in light mode, near-black in dark mode, with the soft grain over both. The visitor's choice of mode is remembered.
- Colours are tokens in `frontend/src/index.css` (`@theme`): `paper`, `mist`, `line`, `ink` for light; `night-*`, `moon` for dark; `madder` as the accent in light, `marigold` in dark.
- Each art also has its own colour. It is used on the home page strip and on the top of that art's page only.
- Headings use Rozha One. Everything else uses Plus Jakarta Sans, with Hind for Indian scripts.
- Cards have rounded corners and one thin line. Shared classes are in `frontend/src/lib/ui.ts`.

## Home page
- Five real artworks side by side. The one under the pointer grows. They stack below 1024px.
- The India map shows the art's pattern on hover. Its picture card sits in the corner, off the map.
- Hall of Living Lineage and Hall of Living Perspectives drift slowly. They pause under the pointer, can be moved with the arrows, and stay still for people who ask for less motion.

## Keep out
- Pill labels, small capital labels above headings, borders inside borders, and buttons that repeat each other.
- Anything floating over the text. Ask AI lives in the header.
- Example posts by invented people.
- Words a visitor would have to look up, unless the page explains them.

## Names that stay exactly as they are
KalāKathā, Hall of Living Lineage, Hall of Living Perspectives, Parallel Canvases, Rasāyana Studio, Verified Archives.

## Always check
Light and dark, phone width and up, no sideways page scroll, keyboard focus visible, and every page has a way back.
