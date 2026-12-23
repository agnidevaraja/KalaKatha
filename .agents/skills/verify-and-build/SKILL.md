---
name: verify-and-build
description: Verify repository structure, install dependencies, run linter and build checks safely across frontend and backend.
---

# Verify and Build Skill

This skill provides step-by-step instructions for verifying and building the KalaKatha project.

## Steps
1. **Check Working Directory & Git Status**: Ensure working tree is clean or changes are intentional.
2. **Install Dependencies**:
   - Root: `npm install`
   - Frontend: `cd frontend && npm install`
3. **Build Check**:
   - Frontend: `cd frontend && npm run build`
4. **Guardrail Check**:
   - Verify no `.env` files or secrets are committed.
   - Verify no unauthorized changes to `firestore.rules`.
   - Verify UI text adheres to the humanized, jargon-free standards without useless badge/pill bloat.
