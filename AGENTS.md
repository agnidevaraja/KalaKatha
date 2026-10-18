# Project Rules (read before every task)

## Critical rules (never break these)
1. Change only what I ask for. Do not edit, rename, move, or delete anything else.
2. Never re-add anything listed under "Removed / Decided" in PROJECT.md.
3. No placeholder text, developer notes, demo or mock labels, lorem ipsum, or TODO comments visible in the UI.
4. Never hardcode secrets or API keys. Use environment variables.
5. Do not invent real-world facts (names, links, prices, deadlines, registration numbers). Use only what I provide. If something is missing, leave it empty and tell me.
6. Never remove or weaken a requirement just to make an error disappear. If a requirement cannot be met, stop and tell me.

## How to work
- For any new feature or change touching more than 3 files: first write a plan listing the files you will create or change, then wait for my approval.
- For small changes: just do them.
- If my request is ambiguous, ask one clear question before editing.
- Keep all sample and seed data in one data file. The UI imports from it. Never duplicate data across components.
- Reuse existing components and follow the existing design. Do not redesign anything I did not mention.
- When I ask you to remove something: search the entire project for every occurrence, remove or replace all of them, search again, and confirm none remain.
- Before saying you are done: run the build, fix all errors, check for console errors, list every file you changed, and state anything you did not finish.

## UI standards
- Modals and dialogs must fit inside the viewport, scroll internally, have a close button, and work on small screens.
- Layout must work from phone width upward, with no horizontal page scroll and no overlapping text.
- Text must be readable on every button, card, and input in both light and dark mode.
- Every page has a clear way to go back or navigate home.
- Every data view has loading, empty, and error states.

## Stack
[Framework, language, styling library, chart library, map library, icon set]
[Where data is stored: e.g. Firestore / local file. Where images are stored.]

## Data and state
[Which data is shared between views, and how views stay in sync]

## Design
Follow DESIGN.md exactly. Do not introduce new colors, fonts, or spacing values.

## If this app calls an AI model
- Look up the current model name in the official Gemini docs. Do not hardcode one from memory.
- Leave temperature and similar settings at their defaults.
- Never label AI-generated content "verified" unless a real check exists.