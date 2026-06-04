# 📄 PDF RAG System — Document Intelligence

> A production-quality **Retrieval-Augmented Generation (RAG)** system that lets you upload PDF documents and ask questions about them using a fully local LLM. No API keys. No cloud. No costs. Complete privacy.

![Tech Stack](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?style=flat&logo=react&logoColor=black)
![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?style=flat&logo=langchain&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-black?style=flat)
![FAISS](https://img.shields.io/badge/FAISS-0467DF?style=flat)
![License](https://img.shields.io/badge/license-MIT-green?style=flat)

---

## ✨ Features

- 📁 **Multi-PDF Upload** — Drag and drop one or multiple PDFs at once
- 🔍 **Semantic Search** — Finds relevant content by meaning, not just keywords
- 🤖 **Local LLM** — Powered by Llama 3.2 via Ollama, fully offline
- 📌 **Source Citations** — Every answer shows exactly which PDF chunk it came from
- 💬 **Chat History** — Multi-turn conversations with memory
- 🎨 **Premium Dark UI** — Editorial design with animated ambient effects
- 🔒 **100% Private** — Nothing leaves your machine

---

## 🏗️ Architecture

```
PDF Upload
    ↓
Text Extraction (PyPDF)
    ↓
Chunking (RecursiveCharacterTextSplitter — 500 chars, 50 overlap)
    ↓
Embedding Generation (BAAI/bge-small-en-v1.5 → 384-dim vectors)
    ↓
Vector Storage (FAISS index saved to disk)
    ↓
[User asks a question]
    ↓
Question Embedding (same model)
    ↓
Similarity Search (FAISS top-k cosine similarity)
    ↓
Prompt Construction (retrieved chunks + question)
    ↓
Llama 3.2 via Ollama (local inference)
    ↓
Answer + Source Citations
```

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 19 + Vite + Tailwind CSS | UI and user interaction |
| **Backend** | FastAPI + Python | REST API server |
| **RAG Framework** | LangChain | Pipeline orchestration |
| **Vector Database** | FAISS (CPU) | Embedding storage and search |
| **Embeddings** | BAAI/bge-small-en-v1.5 | Text → 384-dim vectors |
| **LLM** | Llama 3.2 via Ollama | Answer generation |
| **PDF Processing** | PyPDF | Text extraction |

---

## 📁 Project Structure

```
pdf-rag-system/
│
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── routers/
│   │   │   ├── upload.py        # PDF upload endpoint
│   │   │   └── chat.py          # Q&A + health endpoints
│   │   ├── services/
│   │   │   └── pdf_service.py   # PDF loading and text extraction
│   │   ├── rag/
│   │   │   ├── chunker.py       # Text splitting into chunks
│   │   │   ├── embedder.py      # HuggingFace embedding model
│   │   │   ├── vectorstore.py   # FAISS operations
│   │   │   └── chain.py         # LangChain RAG pipeline
│   │   ├── utils/
│   │   │   └── file_utils.py    # File validation helpers
│   │   └── models/
│   │       └── schemas.py       # Pydantic request/response models
│   ├── uploads/                 # Uploaded PDFs stored here
│   ├── vectorstore/             # FAISS index files
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatWindow.jsx   # Message display
│   │   │   ├── ChatInput.jsx    # Question input bar
│   │   │   ├── FileUpload.jsx   # Drag-and-drop uploader
│   │   │   ├── SourceCard.jsx   # Source citation cards
│   │   │   └── Sidebar.jsx      # File list + system status
│   │   ├── services/
│   │   │   └── api.js           # Axios API calls
│   │   └── App.jsx
│   └── package.json
│
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- [Ollama](https://ollama.com/download) installed

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/pdf-rag-system.git
cd pdf-rag-system
```

### 2. Install and Start Ollama + Llama 3.2

```bash
# Download from https://ollama.com/download then:
ollama pull llama3.2

# Start Ollama server
set OLLAMA_KEEP_ALIVE=-1   # Windows
# export OLLAMA_KEEP_ALIVE=-1  # macOS/Linux
ollama serve
```

### 3. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

> First startup downloads the embedding model (~130MB). This is a one-time process.

### 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 5. Open the App

```
http://localhost:5173
```

---

## 🖥️ Running the Project (Every Time)

Open **3 terminals** and run one command in each:

| Terminal | Command |
|---|---|
| Terminal 1 | `cd backend && venv\Scripts\activate && uvicorn app.main:app --reload --port 8000` |
| Terminal 2 | `set OLLAMA_KEEP_ALIVE=-1 && ollama serve` |
| Terminal 3 | `cd frontend && npm run dev` |

---

## 🧪 API Reference

### Health Check
```http
GET /api/health
```
```json
{
  "status": "healthy",
  "ollama_connected": true,
  "vectorstore_loaded": true
}
```

### Upload PDFs
```http
POST /api/upload
Content-Type: multipart/form-data

files: [file1.pdf, file2.pdf]
```
```json
{
  "message": "Successfully processed 2 PDF(s)",
  "files_processed": ["doc1.pdf", "doc2.pdf"],
  "total_chunks": 142
}
```

### Ask a Question
```http
POST /api/chat
Content-Type: application/json

{
  "question": "What are the main conclusions?",
  "session_id": "abc123",
  "k": 4
}
```
```json
{
  "answer": "The main conclusions are...",
  "sources": [
    { "content": "...", "source": "doc1.pdf", "page": 5 }
  ],
  "session_id": "abc123"
}
```

### Clear Knowledge Base
```http
DELETE /api/reset
```

---

## 🐛 Troubleshooting

| Error | Cause | Fix |
|---|---|---|
| `Connection refused :11434` | Ollama not running | Run `ollama serve` |
| `model 'llama3.2' not found` | Model not downloaded | Run `ollama pull llama3.2` |
| CORS error in browser | Backend not running | Start uvicorn on port 8000 |
| `No module named 'langchain'` | Wrong Python env | Activate venv first |
| Slow first response | Embedding model loading | Wait ~10s, cached after that |
| Empty/wrong answers | Question not about PDF content | Ask questions relevant to uploaded docs |
| Port 11434 already in use | Ollama running in background | `taskkill /F /IM ollama.exe` then restart |

---

## 📸 Screenshots

> Upload PDFs via drag-and-drop, ask questions, get answers with source citations — all running locally.

---

## 🧠 How RAG Works

**The Problem:** LLMs are trained on general data and don't know your documents.

**The Solution:** RAG (Retrieval-Augmented Generation) bridges this gap:

1. **Chunking** — Splits your PDFs into ~500 character pieces with 50 character overlap
2. **Embedding** — Converts each chunk to a 384-dimensional vector using BAAI/bge-small-en-v1.5
3. **Indexing** — Stores vectors in FAISS for millisecond-speed similarity search
4. **Retrieval** — When you ask a question, finds the top-4 most semantically similar chunks
5. **Generation** — Passes retrieved chunks + your question to Llama 3.2 as context
6. **Citation** — Returns the answer AND the exact source chunks used

This means answers are **grounded in your documents**, not hallucinated from training data.

---

## 🚀 Deployment

### Docker (Coming Soon)
```bash
docker-compose up
```

### Manual Production Build
```bash
# Build frontend
cd frontend && npm run build

# Serve with backend
# Copy dist/ to backend/static/
# FastAPI serves static files from /static
```

---

## 📝 Environment Variables

Create `backend/.env`:

```env
UPLOAD_DIR=uploads
VECTORSTORE_DIR=vectorstore
OLLAMA_BASE_URL=http://localhost:11434
LLM_MODEL=llama3.2
EMBEDDING_MODEL=BAAI/bge-small-en-v1.5
CHUNK_SIZE=500
CHUNK_OVERLAP=50
RETRIEVAL_K=4
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 👤 Author

**Shruti**
- GitHub: [@shruti_jadhav](https://github.com/shruti11931)
- LinkedIn: [Shruti jadhav](www.linkedin.com/in/shruti-jadhav-832659360)

---

## ⭐ If this project helped you, please give it a star!

---

*Built with ❤️ using FastAPI, React, LangChain, FAISS, and Llama 3.2*