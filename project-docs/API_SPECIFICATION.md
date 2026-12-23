# API Specification

## Overview
This document specifies the backend APIs, client-side service wrappers, data schemas, and security rules for KalaKatha.

## Endpoints

### 1. Curatorial AI Service Endpoint
- **Path:** `/api/ai` (or client-side wrapper via `curatorialAiService.ts`)
- **Method:** `POST`
- **Description:** Interfaces with the Gemini AI model to generate contextual heritage commentary, synthesize traditions, and provide parallel canvas exploration.
- **Request Headers:**
  - `Content-Type: application/json`
- **Request Payload:**
  ```json
  {
    "prompt": "String containing the curatorial prompt or query",
    "context": "Optional context string regarding art, artifact, or tradition"
  }
  ```
- **Response Structure:**
  ```json
  {
    "result": "Generated narrative or structured JSON response",
    "status": "success"
  }
  ```
- **Error Codes:**
  - `400 Bad Request`: Missing prompt or invalid JSON payload.
  - `500 Internal Server Error`: Upstream AI service failure or configuration error.

## OpenAPI 3.1 Specification

```yaml
openapi: 3.1.0
info:
  title: KalaKatha API Specification
  version: 1.0.0
  description: API specifications for KalaKatha backend services and client integrations.
paths:
  /api/ai:
    post:
    summary: Curatorial AI Generation
    requestBody:
      required: true
      content:
        application/json:
          schema:
            type: object
            properties:
              prompt:
                type: string
              context:
                type: string
    responses:
      '200':
        description: Successful generation
        content:
          application/json:
            schema:
              type: object
              properties:
                result:
                  type: string
                status:
                  type: string
```
