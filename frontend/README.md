# WhatIF AI — Alternative Reality Simulator

WhatIF AI is a full-stack generative AI application
that explores hypothetical scenarios using
multi-agent reasoning and Retrieval-Augmented
Generation (RAG).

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

## Deployment

Cloud deployment in progress.

## Developer

Purnendu Madhav

BCA — Data Science

Manipal University Jaipur