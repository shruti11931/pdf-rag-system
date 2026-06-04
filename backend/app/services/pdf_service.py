
from langchain_community.document_loaders import PyPDFLoader


from typing import List, Tuple


from pathlib import Path

import logging

logger = logging.getLogger(__name__)


def load_pdf(file_path: str) -> List:
    
    if not Path(file_path).exists():
        raise FileNotFoundError(f"PDF file not found: {file_path}")
    
    logger.info(f"Loading PDF: {file_path}")
    
    
    loader = PyPDFLoader(file_path)
    
    
    documents = loader.load()
    
    logger.info(f"Loaded {len(documents)} pages from {file_path}")
    
    
    non_empty_docs = [doc for doc in documents if doc.page_content.strip()]
    
    logger.info(f"Non-empty pages after filtering: {len(non_empty_docs)}")
    
    return non_empty_docs


def load_multiple_pdfs(file_paths: List[str]) -> Tuple[List, dict]:
    
    all_documents = []
    file_summary = {}
    
    for file_path in file_paths:
        try:
            docs = load_pdf(file_path)
            all_documents.extend(docs)
            
            filename = Path(file_path).name
            file_summary[filename] = len(docs)
            
        except FileNotFoundError as e:
            logger.error(f"File not found: {e}")
            filename = Path(file_path).name
            file_summary[filename] = 0
            
        except Exception as e:
            logger.error(f"Failed to load {file_path}: {e}")
            filename = Path(file_path).name
            file_summary[filename] = 0
    
    logger.info(f"Total documents loaded: {len(all_documents)}")
    return all_documents, file_summary