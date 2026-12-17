import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function Dashboard() {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: "👋 Hello! I'm your dashboard assistant. Ask me anything or just say hi!" },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);
console.log(messages);


const sendMessage = async () => {
  const text = input.trim();
  if (!text) return;

  // Create updated conversation history
  const updatedMessages = [
    ...messages,
    { sender: "user", text },
  ];

  setMessages(updatedMessages);
  setInput("");
  setIsTyping(true);

  try {
    // Convert frontend messages into Groq format
    const conversationHistory = updatedMessages
      .filter(
        (msg) => msg.sender === "user" || msg.sender === "bot"
      )
      .map((msg) => ({
        role: msg.sender === "bot" ? "assistant" : "user",
        content: msg.text,
      }));

    const res = await fetch("https://ai-bot-groq-adil-f4kzldctx-adhilahmmedvv-9826s-projects.vercel.app/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: conversationHistory,
      }),
    });

    if (!res.ok) {
      throw new Error(`Server responded ${res.status}`);
    }

    const data = await res.json();

    setMessages((prev) => [
      ...prev,
      {
        sender: "bot",
        text: data.reply ?? "No reply received.",
      },
    ]);
  } catch (err) {
    console.error("Chat error:", err);

    setMessages((prev) => [
      ...prev,
      {
        sender: "bot",
        text: "⚠️ Could not reach the server. Is it running?",
      },
    ]);
  } finally {
    setIsTyping(false);
  }
};


  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={styles.page}>
      {/* Soft ambient blobs */}
      <div style={styles.glowA} />
      <div style={styles.glowB} />

      <div style={styles.dashboard}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.brand}>
            <span style={styles.titleIcon}>🤖</span>
            <div>
              <h1 style={styles.title}>Dashboard</h1>
              <p style={styles.subtitle}>AI Assistant</p>
            </div>
          </div>
          <div style={styles.badge}>
            <span style={styles.badgeDot}></span> Chatbot active
          </div>
        </div>

        {/* Chat area */}
        <div style={styles.messages}>
          {messages.map((msg, idx) => (
            <div
              key={idx}
              style={{
                ...styles.message,
                ...(msg.sender === 'user' ? styles.messageUser : styles.messageBot),
              }}
            >
              <div
                style={{
                  ...styles.avatar,
                  ...(msg.sender === 'bot' ? styles.avatarBot : styles.avatarUser),
                }}
              >
                {msg.sender === 'bot' ? '🤖' : '👤'}
              </div>
              <div
                className={msg.sender === 'bot' ? 'bubble-md' : undefined}
                style={{
                  ...styles.bubble,
                  ...(msg.sender === 'bot' ? styles.bubbleBot : styles.bubbleUser),
                }}
              >
                {msg.sender === 'bot' ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.text}
                  </ReactMarkdown>
                ) : (
                  msg.text
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div style={{ ...styles.message, ...styles.messageBot }}>
              <div style={{ ...styles.avatar, ...styles.avatarBot }}>🤖</div>
              <div style={{ ...styles.bubble, ...styles.bubbleBot, ...styles.typingBubble }}>
                <span style={styles.dot} />
                <span style={{ ...styles.dot, animationDelay: '0.2s' }} />
                <span style={{ ...styles.dot, animationDelay: '0.4s' }} />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div style={styles.inputArea}>
          <div style={styles.inputWrap}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message…"
              style={styles.input}
              autoComplete="off"
            />
            <button onClick={sendMessage} style={styles.sendBtn} aria-label="Send">
              ➤
            </button>
          </div>
        </div>
      </div>

      <style>{`
        * { box-sizing: border-box; }
        html, body, #root { height: 100%; margin: 0; }
        @keyframes typingBounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        input::placeholder { color: #94a3b8; }
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 8px; }
        ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

        /* ---- Markdown styling for bot bubbles ---- */
        .bubble-md p { margin: 0 0 0.6rem; }
        .bubble-md p:last-child { margin-bottom: 0; }
        .bubble-md ul, .bubble-md ol { margin: 0.4rem 0 0.6rem; padding-left: 1.3rem; }
        .bubble-md li { margin: 0.25rem 0; }
        .bubble-md strong { font-weight: 700; color: #0f172a; }
        .bubble-md em { font-style: italic; }
        .bubble-md h1, .bubble-md h2, .bubble-md h3 {
          margin: 0.6rem 0 0.4rem;
          color: #0f172a;
          line-height: 1.3;
        }
        .bubble-md h1 { font-size: 1.15rem; }
        .bubble-md h2 { font-size: 1.05rem; }
        .bubble-md h3 { font-size: 0.98rem; }
        .bubble-md a { color: #4f46e5; text-decoration: underline; }
        .bubble-md code {
          background: #f1f5f9;
          padding: 0.1rem 0.35rem;
          border-radius: 5px;
          font-size: 0.88em;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        }
        .bubble-md pre {
          background: #0f172a;
          color: #e2e8f0;
          padding: 0.75rem 1rem;
          border-radius: 10px;
          overflow-x: auto;
          margin: 0.5rem 0;
        }
        .bubble-md pre code {
          background: transparent;
          color: inherit;
          padding: 0;
          font-size: 0.85em;
        }
        .bubble-md blockquote {
          border-left: 3px solid #cbd5e1;
          margin: 0.5rem 0;
          padding-left: 0.8rem;
          color: #475569;
        }
        .bubble-md table {
          border-collapse: collapse;
          margin: 0.5rem 0;
          font-size: 0.88em;
        }
        .bubble-md th, .bubble-md td {
          border: 1px solid #e2e8f0;
          padding: 0.35rem 0.6rem;
          text-align: left;
        }
        .bubble-md th { background: #f8fafc; font-weight: 600; }
        .bubble-md > *:first-child { margin-top: 0; }
        .bubble-md > *:last-child { margin-bottom: 0; }
      `}</style>
    </div>
  );
}

const styles = {
  page: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%)',
    overflow: 'hidden',
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  },
  dashboard: {
    position: 'relative',
    width: '100%',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: 'rgba(255,255,255,0.85)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderLeft: '1px solid rgba(15,23,42,0.06)',
    borderRight: '1px solid rgba(15,23,42,0.06)',
    boxShadow: '0 0 60px rgba(15,23,42,0.08)',
  },
  header: {
    padding: '1.25rem 2rem',
    borderBottom: '1px solid rgba(15,23,42,0.06)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: 'rgba(255,255,255,0.7)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    flexShrink: 0,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.9rem',
  },
  titleIcon: {
    fontSize: '1.6rem',
    background: 'rgba(99,102,241,0.10)',
    padding: '0.55rem',
    borderRadius: '14px',
    border: '1px solid rgba(99,102,241,0.18)',
    lineHeight: 1,
  },
  title: {
    margin: 0,
    fontSize: '1.4rem',
    fontWeight: 700,
    letterSpacing: '-0.02em',
    color: '#0f172a',
  },
  subtitle: {
    margin: '0.15rem 0 0',
    fontSize: '0.75rem',
    color: '#64748b',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    fontWeight: 600,
  },
  badge: {
    background: 'rgba(16,185,129,0.10)',
    border: '1px solid rgba(16,185,129,0.30)',
    color: '#059669',
    padding: '0.4rem 1rem',
    borderRadius: '100px',
    fontSize: '0.78rem',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  badgeDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    background: '#10b981',
    boxShadow: '0 0 8px rgba(16,185,129,0.6)',
    animation: 'pulse 2s infinite',
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.2rem',
    scrollBehavior: 'smooth',
  },
  message: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.9rem',
    maxWidth: '78%',
    animation: 'fadeIn 0.25s ease',
  },
  messageBot: { alignSelf: 'flex-start' },
  messageUser: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  avatar: {
    width: '38px',
    height: '38px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.1rem',
    flexShrink: 0,
    border: '1px solid rgba(15,23,42,0.06)',
  },
  avatarBot: { background: '#eef2ff', color: '#4f46e5' },
  avatarUser: { background: '#e2e8f0', color: '#334155' },
  bubble: {
    padding: '0.85rem 1.15rem',
    borderRadius: '1.1rem',
    fontSize: '0.95rem',
    lineHeight: 1.55,
    wordBreak: 'break-word',
    maxWidth: '100%',
  },
  bubbleBot: {
    background: '#ffffff',
    color: '#1e293b',
    borderBottomLeftRadius: '0.3rem',
    border: '1px solid rgba(15,23,42,0.08)',
    boxShadow: '0 2px 8px rgba(15,23,42,0.05)',
  },
  bubbleUser: {
    background: 'linear-gradient(135deg, #4f46e5, #6366f1)',
    color: '#ffffff',
    borderBottomRightRadius: '0.3rem',
    border: '1px solid #6366f1',
    boxShadow: '0 4px 16px rgba(79,70,229,0.22)',
  },
  typingBubble: {
    display: 'flex',
    gap: '5px',
    alignItems: 'center',
    padding: '1rem 1.2rem',
  },
  dot: {
    width: '7px',
    height: '7px',
    background: '#94a3b8',
    borderRadius: '50%',
    display: 'inline-block',
    animation: 'typingBounce 1.4s infinite ease-in-out',
  },
  inputArea: {
    padding: '1rem 2rem 1.5rem',
    background: 'rgba(255,255,255,0.8)',
    borderTop: '1px solid rgba(15,23,42,0.06)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    flexShrink: 0,
  },
  inputWrap: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'center',
    background: '#ffffff',
    border: '1px solid #dbe2ea',
    borderRadius: '2rem',
    padding: '0.35rem 0.35rem 0.35rem 1.4rem',
    boxShadow: '0 2px 10px rgba(15,23,42,0.04)',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  },
  input: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    color: '#0f172a',
    fontSize: '0.95rem',
    outline: 'none',
    fontFamily: 'inherit',
    padding: '0.75rem 0',
  },
  sendBtn: {
    background: 'linear-gradient(135deg, #4f46e5, #6366f1)',
    border: 'none',
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    color: '#ffffff',
    fontSize: '1.1rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(79,70,229,0.30)',
    flexShrink: 0,
    transition: 'transform 0.15s, box-shadow 0.15s',
  },
};

export default Dashboard;