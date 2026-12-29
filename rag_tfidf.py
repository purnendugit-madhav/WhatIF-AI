
import json

from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


KNOWLEDGE_BASE = Path(__file__).with_name(
    "knowledge_base.json"
)


def load_knowledge_base():

    with open(
        KNOWLEDGE_BASE,
        "r",
        encoding="utf-8"
    ) as file:

        return json.load(file)


def retrieve_evidence(query, top_k=3):

    documents = load_knowledge_base()

    if not documents or not query.strip():
        return []

    texts = [
        doc["title"] + " " + doc["text"]
        for doc in documents
    ]

    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2)
    )

    document_vectors = vectorizer.fit_transform(texts)

    query_vector = vectorizer.transform([query])

    scores = cosine_similarity(
        query_vector,
        document_vectors
    )[0]

    ranked_indices = sorted(
        range(len(documents)),
        key=lambda i: float(scores[i]),
        reverse=True
    )

    results = []

    for index in ranked_indices[:top_k]:

        if scores[index] > 0.05:

            results.append({
                **documents[index],
                "relevance_score": round(
                    float(scores[index]), 4
                )
            })

    return results


if __name__ == "__main__":

    query = input("\nEnter your research query: ")

    evidence = retrieve_evidence(query)

    print(
        json.dumps(
            evidence,
            indent=4,
            ensure_ascii=False
        )
    )
