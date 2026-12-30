import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, X, Send, Loader2 } from 'lucide-react';
import { askKnowledgeBase } from '../utils/aiKBClient';
import { useAuth } from '../contexts/AuthContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_PROMPTS = [
  'How do I create a GST invoice?',
  'How do I add a product to inventory?',
  'How do I record a payment from a retailer?',
];

function renderMd(text: string): string {
  return text
    .replace(/^## (.+)$/gm, '<div style="font-weight:700;margin:0.45rem 0 0.2rem;font-size:0.84rem">$1</div>')
    .replace(/^### (.+)$/gm, '<div style="font-weight:600;margin:0.35rem 0 0.15rem;font-size:0.81rem">$1</div>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" data-spa-link="true" style="color:#6366f1;text-decoration:underline;cursor:pointer">$1</a>')
    .replace(/^\d+\. (.+)$/gm, '<div style="margin:0.15rem 0 0.15rem 1rem;font-size:0.81rem">$1</div>')
    .replace(/^- (.+)$/gm, '<li style="margin:0.1rem 0 0.1rem 0.9rem;list-style:disc;font-size:0.81rem">$1</li>')
    .replace(/(<li[^>]*>.*<\/li>\n?)+/g, m => `<ul style="margin:0.25rem 0;padding:0">${m}</ul>`)
    .replace(/\n\n/g, '<br/>')
    .replace(/\n/g, ' ');
}

export default function ERPHelpWidget() {
  const { currentUser, tenantId } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Hide on the AI Advisor page (it has its own full chat) and public/unauthenticated pages
  const isHidden = location.pathname === '/ai-advisor' || !currentUser || !tenantId;

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        id: '0',
        role: 'assistant',
        content: '👋 Hi! Ask me anything about using FIINNY — billing, inventory, reports, roles, and more.',
      }]);
      setUnread(false);
    }
  }, [open]);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  if (isHidden) return null;

  const send = async (text?: string) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: msg };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    let reply: string;
    try {
      const res = await askKnowledgeBase(msg, messages);
      reply = res.answer;
    } catch {
      reply = "Sorry, I couldn't reach the knowledge base right now. Try again shortly.";
    }

    setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', content: reply }]);
    setLoading(false);
    if (!open) setUnread(true);
  };

  const handleBubbleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const anchor = (e.target as HTMLElement).closest('a[data-spa-link]') as HTMLAnchorElement | null;
    if (anchor) {
      const href = anchor.getAttribute('href');
      if (href?.startsWith('/') && !href.startsWith('//')) {
        e.preventDefault();
        navigate(href);
      }
    }
  };

  return (
    <>
      {/* Floating trigger button */}
      {!open && (
        <button
          onClick={() => { setOpen(true); setUnread(false); }}
          title="ERP Help"
          style={{
            position: 'fixed', bottom: '1.75rem', right: '1.75rem', zIndex: 1200,
            width: 52, height: 52, borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            color: '#fff', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 20px rgba(99,102,241,0.45)',
            transition: 'transform 0.15s, box-shadow 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.08)'; e.currentTarget.style.boxShadow = '0 6px 28px rgba(99,102,241,0.55)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(99,102,241,0.45)'; }}
        >
          <BookOpen size={22} />
          {unread && (
            <span style={{ position: 'absolute', top: 2, right: 2, width: 10, height: 10, borderRadius: '50%', background: '#ef4444', border: '2px solid #fff' }} />
          )}
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div
          style={{
            position: 'fixed', bottom: '1.75rem', right: '1.75rem', zIndex: 1200,
            width: 360, height: 500, borderRadius: '20px',
            background: 'var(--surface-raised)',
            border: '1px solid var(--surface-border)',
            boxShadow: '0 16px 48px rgba(0,0,0,0.22)',
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
            animation: 'widgetSlideUp 0.2s ease-out',
          }}
        >
          {/* Header */}
          <div style={{
            padding: '0.85rem 1rem',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0,
          }}>
            <div style={{ width: 32, height: 32, borderRadius: '10px', background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BookOpen size={17} style={{ color: '#fff' }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.88rem', lineHeight: 1.2 }}>ERP Help</div>
              <div style={{ color: 'rgba(255,255,255,0.72)', fontSize: '0.68rem' }}>Ask how to use any FIINNY feature</div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '8px', width: 28, height: 28, cursor: 'pointer', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
            >
              <X size={15} />
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {messages.map(msg => (
              <div key={msg.id} style={{ display: 'flex', gap: '0.45rem', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row', alignItems: 'flex-start' }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '7px', flexShrink: 0,
                  background: msg.role === 'assistant' ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : '#6366f1',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
                  fontSize: '0.6rem', fontWeight: 700,
                }}>
                  {msg.role === 'assistant' ? <BookOpen size={11} /> : 'ME'}
                </div>
                <div
                  onClick={handleBubbleClick}
                  style={{
                    background: msg.role === 'user' ? '#6366f1' : 'var(--surface-base)',
                    color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
                    padding: '0.45rem 0.7rem',
                    borderRadius: msg.role === 'user' ? '12px 3px 12px 12px' : '3px 12px 12px 12px',
                    maxWidth: '84%', fontSize: '0.82rem', lineHeight: 1.5,
                    border: msg.role === 'assistant' ? '1px solid var(--surface-border)' : 'none',
                  }}
                  dangerouslySetInnerHTML={{ __html: renderMd(msg.content) }}
                />
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'flex-start' }}>
                <div style={{ width: 24, height: 24, borderRadius: '7px', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
                  <BookOpen size={11} />
                </div>
                <div style={{ background: 'var(--surface-base)', border: '1px solid var(--surface-border)', padding: '0.45rem 0.7rem', borderRadius: '3px 12px 12px 12px', display: 'flex', gap: '3px', alignItems: 'center' }}>
                  {[0, 1, 2].map(i => (
                    <span key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: '#6366f1', display: 'inline-block', animation: `kbDot 1s infinite ${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick prompts — only when conversation is fresh */}
          {messages.length <= 1 && !loading && (
            <div style={{ padding: '0 0.75rem 0.4rem', display: 'flex', flexDirection: 'column', gap: '0.3rem', flexShrink: 0 }}>
              {QUICK_PROMPTS.map(q => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  style={{
                    textAlign: 'left', padding: '0.38rem 0.65rem',
                    background: 'var(--surface-base)', border: '1px solid var(--surface-border)',
                    borderRadius: '8px', cursor: 'pointer', font: 'inherit',
                    fontSize: '0.76rem', color: 'var(--text-secondary)',
                    transition: 'border-color 0.12s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = '#6366f1')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--surface-border)')}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{ padding: '0.6rem 0.75rem', borderTop: '1px solid var(--surface-border)', display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
            <input
              className="input-field"
              style={{ flex: 1, margin: 0, fontSize: '0.82rem', padding: '0.42rem 0.7rem' }}
              placeholder="Ask a how-to question…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              disabled={loading}
              autoFocus
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || loading}
              style={{
                padding: '0 0.75rem', background: '#6366f1', color: '#fff',
                border: 'none', borderRadius: '8px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity: !input.trim() || loading ? 0.5 : 1,
              }}
            >
              {loading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes kbDot { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-5px)} }
        @keyframes widgetSlideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
    </>
  );
}
