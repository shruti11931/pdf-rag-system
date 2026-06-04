
from langchain.text_splitter import RecursiveCharacterTextSplitter


from typing import List


from langchain_core.documents import Document
import logging
import os

logger = logging.getLogger(__name__)


def create_chunks(documents: List[Document]) -> List[Document]:
   
    chunk_size = int(os.getenv("CHUNK_SIZE", 500))
    chunk_overlap = int(os.getenv("CHUNK_OVERLAP", 50))
    
    logger.info(f"Creating chunks: size={chunk_size}, overlap={chunk_overlap}")
    
  
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=len,
       
        separators=["\n\n", "\n", " ", ""]
    )
    
    
    chunks = text_splitter.split_documents(documents)
    
    logger.info(f"Created {len(chunks)} chunks from {len(documents)} pages")
    
    if chunks:
        logger.debug(f"Sample chunk: {chunks[0].page_content[:100]}...")
    
    return chunks


def get_chunk_stats(chunks: List[Document]) -> dict:
 
    if not chunks:
        return {"total_chunks": 0, "avg_chunk_size": 0, "min_chunk_size": 0, "max_chunk_size": 0}
    
    sizes = [len(chunk.page_content) for chunk in chunks]
    
    return {
        "total_chunks": len(chunks),
        "avg_chunk_size": sum(sizes) // len(sizes),
        "min_chunk_size": min(sizes),
        "max_chunk_size": max(sizes)
    }