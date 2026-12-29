# WhatIF AI — Alternative Reality Simulator

WhatIF AI is a full-stack generative AI application
that explores hypothetical scenarios using
multi-agent reasoning and Retrieval-Augmented
Generation (RAG).


**Live Demo:** [Open WhatIF AI](https://whatif-ai-rs7g.onrender.com)

**Status:** Deployed | Functional | CI/CD Enabled

## Features

- AI-powered scenario simulation
- Comparative scenario analysis
- Multi-agent AI architecture
- Retrieval-Augmented Generation (RAG)
- Semantic evidence search
- Branching timeline engine
- Interactive causal graphs
- Analytics dashboard
- Persistent simulation history
- PDF report generation
- Gemini model fallback mechanism
- Intelligent response caching
- REST API with Swagger documentation

## Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- CSS

### Backend

- Python
- FastAPI
- Uvicorn
- Pydantic

### Artificial Intelligence

- Google Gemini API
- Large Language Models (LLMs)
- LangGraph
- Multi-Agent AI
- Retrieval-Augmented Generation

### Database and Retrieval

- PostgreSQL
- SQLAlchemy
- Qdrant
- FastEmbed
- Semantic Embeddings

### Testing and Deployment

- Python unittest
- Node.js Test Runner
- Docker
- GitHub Actions

## Performance Benchmark

Local evidence retrieval benchmark:

| Metric | Result |
|---|---|
| Initial retrieval | 139.17 ms |
| Median cached retrieval | 0.42 ms |
| Retrieval speedup | 331.36x |
| Response time reduction | 99.70% |
| Result consistency | Passed |

Benchmark based on one initial evidence retrieval
and five repeated cached requests.

These results represent local evidence retrieval
performance, not overall AI generation speed.

## Application Architecture

```mermaid
flowchart TD
    A[React Dashboard] --> B[FastAPI Backend]
    B --> C[Multi-Agent AI Engine]
    C --> D[Google Gemini]
    C --> E[RAG Pipeline]
    E --> F[Qdrant Vector Database]
    B --> G[PostgreSQL Database]
    B --> H[Response Cache]
```

## Live Application

[Launch WhatIF AI](https://whatif-ai-rs7g.onrender.com)

WhatIF AI is successfully deployed on Render
with a cloud-hosted PostgreSQL database on Neon.

The application is password-protected for
controlled demonstration access.

## Cloud Deployment Architecture

| Component | Platform |
|---|---|
| Frontend | React.js and Vite |
| Backend | FastAPI and Uvicorn |
| Cloud Hosting | Render |
| Cloud Database | Neon PostgreSQL |
| Containerization | Docker |
| Version Control | GitHub |
| CI/CD | GitHub Actions |
| AI Engine | Google Gemini |

## Continuous Integration and Deployment

- Automated frontend and backend testing
- Production frontend build validation
- Docker-based deployment
- Automatic deployment after successful CI checks
- Secure environment variable configuration
- API health monitoring

## Testing

- 19 automated backend tests
- 9 automated frontend tests
- Production build validation
- Cloud application functional testing

## Deployment Limitations

The application uses free-tier cloud infrastructure.

- Initial requests may be slower after inactivity.
- AI generation depends on Gemini API availability.
- Local caches may reset after a server restart.
- Cloud services are subject to free-tier usage limits.

## Developer

Purnendu Madhav

BCA — Data Science

Manipal University Jaipur