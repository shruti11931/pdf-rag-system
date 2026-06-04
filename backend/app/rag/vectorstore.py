
from langchain_community.vectorstores import FAISS

from typing import List, Optional, Tuple
from langchain.schema import Document
from pathlib import Path
import logging
import os

# Import our embeddings singleton
from app.rag.embedder import get_embeddings

logger = logging.getLogger(__name__)


_vectorstore: Optional[FAISS] = None


def get_vectorstore_path() -> Path:
    
    return Path(os.getenv("VECTORSTORE_DIR", "vectorstore"))


def create_vectorstore(chunks: List[Document]) -> FAISS:
    
    global _vectorstore
    
    if not chunks:
        raise ValueError("Cannot create vectorstore from empty chunks list")
    
    logger.info(f"Creating FAISS vectorstore from {len(chunks)} chunks...")
    
    embeddings = get_embeddings()
    
    
    vectorstore = FAISS.from_documents(chunks, embeddings)
    
    
    save_vectorstore(vectorstore)
    
    # Update the in-memory singleton
    _vectorstore = vectorstore
    
    logger.info(f"FAISS vectorstore created and saved successfully")
    
    return vectorstore


def add_to_vectorstore(new_chunks: List[Document]) -> FAISS:
    
    global _vectorstore
    
    existing = load_vectorstore()
    
    if existing is None:
        # No existing store — create a new one
        logger.info("No existing vectorstore found, creating new one")
        return create_vectorstore(new_chunks)
    
    logger.info(f"Adding {len(new_chunks)} new chunks to existing vectorstore")
    
    embeddings = get_embeddings()
    
    
    existing.add_documents(new_chunks)
    
    # Save the updated index
    save_vectorstore(existing)
    _vectorstore = existing
    
    logger.info("Vectorstore updated successfully")
    
    return existing


def save_vectorstore(vectorstore: FAISS) -> None:
    
    save_path = get_vectorstore_path()
    save_path.mkdir(parents=True, exist_ok=True)
    
    vectorstore.save_local(str(save_path))
    logger.info(f"Vectorstore saved to {save_path}")


def load_vectorstore() -> Optional[FAISS]:
    
    global _vectorstore
    
    # Return in-memory cache if available — avoid disk I/O
    if _vectorstore is not None:
        return _vectorstore
    
    save_path = get_vectorstore_path()
    index_file = save_path / "index.faiss"
    
    # Check if saved index exists
    if not index_file.exists():
        logger.info("No saved vectorstore found")
        return None
    
    logger.info(f"Loading vectorstore from {save_path}")
    
    embeddings = get_embeddings()
    
    try:
        vectorstore = FAISS.load_local(
            str(save_path),
            embeddings,
            allow_dangerous_deserialization=True  # Required for loading pickle files
        )
        _vectorstore = vectorstore
        logger.info("Vectorstore loaded successfully")
        return vectorstore
        
    except Exception as e:
        logger.error(f"Failed to load vectorstore: {e}")
        return None


def similarity_search(query: str, k: int = 4) -> List[Document]:
    
    vectorstore = load_vectorstore()
    
    if vectorstore is None:
        raise ValueError("No vectorstore found. Please upload PDF files first.")
    
    logger.info(f"Searching for: '{query}' (top {k} results)")
    
    # similarity_search() returns Documents sorted by similarity (most similar first)
    results = vectorstore.similarity_search(query, k=k)
    
    logger.info(f"Found {len(results)} relevant chunks")
    
    return results


def reset_vectorstore() -> None:
    
    global _vectorstore
    
    _vectorstore = None
    
    save_path = get_vectorstore_path()
    
    for file in ["index.faiss", "index.pkl"]:
        file_path = save_path / file
        if file_path.exists():
            file_path.unlink()
            logger.info(f"Deleted {file_path}")
    
    logger.info("Vectorstore reset complete")