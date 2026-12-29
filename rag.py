
import json
import hashlib
import uuid
import os

from pathlib import Path
from functools import lru_cache

from fastembed import TextEmbedding
from qdrant_client import QdrantClient
from qdrant_client.models import (
    Distance,
    VectorParams,
    PointStruct
)


# ==================================================
# CONFIGURATION
# ==================================================

ROOT = Path(__file__).resolve().parent

KNOWLEDGE_BASE = ROOT / "knowledge_base.json"

DB_PATH = ROOT / "vector_database"

MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

VECTOR_SIZE = 384

MIN_RELEVANCE = 0.25


# ==================================================
# LOAD EMBEDDING MODEL
# ==================================================

@lru_cache(maxsize=1)
def get_embedding_model():

    print("Loading semantic embedding model...")

    return TextEmbedding(
        model_name=MODEL_NAME,
        cache_dir=os.getenv("FASTEMBED_CACHE_DIR"),
        threads=1
    )


# ==================================================
# LOAD KNOWLEDGE BASE
# ==================================================

def load_knowledge_base():

    with open(
        KNOWLEDGE_BASE,
        "r",
        encoding="utf-8"
    ) as file:

        documents = json.load(file)

    ids = [doc["id"] for doc in documents]

    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate document IDs found.")

    return documents


# ==================================================
# GENERATE COLLECTION NAME
# ==================================================

def get_collection_name(documents):

    content = json.dumps(
        {
            "model": MODEL_NAME,
            "version": "semantic-v1",
            "documents": documents
        },
        sort_keys=True
    )

    fingerprint = hashlib.sha256(
        content.encode("utf-8")
    ).hexdigest()[:16]

    return f"whatif_evidence_{fingerprint}"


# ==================================================
# BUILD VECTOR DATABASE
# ==================================================

def build_vector_index(
    db,
    documents,
    collection_name
):

    if not db.collection_exists(collection_name):

        print("Creating vector collection...")

        db.create_collection(
            collection_name=collection_name,
            vectors_config=VectorParams(
                size=VECTOR_SIZE,
                distance=Distance.COSINE
            )
        )

    count = db.count(
        collection_name=collection_name,
        exact=True
    ).count

    if count == len(documents):

        print("Existing vector index loaded.")

        return


    print("Generating document embeddings...")

    model = get_embedding_model()

    texts = [
        doc["title"] + " " + doc["text"]
        for doc in documents
    ]

    embeddings = list(
        model.embed(texts)
    )

    points = []

    for document, embedding in zip(
        documents,
        embeddings
    ):

        point_id = str(
            uuid.uuid5(
                uuid.NAMESPACE_URL,
                document["id"]
            )
        )

        points.append(
            PointStruct(
                id=point_id,
                vector=embedding.tolist(),
                payload=document
            )
        )

    db.upsert(
        collection_name=collection_name,
        points=points,
        wait=True
    )

    print(f"Indexed {len(points)} documents.")

# ==================================================
# PHASE 18 - OPTIMIZED SEMANTIC EVIDENCE RETRIEVAL
# ==================================================

@lru_cache(maxsize=128)
def _retrieve_cached(query, limit, corpus_json):

    documents = json.loads(corpus_json)

    collection_name = get_collection_name(documents)

    db = QdrantClient(
        path=str(DB_PATH)
    )

    try:

        build_vector_index(
            db,
            documents,
            collection_name
        )

        model = get_embedding_model()

        query_vector = next(
            iter(model.embed([query]))
        ).tolist()

        points = db.query_points(
            collection_name=collection_name,
            query=query_vector,
            limit=limit,
            score_threshold=MIN_RELEVANCE,
            with_payload=True
        ).points

        results = [
            {
                **(item.payload or {}),
                "relevance_score": round(
                    float(item.score), 4
                ),
                "retrieval_method": "semantic"
            }
            for item in points
        ]

        return json.dumps(
            results,
            ensure_ascii=False
        )

    finally:

        db.close()


# ==================================================
# PUBLIC EVIDENCE RETRIEVAL FUNCTION
# ==================================================

def retrieve_evidence(query, top_k=3):

    query = query.strip()

    if not query or top_k <= 0:
        return []

    documents = load_knowledge_base()

    if not documents:
        return []

    corpus_json = json.dumps(
        documents,
        sort_keys=True,
        ensure_ascii=False
    )

    result_json = _retrieve_cached(
        query,
        min(top_k, len(documents)),
        corpus_json
    )

    return json.loads(result_json)


# ==================================================
# CACHE STATISTICS
# ==================================================

def get_retrieval_cache_info():

    return _retrieve_cached.cache_info()._asdict()


# ==================================================
# CLEAR RETRIEVAL CACHE
# ==================================================

def clear_retrieval_cache():

    _retrieve_cached.cache_clear()

# ==================================================
# INDEPENDENT TEST
# ==================================================

if __name__ == "__main__":

    print("\n================================")
    print("   WhatIF AI Semantic Search")
    print("================================")

    query = input("\nEnter your research query: ")

    results = retrieve_evidence(query)

    if results:

        print("\n--- RETRIEVED EVIDENCE ---\n")

        print(
            json.dumps(
                results,
                indent=4,
                ensure_ascii=False
            )
        )

    else:

        print("No sufficiently relevant evidence found.")
