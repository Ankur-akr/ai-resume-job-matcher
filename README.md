# AI Resume Job Matcher

<p align="center"><img src="frontend/public/favicon.svg" width="80" alt="Resume Matcher logo" /></p>
<p align="center"><strong>Experimental resume analysis and vector-search application</strong></p>

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react) ![Node](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs) ![Endee](https://img.shields.io/badge/Vector%20database-Endee-blue) ![Groq](https://img.shields.io/badge/LLM-Groq-orange)

## Overview

A standalone full-stack prototype exploring resume text extraction, vector database retrieval, skill-gap analysis and LLM-generated explanations. It accepts pasted text or PDF files and compares them with a bundled sample job dataset.

**Important limitation:** The current embedding service generates random normalized 1,536-dimensional vectors, not real semantic embeddings. Match percentages and rankings are demonstration outputs, not meaningful measures of suitability. Do not use them for hiring or consequential career decisions.

## Features

- PDF parsing and pasted resume text input.
- Endee vector index initialization and top-three retrieval.
- Groq-assisted skill extraction and explanations, with keyword/template fallbacks for failed requests.
- Missing-skill display and light/dark UI.
- Local sample job dataset.

## Architecture

```mermaid
flowchart LR
    A[React UI] --> B[Express API]
    B --> C[PDF or text parser]
    C --> D[Placeholder embedding]
    D --> E[(Endee vector index)]
    C --> F[Skill extraction]
    F --> G[Groq or keyword fallback]
    E --> H[Result formatting]
    G --> H
    H --> I[Explanation]
    I --> A
```

## Screenshots

![Application screenshot](screenshots/ss1.png)
![Result view](screenshots/ss2.png)
![Additional view](screenshots/ss3.png)

## Local setup

Requirements: Node.js 22.12+ or a newer compatible LTS, npm, Docker, and a running Endee instance. A Groq API key enables LLM functionality.

1. Clone this repository:

```bash
git clone https://github.com/Ankur-akr/ai-resume-job-matcher.git
cd ai-resume-job-matcher
```

2. Start Endee locally using its [official documentation](https://endee.io/) or the upstream project. The existing backend expects http://localhost:8080/api/v1.

3. In the backend directory, copy .env.example to .env and configure your Groq key. The SDK is initialized on module load; a missing key may prevent startup, so the fallback should not be treated as guaranteed key-free operation.

```bash
cd backend
npm ci
node server.js
```

4. In a second terminal, from the repository root:

```bash
cd frontend
npm ci
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173). The frontend currently targets http://localhost:3000 and initializes sample jobs on load.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /health | Backend liveness |
| GET | /init | Initialize sample jobs in Endee |
| POST | /match | Accept JSON resumeText or multipart PDF field resume |

## Project structure

```text
backend/      Express API, sample jobs, parsing, vector and LLM services
frontend/     React/Vite application and UI components
screenshots/  Original project screenshots and diagrams
LICENSE       Apache 2.0 license retained from the source repository
```

## Privacy and limitations

Use synthetic resume text for experiments. When Groq is configured, resume text may be sent to its service. The original API has permissive CORS, no authentication and no explicit upload size limit. It is a local development prototype, not a production hiring system. The sample dataset is not a live job feed.

## Roadmap

- Replace random vectors with a real, consistent embedding model and reindex jobs.
- Evaluate ranking quality against labeled examples.
- Add upload limits, authentication, configurable endpoints and automated tests.
- Make LLM initialization optional and improve privacy controls.

## Attribution

Developed by [Ankur Rai](https://github.com/Ankur-akr). Extracted from the original [resume-matcher folder](https://github.com/Ankur-akr/endee/tree/master/resume-matcher) in the Endee fork. Endee is a third-party vector database; see [Endee](https://endee.io/) and the original project's licensing. The original Apache 2.0 license is preserved in [LICENSE](LICENSE). Application code is migrated without its original Git history; the source repository remains intact.
