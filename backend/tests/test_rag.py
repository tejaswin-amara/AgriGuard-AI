import hashlib
from pathlib import Path
from unittest.mock import MagicMock

from app.services.rag import RAGService
from chromadb.api.types import Documents, EmbeddingFunction, Embeddings

from rag.ingestion.ingest import ingest_corpus
from rag.retrieval.retrieve import AdvisoryRetriever


class DeterministicTestEmbeddingFunction(EmbeddingFunction[Documents]):
    """Lightweight deterministic bag-of-keywords + hash embedding for offline tests."""

    _KEYWORDS: tuple[str, ...] = (
        "cotton",
        "bollworm",
        "moisture",
        "rice",
        "paddy",
        "blast",
        "irrigation",
        "tomato",
        "blight",
        "fungal",
        "soil",
        "ph",
        "nitrogen",
        "phosphorus",
        "potassium",
        "heat",
        "vpd",
        "mulch",
    )

    def __call__(self, input: Documents) -> Embeddings:
        embeddings: Embeddings = []
        for text in input:
            lower = text.lower()
            vec = [float(lower.count(kw)) for kw in self._KEYWORDS]
            digest = hashlib.sha256(lower.encode("utf-8")).digest()
            vec.extend(float(b) / 255.0 for b in digest[:8])
            norm = sum(v * v for v in vec) ** 0.5 or 1.0
            embeddings.append([v / norm for v in vec])
        return embeddings


def test_rag_empty_retrieval_returns_ungrounded_boundary():
    service = RAGService()
    service.retriever = MagicMock()
    service.retriever.retrieve.return_value = []

    res = service.generate_advisory(query="Unknown disease query XYZ")
    assert res["provider"] == "rag-grounding-boundary"
    assert "No authoritative" in res["recommendation"]
    assert res["citations"] == []


def test_rag_citation_integrity_without_fake_urls():
    service = RAGService()
    service.retriever = MagicMock()
    service.retriever.retrieve.return_value = [
        {
            "title": "Custom Pest Advisory",
            "organization": "State Ag Dept",
            "content": "Apply neem oil for early aphid control.",
            "document_id": "doc_101",
            "url": None,  # Missing URL
        }
    ]

    res = service.generate_advisory(query="aphids")
    assert len(res["citations"]) == 1
    cit = res["citations"][0]
    assert cit.title == "Custom Pest Advisory"
    assert cit.organization == "State Ag Dept"
    assert cit.url is None  # Must stay None, not fabricated into https://icar.org.in/


def test_idempotent_ingestion_and_retrieval(tmp_path):
    db_dir = str(tmp_path / "vector_db")
    corpus_dir = str(Path(__file__).resolve().parents[2] / "rag" / "corpus")
    ef = DeterministicTestEmbeddingFunction()

    first_count = ingest_corpus(
        db_path=db_dir, corpus_dir=corpus_dir, embedding_function=ef
    )
    second_count = ingest_corpus(
        db_path=db_dir, corpus_dir=corpus_dir, embedding_function=ef
    )

    assert first_count == 8
    assert second_count == 8

    retriever = AdvisoryRetriever(db_path=db_dir, embedding_function=ef)
    rice_hits = retriever.retrieve("rice blast irrigation", n_results=2)
    assert len(rice_hits) == 2
    assert any("Rice" in hit["title"] for hit in rice_hits)

    filtered_hits = retriever.retrieve(
        "leaf disease", n_results=3, where={"crop": "Cotton"}
    )
    assert len(filtered_hits) == 1
    assert filtered_hits[0]["crop"] == "Cotton"
    assert retriever.collection.count() == 8


def test_empty_vector_db_fallback(tmp_path):
    db_dir = str(tmp_path / "empty_vector_db")
    ef = DeterministicTestEmbeddingFunction()
    retriever = AdvisoryRetriever(db_path=db_dir, embedding_function=ef)
    assert retriever.retrieve("cotton bollworm", n_results=3) == []


def test_rag_service_citation_formatting_with_injected_retriever(tmp_path):
    db_dir = str(tmp_path / "vector_db_service")
    corpus_dir = str(Path(__file__).resolve().parents[2] / "rag" / "corpus")
    ef = DeterministicTestEmbeddingFunction()
    ingest_corpus(db_path=db_dir, corpus_dir=corpus_dir, embedding_function=ef)

    retriever = AdvisoryRetriever(db_path=db_dir, embedding_function=ef)
    service = RAGService(retriever=retriever)
    res = service.generate_advisory(
        query="heat stress high vpd mulching",
        weather_summary="Temp 38C, VPD 2.4 kPa",
        risk_summary="heat_stress=high",
    )

    assert res["provider"] == "local-demo"
    assert len(res["citations"]) == 3
    assert all(cit.provider == "ChromaDB Corpus" for cit in res["citations"])
    assert all(cit.source_type == "knowledge_document" for cit in res["citations"])
    assert "Grounded advisory" in res["limitation"]
