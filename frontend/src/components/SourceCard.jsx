import { useState } from 'react';

export default function SourceCard({ source, index }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      style={{
        background: 'rgba(26, 28, 32, 0.8)',
        border: '1px solid var(--border)',
        borderRadius: '8px',
        overflow: 'hidden',
        transition: 'border-color 0.2s'
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-light)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      {/* Header */}
      <div
        style={{ padding: '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        onClick={() => setExpanded(e => !e)}
      >
        {/* Index badge */}
        <span
          style={{
            width: '18px',
            height: '18px',
            borderRadius: '4px',
            background: 'var(--accent-glow)',
            border: '1px solid rgba(212, 168, 83, 0.3)',
            color: 'var(--accent)',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.6rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            fontWeight: 600
          }}
        >
          {index + 1}
        </span>

        {/* File name */}
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" className="flex-shrink-0">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
          <span style={{
            color: 'var(--text-secondary)',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.68rem',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            {source.source}
          </span>
          {source.page && (
            <span style={{
              color: 'var(--text-muted)',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.6rem',
              background: 'var(--bg-primary)',
              padding: '1px 5px',
              borderRadius: '3px',
              border: '1px solid var(--border)',
              flexShrink: 0
            }}>
              p.{source.page}
            </span>
          )}
        </div>

        {/* Expand toggle */}
        <svg
          width="10"
          height="10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--text-muted)"
          strokeWidth="2"
          style={{ flexShrink: 0, transition: 'transform 0.2s', transform: expanded ? 'rotate(180deg)' : 'rotate(0)' }}
        >
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </div>

      {/* Content preview (collapsed: 2 lines, expanded: all) */}
      <div
        style={{
          padding: expanded ? '0 12px 10px' : '0 12px 8px',
          overflow: 'hidden',
          transition: 'all 0.2s'
        }}
      >
        <p style={{
          color: 'var(--text-muted)',
          fontSize: '0.72rem',
          lineHeight: 1.6,
          fontFamily: "'DM Sans', sans-serif",
          display: '-webkit-box',
          WebkitBoxOrient: 'vertical',
          WebkitLineClamp: expanded ? 'unset' : 2,
          overflow: 'hidden'
        }}>
          {source.content}
        </p>
      </div>
    </div>
  );
}