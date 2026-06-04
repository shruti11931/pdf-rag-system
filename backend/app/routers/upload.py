
from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List
import shutil
import os
from pathlib import Path
import logging

# Import our models (request/response shapes)
from app.models.schemas import UploadResponse

# Import our services
from app.services.pdf_service import load_multiple_pdfs
from app.rag.chunker import create_chunks, get_chunk_stats
from app.rag.vectorstore import add_to_vectorstore, reset_vectorstore
from app.utils.file_utils import is_valid_pdf, sanitize_filename, ensure_directory

logger = logging.getLogger(__name__)


router = APIRouter(prefix="/api", tags=["upload"])


@router.post("/upload", response_model=UploadResponse)
async def upload_pdfs(files: List[UploadFile] = File(...)):
    
    if not files:
        raise HTTPException(status_code=400, detail="No files provided")
    
    upload_dir = ensure_directory(os.getenv("UPLOAD_DIR", "uploads"))
    
    saved_file_paths = []
    processed_files = []
    
    for file in files:
        # Check file type — only allow PDFs
        if not is_valid_pdf(file.filename):
            logger.warning(f"Rejected non-PDF file: {file.filename}")
            raise HTTPException(
                status_code=400,
                detail=f"File '{file.filename}' is not a PDF. Only PDF files are accepted."
            )
        
       
        safe_filename = sanitize_filename(file.filename)
        file_path = upload_dir / safe_filename
        
        
        with open(file_path, "wb") as buffer:
            
            shutil.copyfileobj(file.file, buffer)
        
        logger.info(f"Saved uploaded file: {file_path}")
        saved_file_paths.append(str(file_path))
        processed_files.append(safe_filename)
    
    # ── Step 2: Extract text from all saved PDFs ──────────────────────────────
    try:
        all_documents, file_summary = load_multiple_pdfs(saved_file_paths)
        
        if not all_documents:
            raise HTTPException(
                status_code=400,
                detail="Could not extract any text from the uploaded PDFs. "
                       "Files may be scanned images or password-protected."
            )
        
        logger.info(f"Extracted {len(all_documents)} pages from {len(processed_files)} files")
        
    except HTTPException:
        raise  # Re-raise HTTP exceptions as-is
    except Exception as e:
        logger.error(f"PDF extraction failed: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to process PDFs: {str(e)}")
    
    chunks = create_chunks(all_documents)
    stats = get_chunk_stats(chunks)
    
    logger.info(f"Chunk stats: {stats}")
    
    try:
        vectorstore = add_to_vectorstore(chunks)
        logger.info("Vectorstore updated successfully")
        
    except Exception as e:
        logger.error(f"Vectorstore update failed: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create embeddings: {str(e)}")
    
    return UploadResponse(
        message=f"Successfully processed {len(processed_files)} PDF(s)",
        files_processed=processed_files,
        total_chunks=stats["total_chunks"]
    )


@router.delete("/reset", status_code=200)
async def reset_knowledge_base():
    
    try:
        reset_vectorstore()
        return {"message": "Knowledge base cleared successfully. You can now upload new PDFs."}
    except Exception as e:
        logger.error(f"Reset failed: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to reset: {str(e)}")