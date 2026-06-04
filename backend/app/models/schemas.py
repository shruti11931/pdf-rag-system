# app/models/schemas.py

# Why Pydantic BaseModel?
# FastAPI uses Pydantic to validate request bodies and serialize responses.
# If a user sends wrong data types, Pydantic catches it before it reaches our logic.
from pydantic import BaseModel
from typing import List, Optional


# ─── Request Models (what the frontend sends TO us) ──────────────────────────

class QuestionRequest(BaseModel):
    """
    Why this model exists:
    When the user asks a question in the chat, the React frontend sends
    a POST request with a JSON body. This model defines what that body looks like.
    
    Fields:
    - question: The user's question string (required)
    - session_id: Identifies the chat session for history tracking (optional)
    - k: How many document chunks to retrieve (optional, defaults to env var)
    """
    question: str
    session_id: Optional[str] = "default"
    k: Optional[int] = None


# ─── Response Models (what we send BACK to the frontend) ──────────────────────

class SourceDocument(BaseModel):
    """
    Why this model exists:
    When we answer a question, we want to tell the user WHICH part of
    WHICH PDF file the answer came from. This builds trust and allows
    fact-checking. Each retrieved chunk becomes a SourceDocument.
    
    Fields:
    - content: The actual text of the retrieved chunk
    - source: The filename of the PDF this chunk came from
    - page: The page number in the PDF (if available)
    """
    content: str
    source: str
    page: Optional[int] = None


class ChatResponse(BaseModel):
    """
    Why this model exists:
    This is the complete response we send back after answering a question.
    
    Fields:
    - answer: The LLM-generated answer text
    - sources: List of document chunks used to generate the answer
    - session_id: Echoed back so the frontend knows which session this belongs to
    """
    answer: str
    sources: List[SourceDocument]
    session_id: str


class UploadResponse(BaseModel):
    """
    Why this model exists:
    After a PDF is uploaded and processed, we tell the frontend
    how many chunks were created and stored in FAISS.
    
    Fields:
    - message: Human-readable success/error message
    - files_processed: List of filenames that were successfully processed
    - total_chunks: Total chunks added to the vector store
    """
    message: str
    files_processed: List[str]
    total_chunks: int


class HealthResponse(BaseModel):
    """
    Why this model exists:
    A /health endpoint lets frontend (and DevOps tools) check if
    the backend is running. Simple but critical for production.
    """
    status: str
    ollama_connected: bool
    vectorstore_loaded: bool