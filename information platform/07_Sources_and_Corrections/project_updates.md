# Project updates

What was built and changed, and when. The dates come from the project history on GitHub.

## Time line

| When | What |
|---|---|
| **28 September 2026** | First research files, pictures and data for the five arts |
| **October 2026** | Pages of the five arts, map of India, both Halls, the quiz with picture questions, Rasāyana Studio, Parallel Canvases, certificates, dark mode, sharing texts, security rules |
| **Early November 2026** | Hall of Living Perspectives, the feedback form with ratings, the Android app |
| **17 to 24 November 2026** | Login with Google and email, own icons, first magazines and their reader, stronger security, Ask AI with its own search inside the browser |
| **23 December 2026** | Guests may take part in both Halls and in feedback. New look, then a return to the earlier design |
| **24 December 2026** | Original content restored, texts in plain language, facts corrected, both magazines made again, print page, sources and credits for everything. Longer story texts on the five art pages, 100 to 150 words in each part |

## The state on 24 December 2026

### Website (https://kalaa-kathaa.vercel.app)
- Five art pages with gallery, story, motif decoder, quiz and certificate. **New:** “Where this information comes from” at the end of each page, with the sources as links.
- Parallel Canvases, Rasāyana Studio, Motif Pin Studio, Verified Archives, both Halls, magazines, Ask AI.
- Every picture from outside has a credit line. **New:** credits for a Gond, a Warli and a Phad picture.
- The line under each picture says “Materials of this style”, because some pictures were made for the project.

### Magazines
| Magazine | For reading and home printers | For a print shop |
|---|---|---|
| 20 pages | `KalaKatha_Complete_Edition.pdf` | `KalaKatha_20_Pages_Low_Cost_PRINT.pdf`, or `KalaKatha_20_Pages_Better_Cover_COVER_PRINT.pdf` with `..._INSIDE_PRINT.pdf` |
| 8 pages | `KalaKatha_Compact_Version.pdf` | `KalaKatha_8_Pages_Low_Cost_PRINT.pdf`, or `KalaKatha_8_Pages_Better_Cover_COVER_PRINT.pdf` with `..._INSIDE_PRINT.pdf` |

They are in `frontend/public/magazines/`. The facts in them are the same as on the website. The paper inside should be uncoated, because people draw and write on it.

### Ask AI
It answers from the texts of the website and the magazines. After this check its answers were changed too, and its search data was built again.

## How the parts stay the same

One change of a fact goes into five places:
1. the website data in `frontend/src/data/`
2. the magazine texts in `scripts/editorial-magazine/magazine_content.py`
3. Ask AI in `frontend/src/data/localCuratorMatrix.ts`
4. [the fact register](fact_register.md)
5. [the correction log](correction_log.md)
