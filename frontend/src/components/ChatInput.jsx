import { useState } from 'react';

export default function ChatInput({ onSend, isLoading, isDisabled, health }) {
  const [question, setQuestion] = useState('');

  const handleSubmit = () => {
    const trimmed = question.trim();
    if (!trimmed || isLoading || isDisabled) return;
    onSend(trimmed);
    setQuestion('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Build a helpful placeholder based on system state
  const getPlaceholder = () => {
    if (!health) return 'Connecting to backend...';
    if (!health.ollama_connected) return 'Ollama offline — run: ollama serve';
    if (!health.vectorstore_loaded) return 'Upload a PDF first to ask questions...';
    return 'Ask anything about your documents...';
  };

  const canSend = question.trim() && !isLoading && !isDisabled;

  return (
    <div
      style={{
        background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border)',
        padding: '16px 20px'
      }}
    >
      <div
        style={{
          background: 'var(--bg-card)',
          border: `1px solid ${isDisabled ? 'var(--border)' : 'var(--border-light)'}`,
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'flex-end',
          gap: '10px',
          padding: '10px 14px',
          transition: 'border-color 0.2s, box-shadow 0.2s',
        }}
        onFocus={e => {
          if (!isDisabled) {
            e.currentTarget.style.borderColor = 'rgba(212, 168, 83, 0.4)';
            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(212, 168, 83, 0.06)';
          }
        }}
        onBlur={e => {
          e.currentTarget.style.borderColor = isDisabled ? 'var(--border)' : 'var(--border-light)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        <textarea
          value={question}
          onChange={e => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={getPlaceholder()}
          disabled={isDisabled || isLoading}
          rows={1}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            resize: 'none',
            color: isDisabled ? 'var(--text-muted)' : 'var(--text-primary)',
            fontSize: '0.875rem',
            lineHeight: 1.6,
            fontFamily: "'DM Sans', sans-serif",
            cursor: isDisabled ? 'not-allowed' : 'text',
            minHeight: '24px',
            maxHeight: '120px',
            overflow: 'auto',
          }}
          onInput={e => {
            e.target.style.height = 'auto';
            e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
          }}
        />

        {/* Send button */}
        <button
          onClick={handleSubmit}
          disabled={!canSend}
          style={{
            width: '34px',
            height: '34px',
            borderRadius: '8px',
            border: 'none',
            background: canSend
              ? 'linear-gradient(135deg, var(--accent-dim), var(--accent))'
              : 'var(--bg-hover)',
            color: canSend ? '#0e0f11' : 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: canSend ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s',
            flexShrink: 0,
            boxShadow: canSend ? '0 4px 12px rgba(212, 168, 83, 0.25)' : 'none'
          }}
          onMouseEnter={e => { if (canSend) e.currentTarget.style.transform = 'scale(1.05)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
        >
          {isLoading ? (
            <div style={{
              width: '14px', height: '14px',
              border: '2px solid rgba(212,168,83,0.3)',
              borderTopColor: 'var(--accent)',
              borderRadius: '50%'
            }} className="animate-spin" />
          ) : (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          )}
        </button>
      </div>

      {/* Footer hint */}
      <div className="flex items-center justify-between mt-2 px-1">
        <span style={{
          color: 'var(--text-muted)',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.6rem',
          letterSpacing: '0.05em'
        }}>
          ENTER to send · SHIFT+ENTER for new line
        </span>
        <span style={{
          color: 'var(--text-muted)',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.6rem'
        }}>
          llama3.2 · local
        </span>
      </div>
    </div>
  );
}