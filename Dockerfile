# ==================================================
# STAGE 1 - BUILD REACT FRONTEND
# ==================================================

FROM node:24-bookworm-slim AS frontend-build

WORKDIR /web

COPY frontend/package.json frontend/package-lock.json ./

RUN npm ci

COPY frontend/ ./

RUN npm run build


# ==================================================
# STAGE 2 - PYTHON BACKEND
# ==================================================

FROM python:3.13-slim-bookworm


ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    OMP_NUM_THREADS=1 \
    OPENBLAS_NUM_THREADS=1 \
    MKL_NUM_THREADS=1 \
    MALLOC_ARENA_MAX=2 \
    FASTEMBED_CACHE_DIR=/app/model_cache


WORKDIR /app


# Install system dependencies

RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    libgomp1 \
    ca-certificates && \
    rm -rf /var/lib/apt/lists/*


# Install Python dependencies

COPY requirements.txt ./

RUN pip install --no-cache-dir -r requirements.txt


# Create non-root application user

RUN useradd --create-home --uid 10001 appuser && \
    chown appuser:appuser /app


# Copy backend and knowledge base

COPY --chown=appuser:appuser *.py knowledge_base.json ./


# Copy production frontend

COPY --from=frontend-build \
    --chown=appuser:appuser \
    /web/dist /app/frontend/dist


# Switch to non-root user

USER appuser


# Download the embedding model during image build

RUN python -c "from rag import get_embedding_model; get_embedding_model()"


# Expose application port

EXPOSE 10000


# Start production application

CMD ["sh", "-c", "exec python -m uvicorn deploy:app --host 0.0.0.0 --port ${PORT:-10000} --workers 1"]