import os
import re

import chromadb
from chromadb.utils import embedding_functions


def parse_markdown_with_frontmatter(file_path: str) -> tuple[dict[str, str], str]:
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    match = re.match(r"^---\n(.*?)\n---\n(.*)", content, re.DOTALL)
    if match:
        frontmatter_str = match.group(1)
        body = match.group(2).strip()

        metadata: dict[str, str] = {}
        for line in frontmatter_str.split("\n"):
            if ":" in line:
                key, val = line.split(":", 1)
                metadata[key.strip()] = val.strip().strip('"')

        return metadata, body
    return {}, content.strip()


def ingest_corpus(
    db_path: str | None = None,
    corpus_dir: str | None = None,
    embedding_function=None,
) -> int:
    rag_root = os.path.dirname(os.path.dirname(__file__))
    resolved_db_path = db_path or os.path.join(rag_root, "vector_db")
    resolved_corpus_dir = corpus_dir or os.path.join(rag_root, "corpus")

    client = chromadb.PersistentClient(path=resolved_db_path)

    ef = (
        embedding_function
        if embedding_function is not None
        else embedding_functions.SentenceTransformerEmbeddingFunction(
            model_name="all-MiniLM-L6-v2"
        )
    )

    collection = client.get_or_create_collection(
        name="agri_advisory", embedding_function=ef
    )

    documents: list[str] = []
    metadatas: list[dict[str, str]] = []
    ids: list[str] = []

    for filename in sorted(os.listdir(resolved_corpus_dir)):
        if not filename.endswith(".md"):
            continue
        file_path = os.path.join(resolved_corpus_dir, filename)
        meta, body = parse_markdown_with_frontmatter(file_path)

        doc_id = meta.get("id", filename)
        clean_meta = {k: str(v) for k, v in meta.items()}
        clean_meta.setdefault("source_file", filename)

        documents.append(body)
        metadatas.append(clean_meta)
        ids.append(f"{doc_id}_chunk1")

    if documents:
        collection.upsert(documents=documents, metadatas=metadatas, ids=ids)
        print(
            f"Ingested {len(documents)} documents into ChromaDB at {resolved_db_path}"
        )

    return len(documents)


if __name__ == "__main__":
    ingest_corpus()
