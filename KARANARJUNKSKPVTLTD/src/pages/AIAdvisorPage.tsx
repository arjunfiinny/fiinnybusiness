import { erpDateKey } from '../utils/dateRanges';
import { netSaleLine, resolveSalesBill } from '../utils/salesReport';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDocs, query, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { getTenantCollection } from '../utils/tenantPath';
import { askKnowledgeBase, type KBSource } from '../utils/aiKBClient';
import { Bot, Send, Loader2, Sparkles, TrendingUp, Users, Package, AlertCircle, RefreshCw, Shield, BookOpen, BarChart2, ExternalLink, ArrowLeft } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  ts: number;
}

type Mode = 'data' | 'kb' | null;

const DATA_QUICK_PROMPTS = [
  { label: '📦 Top selling products', prompt: 'What are my top selling products this month?' },
  { label: '💰 Best performing retailers', prompt: 'Which retailers have the highest order value?' },
  { label: '⚠️ Overdue payments', prompt: 'Which customers have overdue payments and how much do they owe?' },
  { label: '📉 Slow-moving stock', prompt: 'Which products are slow-moving and need attention?' },
  { label: '📈 Revenue this month', prompt: 'What is my total revenue this month compared to last month?' },
  { label: '🔄 Reorder suggestions', prompt: 'Which products should I reorder based on stock levels?' },
];

const KB_QUICK_PROMPTS = [
  { label: '🧾 Create a B2B invoice', prompt: 'How do I create a B2B GST invoice?' },
  { label: '📦 Add a product', prompt: 'How do I add a new product to inventory?' },
  { label: '💸 Record a payment', prompt: 'How do I record a payment received from a retailer?' },
  { label: '🏷️ Print barcode labels', prompt: 'How do I generate and print barcode labels?' },
  { label: '👤 Add a staff user', prompt: 'How do I add a new staff member and set their role?' },
  { label: '📊 Check outstanding', prompt: 'How do I check which retailers have outstanding payments?' },
];

const CLOUD_FN_URL = 'https://us-central1-karanarjun-pvt-ltd.cloudfunctions.net/karanArjunAIChat';

async function buildBusinessContext(tenantId: string): Promise<string> {
  try {
    const [invoicesSnap, inventorySnap, retailersSnap] = await Promise.all([
      getDocs(getTenantCollection(db, tenantId, 'salesOrders')),
      getDocs(query(getTenantCollection(db, tenantId, 'ratesheetItems'), limit(50))),
      getDocs(query(getTenantCollection(db, tenantId, 'retailers'), limit(30))),
    ]);

    const today = erpDateKey();
    const invoices = invoicesSnap.docs.flatMap(d => {
      const raw = d.data();
      const bill = resolveSalesBill(d.id, raw);
      return bill && bill.date <= today ? [{ raw, bill }] : [];
    });
    const inventory = inventorySnap.docs.map(d => d.data());
    const retailers = retailersSnap.docs.map(d => d.data());

    const totalRevenue = invoices.reduce((s, i) => s + i.bill.netSales, 0);
    const unpaidInvoices = invoices.filter(i => i.bill.outstanding > 0);
    const totalOutstanding = unpaidInvoices.reduce((s, i) => s + i.bill.outstanding, 0);

    const productSales: Record<string, { qty: number; revenue: number }> = Object.create(null);
    invoices.forEach(({ raw, bill }) => {
      if (!bill.netSales) return;
      (raw.lineItems || raw.items || []).forEach((item: any, index: number) => {
        const name = item.productName || item.itemDescription || item.name || 'Unknown';
        const line = netSaleLine(bill, raw.returnedQty, index, Number(item.quantity ?? item.qty ?? 0),
          Number(item.grossAmount ?? item.amount ?? item.total ?? 0));
        if (!line.qty) return;
        if (!productSales[name]) productSales[name] = { qty: 0, revenue: 0 };
        productSales[name].qty += line.qty;
        productSales[name].revenue += line.amount;
      });
    });

    const topProducts = Object.entries(productSales)
      .sort((a, b) => b[1].revenue - a[1].revenue)
      .slice(0, 10)
      .map(([name, { qty, revenue }]) => `${name}: ${qty} units, ₹${revenue.toLocaleString('en-IN')}`)
      .join('\n');

    const retailerSummary = retailers.slice(0, 10)
      .map((r: any) => `${r.name || r.businessName}: ₹${(r.outstandingAmount || 0).toLocaleString('en-IN')} outstanding`)
      .join('\n');

    const lowStockItems = inventory
      .filter((i: any) => (i.stock || i.quantity || 0) < (i.reorderLevel || 10))
      .slice(0, 10)
      .map((i: any) => `${i.productName || i.name}: ${i.stock || i.quantity || 0} units remaining`)
      .join('\n');

    return `
Business Context (Live data from KaranArjun SaaS):

FINANCIALS:
- Total invoices: ${invoices.length}
- Total revenue (B2B and POS after returns, all time): ₹${totalRevenue.toLocaleString('en-IN')}
- Unpaid invoices: ${unpaidInvoices.length} totalling ₹${totalOutstanding.toLocaleString('en-IN')}

TOP SELLING PRODUCTS (by revenue):
${topProducts || 'No product data available'}

RETAILER OUTSTANDING DUES:
${retailerSummary || 'No retailer data available'}

LOW STOCK ALERTS:
${lowStockItems || 'No low-stock items or reorder levels not set'}

INVENTORY: ${inventory.length} products in rate sheet
RETAILERS: ${retailers.length} retailers registered
    `.trim();
  } catch {
    return 'Business data could not be loaded. Please try again.';
  }
}

async function askAI(userMessage: string, context: string, history: Message[]): Promise<string> {
  try {
    const messages = history.slice(-8).map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));
    messages.push({ role: 'user', content: userMessage });

    const response = await fetch(CLOUD_FN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, businessContext: context }),
    });

    if (response.ok) {
      const data = await response.json();
      return data.reply || 'No response from AI.';
    }
    return getFallbackResponse(userMessage, context);
  } catch {
    return getFallbackResponse(userMessage, context);
  }
}

function getFallbackResponse(userMessage: string, context: string): string {
  const q = userMessage.toLowerCase();
  if (q.includes('top') && (q.includes('product') || q.includes('sell'))) {
    const lines = context.match(/TOP SELLING PRODUCTS[\s\S]*?(?=RETAILER|$)/)?.[0] || '';
    return `## 📦 Top Selling Products\n\n${lines.replace('TOP SELLING PRODUCTS (by revenue):', '').trim() || 'No sales data yet. Start creating invoices to track your top products!'}\n\n**💡 Tip:** Products with consistent sales should be kept well-stocked.`;
  }
  if (q.includes('outstanding') || q.includes('overdue') || q.includes('payment')) {
    const lines = context.match(/RETAILER OUTSTANDING[\s\S]*?(?=LOW STOCK|$)/)?.[0] || '';
    const totalMatch = context.match(/totalling ₹([\d,.]+)/);
    return `## 💰 Outstanding Payments\n\n${lines.replace('RETAILER OUTSTANDING DUES:', '').trim() || 'No outstanding dues — great!'}\n\n${totalMatch ? `**Total Outstanding: ₹${totalMatch[1]}**` : ''}\n\n**💡 Tip:** Send WhatsApp reminders via the Payment Reminders page to collect dues faster.`;
  }
  if (q.includes('revenue') || q.includes('sales') || q.includes('month')) {
    const revenueMatch = context.match(/Total revenue[^₹]*₹([\d,.]+)/);
    const invoiceMatch = context.match(/Total invoices: (\d+)/);
    return `## 📈 Revenue Summary\n\n- **Total Invoices:** ${invoiceMatch?.[1] || '0'}\n- **Net Sales (B2B and POS, all time):** ₹${revenueMatch?.[1] || '0'}\n\n**💡 Tip:** Use Financial Reports → P&L Statement for a month-by-month breakdown.`;
  }
  if (q.includes('stock') || q.includes('reorder') || q.includes('inventory')) {
    const lines = context.match(/LOW STOCK ALERTS[\s\S]*$/)?.[0] || '';
    return `## 📦 Stock & Reorder Suggestions\n\n${lines.replace('LOW STOCK ALERTS:', '').trim() || 'All items appear well-stocked.'}\n\n**💡 Tip:** Set reorder levels per product in Rate Sheet to get automatic alerts.`;
  }
  if (q.includes('retailer') || q.includes('customer')) {
    const totalRetailers = context.match(/(\d+) retailers/)?.[1];
    return `## 👥 Retailer Performance\n\nYou have **${totalRetailers || 0} retailers** registered.\n\nCheck the Retailers page for detailed order history, outstanding amounts, and payment status per retailer.\n\n**💡 Tip:** Use Payment Reminders to send automated WhatsApp follow-ups to slow payers.`;
  }
  return `## 🤖 AI Business Advisor\n\nHello! I have access to your live business data — invoices, inventory, retailers, and cashflow.\n\n**I can help with:**\n- 📦 Product performance & reorder suggestions\n- 💰 Revenue analysis & outstanding payments\n- 👥 Retailer insights\n- 📈 Business growth recommendations\n\nAsk me anything about your business!`;
}

function renderMarkdown(text: string): string {
  return text
    .replace(/^### (.+)$/gm, '<h3 style="font-size:0.95rem;font-weight:700;margin:0.75rem 0 0.25rem">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 style="font-size:1.05rem;font-weight:800;margin:0.5rem 0 0.5rem;color:var(--primary-light)">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 style="font-size:1.2rem;font-weight:800;margin:0.5rem 0">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" data-spa-link="true" style="color:var(--primary-light);text-decoration:underline;cursor:pointer;">$1</a>')
    .replace(/^- (.+)$/gm, '<li style="margin:0.2rem 0 0.2rem 1rem;list-style:disc">$1</li>')
    .replace(/(<li[^>]*>.*<\/li>\n?)+/g, m => `<ul style="margin:0.5rem 0;padding:0">${m}</ul>`)
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
}

// ─── Landing: mode selection ───────────────────────────────────────────────

interface LandingProps {
  onSelect: (mode: 'data' | 'kb') => void;
  businessName?: string;
}

function ModeLanding({ onSelect, businessName }: LandingProps) {
  const modes = [
    {
      key: 'data' as const,
      icon: <BarChart2 size={32} />,
      accent: '#10b981',
      accentSoft: 'hsla(152,60%,40%,0.08)',
      title: 'Business Advisor',
      subtitle: 'Insights from your live data',
      description: 'Ask questions about your revenue, stock levels, overdue payments, and top-performing retailers. Powered by real-time Firestore data.',
      examples: ['What are my top products this month?', 'Which retailers have overdue payments?', 'Which stock needs reordering?'],
      cta: 'Analyse my business',
    },
    {
      key: 'kb' as const,
      icon: <BookOpen size={32} />,
      accent: '#6366f1',
      accentSoft: 'hsla(240,60%,55%,0.08)',
      title: 'ERP Help',
      subtitle: 'How-to guides & feature docs',
      description: 'Get step-by-step walkthroughs for any FIINNY feature — billing, inventory, reports, user roles, and more. Answers only from verified documentation.',
      examples: ['How do I create a GST invoice?', 'How do I add a staff member?', 'How do I print barcode labels?'],
      cta: 'Ask a how-to question',
    },
  ];

  return (
    <div className="animate-fade-in" style={{ maxWidth: 820, margin: '0 auto', padding: '2.5rem 1rem' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: '16px', background: 'linear-gradient(135deg, #10b981, #6366f1)', color: '#fff', marginBottom: '1rem' }}>
          <Bot size={28} />
        </div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 0.4rem' }}>ERP Bot</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0 }}>
          {businessName ? `${businessName}'s AI assistant` : 'Your AI assistant'} — choose what you need help with
        </p>
      </div>

      {/* Mode cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        {modes.map(m => (
          <button
            key={m.key}
            onClick={() => onSelect(m.key)}
            style={{
              textAlign: 'left',
              background: 'var(--surface-raised)',
              border: `1.5px solid var(--surface-border)`,
              borderRadius: '20px',
              padding: '1.75rem',
              cursor: 'pointer',
              font: 'inherit',
              transition: 'all 0.18s',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = m.accent;
              (e.currentTarget as HTMLButtonElement).style.background = m.accentSoft;
              (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 8px 24px ${m.accent}22`;
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--surface-border)';
              (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-raised)';
              (e.currentTarget as HTMLButtonElement).style.transform = 'none';
              (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none';
            }}
          >
            {/* Icon + name */}
            <div>
              <div style={{ color: m.accent, marginBottom: '0.75rem' }}>{m.icon}</div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.2rem' }}>{m.title}</div>
              <div style={{ fontSize: '0.8rem', color: m.accent, fontWeight: 600 }}>{m.subtitle}</div>
            </div>

            {/* Description */}
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
              {m.description}
            </p>

            {/* Example questions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {m.examples.map(ex => (
                <div key={ex} style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'flex-start', gap: '0.4rem' }}>
                  <span style={{ color: m.accent, flexShrink: 0, marginTop: '1px' }}>›</span>
                  <span>{ex}</span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: m.accent }}>{m.cta}</span>
              <span style={{ fontSize: '1.1rem', color: m.accent }}>→</span>
            </div>
          </button>
        ))}
      </div>

      {/* Footer note */}
      <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.75rem', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
        <Shield size={12} style={{ color: '#10b981' }} />
        Secure · AI responses via encrypted Cloud Function · API keys never exposed to browser
      </div>
    </div>
  );
}

// ─── Main page component ───────────────────────────────────────────────────

export default function AIAdvisorPage() {
  const { tenantId, tenantData } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState('');
  const [loadingContext, setLoadingContext] = useState(true);
  const [kbSources, setKbSources] = useState<KBSource[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!tenantId) return;
    buildBusinessContext(tenantId).then(ctx => {
      setContext(ctx);
      setLoadingContext(false);
    });
  }, [tenantId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const enterMode = (next: 'data' | 'kb') => {
    setMode(next);
    setKbSources([]);
    setMessages([{
      id: Date.now().toString(),
      role: 'assistant',
      content: next === 'kb'
        ? '## 📖 ERP Help\n\nAsk me how to use any FIINNY feature — billing, inventory, reports, permissions, and more. I answer only from verified documentation.'
        : '## 📊 Business Advisor\n\nI have access to your live business data — invoices, inventory, retailers, and cashflow. Ask me anything about your business!',
      ts: Date.now(),
    }]);
  };

  const send = async (text?: string) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: msg, ts: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    let reply: string;
    if (mode === 'kb') {
      try {
        const res = await askKnowledgeBase(msg, messages);
        reply = res.answer;
        setKbSources(res.sources ?? []);
      } catch (err) {
        const e = err as Error;
        reply = e.message.includes('VITE_KB_FN_URL')
          ? '## ⚙️ KB function not configured\n\nSet `VITE_KB_FN_URL` in `.env.local` after deploying `fiinnyAIKnowledgeQuery`.'
          : `## ❌ Error\n\n${e.message}`;
        setKbSources([]);
      }
    } else {
      reply = await askAI(msg, context, messages);
    }

    const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: reply, ts: Date.now() };
    setMessages(prev => [...prev, aiMsg]);
    setLoading(false);
  };

  const handleBubbleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const anchor = target.closest('a[data-spa-link]') as HTMLAnchorElement | null;
    if (anchor) {
      const href = anchor.getAttribute('href');
      if (href?.startsWith('/') && !href.startsWith('//')) {
        e.preventDefault();
        navigate(href);
      }
    }
  };

  if (mode === null) {
    const bizName = tenantData?.businessName;
    return <ModeLanding onSelect={enterMode} businessName={bizName} />;
  }

  const isKB = mode === 'kb';
  const accent = isKB ? '#6366f1' : '#10b981';
  const accentSoft = isKB ? 'hsla(240,60%,55%,0.08)' : 'hsla(152,60%,40%,0.08)';
  const quickPrompts = isKB ? KB_QUICK_PROMPTS : DATA_QUICK_PROMPTS;
  const card = { background: 'var(--surface-raised)', border: '1px solid var(--surface-border)', borderRadius: '16px', padding: '1.5rem' };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem', height: 'calc(100vh - 120px)' }}>

      {/* Chat Area */}
      <div style={{ display: 'flex', flexDirection: 'column', ...card, padding: 0, overflow: 'hidden' }}>

        {/* Header */}
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--surface-border)', background: accentSoft }}>
          {/* Top row: back + mode info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <button
              onClick={() => setMode(null)}
              title="Back to mode selection"
              style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: 'transparent', border: '1px solid var(--surface-border)', borderRadius: '8px', padding: '0.3rem 0.6rem', cursor: 'pointer', font: 'inherit', fontSize: '0.75rem', color: 'var(--text-secondary)', flexShrink: 0 }}
            >
              <ArrowLeft size={13} /> Back
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flex: 1 }}>
              <div style={{ width: 36, height: 36, borderRadius: '10px', background: `linear-gradient(135deg, ${accent}, ${isKB ? '#8b5cf6' : '#6366f1'})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
                {isKB ? <BookOpen size={18} /> : <BarChart2 size={18} />}
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.95rem', color: accent }}>
                  {isKB ? 'ERP Help' : 'Business Advisor'}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <div style={{ width: 5, height: 5, borderRadius: '50%', background: !isKB && loadingContext ? '#f59e0b' : accent }} />
                  {isKB ? 'ERP Knowledge Base · GPT-4o mini' : (loadingContext ? 'Loading your business data…' : 'Live data connected · GPT-4o mini')}
                </div>
              </div>
            </div>

            {/* Switch to other mode */}
            <button
              onClick={() => enterMode(isKB ? 'data' : 'kb')}
              style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: 'transparent', border: `1px solid ${accent}44`, borderRadius: '8px', padding: '0.3rem 0.7rem', cursor: 'pointer', font: 'inherit', fontSize: '0.72rem', color: accent, flexShrink: 0, fontWeight: 600 }}
            >
              {isKB ? <BarChart2 size={12} /> : <BookOpen size={12} />}
              {isKB ? 'Business Advisor' : 'ERP Help'}
            </button>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {messages.map(msg => (
            <div key={msg.id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
              <div style={{ width: 32, height: 32, borderRadius: '10px', background: msg.role === 'assistant' ? `linear-gradient(135deg, ${accent}, ${isKB ? '#8b5cf6' : '#6366f1'})` : accent, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0, fontSize: '0.75rem', fontWeight: 700 }}>
                {msg.role === 'assistant' ? (isKB ? <BookOpen size={15} /> : <BarChart2 size={15} />) : 'ME'}
              </div>
              <div
                onClick={handleBubbleClick}
                style={{
                  background: msg.role === 'user' ? accent : 'var(--surface-base)',
                  color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
                  padding: '0.75rem 1rem', borderRadius: msg.role === 'user' ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
                  maxWidth: '80%', fontSize: '0.9rem', lineHeight: 1.6,
                  border: msg.role === 'assistant' ? '1px solid var(--surface-border)' : 'none',
                }}
                dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
              />
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <div style={{ width: 32, height: 32, borderRadius: '10px', background: `linear-gradient(135deg, ${accent}, #6366f1)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
                {isKB ? <BookOpen size={15} /> : <BarChart2 size={15} />}
              </div>
              <div style={{ background: 'var(--surface-base)', border: '1px solid var(--surface-border)', padding: '0.75rem 1rem', borderRadius: '4px 14px 14px 14px', display: 'flex', gap: '4px', alignItems: 'center' }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: accent, animation: `bounce 1s infinite ${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--surface-border)', display: 'flex', gap: '0.75rem' }}>
          <input
            className="input-field"
            style={{ flex: 1, margin: 0 }}
            placeholder={isKB ? 'Ask about any FIINNY feature or workflow…' : 'Ask about your business — sales, stock, payments, retailers...'}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
            disabled={loading || (!isKB && loadingContext)}
          />
          <button
            onClick={() => send()}
            disabled={!input.trim() || loading || (!isKB && loadingContext)}
            style={{ padding: '0 1.25rem', background: accent, color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
      </div>

      {/* Right Sidebar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto' }}>

        {/* Quick Prompts */}
        <div style={card}>
          <div style={{ fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
            <Sparkles size={16} style={{ color: '#f59e0b' }} /> Quick Questions
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {quickPrompts.map(q => (
              <button
                key={q.prompt}
                onClick={() => send(q.prompt)}
                disabled={loading || (!isKB && loadingContext)}
                style={{ textAlign: 'left', padding: '0.6rem 0.8rem', background: 'var(--surface-base)', border: '1px solid var(--surface-border)', borderRadius: '8px', cursor: 'pointer', font: 'inherit', fontSize: '0.8rem', color: 'var(--text-secondary)', transition: 'all 0.15s' }}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sources (KB) or Live Data Sources (data) */}
        {isKB ? (
          <div style={card}>
            <div style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <BookOpen size={14} /> Sources
            </div>
            {kbSources.length === 0 ? (
              <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>
                Sources from the knowledge base will appear here after each answer.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {kbSources.map(s => (
                  <div
                    key={s.title}
                    onClick={() => s.route && navigate(s.route)}
                    style={{ padding: '0.6rem 0.75rem', background: 'var(--surface-base)', border: '1px solid var(--surface-border)', borderRadius: '8px', cursor: s.route ? 'pointer' : 'default' }}
                  >
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      {s.title}
                      {s.route && <ExternalLink size={10} style={{ color: accent, flexShrink: 0 }} />}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: '0.2rem' }}>
                      {s.module}{s.route ? ` · ${s.route}` : ''}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div style={card}>
            <div style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <RefreshCw size={14} /> Live Data Sources
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {[
                { icon: <TrendingUp size={13} />, label: 'Invoices & Revenue', color: '#10b981' },
                { icon: <Users size={13} />, label: 'Retailer Profiles', color: '#6366f1' },
                { icon: <Package size={13} />, label: 'Inventory & Stock', color: '#f59e0b' },
                { icon: <AlertCircle size={13} />, label: 'Outstanding Payments', color: '#ef4444' },
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  <span style={{ color: s.color }}>{s.icon}</span>
                  {s.label}
                  <span style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: loadingContext ? '#f59e0b' : s.color }} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Security badge */}
        <div style={{ ...card, fontSize: '0.75rem', color: 'var(--text-tertiary)', lineHeight: 1.5, display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
          <Shield size={14} style={{ color: '#10b981', flexShrink: 0, marginTop: '2px' }} />
          <span>
            <strong style={{ color: '#10b981' }}>Secure</strong> · {isKB
              ? 'Answers drawn from verified FIINNY documentation via encrypted Cloud Function.'
              : 'AI powered by GPT-4o mini via encrypted Cloud Function. Your API key is never exposed to the browser.'}
          </span>
        </div>
      </div>

      <style>{`
        @keyframes bounce { 0%, 80%, 100% { transform: translateY(0); } 40% { transform: translateY(-6px); } }
      `}</style>
    </div>
  );
}
