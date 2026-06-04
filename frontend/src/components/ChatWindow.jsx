import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import SourceCard from './SourceCard';

export default function ChatWindow({ messages, isLoading }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Empty state
  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 chat-scroll">
        <div className="text-center max-w-sm">
          {/* Big decorative icon */}
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '20px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>

          <h2 style={{
            fontFamily: "'Playfair Display', serif",
            color: 'var(--text-primary)',
            fontSize: '1.4rem',
            marginBottom: '8px',
            fontWeight: 500
          }}>
            Ask your documents
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.6 }}>
            Upload a PDF from the sidebar, then ask anything.<br />
            Answers are grounded in your documents with citations.
          </p>

          {/* Sample prompts */}
          <div className="mt-6 space-y-2">
            {[
              'Summarize the key points',
              'What are the main conclusions?',
              'Explain the methodology used',
            ].map((prompt, i) => (
              <div
                key={i}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  color: 'var(--text-muted)',
                  fontSize: '0.8rem',
                  fontStyle: 'italic',
                  textAlign: 'left'
                }}
              >
                "{prompt}"
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 chat-scroll p-5 space-y-5" style={{ background: 'var(--bg-primary)' }}>
      {messages.map((msg, idx) => (
        <div
          key={msg.id || idx}
          className="message-enter"
          style={{ animationDelay: `${Math.min(idx * 0.05, 0.3)}s` }}
        >
          {msg.role === 'user' ? (
            <UserMessage content={msg.content} />
          ) : (
            <AssistantMessage content={msg.content} sources={msg.sources} />
          )}
        </div>
      ))}

      {/* Typing indicator */}
      {isLoading && (
        <div className="animate-fade-in flex items-start gap-3">
          <AssistantAvatar />
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: '0 12px 12px 12px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
          >
            <div className="flex gap-1.5">
              <div className="typing-dot" />
              <div className="typing-dot" />
              <div className="typing-dot" />
            </div>
            <span style={{ color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem' }}>
              reasoning
            </span>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}

function UserMessage({ content }) {
  return (
    <div className="flex justify-end items-end gap-2.5">
      <div style={{ maxWidth: '70%' }}>
        <div
          style={{
            background: 'linear-gradient(135deg, var(--accent-dim) 0%, var(--accent) 100%)',
            borderRadius: '12px 12px 2px 12px',
            padding: '10px 16px',
            color: '#0e0f11',
            fontSize: '0.875rem',
            fontWeight: 500,
            lineHeight: 1.6,
            boxShadow: '0 4px 20px rgba(212, 168, 83, 0.2)'
          }}
        >
          {content}
        </div>
      </div>
      {/* User avatar */}
      <div
        style={{
          width: '30px',
          height: '30px',
          borderRadius: '50%',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
      </div>
    </div>
  );
}

function AssistantMessage({ content, sources }) {
  return (
    <div className="flex items-start gap-3">
      <AssistantAvatar />
      <div style={{ maxWidth: '80%' }}>
        {/* Answer bubble */}
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '0 12px 12px 12px',
            padding: '14px 18px',
          }}
        >
          <div className="prose-dark">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        </div>

        {/* Sources */}
        {/* {sources && sources.length > 0 && (
          <div className="mt-3">
            <p style={{
              color: 'var(--text-muted)',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.62rem',
              letterSpacing: '0.08em',
              marginBottom: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
              </svg>
              SOURCES · {sources.length}
            </p>
            <div className="space-y-2">
              {sources.map((src, i) => (
                <SourceCard key={i} source={src} index={i} />
              ))}
            </div>
          </div>
        )} */}
      </div>
    </div>
  );
}

function AssistantAvatar() {
  return (
    <div
      style={{
        width: '30px',
        height: '30px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, var(--accent-dim), var(--accent))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 0 12px rgba(212, 168, 83, 0.2)'
      }}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0e0f11" strokeWidth="2.5">
        <circle cx="12" cy="12" r="3"/>
        <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
      </svg>
    </div>
  );
}