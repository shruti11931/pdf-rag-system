import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import { sendMessage, checkHealth } from './services/api';

export default function App() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [health, setHealth] = useState(null);
  const [sessionId] = useState(() => uuidv4());
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const status = await checkHealth();
        setHealth(status);
      } catch {
        setHealth({ status: 'unhealthy', ollama_connected: false, vectorstore_loaded: false });
      }
    };
    fetchHealth();
    const interval = setInterval(fetchHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleUploadSuccess = useCallback((result) => {
    setUploadedFiles(prev => {
      const newFiles = result.files_processed.filter(f => !prev.includes(f));
      return [...prev, ...newFiles];
    });
    setHealth(prev => prev ? { ...prev, vectorstore_loaded: true } : prev);
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: `**${result.files_processed.length} document${result.files_processed.length > 1 ? 's' : ''} indexed successfully.**\n\n${result.total_chunks} searchable chunks created from:\n${result.files_processed.map(f => `- ${f}`).join('\n')}\n\nYou may now ask questions about these documents.`,
      sources: [],
      id: Date.now()
    }]);
  }, []);

  const handleSendMessage = useCallback(async (question) => {
    if (!question.trim() || isLoading) return;
    setMessages(prev => [...prev, { role: 'user', content: question, id: Date.now() }]);
    setIsLoading(true);
    try {
      const response = await sendMessage(question, sessionId);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        id: Date.now()
      }]);
    } catch (error) {
      const detail = error.response?.data?.detail || error.message;
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `**Error:** ${detail}`,
        sources: [],
        id: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, sessionId]);

  const handleSessionClear = useCallback(() => {
    setMessages([]);
    setUploadedFiles([]);
    setHealth(prev => prev ? { ...prev, vectorstore_loaded: false } : prev);
  }, []);

  const isChatDisabled = !health?.vectorstore_loaded || !health?.ollama_connected;

  return (
    <div style={{ background: 'var(--bg-primary)' }} className="flex h-screen overflow-hidden relative">
      {/* Background ambient orbs */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />

      {/* Everything sits above orbs */}
      <div className="relative z-10 flex w-full h-full">
        {/* Sidebar */}
        <div className={`flex-shrink-0 transition-all duration-300 ease-in-out ${sidebarOpen ? 'w-72' : 'w-0 overflow-hidden'}`}>
          <Sidebar
            uploadedFiles={uploadedFiles}
            onUploadSuccess={handleUploadSuccess}
            health={health}
            sessionId={sessionId}
            onSessionClear={handleSessionClear}
          />
        </div>

        {/* Main area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <div
            style={{
              background: 'var(--bg-secondary)',
              borderBottom: '1px solid var(--border)'
            }}
            className="flex items-center justify-between px-5 py-3 flex-shrink-0"
          >
            <div className="flex items-center gap-3">
              {/* Sidebar toggle */}
              <button
                onClick={() => setSidebarOpen(o => !o)}
                style={{ color: 'var(--text-secondary)' }}
                className="hover:opacity-70 transition-opacity p-1"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <line x1="3" y1="12" x2="21" y2="12"/>
                  <line x1="3" y1="18" x2="21" y2="18"/>
                </svg>
              </button>

              <div style={{ width: '1px', height: '18px', background: 'var(--border)' }} />

              <div>
                <span
                  style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text-primary)', fontSize: '0.95rem' }}
                  className="font-medium"
                >
                  Document Intelligence
                </span>
                <span style={{ color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.7rem' }} className="ml-3">
                  {messages.filter(m => m.role === 'user').length > 0
                    ? `${messages.filter(m => m.role === 'user').length} queries`
                    : 'ready'}
                </span>
              </div>
            </div>

            {/* Status pills */}
            <div className="flex items-center gap-2">
              <StatusPill label="API" active={health?.status === 'healthy'} />
              <StatusPill label="LLM" active={health?.ollama_connected} />
              <StatusPill label="KB" active={health?.vectorstore_loaded} />
            </div>
          </div>

          {/* Chat */}
          <ChatWindow messages={messages} isLoading={isLoading} />

          {/* Input */}
          <ChatInput
            onSend={handleSendMessage}
            isLoading={isLoading}
            isDisabled={isChatDisabled}
            health={health}
          />
        </div>
      </div>
    </div>
  );
}

function StatusPill({ label, active }) {
  return (
    <div
      style={{
        background: active ? 'rgba(76, 175, 125, 0.1)' : 'rgba(74, 74, 80, 0.3)',
        border: `1px solid ${active ? 'rgba(76, 175, 125, 0.3)' : 'var(--border)'}`,
        color: active ? 'var(--green)' : 'var(--text-muted)',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: '0.65rem',
        letterSpacing: '0.05em'
      }}
      className="px-2 py-0.5 rounded-full flex items-center gap-1.5"
    >
      <div className={`status-dot ${active ? 'active' : 'inactive'}`} style={{ width: '5px', height: '5px' }} />
      {label}
    </div>
  );
}