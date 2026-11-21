# Website vs. Verified Research Discrepancy Log

This log records factual, URL, and editorial discrepancies found between the existing KalāKathā frontend codebase (`frontend/src` and `frontend/index.html`) and the verified primary-source research (`information platform/` manifests and `MAGAZINE_20P_CONTENT_PLAN.md`). Existing website data files were intentionally left untouched during the 20-page magazine build so you can review and apply these updates cleanly in a separate pass.

---

### 1. Phad GI Registration Status
- **Location:** `frontend/src/data/traditionsData.ts` (Line 858, Phad tradition `giStatus`, and Line 1094, `VERIFIED_COLLECTIONS` entry `chitrashala-phad`)
- **Current Website Text:**
  - Line 858: `giStatus: 'GI Reg. No. 132 (2010)'`
  - Line 1094: `giReg: 'GI Reg. Rajasthan Phad'`
- **Verified Primary-Source Replacement:**
  - `GI Application No. 1265 (Filed 11 June 2024; Examination Report Issued March 2026, Under Active Examination; Applicant: Chitran Kala Seva Sansthan, Shahpura, Bhilwara)`
  - Source: IP India GI Registry dossier in `information platform/parallel_canvases_and_lineages_manifest.md` (Lines 411 to 420, `https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/1265`).

### 2. Dwaraka Cooperative Website URL Mismatch
- **Location:** `frontend/src/data/traditionsData.ts` (Line 14, Kalamkari tradition `cooperativeUrl`)
- **Current Website Text:**
  - `cooperativeUrl: 'https://dwarakaart.com'`
- **Verified Primary-Source Replacement:**
  - `https://dwarakacommunity.org/` (already used correctly in `VERIFIED_COLLECTIONS` at `frontend/src/data/traditionsData.ts` Line 1082 and in `information platform/06_Verified_Archives/research.md` Line 13).

### 3. Chitrashala / Kalyan Joshi Website URL Mismatch
- **Location:** `frontend/src/data/traditionsData.ts` (Line 860, Phad tradition `cooperativeUrl`)
- **Current Website Text:**
  - `cooperativeUrl: 'https://kalyanjoshi.com'`
- **Verified Primary-Source Replacement:**
  - `https://www.phadchitra.com/` (already used correctly in `VERIFIED_COLLECTIONS` at `frontend/src/data/traditionsData.ts` Line 1095 and in `information platform/06_Verified_Archives/research.md` Line 19).

### 4. Kalamkari Process Stage Count Inconsistency
- **Locations:**
  - `frontend/src/data/traditionsData.ts` (Line 10): `'bathed 21 times in flowing river currents'`
  - `frontend/src/views/ParallelCanvasesView.tsx` (Line 493): `'23-stage organic mordant chemistry'`
  - `information platform/02_Kalamkari/research.md` (Line 43): `'The 17-Step Process'`
- **Recommended Standardization:**
  - Standardize copy across website views on the documented **21-day anaerobic iron fermentation** and **up to 21 flowing-river washings**, avoiding conflicting stage totals (`17-step` vs. `23-stage`).

### 5. Open Graph and Twitter Canonical URL Typo
- **Location:** `frontend/index.html` (Lines 20, 23, 27, and 30)
- **Current Website Text:**
  - `https://kalaakathaa.vercel.app/` and `https://kalaakathaa.vercel.app/og-preview.png` (missing the hyphen between `kalaa` and `kathaa`)
- **Verified Primary-Source Replacement:**
  - `https://kalaa-kathaa.vercel.app/` and `https://kalaa-kathaa.vercel.app/og-preview.png` (matching the active Vercel deployment domain).

### 6. GI Application Number vs. Certificate Number Distinction
- **Location:** `frontend/src/data/traditionsData.ts` (Lines 12, 224, 435, and 646)
- **Current Website Text:**
  - Line 12 (Kalamkari): `'GI Registered (Craft No. 28)'`
  - Line 224 (Warli): `'GI Reg. No. 239 (2014)'`
  - Line 435 (Madhubani): `'GI Reg. No. 37 (2007)'`
  - Line 646 (Gond): `'GI Reg. No. 701 (2023)'`
- **Recommended Clarification:**
  - Update labels to clearly distinguish **IP India GI Application Numbers** from **Certificate Numbers**, matching `information platform/parallel_canvases_and_lineages_manifest.md`:
    - Warli: Application No. 239, Certificate No. 208 (31 March 2014)
    - Kalamkari: Application No. 28 (Srikalahasti, Certificate No. 29, 12 January 2006) & Application No. 19 (Machilipatnam)
    - Madhubani: Application No. 37, Certificate No. 31 (16 May 2007)
    - Gond: Application No. 701, Certificate No. 439 (22 February 2023)

### 7. Archive Directory Personal Email Exposure (Editorial Note)
- **Location:** `frontend/src/data/traditionsData.ts` (Lines 1070 and 1083)
- **Current Website Text:**
  - Line 1070 (`Paramparik Karigar`): `contact: 'paramparik@gmail.com'`
  - Line 1083 (`Dwaraka`): `contact: 'anita.drrt@gmail.com'`
- **Editorial Resolution:**
  - Only 2 of the 6 organizations include personal Gmail contact fields. For Page 18 of the print magazine, email addresses were omitted so all 6 archive entries remain consistent and display official public websites only. Consider removing personal Gmail fields from `VERIFIED_COLLECTIONS` in `frontend/src/data/traditionsData.ts` if you want the website `/archives` page to match.
