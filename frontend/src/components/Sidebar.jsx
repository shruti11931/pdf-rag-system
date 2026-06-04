import { useState } from 'react';
import FileUpload from './FileUpload';
import { resetKnowledgeBase, clearSession } from '../services/api';

export default function Sidebar({ uploadedFiles, onUploadSuccess, health, sessionId, onSessionClear }) {
  const [isResetting, setIsResetting] = useState(false);

  const handleReset = async () => {
    if (!confirm('Clear all indexed documents? This cannot be undone.')) return;
    setIsResetting(true);
    try {
      await resetKnowledgeBase();
      await clearSession(sessionId);
      onSessionClear();
    } catch (error) {
      alert('Reset failed: ' + (error.response?.data?.detail || error.message));
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div
      style={{
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)',
        fontFamily: "'DM Sans', sans-serif"
      }}
      className="flex flex-col h-full w-72"
    >
      {/* Logo / Brand */}
      <div style={{ borderBottom: '1px solid var(--border)' }} className="px-5 py-5">
        <div className="flex items-center gap-3">
          {/* Icon */}
          <div
            style={{
              background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-dim) 100%)',
              boxShadow: '0 0 20px rgba(212, 168, 83, 0.25)'
            }}
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
          </div>
          <div>
            <h1
              style={{
                fontFamily: "'Playfair Display', serif",
                color: 'var(--text-primary)',
                fontSize: '1rem',
                lineHeight: 1.2
              }}
              className="font-medium"
            >
              PDF RAG
            </h1>
            <p style={{ color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', letterSpacing: '0.08em' }}>
              LLAMA 3.2 · LOCAL
            </p>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div style={{ borderBottom: '1px solid var(--border)' }} className="px-5 py-4">
        <p style={{ color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', letterSpacing: '0.1em' }} className="mb-3">
          SYSTEM STATUS
        </p>
        <div className="space-y-2.5">
          <StatusRow label="Backend API" active={health?.status === 'healthy'} />
          <StatusRow label="Ollama / Llama 3.2" active={health?.ollama_connected} />
          <StatusRow label="Knowledge Base" active={health?.vectorstore_loaded} />
        </div>

        {/* Warning if Ollama is down */}
        {health && !health.ollama_connected && (
          <div
            style={{
              background: 'rgba(212, 168, 83, 0.08)',
              border: '1px solid rgba(212, 168, 83, 0.2)',
              color: 'var(--accent)'
            }}
            className="mt-3 px-3 py-2 rounded-lg"
          >
            <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem' }}>
              Run <code style={{ background: 'rgba(212,168,83,0.15)', padding: '1px 4px', borderRadius: '3px' }}>ollama serve</code>
            </p>
          </div>
        )}
      </div>

      {/* Upload */}
      <div style={{ borderBottom: '1px solid var(--border)' }} className="px-5 py-4">
        <p style={{ color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', letterSpacing: '0.1em' }} className="mb-3">
          UPLOAD DOCUMENTS
        </p>
        <FileUpload onUploadSuccess={onUploadSuccess} />
      </div>

      {/* File list */}
      {uploadedFiles.length > 0 && (
        <div className="px-5 py-4 flex-1 overflow-y-auto">
          <p style={{ color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', letterSpacing: '0.1em' }} className="mb-3">
            INDEXED — {uploadedFiles.length} FILE{uploadedFiles.length > 1 ? 'S' : ''}
          </p>
          <div className="space-y-1.5">
            {uploadedFiles.map((file, i) => (
              <div
                key={i}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-secondary)'
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg animate-fade-in"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" className="flex-shrink-0">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                <span style={{ fontSize: '0.75rem', fontFamily: "'JetBrains Mono', monospace" }} className="truncate">
                  {file}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Reset */}
      <div style={{ borderTop: '1px solid var(--border)' }} className="px-5 py-4">
        <button
          onClick={handleReset}
          disabled={isResetting || uploadedFiles.length === 0}
          style={{
            color: uploadedFiles.length === 0 ? 'var(--text-muted)' : 'var(--red)',
            border: `1px solid ${uploadedFiles.length === 0 ? 'var(--border)' : 'rgba(224, 82, 82, 0.3)'}`,
            background: 'transparent',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.7rem',
            letterSpacing: '0.05em',
            cursor: uploadedFiles.length === 0 ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s'
          }}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg"
          onMouseEnter={e => { if (uploadedFiles.length > 0) e.target.style.background = 'rgba(224,82,82,0.08)'; }}
          onMouseLeave={e => { e.target.style.background = 'transparent'; }}
        >
          {isResetting ? (
            <div style={{ width: '12px', height: '12px', border: '1.5px solid var(--red)', borderTopColor: 'transparent', borderRadius: '50%' }} className="animate-spin" />
          ) : (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14H6L5 6"/>
              <path d="M10 11v6M14 11v6"/>
              <path d="M9 6V4h6v2"/>
            </svg>
          )}
          CLEAR KNOWLEDGE BASE
        </button>
      </div>
    </div>
  );
}

function StatusRow({ label, active }) {
  return (
    <div className="flex items-center justify-between">
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{label}</span>
      <div className="flex items-center gap-1.5">
        <div className={`status-dot ${active ? 'active' : 'inactive'}`} />
        <span style={{
          color: active ? 'var(--green)' : 'var(--text-muted)',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.65rem'
        }}>
          {active ? 'online' : 'offline'}
        </span>
      </div>
    </div>
  );
}