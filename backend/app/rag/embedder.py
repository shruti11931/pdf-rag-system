
from langchain_community.embeddings import HuggingFaceEmbeddings

import logging
import os

logger = logging.getLogger(__name__)


_embeddings_instance = None


def get_embeddings() -> HuggingFaceEmbeddings:
    
    global _embeddings_instance

    # Only create if not already created (the singleton check)
    if _embeddings_instance is None:
        model_name = os.getenv("EMBEDDING_MODEL", "BAAI/bge-small-en-v1.5")

        logger.info(f"Loading embedding model: {model_name}")
        logger.info("First run: downloading model (~130MB). This takes ~30s...")

       
        _embeddings_instance = HuggingFaceEmbeddings(
            model_name=model_name,
            model_kwargs={"device": "cpu"},
            encode_kwargs={"normalize_embeddings": True}
        )

        logger.info(f"✅ Embedding model loaded: {model_name}")
        logger.info("Model produces 384-dimensional vectors")

    return _embeddings_instance


def embed_query(query: str) -> list:
    
    embeddings = get_embeddings()

    
    vector = embeddings.embed_query(query)

    logger.debug(f"Query embedded → {len(vector)}-dimensional vector")

    return vector


def embed_documents(texts: list) -> list:
    
    embeddings = get_embeddings()

    vectors = embeddings.embed_documents(texts)

    logger.debug(f"Embedded {len(texts)} documents → {len(vectors)} vectors of dim {len(vectors[0])}")

    return vectors