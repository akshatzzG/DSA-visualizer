import { useState, useRef, useEffect } from 'react';

function DsaChat() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      text: 'Hi! 👋 I\'m your DSA assistant. Ask me anything about data structures, algorithms, sorting, trees, etc. I\'m here to help you learn!',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input;
    const userMsgId = Date.now();

    // Add user message to UI
    setMessages(prev => [
      ...prev,
      { id: userMsgId, type: 'user', text: userMessage },
    ]);
    setInput('');
    setLoading(true);

    try {
      const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

      if (!apiKey) {
        setMessages(prev => [
          ...prev,
          {
            id: Date.now() + 1,
            type: 'bot',
            text: '⚠️ API key not configured. Add VITE_OPENAI_API_KEY to .env file.',
          },
        ]);
        setLoading(false);
        return;
      }

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are an expert DSA (Data Structures and Algorithms) teacher. Help students understand concepts clearly.
                       - Explain concepts in simple language
                       - Use examples when helpful
                       - Be encouraging and supportive
                       - Keep responses concise but complete
                       - If asked about code, provide clear examples`,
            },
            ...messages
              .filter(m => m.type !== 'error')
              .map(m => ({
                role: m.type === 'user' ? 'user' : 'assistant',
                content: m.text,
              })),
            {
              role: 'user',
              content: userMessage,
            },
          ],
          max_tokens: 500,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        setMessages(prev => [
          ...prev,
          {
            id: Date.now() + 1,
            type: 'bot',
            text: `Error: ${error.error?.message || 'API error'}`,
          },
        ]);
        setLoading(false);
        return;
      }

      const data = await response.json();
      const botMessage = data.choices?.[0]?.message?.content || 'Sorry, I couldn\'t generate a response.';

      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          type: 'bot',
          text: botMessage,
        },
      ]);
    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          type: 'bot',
          text: `Connection error: ${error.message}`,
        },
      ]);
    }

    setLoading(false);
  }

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          backgroundColor: '#6366f1',
          color: 'white',
          border: 'none',
          fontSize: '24px',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999,
          transition: 'transform 0.2s',
        }}
        onMouseEnter={e => e.target.style.transform = 'scale(1.1)'}
        onMouseLeave={e => e.target.style.transform = 'scale(1)'}
      >
        💬
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '90px',
            right: '20px',
            width: '400px',
            height: '500px',
            backgroundColor: '#111827',
            border: '1px solid #1e3a5f',
            borderRadius: '12px',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1000,
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.4)',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '16px',
              borderBottom: '1px solid #1e3a5f',
              backgroundColor: '#0f172a',
              borderRadius: '12px 12px 0 0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <h3 style={{ margin: '0 0 4px 0', color: '#e2e8f0', fontSize: '14px' }}>
                DSA Assistant
              </h3>
              <p style={{ margin: 0, color: '#64748b', fontSize: '12px' }}>
                Ask me anything about DSA!
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#64748b',
                cursor: 'pointer',
                fontSize: '18px',
              }}
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            {messages.map(msg => (
              <div
                key={msg.id}
                style={{
                  alignSelf: msg.type === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  padding: '12px 14px',
                  borderRadius: msg.type === 'user' ? '12px 0 12px 12px' : '0 12px 12px 12px',
                  backgroundColor:
                    msg.type === 'user' ? '#6366f1' : '#1e293b',
                  color: msg.type === 'user' ? '#ffffff' : '#cbd5e1',
                  fontSize: '13px',
                  lineHeight: '1.5',
                  wordWrap: 'break-word',
                }}
              >
                {msg.text}
              </div>
            ))}
            {loading && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  padding: '12px 14px',
                  backgroundColor: '#1e293b',
                  borderRadius: '0 12px 12px 12px',
                  color: '#cbd5e1',
                  fontSize: '13px',
                }}
              >
                <span style={{ animation: 'pulse 1s infinite' }}>Thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSendMessage}
            style={{
              padding: '12px',
              borderTop: '1px solid #1e3a5f',
              display: 'flex',
              gap: '8px',
            }}
          >
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={loading}
              placeholder="Ask a question..."
              style={{
                flex: 1,
                padding: '10px 12px',
                border: '1px solid #3730a3',
                borderRadius: '6px',
                backgroundColor: '#0f172a',
                color: '#e2e8f0',
                fontSize: '12px',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '10px 16px',
                backgroundColor: loading ? '#3730a3' : '#6366f1',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: loading ? 'wait' : 'pointer',
                fontSize: '12px',
                fontWeight: '500',
              }}
            >
              Send
            </button>
          </form>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </>
  );
}

export default DsaChat;