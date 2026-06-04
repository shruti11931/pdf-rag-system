
from fastapi import FastAPI


from fastapi.middleware.cors import CORSMiddleware


from fastapi.staticfiles import StaticFiles


from dotenv import load_dotenv

import logging
import os
from pathlib import Path

# Import our routers
from app.routers import upload, chat
from app.utils.file_utils import ensure_directory


load_dotenv()


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="PDF RAG System",
    description="Upload PDFs and ask questions using RAG + Llama 3.2",
    version="1.0.0",
    # Docs available at /docs (Swagger UI) and /redoc (ReDoc)
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],        # Allow all origins (dev mode — restrict in production)
    allow_credentials=True,     # Allow cookies and auth headers
    allow_methods=["*"],        # Allow GET, POST, DELETE, etc.
    allow_headers=["*"],        # Allow Content-Type, Authorization, etc.
)


app.include_router(upload.router)
app.include_router(chat.router)

@app.on_event("startup")
async def startup_event():
    
    logger.info("Starting PDF RAG System...")
    
    # Create required directories
    ensure_directory(os.getenv("UPLOAD_DIR", "uploads"))
    ensure_directory(os.getenv("VECTORSTORE_DIR", "vectorstore"))
    
    
    try:
        from app.rag.embedder import get_embeddings
        get_embeddings()  # This loads and caches the model
        logger.info("Embedding model pre-loaded successfully")
    except Exception as e:
        logger.warning(f"Could not pre-load embedding model: {e}")
    
    # Try to load existing vectorstore
    try:
        from app.rag.vectorstore import load_vectorstore
        vs = load_vectorstore()
        if vs:
            logger.info("Existing vectorstore loaded from disk")
        else:
            logger.info("No existing vectorstore — waiting for PDF uploads")
    except Exception as e:
        logger.warning(f"Could not load vectorstore: {e}")
    
    logger.info("PDF RAG System started successfully!")
    logger.info("API Documentation: http://localhost:8000/docs")


@app.get("/")
async def root():
    
    return {
        "message": "PDF RAG System API is running",
        "docs": "/docs",
        "health": "/api/health"
    }