# app/routers/chat.py

from fastapi import APIRouter, HTTPException
import logging
import requests
import os

from app.models.schemas import QuestionRequest, ChatResponse, SourceDocument, HealthResponse
from app.rag.chain import answer_question, clear_session
from app.rag.vectorstore import load_vectorstore

logger = logging.getLogger(__name__)

# Chat-related endpoints under /api prefix
router = APIRouter(prefix="/api", tags=["chat"])


@router.post("/chat", response_model=ChatResponse)
async def chat(request: QuestionRequest):
   
    # Validate question
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")
    
    logger.info(f"Chat request - Session: {request.session_id}, Q: {request.question[:50]}")
    
    try:
        # Call the RAG chain
        answer, source_docs = answer_question(
            question=request.question,
            session_id=request.session_id,
            k=request.k
        )
        
        # Convert LangChain Document objects to our Pydantic SourceDocument schema
        # This is necessary because we can't return raw LangChain objects as JSON
        sources = []
        for doc in source_docs:
            sources.append(SourceDocument(
                content=doc.page_content,
                # metadata["source"] contains the file path — extract just the filename
                source=doc.metadata.get("source", "Unknown").split("/")[-1].split("\\")[-1],
                # metadata["page"] is the page number (0-indexed from PyPDF)
                # Add 1 to make it 1-indexed (more user-friendly)
                page=doc.metadata.get("page", 0) + 1 if "page" in doc.metadata else None
            ))
        
        return ChatResponse(
            answer=answer,
            sources=sources,
            session_id=request.session_id
        )
        
    except ValueError as e:
        # Raised when no vectorstore exists (no PDFs uploaded)
        raise HTTPException(status_code=400, detail=str(e))
        
    except Exception as e:
        error_msg = str(e)
        
        # Provide helpful error messages for common failures
        if "connection refused" in error_msg.lower() or "ollama" in error_msg.lower():
            raise HTTPException(
                status_code=503,
                detail="Cannot connect to Ollama. Please ensure Ollama is running "
                       "(run 'ollama serve' in your terminal)."
            )
        
        logger.error(f"Chat error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Error generating answer: {str(e)}")


@router.delete("/session/{session_id}")
async def clear_chat_session(session_id: str):
    
    clear_session(session_id)
    return {"message": f"Session {session_id} cleared successfully"}


@router.get("/health", response_model=HealthResponse)
async def health_check():
    
    # Check Ollama connectivity
    ollama_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    ollama_connected = False
    
    try:
        # Ollama exposes a /api/tags endpoint to list installed models
        response = requests.get(f"{ollama_url}/api/tags", timeout=3)
        ollama_connected = response.status_code == 200
    except Exception:
        ollama_connected = False
    
    # Check if vectorstore has data
    vectorstore = load_vectorstore()
    vectorstore_loaded = vectorstore is not None
    
    return HealthResponse(
        status="healthy",
        ollama_connected=ollama_connected,
        vectorstore_loaded=vectorstore_loaded
    )