import { useState, useRef, useEffect } from 'react';
import { sendMessage, resetChat } from '../api/geminiService';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Quick-suggestion chips per page
const PAGE_SUGGESTIONS = {
  '/login':            ['How do I log in?', 'Show demo credentials', 'What departments exist?'],
  '/register':         ['How to register?', 'What departments can I choose?', 'What happens after I register?'],
  '/dashboard':        ['How does this app work?', 'What is the full workflow?', 'What can my department do?'],
  '/bom':              ['How do I add a BOM item?', 'What is BOM / MRP?', 'What fields are required?'],
  '/stock':            ['How does stock matching work?', 'What is shortfall?', 'How do I update stock?'],
  '/purchase-plan':    ['How do I create a purchase plan?', 'When should I raise a plan?', 'What is a supplier?'],
  '/purchase-request': ['How do I raise a PR?', 'What happens after I raise a PR?', 'Can I raise multiple PRs?'],
  '/approval':         ['How do I approve a request?', 'Can I add remarks before deciding?', 'What does Reject mean?'],
  '/status':           ['What does the status page show?', 'Why do I see different data?'],
  '/reports':          ['What is the Pipeline report?', 'What does the Finance tab show?', 'What is Requirement 10?'],
  default:             ['How does this app work?', 'Show demo login credentials', 'What is the full workflow?'],
};

function formatText(text) {
  // Convert **bold**, *italic*, bullet lists, numbered lists, and line breaks
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^(\d+)\.\s+/gm, '<span class="chat-num">$1.</span> ')
    .replace(/^[-•]\s+/gm, '<span class="chat-bullet">›</span> ')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br/>');
}

export default function Chatbot() {
  const { user }   = useAuth();
  const location   = useLocation();
  const [open, setOpen]       = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: '👋 Hi! I\'m your PRS Assistant. I can help you navigate this application, explain any feature, or walk you through the workflow step by step.\n\nWhat would you like to know?' }
  ]);
  const [input,    setInput]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [minimised, setMinimised] = useState(false);
  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);

  const suggestions = PAGE_SUGGESTIONS[location.pathname] || PAGE_SUGGESTIONS.default;

  // Scroll to latest message
  useEffect(() => {
    if (open && !minimised) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, minimised]);

  // Focus input when opened
  useEffect(() => {
    if (open && !minimised) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open, minimised]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: msg }]);
    setLoading(true);
    try {
      // sendMessage returns a user-friendly string even on errors —
      // it never throws, so we always show whatever it returns.
      const reply = await sendMessage(msg);
      setMessages(prev => [...prev, { role: 'bot', text: reply }]);
    } catch (err) {
      // Fallback: should not normally reach here since sendMessage catches internally
      const errMsg = err?.message || String(err);
      setMessages(prev => [...prev, { role: 'bot', text: `❌ Unexpected error: ${errMsg.substring(0, 150)}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const handleReset = () => {
    resetChat();
    setMessages([{ role: 'bot', text: '🔄 Chat reset! Ask me anything about the Purchase Request System.' }]);
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => { setOpen(o => !o); setMinimised(false); }}
        style={fabStyle(open)}
        title="PRS Assistant"
        aria-label="Open chat assistant"
      >
        <span style={{ fontSize: 22, transition: 'transform .3s', transform: open ? 'rotate(45deg)' : 'rotate(0deg)', display: 'block' }}>
          {open ? '✕' : '🤖'}
        </span>
        {!open && (
          <span style={badgeDot} />
        )}
      </button>

      {/* Chat window */}
      {open && (
        <div style={windowStyle(minimised)} role="dialog" aria-label="PRS Chat Assistant">
          {/* Header */}
          <div style={headerStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={avatarStyle}>🤖</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#fff' }}>PRS Assistant</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,.7)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={onlineDot} />
                  Powered by Gemini · {user ? `Hi ${user.fullName?.split(' ')[0]}` : 'Not logged in'}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={handleReset} style={iconBtn} title="Reset conversation">↺</button>
              <button onClick={() => setMinimised(m => !m)} style={iconBtn} title={minimised ? 'Expand' : 'Minimise'}>
                {minimised ? '⬆' : '⬇'}
              </button>
              <button onClick={() => setOpen(false)} style={{ ...iconBtn, background: 'rgba(239,68,68,.3)' }} title="Close">✕</button>
            </div>
          </div>

          {!minimised && (
            <>
              {/* Context pill */}
              <div style={contextPill}>
                📍 You are on: <strong>{location.pathname === '/' ? '/dashboard' : location.pathname}</strong>
              </div>

              {/* Messages */}
              <div style={messagesArea}>
                {messages.map((m, i) => (
                  <div key={i} style={bubbleWrap(m.role)}>
                    {m.role === 'bot' && <div style={botAvatar}>🤖</div>}
                    <div
                      style={bubble(m.role)}
                      dangerouslySetInnerHTML={{ __html: `<p>${formatText(m.text)}</p>` }}
                    />
                  </div>
                ))}
                {loading && (
                  <div style={bubbleWrap('bot')}>
                    <div style={botAvatar}>🤖</div>
                    <div style={{ ...bubble('bot'), display: 'flex', gap: 5, alignItems: 'center', padding: '10px 14px' }}>
                      <span style={dot(0)} /><span style={dot(.2)} /><span style={dot(.4)} />
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Quick suggestions */}
              <div style={suggestionsArea}>
                {suggestions.map((s, i) => (
                  <button key={i} onClick={() => send(s)} style={chipStyle} disabled={loading}>
                    {s}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div style={inputArea}>
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Ask anything about PRS…"
                  style={inputStyle}
                  disabled={loading}
                />
                <button onClick={() => send()} disabled={loading || !input.trim()} style={sendBtn(!!input.trim() && !loading)}>
                  {loading ? <span style={{ ...dot(0), margin: 0 }} /> : '➤'}
                </button>
              </div>
              <div style={{ textAlign: 'center', fontSize: 10, color: '#94a3b8', padding: '4px 0 8px' }}>
                Press Enter to send · Shift+Enter for new line
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}

/* ── Styles ──────────────────────────────────────────────────── */
const fabStyle = (open) => ({
  position: 'fixed',
  bottom: 28,
  right: 28,
  width: 56,
  height: 56,
  borderRadius: '50%',
  background: open
    ? 'linear-gradient(135deg, #ef4444, #dc2626)'
    : 'linear-gradient(135deg, #1e3a5f 0%, #3b82f6 100%)',
  border: 'none',
  cursor: 'pointer',
  boxShadow: open
    ? '0 4px 20px rgba(239,68,68,.5)'
    : '0 4px 20px rgba(59,130,246,.5), 0 2px 8px rgba(0,0,0,.2)',
  zIndex: 1000,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all .25s cubic-bezier(.34,1.56,.64,1)',
  transform: open ? 'scale(1)' : 'scale(1)',
});

const badgeDot = {
  position: 'absolute',
  top: 6, right: 6,
  width: 10, height: 10,
  background: '#10b981',
  borderRadius: '50%',
  border: '2px solid #fff',
  animation: 'pulse 2s ease-in-out infinite',
};

const windowStyle = (minimised) => ({
  position: 'fixed',
  bottom: 96,
  right: 28,
  width: 380,
  height: minimised ? 'auto' : 580,
  background: '#fff',
  borderRadius: 20,
  boxShadow: '0 20px 60px rgba(0,0,0,.18), 0 8px 24px rgba(0,0,0,.10)',
  zIndex: 999,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  border: '1px solid #e2e8f0',
  animation: 'scaleIn .25s cubic-bezier(.34,1.56,.64,1) both',
  transformOrigin: 'bottom right',
});

const headerStyle = {
  background: 'linear-gradient(135deg, #1e3a5f 0%, #3b82f6 100%)',
  padding: '14px 16px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexShrink: 0,
};

const avatarStyle = {
  width: 38, height: 38,
  background: 'rgba(255,255,255,.2)',
  borderRadius: '50%',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontSize: 18,
  border: '2px solid rgba(255,255,255,.3)',
  flexShrink: 0,
};

const onlineDot = {
  width: 7, height: 7,
  background: '#10b981',
  borderRadius: '50%',
  display: 'inline-block',
  boxShadow: '0 0 0 2px rgba(16,185,129,.3)',
  animation: 'pulse 2s ease-in-out infinite',
};

const iconBtn = {
  background: 'rgba(255,255,255,.15)',
  border: '1px solid rgba(255,255,255,.2)',
  color: '#fff',
  width: 28, height: 28,
  borderRadius: 6,
  cursor: 'pointer',
  fontSize: 13,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  transition: 'background .15s',
};

const contextPill = {
  background: '#eff6ff',
  borderBottom: '1px solid #e0e7ff',
  padding: '6px 14px',
  fontSize: 11.5,
  color: '#3b82f6',
  flexShrink: 0,
};

const messagesArea = {
  flex: 1,
  overflowY: 'auto',
  padding: '14px 12px',
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  scrollbarWidth: 'thin',
};

const bubbleWrap = (role) => ({
  display: 'flex',
  flexDirection: role === 'user' ? 'row-reverse' : 'row',
  gap: 8,
  alignItems: 'flex-end',
  animation: 'fadeIn .2s ease both',
});

const botAvatar = {
  width: 28, height: 28,
  background: 'linear-gradient(135deg, #1e3a5f, #3b82f6)',
  borderRadius: '50%',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontSize: 13,
  flexShrink: 0,
};

const bubble = (role) => ({
  maxWidth: '82%',
  padding: '9px 13px',
  borderRadius: role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
  background: role === 'user'
    ? 'linear-gradient(135deg, #1e3a5f 0%, #3b82f6 100%)'
    : '#f8fafc',
  color: role === 'user' ? '#fff' : '#1e293b',
  fontSize: 13,
  lineHeight: 1.55,
  boxShadow: '0 1px 4px rgba(0,0,0,.08)',
  border: role === 'bot' ? '1px solid #e2e8f0' : 'none',
  wordBreak: 'break-word',
});

const suggestionsArea = {
  padding: '6px 12px 8px',
  display: 'flex',
  gap: 6,
  flexWrap: 'wrap',
  borderTop: '1px solid #f1f5f9',
  flexShrink: 0,
};

const chipStyle = {
  background: '#eff6ff',
  border: '1px solid #bfdbfe',
  color: '#1d4ed8',
  borderRadius: 20,
  padding: '4px 10px',
  fontSize: 11.5,
  cursor: 'pointer',
  fontFamily: 'inherit',
  fontWeight: 500,
  transition: 'background .15s, transform .15s',
  whiteSpace: 'nowrap',
};

const inputArea = {
  display: 'flex',
  gap: 8,
  padding: '8px 12px 4px',
  borderTop: '1px solid #e2e8f0',
  alignItems: 'flex-end',
  flexShrink: 0,
  background: '#fff',
};

const inputStyle = {
  flex: 1,
  padding: '9px 12px',
  border: '1.5px solid #e2e8f0',
  borderRadius: 12,
  fontSize: 13,
  fontFamily: 'inherit',
  resize: 'none',
  outline: 'none',
  lineHeight: 1.4,
  maxHeight: 80,
  overflowY: 'auto',
  transition: 'border-color .18s',
};

const sendBtn = (active) => ({
  width: 38, height: 38,
  background: active
    ? 'linear-gradient(135deg, #1e3a5f 0%, #3b82f6 100%)'
    : '#e2e8f0',
  border: 'none',
  borderRadius: 10,
  color: active ? '#fff' : '#94a3b8',
  cursor: active ? 'pointer' : 'default',
  fontSize: 16,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  flexShrink: 0,
  transition: 'all .18s',
  boxShadow: active ? '0 2px 8px rgba(59,130,246,.35)' : 'none',
});

const dot = (delay) => ({
  width: 8, height: 8,
  background: '#94a3b8',
  borderRadius: '50%',
  display: 'inline-block',
  animation: `pulse 1.2s ${delay}s ease-in-out infinite`,
});
