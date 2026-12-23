# Developer Onboarding

Welcome to KalaKatha development! This guide walks you through setting up your local environment, configuring secrets, running the application, and deploying.

## Prerequisites
- Node.js (version 18 or higher recommended)
- npm or yarn

## Local Environment Setup
1. Clone the repository and navigate to the project root:
   ```bash
   cd C:\LocalDevolopment\KalaKatha
   ```
2. Install dependencies for the frontend and root workspace:
   ```bash
   npm install
   cd frontend && npm install
   ```

## Secrets and Environment Configuration
1. Create a `.env` file in the root and/or frontend directory based on provided examples.
2. Set up required environment variables (e.g., Gemini API keys, Firebase project configuration).

## Build and Test Workflows
- **Run local development server:**
  ```bash
  npm run dev
  ```
- **Build for production:**
  ```bash
  npm run build
  ```

## Deployment
Deployments are managed via standard Firebase and Vercel hosting workflows as configured in `firebase.json`.
