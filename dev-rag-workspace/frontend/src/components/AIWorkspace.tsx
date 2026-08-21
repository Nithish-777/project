import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '../store';
import { api } from '../api';
import { Send, Bot, User, Copy, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function AIWorkspace() {
  const { input, setInput, messages, addMessage, isLoading, setIsLoading } = useAppStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    addMessage({ sender: 'user', text: userMessage });
    setInput('');
    setIsLoading(true);

    try {
      const response = await api.query(userMessage);
      addMessage({ sender: 'bot', text: response.data.answer });
    } catch (error: any) {
      addMessage({ sender: 'bot', text: `❌ Error: ${error.response?.data?.detail || error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-color)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div>
          <h2 style={{ fontSize: '20px', margin: 0 }}>AI Workspace</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: '4px 0 0 0' }}>Chat with your indexed documents</p>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {messages.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            <FileText size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
            <p>Your workspace is ready. Ask a question to begin.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <motion.div 
              key={msg.id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', gap: '16px', maxWidth: '800px', margin: msg.sender === 'user' ? '0 0 0 auto' : '0 auto 0 0' }}
            >
              {msg.sender === 'bot' && (
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-accent), var(--secondary-accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Bot size={20} color="white" />
                </div>
              )}
              
              <div style={{ 
                background: msg.sender === 'user' ? 'var(--card-bg)' : 'transparent',
                padding: msg.sender === 'user' ? '16px 20px' : '8px 0',
                borderRadius: msg.sender === 'user' ? 'var(--radius)' : '0',
                border: msg.sender === 'user' ? '1px solid var(--border-color)' : 'none',
                color: 'var(--text-main)',
                flex: 1
              }}>
                {msg.sender === 'bot' ? (
                  <div className="markdown-body">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                      <button className="btn-ghost" onClick={() => copyToClipboard(msg.text)} title="Copy"><Copy size={16} /></button>
                    </div>
                  </div>
                ) : (
                  <div style={{ fontSize: '15px', lineHeight: 1.5 }}>{msg.text}</div>
                )}
              </div>

              {msg.sender === 'user' && (
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1px solid var(--border-color)' }}>
                  <User size={20} color="var(--text-muted)" />
                </div>
              )}
            </motion.div>
          ))
        )}
        
        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: '16px', maxWidth: '800px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-accent), var(--secondary-accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Bot size={20} color="white" />
            </div>
            <div style={{ display: 'flex', gap: '4px', alignItems: 'center', padding: '8px 0' }}>
              <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-muted)' }} />
              <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-muted)' }} />
              <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-muted)' }} />
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ padding: '24px', background: 'var(--bg-color)', borderTop: '1px solid var(--border-color)' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', position: 'relative' }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message AI Workspace..."
            disabled={isLoading}
            style={{
              width: '100%',
              minHeight: '60px',
              maxHeight: '200px',
              padding: '16px 56px 16px 20px',
              borderRadius: 'var(--radius)',
              resize: 'none',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              fontSize: '15px',
              lineHeight: 1.5,
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            style={{
              position: 'absolute',
              right: '12px',
              bottom: '12px',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: input.trim() ? 'var(--primary-accent)' : 'var(--bg-color)',
              color: input.trim() ? 'white' : 'var(--text-muted)',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: input.trim() ? 'pointer' : 'default',
              transition: 'var(--transition)'
            }}
          >
            <Send size={16} style={{ marginLeft: '2px' }} />
          </button>
        </div>
      </div>
    </div>
  );
}
