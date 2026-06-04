// src/services/api.js

// Why axios?
// Axios is a promise-based HTTP client.
// Better than fetch() because:
// - Automatic JSON parsing (no .json() needed)
// - Better error handling (throws on 4xx/5xx by default)
// - Request/response interceptors
// - Timeout support
import axios from 'axios';

// Why a base URL?
// All our API calls go to the same server.
// Defining it once means we change it in one place for deployment.
// In production, this would be your server's URL.
const API_BASE_URL = 'http://localhost:8000';

// Create an axios instance with default configuration
// Why instance instead of raw axios?
// We can add interceptors, set defaults, and configure timeouts
// that apply to ALL requests made through this instance.
const api = axios.create({
  baseURL: API_BASE_URL,
  // 5 minute timeout for PDF upload + embedding (can be slow for large PDFs)
  timeout: 300000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// ─── API Functions ────────────────────────────────────────────────────────────

/**
 * uploadPDFs - Uploads one or more PDF files to the backend
 * 
 * Why FormData?
 * File uploads use multipart/form-data encoding, not JSON.
 * FormData handles this format for us.
 * 
 * Why onUploadProgress?
 * Large PDFs can take time to upload. The progress callback
 * lets us show a progress bar in the UI.
 * 
 * Input:  FileList or File[] from <input type="file">
 * Output: { message, files_processed, total_chunks }
 */
export const uploadPDFs = async (files, onUploadProgress) => {
  // Create FormData and append each file
  const formData = new FormData();
  
  // files might be a FileList (from input) or array
  Array.from(files).forEach(file => {
    // 'files' matches the parameter name in FastAPI: files: List[UploadFile] = File(...)
    formData.append('files', file);
  });
  
  const response = await api.post('/api/upload', formData, {
    // Override Content-Type for multipart upload
    // axios sets the boundary automatically when we pass FormData
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    // Progress callback for upload progress bar
    onUploadProgress: (progressEvent) => {
      if (onUploadProgress && progressEvent.total) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onUploadProgress(percentCompleted);
      }
    },
  });
  
  return response.data;
};

/**
 * sendMessage - Sends a question to the RAG Q&A endpoint
 * 
 * Input:  { question, sessionId, k }
 * Output: { answer, sources, session_id }
 */
export const sendMessage = async (question, sessionId = 'default', k = 4) => {
  const response = await api.post('/api/chat', {
    question,
    session_id: sessionId,
    k,
  });
  
  return response.data;
};

/**
 * checkHealth - Checks backend health status
 * 
 * Used on startup to show appropriate UI state:
 * - Is backend running?
 * - Is Ollama connected?
 * - Are documents loaded?
 * 
 * Output: { status, ollama_connected, vectorstore_loaded }
 */
export const checkHealth = async () => {
  const response = await api.get('/api/health', { timeout: 5000 });
  return response.data;
};

/**
 * resetKnowledgeBase - Clears all uploaded documents
 * 
 * Output: { message }
 */
export const resetKnowledgeBase = async () => {
  const response = await api.delete('/api/reset');
  return response.data;
};

/**
 * clearSession - Clears chat history for a session
 * 
 * Input:  sessionId string
 * Output: { message }
 */
export const clearSession = async (sessionId) => {
  const response = await api.delete(`/api/session/${sessionId}`);
  return response.data;
};

export default api;