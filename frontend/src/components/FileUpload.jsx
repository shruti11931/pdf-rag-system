import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { uploadPDFs } from '../services/api';

export default function FileUpload({ onUploadSuccess }) {
  const [state, setState] = useState('idle'); // idle | uploading | processing | success | error
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [info, setInfo] = useState(null);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (!acceptedFiles.length) return;
    setState('uploading');
    setProgress(0);
    setError('');

    try {
      const result = await uploadPDFs(acceptedFiles, (pct) => {
        setProgress(pct);
        if (pct === 100) setState('processing');
      });
      setInfo(result);
      setState('success');
      if (onUploadSuccess) onUploadSuccess(result);
    } catch (err) {
      setState('error');
      setError(err.response?.data?.detail || 'Upload failed. Please try again.');
    }
  }, [onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    disabled: state === 'uploading' || state === 'processing',
    multiple: true,
  });

  return (
    <div className="w-full">
      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={`upload-zone ${isDragActive ? 'drag-active' : ''}`}
        style={{
          borderRadius: '10px',
          padding: '20px 16px',
          textAlign: 'center',
          cursor: state === 'uploading' || state === 'processing' ? 'not-allowed' : 'pointer',
          transition: 'all 0.25s ease',
        }}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center gap-2">
          {/* Icon */}
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              background: isDragActive ? 'var(--accent-glow)' : 'var(--bg-card)',
              border: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke={isDragActive ? 'var(--accent)' : 'var(--text-muted)'} strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
          </div>

          {isDragActive ? (
            <p style={{ color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 500 }}>
              Drop to index
            </p>
          ) : (
            <>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                Drop PDFs or{' '}
                <span style={{ color: 'var(--accent)', textDecoration: 'underline' }}>browse</span>
              </p>
              <p style={{ color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem' }}>
                Multiple files supported
              </p>
            </>
          )}
        </div>
      </div>

      {/* Upload Progress */}
      {state === 'uploading' && (
        <div className="mt-3 animate-fade-in">
          <div className="flex justify-between mb-1.5">
            <span style={{ color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem' }}>
              uploading
            </span>
            <span style={{ color: 'var(--accent)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem' }}>
              {progress}%
            </span>
          </div>
          <div style={{ background: 'var(--bg-card)', borderRadius: '2px', height: '2px', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${progress}%`,
                background: 'linear-gradient(90deg, var(--accent-dim), var(--accent))',
                transition: 'width 0.3s ease',
                borderRadius: '2px'
              }}
            />
          </div>
        </div>
      )}

      {/* Processing */}
      {state === 'processing' && (
        <div className="mt-3 animate-fade-in">
          <div
            style={{
              background: 'rgba(212, 168, 83, 0.06)',
              border: '1px solid rgba(212, 168, 83, 0.2)',
              borderRadius: '8px',
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <div style={{
              width: '14px', height: '14px',
              border: '1.5px solid var(--accent)',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              flexShrink: 0
            }} className="animate-spin" />
            <div>
              <p style={{ color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 500 }}>Indexing documents</p>
              <p style={{ color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.65rem', marginTop: '2px' }}>
                chunking → embedding → storing
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Success */}
      {state === 'success' && info && (
        <div className="mt-3 animate-fade-in">
          <div
            style={{
              background: 'rgba(76, 175, 125, 0.06)',
              border: '1px solid rgba(76, 175, 125, 0.25)',
              borderRadius: '8px',
              padding: '10px 12px'
            }}
          >
            <div className="flex items-start gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" className="flex-shrink-0 mt-0.5">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <div>
                <p style={{ color: 'var(--green)', fontSize: '0.75rem', fontWeight: 500 }}>
                  {info.total_chunks} chunks indexed
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {info.files_processed.map(f => (
                    <span key={f} style={{
                      background: 'rgba(76,175,125,0.1)',
                      color: 'var(--green)',
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '0.62rem',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: '1px solid rgba(76,175,125,0.2)'
                    }}>
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {state === 'error' && (
        <div className="mt-3 animate-fade-in">
          <div
            style={{
              background: 'rgba(224, 82, 82, 0.06)',
              border: '1px solid rgba(224, 82, 82, 0.25)',
              borderRadius: '8px',
              padding: '10px 12px'
            }}
          >
            <p style={{ color: 'var(--red)', fontSize: '0.75rem' }}>{error}</p>
            <button
              onClick={() => setState('idle')}
              style={{ color: 'var(--red)', fontSize: '0.7rem', textDecoration: 'underline', marginTop: '6px', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              Try again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}