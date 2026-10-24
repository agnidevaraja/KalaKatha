# Codebase Architecture Audit: Cloud Firestore, Admin Portal & Data Flow

**Target Application:** KalāKathā Platform  
**Date of Audit:** October 2026  
**Scope:** Read-Only Audit of Cloud Firestore Architecture, Admin Portal Data Intake, Client-to-Admin Data Pipeline, and Client-Side Fallbacks.

---

## Executive Summary

The KalāKathā application implements a resilient, cloud-first architecture designed to synchronize learner telemetry, community artwork submissions, feedback logs, and global curator settings with Google Cloud Firestore while gracefully falling back to local storage and static baseline datasets when offline or unauthenticated.

1. **State & Settings Synchronization:** Centralized under `app_settings/global`, using real-time Firestore listeners (`onSnapshot`) to propagate curatorial flags (submission toggles, auto-approval moderation status, modal backdrop locks, top announcements, tradition spotlights, and cache invalidation tokens) across all active clients.
2. **Community Artwork Lineage:** Ingestion flows through `community_tributes` with a two-tier lifecycle (`draft` → `pending` / `approved`), paired with user-scoped mirroring in `users/{userId}/lineage_drafts` and client-side `localStorage` resilience.
3. **Curatorial Admin Portal:** Accessible via `/admin` (or `Ctrl+Shift+K` / rhythmic navigation tap triggers) behind an authentication barrier (`kk2026`). Consumes live telemetry via `getDocs` across `users`, `feedback`, `community_tributes`, and `telemetry`, presenting drill-down student dossiers and curatorial controls.

---

## 1. Firestore Collections, Documents & Schema

The application configures Firestore in `frontend/src/lib/firebase.ts` and enforces security rules in `firestore.rules`. Below is the complete schema of all collections and subcollections actively referenced across the codebase:

### 1.1 `app_settings` (Singleton Configuration)
* **Exact Document Path:** `app_settings/global`
* **File References:**
  * `frontend/src/context/SettingsContext.tsx` (Lines 60–215)
  * `frontend/src/utils/adminSettings.ts` (Lines 14–29)
* **Operations:**
  * **Read:** Real-time subscription (`onSnapshot`) in `SettingsContext.tsx`.
  * **Create / Initialize:** `setDoc` with default state if document does not exist.
  * **Update:** `setDoc(..., { merge: true })` inside `updateSetting()`, `updateSettings()`, and `setModalBackdropLocked()`.
* **Fields & Data Types:**
  * `preventModalBackdropClose` (`boolean`): Disables click-outside modal backdrop dismissal across the UI.
  * `submissionsEnabled` (`boolean`): Master toggle for tribute submissions in Creator Studio (backward-compatible fallback read: `pauseTributeSubmissions: boolean`).
  * `autoApprove` (`boolean`): Direct publication toggle that bypasses the moderation queue (backward-compatible fallback read: `directArchivePublication: boolean`).
  * `announcementBanner` (`object`):
    * `enabled` (`boolean`): Controls visibility of the top header announcement marquee.
    * `message` (`string`): Marquee announcement text (max 160 characters).
    * *(Fallback reads: `announcementEnabled: boolean`, `announcementText: string`)*
  * `spotlightTradition` (`string`): Spotlight tradition identifier (`'NONE'` | `'WARLI'` | `'KALAMKARI'` | `'PHAD'` | `'GOND'` | `'MADHUBANI'`; fallback read: `featuredTradition: string`).
  * `appCacheVersion` (`number`): Monotonically increasing integer counter used for remote client cache invalidation and reload broadcasting.
  * `updatedAt` (`FieldValue` / `serverTimestamp`): Firestore timestamp of the latest modification.

---

### 1.2 `community_tributes` (Living Lineage Artwork Submissions)
* **Exact Collection Path:** `community_tributes/{tributeId}`
* **File References:**
  * `frontend/src/services/tributeService.ts` (Lines 44–366)
  * `frontend/src/views/SubmitTributeView.tsx` (Lines 421–524)
  * `frontend/src/views/AdminDashboardView.tsx` (Lines 355–455)
  * `frontend/src/components/lineage/EditTributeModal.tsx` (Lines 66–77)
* **Operations:**
  * **Create:** `addDoc(collection(db, 'community_tributes'), ...)` or `setDoc(doc(db, 'community_tributes', id), ...)` via `saveCommunityTribute()` and `saveLineageDraft()`.
  * **Read:**
    * `getDocs(query(..., where('status', '==', 'approved'), orderBy('createdAt', 'desc')))` via `fetchCommunityTributes()`.
    * `getDocs(query(..., where('authorId', '==', userId), where('status', '==', 'draft')))` via `fetchUserLineageDrafts()`.
    * `getDocs(collection(db, 'community_tributes'))` in `AdminDashboardView.tsx` (`fetchData()`).
  * **Update:** `updateDoc(doc(db, 'community_tributes', id), ...)` via `updateCommunityTribute()`.
  * **Delete:** `deleteDoc(doc(db, 'community_tributes', id))` via `deleteCommunityTribute()`, plus bulk deletion via `writeBatch` in `AdminDashboardView.tsx`.
* **Fields & Data Types:**
  * `id` (`string`): Firestore auto-generated document ID or client draft ID.
  * `traditionId` (`string`): Target tradition (`'warli'` | `'kalamkari'` | `'phad'` | `'gond'` | `'madhubani'`).
  * `artistName` (`string`): Submitter or explorer artist name.
  * `artistRole` (`string`, optional): Submitter role (e.g., "Student Explorer", "Apprentice").
  * `authorId` / `userId` (`string`): Normalized Explorer ID of the author for ownership tracking.
  * `status` (`string`): Moderation lifecycle state (`'draft'` | `'pending'` | `'approved'` | `'published'`).
  * `title` (`string`): Title of the artwork tribute.
  * `description` (`string`): Short description of the artwork.
  * `statement` (`string`): Curatorial reflection / artist statement.
  * `mediumUsed` (`string`): Medium or pigment description (e.g., "Rice paste on ochre cloth").
  * `imageUrl` (`string`): Canvas-compressed Base64 data URI or image URL.
  * `motifs` (`Array<{ id: number, title: string, x: number, y: number }>`): Annotated coordinate pins (percentages 0–100) placed on the canvas.
  * `swatches` (`Array<{ hex: string, label: string }>`): Extracted or custom hex color palette swatches.
  * `createdAt` (`FieldValue` | `Timestamp` | `string`): Timestamp of tribute creation.
  * `updatedAt` (`FieldValue` | `Timestamp`): Timestamp of latest edit.

---

### 1.3 `users` (Explorer Profiles & Learner Telemetry)
* **Exact Collection Path:** `users/{userId}` *(where `userId` is the normalized `explorerId`, formatted e.g. `arjun_sharma_gr7`)*
* **File References:**
  * `frontend/src/views/LoginView.tsx` (Lines 73–245)
  * `frontend/src/lib/telemetry.ts` (Lines 35–126)
  * `frontend/src/App.tsx` (Lines 154–185)
  * `frontend/src/views/AdminDashboardView.tsx` (Lines 353–410)
* **Operations:**
  * **Create:** `setDoc(doc(db, 'users', candidateId), ...)` in `LoginView.tsx` (`handleCreateAccount`).
  * **Read:**
    * Single user lookup via `getDoc(doc(db, 'users', id))` in `LoginView.tsx` and `App.tsx`.
    * Batch fetch via `getDocs(collection(db, 'users'))` in `AdminDashboardView.tsx`.
  * **Update:**
    * `updateDoc` for session keep-alive: `lastActive: serverTimestamp()`.
    * `updateDoc` with `arrayUnion(motifId)` in `logMotifExplored()`.
    * `updateDoc` with nested key ``quizzes.${traditionKey}`` in `logQuizAttempt()`.
    * `updateDoc` with `feedbackSubmitted: true` in `submitFeedbackEntry()`.
  * **Delete:** None through public UI.
* **Fields & Data Types:**
  * `explorerId` (`string`): Unique normalized identifier.
  * `name` (`string`): Full name.
  * `grade` (`string`): Cohort / grade level (e.g., `"Grade 8"`, `"General Explorer"`).
  * `createdAt` (`FieldValue` | `Timestamp` | `string`): Timestamp of account creation.
  * `lastActive` (`FieldValue` | `Timestamp` | `string`): Timestamp of latest user activity.
  * `motifsExplored` (`string[]`): Array of motif hotspot IDs explored on the canvas.
  * `quizzes` (`Record<string, { score: number, total: number, completedAt: FieldValue | Timestamp | string }>`): Map keyed by tradition name (`kalamkari`, `warli`, `madhubani`, `gond`, `phad`).
  * `feedbackSubmitted` (`boolean`): Flag marking whether the user completed a platform feedback submission.

---

### 1.4 `users/{userId}/feedback_drafts` (Subcollection)
* **Exact Subcollection Path:** `users/{userId}/feedback_drafts/{draftId}`
* **File References:**
  * `frontend/src/services/feedbackService.ts` (Lines 28–138)
* **Operations:**
  * **Create / Update:** `setDoc(..., { merge: true })` via `saveUserFeedbackDraft()`.
  * **Read:** `getDocs(collection(db, 'users', userId, 'feedback_drafts'))` via `fetchUserFeedbackDrafts()`.
  * **Delete:** `deleteDoc(doc(db, 'users', userId, 'feedback_drafts', draftId))` via `deleteUserFeedbackDraft()`.
* **Fields & Data Types:**
  * `id` (`string`): Unique draft ID.
  * `userId` (`string`): Submitter Explorer ID.
  * `category` (`string`): Selected category.
  * `otherCategory` (`string`, optional): Write-in category text.
  * `rating` (`number`): Scale rating (1–10).
  * `tradition` (`string`): Target tradition.
  * `observations` (`string`): Drafted primary observations.
  * `additional` (`string`): Drafted additional notes.
  * `savedAt` (`string`): ISO timestamp.
  * `updatedAt` (`FieldValue` / `serverTimestamp`): Cloud update timestamp.

---

### 1.5 `users/{userId}/lineage_drafts` (Subcollection)
* **Exact Subcollection Path:** `users/{userId}/lineage_drafts/{draftId}`
* **File References:**
  * `frontend/src/services/tributeService.ts` (Lines 159–294)
* **Operations:**
  * **Create / Update:** `setDoc(..., { merge: true })` via `saveLineageDraft()`.
  * **Read:** `getDocs(collection(db, 'users', userId, 'lineage_drafts'))` via `fetchUserLineageDrafts()`.
  * **Delete:** `deleteDoc(doc(db, 'users', userId, 'lineage_drafts', id))` via `deleteCommunityTribute()`.
* **Fields & Data Types:**
  * Matches the `community_tributes` payload with `status: 'draft'`, `userId`, `authorId`, `updatedAt: serverTimestamp()`.

---

### 1.6 `feedback` (Public Feedback Submissions)
* **Exact Collection Path:** `feedback/{feedbackId}`
* **File References:**
  * `frontend/src/lib/telemetry.ts` (Lines 87–126)
  * `frontend/src/views/AdminDashboardView.tsx` (Lines 354–420)
* **Operations:**
  * **Create:** `addDoc(collection(db, 'feedback'), ...)` via `submitFeedbackEntry()`.
  * **Read:** `getDocs(collection(db, 'feedback'))` in `AdminDashboardView.tsx` (`fetchData()`).
  * **Delete:** Bulk purged during administrative reset in `AdminDashboardView.tsx`.
* **Fields & Data Types:**
  * `explorerId` (`string`): Submitter Explorer ID.
  * `name` (`string`): Explorer full name.
  * `grade` (`string`): Explorer grade/role.
  * `category` (`string`): Category classification.
  * `categoryOther` (`string | null`): Write-in category.
  * `rating` (`number`): Numeric score (1–10).
  * `traditionFocus` (`string`): Tradition of focus (e.g., `"Warli"`, `"General"`).
  * `primaryObservations` (`string`): Core written feedback.
  * `additionalNotes` (`string`): Supplemental commentary.
  * `submittedAt` (`FieldValue` / `serverTimestamp`): Submission timestamp.

---

### 1.7 `telemetry` (Audit & Activity Logs)
* **Exact Collection Path:** `telemetry/{telemetryId}`
* **File References:**
  * `frontend/src/services/tributeService.ts` (Lines 141–147, 358–362)
  * `frontend/src/views/AdminDashboardView.tsx` (Lines 356–406, 754–759)
* **Operations:**
  * **Create:** `addDoc(collection(db, 'telemetry'), ...)` on artwork publication and deletion.
  * **Read:** `getDocs(collection(db, 'telemetry'))` in `AdminDashboardView.tsx`.
  * **Delete:** Batch deletion via `AdminDashboardView.tsx` (`reset_quiz_telemetry` and `reset_firestore`).
* **Fields & Data Types:**
  * On publication: `{ event: 'tribute_published', traditionId: string, artistName: string, authorId: string | null, timestamp: string }`.
  * On deletion: `{ event: 'tribute_deleted', tributeId: string, timestamp: string }`.

---

### 1.8 `chatbot_sessions/{sessionId}/messages` (Subcollection)
* **Exact Subcollection Path:** `chatbot_sessions/{sessionId}/messages/{messageId}`
* **File References:**
  * `frontend/src/services/curatorialAiService.ts` (Lines 470–483)
* **Operations:**
  * **Create:** `addDoc(collection(db, 'chatbot_sessions', sessionId, 'messages'), ...)` asynchronously logged after each Gemini turn in `askKalakathaChatbot()`.
  * **Read:** Permitted in `firestore.rules`; write-only telemetry in the current UI.
* **Fields & Data Types:**
  * `sessionId` (`string`): Session token from `sessionStorage['kalakatha_chat_session_id']`.
  * `userId` (`string`): Active Explorer ID or `'anonymous'`.
  * `userQuery` (`string`): User input message.
  * `botResponse` (`string`): Assistant response text.
  * `timestamp` (`FieldValue` / `serverTimestamp`): Turn timestamp.

---

## 2. Admin Portal Architecture & Data Intake

### 2.1 Views, Routes & Access Triggers
* **Route:** `/admin` rendered conditionally in `frontend/src/App.tsx`.
* **Primary View:** `frontend/src/views/AdminDashboardView.tsx` (aliased as `TelemetryPortal` in `frontend/src/views/TelemetryPortal.tsx`).
* **Gatekeeper Passcode Modal:** `frontend/src/components/AdminPasscodeModal.tsx` validating passcode `kk2026`.
* **Three Entry Triggers:**
  1. Direct URL navigation to `/admin`.
  2. Global keyboard shortcut: `Ctrl + Shift + K` (Windows/Linux) or `Cmd + Shift + K` (macOS).
  3. Secret rhythmic tap sequence: 6 alternating clicks on the Navbar logo and site name (`logo` → `name` → `logo` → `name` → `logo` → `name` within 5 seconds).
* **Curator Modals & Panels:**
  * `TributeDossierModal.tsx`: Opens detailed curatorial artwork view when clicking any tribute row in the admin table.
  * `Student Details Dossier Drawer`: Inline slide-over drawer (Lines 1874–2080 of `AdminDashboardView.tsx`) displaying individual student quiz mastery, motif exploration, and personal feedback entries.
  * `AdminDoubleConfirmModal.tsx`: Two-step modal requiring explicit confirmation for destructive actions.

### 2.2 Data Pulled & Displayed
* **One-Time Fetches (`getDocs`) in `fetchData()`:**
  * `users` collection: Populates the Student Cohort Analytics table, grade breakdown, overall quiz mastery percentage, motif counts, and individual dossier drawers.
  * `feedback` collection: Populates the Feedback Records table, average rating gauge, categorical sentiment breakdown, and detailed observations.
  * `community_tributes` collection: Populates the Community Tributes table with title, artist name, tradition, medium, status badges (`published`, `approved`, `pending`, `draft`), motif pin count, swatches, and creation dates.
  * `telemetry` collection: Fetched to reconcile quiz completion or motif exploration events into user records.
* **Real-Time Subscription (`onSnapshot`) in `SettingsContext.tsx`:**
  * Subscribes to `app_settings/global`.
  * Instantly mirrors global toggle states to the Admin Controls tab (Section A through Section D) without needing a page refresh.

### 2.3 Actions Admin Can Trigger that Write Back to Firestore
1. **Lock Modal Backdrops (`preventModalBackdropClose`):**
   * Writes `true`/`false` to `app_settings/global`. Disables background click-outside modal dismissal across all connected clients.
2. **Creator Studio Ingress (`submissionsEnabled`):**
   * Writes `true`/`false` to `app_settings/global`. When disabled, public tribute uploads in `SubmitTributeView` are frozen with a curatorial notice banner.
3. **Direct Archive Publication (`autoApprove`):**
   * Writes `true`/`false` to `app_settings/global`. Controls whether visitor tribute submissions land with `status: 'approved'` (published immediately) or `status: 'pending'` (staged for moderation).
4. **Site-Wide Top Announcement Marquee (`announcementBanner`):**
   * Writes `{ enabled: boolean, message: string }` to `app_settings/global`. Broadcasts a sticky alert marquee across the entire application header.
5. **Featured Tradition Spotlight (`spotlightTradition`):**
   * Writes `'NONE'` | `'WARLI'` | `'KALAMKARI'` | `'PHAD'` | `'GOND'` | `'MADHUBANI'` to `app_settings/global`. Pins a golden spotlight badge to the selected tradition on the Home View and India Map.
6. **Client Cache Invalidation Bump (`appCacheVersion`):**
   * Increments `appCacheVersion` in `app_settings/global`. Connected clients detect the increment, purge non-essential `localStorage` keys, clear `sessionStorage`, and trigger an instant page refresh.
7. **Destructive Bulk Actions (via `writeBatch`):**
   * **Purge Test Tributes (`purge_test_tributes`):** Deletes all documents in `community_tributes`.
   * **Reset Quiz Telemetry (`reset_quiz_telemetry`):** Deletes all documents in `telemetry`.
   * **Reset Firestore (`reset_firestore`):** Deletes all documents in `community_tributes`, `feedback`, and `telemetry`.

---

## 3. Client-to-Admin Data Pipeline

```
[Normal Visitor / Explorer]
       │
       ├── 1. Living Lineage Submission (SubmitTributeView.tsx)
       │      ├── Draft: writes to community_tributes (status: 'draft') & users/{id}/lineage_drafts
       │      └── Publish: checks autoApprove -> writes to community_tributes (status: 'approved' | 'pending')
       │                   + writes event to telemetry
       │
       ├── 2. Curatorial Feedback (FeedbackModal.tsx)
       │      ├── Draft: writes to users/{id}/feedback_drafts
       │      └── Submit: writes to feedback collection + sets feedbackSubmitted on users/{id}
       │
       ├── 3. Telemetry & Learning Events (TraditionDetailView.tsx)
       │      ├── Motif click: updates motifsExplored on users/{id}
       │      └── Quiz finished: updates quizzes.{traditionKey} on users/{id}
       │
       └── 4. Curatorial Chatbot (KalaKathaAiWidget.tsx)
              └── Turn completion: writes userQuery + botResponse to chatbot_sessions/{sessionId}/messages
                            │
                            ▼
              [Cloud Firestore Collections]
                            │
                            ▼
           [Admin Dashboard (AdminDashboardView.tsx)]
              ├── Live getDocs: pulls users, feedback, community_tributes, telemetry
              └── Realtime onSnapshot: syncs app_settings/global
```

### Detailed Ingestion Workflows:

1. **Living Lineage Submissions:**
   * **Draft Creation:** In `SubmitTributeView.tsx`, clicking "Save as Draft" calls `saveLineageDraft()`. This writes to `community_tributes/{id}` with `status: 'draft'`, mirrors to `users/{userId}/lineage_drafts/{id}`, and caches locally in `localStorage['kalakatha_lineage_drafts']`.
   * **Moderation Status Transition:** When clicking "Publish Artwork":
     * `autoApprove` is evaluated from `SettingsContext`.
     * If `autoApprove === true`: document is written with `status: 'approved'`.
     * If `autoApprove === false`: document is written with `status: 'pending'`.
     * `tributeService.ts` executes `saveCommunityTribute()` and logs `{ event: 'tribute_published' }` into `telemetry`.
   * **Admin Intake:** `AdminDashboardView.tsx` queries `community_tributes` in `fetchData()` and renders all submissions with their moderation state badges.
   * *Curatorial Note:* Tributes with `status: 'pending'` are automatically excluded from the public exhibition gallery in `HallOfLineageView` (which queries where `status == 'approved'`).

2. **Feedback Submissions:**
   * An explorer opens the feedback modal from the Account Drawer or Navbar.
   * Clicking "Save as Draft" calls `saveUserFeedbackDraft()` in `feedbackService.ts`, saving to `users/{userId}/feedback_drafts/{draftId}` and `localStorage['kalakatha_feedback_drafts']`.
   * Submitting calls `submitFeedbackEntry()` in `lib/telemetry.ts`, adding a document to `feedback/` and setting `feedbackSubmitted: true` on `users/{userId}`.
   * The Admin dashboard fetches the `feedback` collection in `fetchData()`, showing ratings, suggestions, category tags, and linking to the student record in the Student Dossier drawer.

3. **Telemetry & Audit Logs:**
   * **Motif Discovery:** In `TraditionDetailView.tsx`, clicking an artwork hotspot invokes `logMotifExplored(motifId)`, which updates `users/{explorerId}` by appending to `motifsExplored` via `arrayUnion`.
   * **Quiz Attempts:** In `TraditionDetailView.tsx`, answering the 5th question triggers `logQuizAttempt(traditionKey, score, 5)`, which updates `users/{explorerId}` with `quizzes.${traditionKey} = { score, total, completedAt }`.
   * **Administrative Ingestion:** `AdminDashboardView.tsx` reads `users/`, computing student mastery percentages, cohort averages, and motifs discovered.

4. **Chatbot Logs:**
   * In `KalaKathaAiWidget.tsx`, each browser session generates an ephemeral ID stored in `sessionStorage['kalakatha_chat_session_id']`.
   * When an interaction finishes in `curatorialAiService.ts`, an asynchronous self-executing task writes `{ sessionId, userId, userQuery, botResponse, timestamp }` into `chatbot_sessions/{sessionId}/messages`.

---

## 4. Client-Side Fallbacks, Local Storage & Mock Data

### 4.1 Local Storage & Session Storage Inventory
| Storage Type | Key | Purpose | Component / Service |
| :--- | :--- | :--- | :--- |
| `localStorage` | `kalakatha_explorer_id` | Stores the active Explorer ID for session persistence | `LoginView.tsx`, `App.tsx`, `telemetry.ts` |
| `localStorage` | `kalakatha_feedback_drafts` | Offline resilience cache for feedback form drafts | `feedbackService.ts` |
| `localStorage` | `kalakatha_lineage_drafts` | Offline resilience cache for community artwork drafts | `tributeService.ts` |
| `localStorage` | `kalakatha_discovered_motifs` | Array of motif hotspot IDs discovered locally | `TraditionDetailView.tsx` |
| `localStorage` | `kalakatha_app_cache_version` | Local cache version counter compared against cloud | `SettingsContext.tsx` |
| `sessionStorage`| `kalakatha_admin_auth` | Stores `'true'` when passcode `kk2026` is authenticated | `App.tsx`, `AdminPasscodeModal.tsx` |
| `sessionStorage`| `kalakatha_chat_session_id` | Groups multi-turn chatbot conversation telemetry | `KalaKathaAiWidget.tsx` |
| `sessionStorage`| `kalakatha_announcement_dismissed` | Tracks whether the user closed the announcement ribbon | `AnnouncementRibbon.tsx` |

### 4.2 In-Memory Mock Datasets & Static Fixtures
1. **`MOCK_TRIBUTES` (`frontend/src/data/mockTributes.ts`):**
   * Contains 5 verified baseline exhibits (Warli Tarpa Devik, Kalamkari Tree of Life, Phad Devnarayan Epic, Gond Tree of Spirits, Madhubani Kohbar Sacred Union).
   * **Merging Behavior:** In `tributeService.ts`, `fetchCommunityTributes()` loads live Firestore records and merges any baseline mock exhibits whose IDs are not already in Firestore.
   * **Offline Fallback:** If the Firestore query fails (e.g. offline, security rules rejection, network latency), `fetchCommunityTributes()` catches the error and serves `MOCK_TRIBUTES` directly so the public gallery never appears empty.
2. **`TRADITIONS` (`frontend/src/data/traditionsData.ts`):**
   * All five Indian art traditions (Kalamkari, Warli, Madhubani, Gond, Phad), their GI registry metadata, oral histories, audio recitations, materials, hotspot coordinates, and 5-question quizzes are stored as static code fixtures. They are **not** loaded from Firestore.
3. **`DEFAULT_APP_SETTINGS` (`frontend/src/context/SettingsContext.tsx`):**
   * If the `app_settings/global` document does not exist in Firestore or the client is offline during mount, the UI initialises with `DEFAULT_APP_SETTINGS` (backdrops unlocked, submissions enabled, auto-approve active, banner disabled).

### 4.3 Architectural Nuances & Identified Discrepancies
1. **Telemetry Reconciliation Discrepancy:**
   * In `AdminDashboardView.tsx` (Lines 370–405), the admin data fetch queries `collection(db, 'telemetry')` and attempts to reconcile documents matching `log.type === 'quiz_completed'` and `log.type === 'motif_explored'`.
   * However, `telemetry.ts` (Lines 42–76) writes quiz scores and discovered motifs directly onto `users/{explorerId}` (`quizzes` map and `motifsExplored` array), while `telemetry/` only receives `{ event: 'tribute_published' }` and `{ event: 'tribute_deleted' }` from `tributeService.ts`. User metrics display properly because `usersMap` is built from the `users` collection, but the `telemetry` reconciliation loop is partially vestigial.
2. **Tribute Moderation Lifecycle Discrepancy:**
   * When `autoApprove` is `false`, tributes submitted in `SubmitTributeView.tsx` land with `status: 'pending'`.
   * While `AdminDashboardView.tsx` loads and displays `pending` tributes in the table, there is currently no direct "Approve / Reject" action button inside the Admin table to mutate a pending tribute's status to `approved`. Tributes are approved at ingestion time via `autoApprove` or edited via `EditTributeModal`.
3. **Chatbot Session Log Ingestion:**
   * `chatbot_sessions/{sessionId}/messages` records every user query and Gemini response in Firestore. However, no view or tab currently exists inside `AdminDashboardView` to read or review these chatbot logs; it serves purely as write-only curatorial telemetry.

---

*Report prepared via read-only inspection of the KalāKathā codebase. No source code was modified during this audit.*
