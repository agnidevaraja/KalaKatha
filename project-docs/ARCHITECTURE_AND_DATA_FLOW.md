# Architecture and Data Flow

## Overview
KalaKatha is structured around a modern web application architecture combining a Vite React Single Page Application (SPA), a client-side Local Curator Engine, Cloud Firestore for persistence, and backend API routes.

## System Architecture Diagram

```mermaid
flowchart TD
    subgraph Client ["Vite React SPA"]
        UI["React Components"]
        Engine["Local Curator Engine (Client Embeddings)"]
        Services["Frontend Services (feedback, perspective, tribute)"]
    end

    subgraph Backend ["Backend / API"]
        API["API Routes (/api/ai)"]
        Gemini["Google Gemini AI Model"]
    end

    subgraph Storage ["Persistence & Security"]
        Firestore["Cloud Firestore"]
        Rules["Firestore Security Rules"]
    end

    UI --> Engine
    UI --> Services
    Services --> Firestore
    UI --> API
    API --> Gemini
    Firestore -. governed by .-> Rules
```

## Core Components
1. **Frontend SPA (`frontend/`):** Built with React, Vite, and Tailwind CSS, delivering responsive user interfaces for art exploration, parallel canvases, and cultural lineages.
2. **Local Curator Engine (`frontend/src/services/localCuratorEngine.ts`):** Performs local vector embeddings and similarity matching directly in the client browser for instant artifact curation.
3. **Cloud Firestore & Security (`firestore.rules`):** Manages data persistence for user submissions, tributes, feedback, and perspectives under strict security rules.
4. **Backend Services (`api/`):** Serverless or Node-based API handlers (`ai.js`) interfacing securely with Gemini models.
