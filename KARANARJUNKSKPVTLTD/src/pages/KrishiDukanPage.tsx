import { useState, useEffect, useRef, useCallback } from 'react';
import { collection, doc, getDoc, getDocs, onSnapshot, setDoc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';

// ─── Types ────────────────────────────────────────────────────────────────────

type ShopStatus = 'active' | 'pending_review' | 'suspended' | 'rejected';

interface KdSettings {
  kdLinkedPhone?: string;
  kdShopName?: string;
  kdShopStatus?: ShopStatus;
  kdShopType?: string;
  kdLinkedAt?: unknown;
}

interface OrderItem {
  name: string;
  qty: number;
  variantUnit: string | null;
  price: number;
  lineTotal: number;
}

interface KdOrder {
  id: string;
  status: string;
  createdAt: string | null;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  totalGstAdded: number;
  grandTotal: number;
  payment: {
    status: string;
    paidAt: string | null;
    mode: string | null;
    refundedAmount: number | null;
  } | null;
  invoiceNumber: string | null;
  tracking: { url: string; stage: string | null } | null;
}

// ─── Emulator URL helper ──────────────────────────────────────────────────────
// In `npm run dev:local` (--mode emulator), VITE_FUNCTIONS_EMULATOR_BASE is set
// to http://localhost:5001/karanarjun-pvt-ltd/asia-south1 so fetch calls bypass
// the Vite proxy + Hosting emulator entirely and hit the functions emulator direct.
const _EMULATOR = import.meta.env['VITE_FUNCTIONS_EMULATOR_BASE'] as string | undefined;
const KD_FN: Record<string, string> = {
  '/api/krishidukan/link':           'verifyAndLinkKrishiDukanAccount',
  '/api/krishidukan/orders':         'getKrishiDukanOrders',
  '/api/krishidukan/unlink':         'unlinkKrishiDukanAccount',
  '/api/krishidukan/sync-inventory': 'syncKrishiDukanInventory',
  '/api/krishidukan/import-orders':  'importKdOrders',
};
function kdUrl(path: string): string {
  return _EMULATOR ? `${_EMULATOR}/${KD_FN[path] ?? path}` : path;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatINR(n: number): string {
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

const STATUS_LABEL: Record<string, string> = {
  placed: 'Placed',
  accepted: 'Accepted',
  dispatched: 'Dispatched',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
  reassigning: 'Reassigning',
};

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  placed:           { bg: '#eff6ff', color: '#1d4ed8' },
  accepted:         { bg: '#ecfdf5', color: '#059669' },
  dispatched:       { bg: '#f0fdf4', color: '#16a34a' },
  out_for_delivery: { bg: '#fef3c7', color: '#d97706' },
  delivered:        { bg: '#dcfce7', color: '#15803d' },
  rejected:         { bg: '#fee2e2', color: '#dc2626' },
  cancelled:        { bg: '#f3f4f6', color: '#6b7280' },
  reassigning:      { bg: '#fefce8', color: '#ca8a04' },
};

function statusBadge(status: string): React.ReactNode {
  const style = STATUS_COLORS[status] ?? { bg: '#f3f4f6', color: '#374151' };
  return (
    <span style={{
      padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
      background: style.bg, color: style.color,
    }}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

const SHOP_STATUS_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  active:         { bg: '#dcfce7', color: '#14532d', label: '● Live on KrishiDukan' },
  pending_review: { bg: '#f0fdf4', color: '#15803d', label: '● Connected' },
  suspended:      { bg: '#fee2e2', color: '#991b1b', label: '⚠ Suspended' },
  rejected:       { bg: '#fef2f2', color: '#991b1b', label: '✕ Rejected' },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function InventorySyncPanel({ currentUser, tenantId }: { currentUser: import('firebase/auth').User; tenantId: string }) {
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [result, setResult] = useState<{ upserted: number; failed: number } | null>(null);

  interface InventoryItem { productId: string; name?: string; price: number; mrp: number; quantity: number; }

  async function fetchErpProducts(): Promise<InventoryItem[]> {
    const snap = await getDocs(collection(db, 'tenants', tenantId, 'products'));
    return snap.docs.map(d => {
      const p = d.data();
      return {
        productId: d.id,
        name: (p.name ?? p.productName ?? '') as string,
        price: (p.salePrice ?? p.price ?? p.basePrice ?? 0) as number,
        mrp: (p.mrp ?? p.salePrice ?? p.price ?? 0) as number,
        quantity: (p.stock ?? p.quantity ?? p.currentStock ?? 0) as number,
      };
    });
  }

  async function syncInventory(items?: InventoryItem[]) {
    setSyncing(true);
    setResult(null);
    try {
      const idToken = await currentUser.getIdToken();
      // If no items provided (manual trigger), fetch from ERP products.
      const payload = items ?? await fetchErpProducts();
      const res = await fetch(kdUrl('/api/krishidukan/sync-inventory'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ items: payload }),
      });
      const data = await res.json() as { upserted?: number; failed?: number; error?: string };
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      setResult({ upserted: data.upserted ?? 0, failed: data.failed ?? 0 });
      setLastSync(new Date());
    } catch {
      setResult({ upserted: 0, failed: items?.length ?? 0 });
    } finally {
      setSyncing(false);
    }
  }

  const syncRef = useRef(syncInventory);
  syncRef.current = syncInventory;
  useEffect(() => {
    (window as unknown as Record<string, unknown>)['__kdSyncInventory'] = (items: InventoryItem[]) => syncRef.current(items);
    return () => { delete (window as unknown as Record<string, unknown>)['__kdSyncInventory']; };
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
        <button
          disabled={syncing}
          onClick={() => void syncInventory([])}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '8px 18px', background: syncing ? '#d1d5db' : '#16a34a',
            color: '#fff', border: 'none', borderRadius: 8, fontSize: 13,
            fontWeight: 600, cursor: syncing ? 'not-allowed' : 'pointer',
          }}
        >
          <span style={{ fontSize: 14 }}>⟳</span>
          {syncing ? 'Syncing…' : 'Manual Sync'}
        </button>
        {lastSync && (
          <span style={{ fontSize: 11, color: '#9ca3af' }}>Last sync: {lastSync.toLocaleTimeString()}</span>
        )}
        {result && (
          <>
            <span style={{ fontSize: 12, fontWeight: 600, color: result.failed > 0 ? '#dc2626' : '#15803d' }}>
              {result.failed > 0
                ? `${result.upserted} updated, ${result.failed} failed`
                : `✓ ${result.upserted} products synced`}
            </span>
            {result.upserted > 0 && (
              <a
                href="/rates"
                style={{
                  fontSize: 12, fontWeight: 600, color: '#2563eb',
                  textDecoration: 'none', border: '1px solid #bfdbfe',
                  borderRadius: 6, padding: '4px 12px', background: '#eff6ff',
                  whiteSpace: 'nowrap',
                }}
              >
                Check Products →
              </a>
            )}
          </>
        )}
      </div>
      <p style={{ fontSize: 12, color: '#9ca3af', margin: '10px 0 0' }}>
        Pushes your ERP product catalogue to KrishiDukan so farmers see real-time stock.
      </p>
    </div>
  );
}

function OrderCard({ order }: { order: KdOrder }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div style={{
      border: '1px solid var(--surface-border, #e5e7eb)', borderRadius: 10,
      overflow: 'hidden', marginBottom: 10,
    }}>
      {/* Row summary */}
      <button
        onClick={() => setExpanded(e => !e)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 12,
          padding: '12px 16px', background: 'var(--surface-raised, #f9fafb)',
          border: 'none', cursor: 'pointer', textAlign: 'left',
        }}
      >
        <span style={{ flex: '0 0 auto', fontSize: 11, color: '#9ca3af', fontFamily: 'monospace' }}>
          #{order.id.slice(-6).toUpperCase()}
        </span>
        <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: 'var(--text-primary, #111827)' }}>
          {order.customerName || 'Customer'}
        </span>
        <span style={{ flex: '0 0 auto' }}>{statusBadge(order.status)}</span>
        <span style={{ flex: '0 0 auto', fontSize: 13, fontWeight: 700, color: '#111827' }}>
          {formatINR(order.grandTotal)}
        </span>
        <span style={{ flex: '0 0 auto', fontSize: 11, color: '#6b7280' }}>
          {formatDate(order.createdAt)}
        </span>
        <span style={{ flex: '0 0 auto', fontSize: 13, color: '#6b7280' }}>
          {expanded ? '▲' : '▼'}
        </span>
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div style={{ padding: '14px 16px', background: '#fff', borderTop: '1px solid #f3f4f6' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 20px', marginBottom: 14 }}>
            <Detail label="Order date" value={formatDateTime(order.createdAt)} />
            <Detail label="Customer" value={order.customerPhone || '—'} />
            <Detail label="Invoice" value={order.invoiceNumber ?? '—'} />
            {order.payment && (
              <Detail
                label="Payment"
                value={`${order.payment.status}${order.payment.mode ? ` · ${order.payment.mode}` : ''}${order.payment.paidAt ? ` · ${formatDate(order.payment.paidAt)}` : ''}`}
              />
            )}
            {order.tracking && (
              <div style={{ gridColumn: '1/-1' }}>
                <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tracking</span>
                <div>
                  <a href={order.tracking.url} target="_blank" rel="noreferrer"
                    style={{ fontSize: 13, color: '#2563eb', wordBreak: 'break-all' }}>
                    {order.tracking.url}
                  </a>
                  {order.tracking.stage && (
                    <span style={{ marginLeft: 8, fontSize: 11, color: '#6b7280' }}>({order.tracking.stage})</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Items table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginBottom: 12 }}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                {['Item', 'Qty', 'Price', 'Total'].map(h => (
                  <th key={h} style={{ padding: '6px 8px', textAlign: h === 'Item' ? 'left' : 'right', color: '#6b7280', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={i} style={{ borderTop: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '6px 8px' }}>
                    {item.name}{item.variantUnit ? ` (${item.variantUnit})` : ''}
                  </td>
                  <td style={{ padding: '6px 8px', textAlign: 'right' }}>{item.qty}</td>
                  <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatINR(item.price)}</td>
                  <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatINR(item.lineTotal || item.price * item.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3, fontSize: 12 }}>
            {order.subtotal > 0 && (
              <TotalRow label="Subtotal" value={formatINR(order.subtotal)} />
            )}
            {order.deliveryCharge > 0 && (
              <TotalRow label="Delivery" value={formatINR(order.deliveryCharge)} />
            )}
            {order.totalGstAdded > 0 && (
              <TotalRow label="GST" value={formatINR(order.totalGstAdded)} />
            )}
            <TotalRow label="Grand Total" value={formatINR(order.grandTotal)} bold />
            {order.payment?.refundedAmount != null && order.payment.refundedAmount > 0 && (
              <TotalRow label="Refunded" value={formatINR(order.payment.refundedAmount)} color="#dc2626" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
      <div style={{ fontSize: 13, color: 'var(--text-primary, #111827)', marginTop: 1 }}>{value}</div>
    </div>
  );
}

function TotalRow({ label, value, bold, color }: { label: string; value: string; bold?: boolean; color?: string }) {
  return (
    <div style={{ display: 'flex', gap: 24, justifyContent: 'flex-end' }}>
      <span style={{ color: '#6b7280' }}>{label}</span>
      <span style={{ minWidth: 80, textAlign: 'right', fontWeight: bold ? 700 : 400, color: color ?? 'inherit' }}>{value}</span>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function KrishiDukanPage() {
  const { currentUser, tenantId } = useAuth();

  // Persisted settings from Firestore
  const [settings, setSettings] = useState<KdSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);

  // Link flow
  const [codeInput, setCodeInput] = useState('');
  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState('');

  // Unlink flow
  const [unlinking, setUnlinking] = useState(false);

  // Orders — read from Firestore kdOrders collection
  const [orders, setOrders] = useState<KdOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ upserted: number; skipped: number } | null>(null);
  const [statusFilter, setStatusFilter] = useState('');

  // ─── Load settings from Firestore ──────────────────────────────────────────
  useEffect(() => {
    if (!tenantId) return;
    void (async () => {
      try {
        const snap = await getDoc(doc(db, 'tenants', tenantId, 'settings', 'krishidukan'));
        setSettings(snap.exists() ? (snap.data() as KdSettings) : {});
      } catch {
        setSettings({});
      } finally {
        setSettingsLoading(false);
      }
    })();
  }, [tenantId]);

  // ─── Live Firestore listener on kdOrders ───────────────────────────────────
  useEffect(() => {
    if (!tenantId || !settings?.kdLinkedPhone) return;
    setOrdersLoading(true);
    setOrdersError('');
    // No orderBy — avoids needing a composite index before any docs exist.
    // Sorted client-side after fetch.
    const unsub = onSnapshot(
      collection(db, 'tenants', tenantId, 'kdOrders'),
      snap => {
        const all = (snap.docs.map(d => ({ id: d.id, ...d.data() })) as KdOrder[])
          .sort((a, b) => {
            const ta = (a as unknown as { createdAt?: { toDate(): Date } }).createdAt?.toDate?.().getTime() ?? 0;
            const tb = (b as unknown as { createdAt?: { toDate(): Date } }).createdAt?.toDate?.().getTime() ?? 0;
            return tb - ta;
          });
        setOrders(statusFilter ? all.filter(o => o.status === statusFilter) : all);
        setOrdersLoading(false);
      },
      err => {
        setOrdersError(
          err.code === 'permission-denied'
            ? 'Permission denied — Firestore rules may need deploying.'
            : 'Could not load orders.',
        );
        setOrdersLoading(false);
      }
    );
    return unsub;
  }, [tenantId, settings?.kdLinkedPhone, statusFilter]);

  // ─── Import / refresh orders from KD ───────────────────────────────────────
  const handleImportOrders = useCallback(async () => {
    if (!currentUser) return;
    setImporting(true);
    setImportResult(null);
    setOrdersError('');
    try {
      const idToken = await currentUser.getIdToken();
      const res = await fetch(kdUrl('/api/krishidukan/import-orders'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` },
      });
      const data = await res.json() as { upserted?: number; skipped?: number; error?: string };
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      setImportResult({ upserted: data.upserted ?? 0, skipped: data.skipped ?? 0 });
    } catch (e) {
      setOrdersError(e instanceof Error ? e.message : 'Could not sync orders.');
    } finally {
      setImporting(false);
    }
  }, [currentUser]);

  // ─── Link account ───────────────────────────────────────────────────────────
  async function handleLink() {
    if (!currentUser || !tenantId) return;
    const code = codeInput.trim().toUpperCase().replace(/\s/g, '');
    if (code.length !== 8) {
      setLinkError('Enter the 8-character code from your KrishiDukan account.');
      return;
    }
    setLinking(true);
    setLinkError('');
    try {
      const idToken = await currentUser.getIdToken();
      const res = await fetch(kdUrl('/api/krishidukan/link'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ code }),
      });
      const data = await res.json() as {
        linked?: boolean; phone?: string; shopName?: string; shopStatus?: string; error?: string;
      };
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);

      setSettings(prev => ({
        ...prev,
        kdLinkedPhone: data.phone,
        kdShopName: data.shopName ?? undefined,
        kdShopStatus: data.shopStatus as ShopStatus ?? undefined,
      }));
      setCodeInput('');
      await setDoc(
        doc(db, 'tenants', tenantId, 'settings', 'krishidukan'),
        { kdLinkedPhone: data.phone ?? null, kdShopName: data.shopName ?? null, kdShopStatus: data.shopStatus ?? null },
        { merge: true },
      );
    } catch (e) {
      setLinkError(e instanceof Error ? e.message : 'Could not connect. Please try again.');
    } finally {
      setLinking(false);
    }
  }

  // ─── Unlink account ─────────────────────────────────────────────────────────
  async function handleUnlink() {
    if (!currentUser || !tenantId) return;
    if (!window.confirm('Disconnect your KrishiDukan account? Order history will no longer be visible in ERP.')) return;
    setUnlinking(true);
    try {
      const idToken = await currentUser.getIdToken();
      const res = await fetch(kdUrl('/api/krishidukan/unlink'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSettings(prev => ({
        ...prev,
        kdLinkedPhone: undefined, kdShopName: undefined,
        kdShopStatus: undefined, kdShopType: undefined,
      }));
      setOrders([]);
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Could not disconnect. Please try again.');
    } finally {
      setUnlinking(false);
    }
  }

  // ─── Render ─────────────────────────────────────────────────────────────────
  if (!tenantId) return null;

  if (settingsLoading) {
    return (
      <div style={{ padding: '48px 32px', display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-secondary, #6b7280)', fontSize: 14 }}>
        <span style={{ display: 'inline-block', width: 18, height: 18, border: '2px solid #d1d5db', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        Loading KrishiDukan…
      </div>
    );
  }

  const isLinked = !!settings?.kdLinkedPhone;
  const shopStatusInfo = SHOP_STATUS_STYLE[settings?.kdShopStatus ?? ''];
  const kdPortalBase = (import.meta.env['VITE_KD_SHOP_PORTAL_URL'] as string | undefined) ?? 'https://krishidukan.com';

  const activeOrders = orders.filter(o => !['delivered', 'cancelled', 'rejected'].includes(o.status));

  return (
    <div style={{ padding: '28px 32px', maxWidth: 860, fontFamily: 'inherit' }}>

      {/* ── Page header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <span style={{ fontSize: 24 }}>🌾</span>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary, #111827)', margin: 0 }}>
              KrishiDukan
            </h2>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary, #6b7280)', margin: 0 }}>
            Manage your online marketplace presence, sync inventory and track orders.
          </p>
        </div>
        {isLinked && (
          <a
            href="/online-orders"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '8px 16px', background: 'var(--surface-raised, #f9fafb)',
              border: '1px solid var(--surface-border, #e5e7eb)', borderRadius: 8,
              fontSize: 13, fontWeight: 600, color: 'var(--text-primary, #111827)',
              textDecoration: 'none',
            }}
          >
            View all orders →
          </a>
        )}
      </div>

      {/* ── Connection card ── */}
      {isLinked ? (
        /* ── CONNECTED STATE ── */
        <div style={{
          border: '1px solid #bbf7d0', borderRadius: 16, overflow: 'hidden', marginBottom: 20,
          background: 'linear-gradient(135deg, #f0fdf4 0%, #fff 60%)',
        }}>
          {/* Shop identity bar */}
          <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: 'linear-gradient(135deg, #16a34a, #15803d)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, flexShrink: 0,
              }}>
                🌾
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary, #111827)' }}>
                  {settings?.kdShopName ?? 'KrishiDukan Account'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary, #6b7280)', marginTop: 2 }}>
                  {settings?.kdLinkedPhone}
                  {settings?.kdShopType && (
                    <span style={{ marginLeft: 8, padding: '1px 7px', background: '#f3f4f6', borderRadius: 10, fontSize: 10, fontWeight: 600, color: '#6b7280', textTransform: 'capitalize' }}>
                      {settings.kdShopType}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {shopStatusInfo && (
                <span style={{
                  padding: '4px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                  background: shopStatusInfo.bg, color: shopStatusInfo.color,
                }}>
                  {shopStatusInfo.label}
                </span>
              )}
              <button
                onClick={() => void handleUnlink()}
                disabled={unlinking}
                style={{
                  padding: '6px 14px', background: '#fff', border: '1px solid #fca5a5',
                  borderRadius: 8, fontSize: 12, fontWeight: 600, color: '#dc2626',
                  cursor: unlinking ? 'not-allowed' : 'pointer', opacity: unlinking ? 0.5 : 1,
                }}
              >
                {unlinking ? 'Disconnecting…' : 'Disconnect'}
              </button>
            </div>
          </div>

          {/* Stats bar */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
            borderTop: '1px solid #bbf7d0',
          }}>
            {[
              { label: 'Total Orders', value: String(orders.length), sub: orders.length === 0 ? 'Sync to load' : 'imported' },
              { label: 'Active Orders', value: String(activeOrders.length), sub: 'in progress' },
              { label: 'Shop Status', value: shopStatusInfo?.label.replace(/^[^\w]+/, '') ?? '—', sub: settings?.kdShopStatus?.replace(/_/g, ' ') ?? '' },
            ].map((stat, i) => (
              <div key={i} style={{
                padding: '14px 24px',
                borderLeft: i > 0 ? '1px solid #bbf7d0' : undefined,
              }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{stat.label}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary, #111827)' }}>{stat.value}</div>
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{stat.sub}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* ── NOT CONNECTED STATE ── */
        <div style={{
          border: '1px solid var(--surface-border, #e5e7eb)',
          borderRadius: 16, overflow: 'hidden', marginBottom: 20,
        }}>
          {/* Header */}
          <div style={{
            padding: '20px 24px', background: 'var(--surface-raised, #f9fafb)',
            borderBottom: '1px solid var(--surface-border, #e5e7eb)',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10, background: '#f3f4f6',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
            }}>🌾</div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary, #111827)' }}>Connect KrishiDukan</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary, #6b7280)' }}>Link your seller account to sync orders and inventory</div>
            </div>
          </div>

          {/* Two-panel body */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
            {/* Steps panel */}
            <div style={{ padding: '24px', borderRight: '1px solid var(--surface-border, #e5e7eb)' }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 16px' }}>How to connect</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { step: 1, text: 'Open KrishiDukan seller dashboard' },
                  { step: 2, text: 'Go to Dashboard → ERP Connect' },
                  { step: 3, text: 'Click "Generate Code" and copy it' },
                  { step: 4, text: 'Paste the 8-character code here' },
                ].map(({ step, text }) => (
                  <div key={step} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <span style={{
                      flexShrink: 0, width: 24, height: 24, borderRadius: '50%',
                      background: '#dcfce7', color: '#15803d',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700,
                    }}>{step}</span>
                    <span style={{ fontSize: 13, color: 'var(--text-primary, #374151)', lineHeight: 1.5 }}>{text}</span>
                  </div>
                ))}
              </div>
              <a
                href={`${kdPortalBase}/dashboard/erp-connect`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 20,
                  padding: '7px 14px', border: '1px solid #d1d5db', borderRadius: 8,
                  fontSize: 12, fontWeight: 600, color: '#374151', textDecoration: 'none',
                  background: '#fff',
                }}
              >
                Open KrishiDukan →
              </a>
            </div>

            {/* Code input panel */}
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 16px' }}>Enter Pairing Code</p>
              <input
                type="text"
                value={codeInput}
                onChange={e => { setCodeInput(e.target.value.toUpperCase()); setLinkError(''); }}
                onKeyDown={e => e.key === 'Enter' && void handleLink()}
                placeholder="e.g. AB3X7F2P"
                maxLength={10}
                style={{
                  padding: '12px 16px', border: `1px solid ${linkError ? '#fca5a5' : '#d1d5db'}`,
                  borderRadius: 10, outline: 'none', fontSize: 20, width: '100%',
                  fontFamily: 'monospace', letterSpacing: '0.2em', textTransform: 'uppercase',
                  textAlign: 'center', boxSizing: 'border-box', marginBottom: 12,
                  color: 'var(--text-primary, #111827)', background: '#fff',
                }}
              />
              {linkError && (
                <p style={{ margin: '0 0 10px', fontSize: 12, color: '#dc2626', textAlign: 'center' }}>{linkError}</p>
              )}
              <button
                onClick={() => void handleLink()}
                disabled={linking || codeInput.trim().replace(/\s/g, '').length < 6}
                style={{
                  padding: '11px 0', width: '100%',
                  background: linking ? '#d1d5db' : 'linear-gradient(135deg, #16a34a, #15803d)',
                  color: '#fff', border: 'none', borderRadius: 10, fontSize: 14,
                  fontWeight: 700, cursor: linking ? 'not-allowed' : 'pointer',
                  letterSpacing: '0.01em',
                }}
              >
                {linking ? 'Verifying…' : 'Connect Account'}
              </button>
              <p style={{ fontSize: 11, color: '#9ca3af', textAlign: 'center', margin: '12px 0 0' }}>
                Code expires in 10 minutes · one-time use
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Shop status warnings ── */}
      {isLinked && settings?.kdShopStatus === 'suspended' && (
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 10, padding: '14px 18px', marginBottom: 20, fontSize: 13, color: '#991b1b' }}>
          <span style={{ fontSize: 18, flexShrink: 0 }}>⚠️</span>
          <div>
            <strong>Shop suspended.</strong> Your KrishiDukan shop is currently suspended. Contact KrishiDukan support to reinstate it.
          </div>
        </div>
      )}
      {isLinked && settings?.kdShopStatus === 'rejected' && (
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 10, padding: '14px 18px', marginBottom: 20, fontSize: 13, color: '#991b1b' }}>
          <span style={{ fontSize: 18, flexShrink: 0 }}>✕</span>
          <div>
            <strong>Registration rejected.</strong> Your shop registration was rejected. Contact KrishiDukan support to reapply.
          </div>
        </div>
      )}

      {/* ── Panels (Inventory + Orders) when linked ── */}
      {isLinked && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Inventory sync panel */}
          {currentUser && (
            <div style={{
              border: '1px solid var(--surface-border, #e5e7eb)',
              borderRadius: 14, overflow: 'hidden',
            }}>
              <div style={{
                padding: '14px 20px',
                background: 'var(--surface-raised, #f9fafb)',
                borderBottom: '1px solid var(--surface-border, #e5e7eb)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 16 }}>📦</span>
                  <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary, #111827)' }}>Inventory Sync</span>
                </div>
                <span style={{ fontSize: 11, color: '#9ca3af' }}>Auto-syncs after each POS billing</span>
              </div>
              <div style={{ padding: '16px 20px' }}>
                <InventorySyncPanel currentUser={currentUser} tenantId={tenantId} />
              </div>
            </div>
          )}

          {/* Orders panel */}
          <div style={{
            border: '1px solid var(--surface-border, #e5e7eb)',
            borderRadius: 14, overflow: 'hidden',
          }}>
            {/* Orders header */}
            <div style={{
              padding: '14px 20px',
              background: 'var(--surface-raised, #f9fafb)',
              borderBottom: '1px solid var(--surface-border, #e5e7eb)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              flexWrap: 'wrap', gap: 8,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 16 }}>🛒</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary, #111827)' }}>Online Orders</span>
                {orders.length > 0 && (
                  <span style={{ padding: '1px 8px', background: '#eff6ff', color: '#1d4ed8', borderRadius: 10, fontSize: 11, fontWeight: 700 }}>
                    {orders.length}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  style={{
                    padding: '5px 10px', border: '1px solid var(--surface-border, #d1d5db)',
                    borderRadius: 7, fontSize: 12, color: 'var(--text-primary, #374151)',
                    background: '#fff', cursor: 'pointer',
                  }}
                >
                  <option value="">All statuses</option>
                  {Object.entries(STATUS_LABEL).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
                <button
                  onClick={() => void handleImportOrders()}
                  disabled={importing}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '6px 14px',
                    background: importing ? '#f3f4f6' : '#fff',
                    border: '1px solid var(--surface-border, #d1d5db)',
                    borderRadius: 7, fontSize: 12, fontWeight: 600,
                    cursor: importing ? 'not-allowed' : 'pointer',
                    color: importing ? '#9ca3af' : 'var(--text-primary, #374151)',
                  }}
                >
                  <span style={{ fontSize: 14, lineHeight: 1 }}>⟳</span>
                  {importing ? 'Syncing…' : 'Sync Orders'}
                </button>
                {importResult && (
                  <span style={{ fontSize: 11, color: '#15803d', fontWeight: 600 }}>
                    ✓ {importResult.upserted} synced
                  </span>
                )}
              </div>
            </div>

            {/* Orders body */}
            <div style={{ padding: '16px 20px' }}>
              {ordersLoading && (
                <div style={{ padding: '32px 0', textAlign: 'center', color: '#9ca3af', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <span style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid #d1d5db', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  Loading orders…
                </div>
              )}

              {!ordersLoading && ordersError && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 8, padding: '12px 16px', fontSize: 13, color: '#dc2626' }}>
                  <span>⚠</span>
                  <span style={{ flex: 1 }}>{ordersError}</span>
                  <button
                    onClick={() => void handleImportOrders()}
                    style={{ fontSize: 12, color: '#dc2626', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0 }}
                  >
                    Retry
                  </button>
                </div>
              )}

              {!ordersLoading && !ordersError && orders.length === 0 && (
                <div style={{ padding: '36px 24px', textAlign: 'center', color: '#9ca3af' }}>
                  <div style={{ fontSize: 36, marginBottom: 10 }}>📦</div>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--text-primary, #374151)' }}>No orders yet</p>
                  <p style={{ margin: '6px 0 16px', fontSize: 12 }}>
                    {statusFilter
                      ? `No ${STATUS_LABEL[statusFilter] ?? statusFilter} orders found.`
                      : 'Click "Sync Orders" to import your KrishiDukan orders.'}
                  </p>
                  {!statusFilter && (
                    <button
                      onClick={() => void handleImportOrders()}
                      disabled={importing}
                      style={{
                        padding: '8px 20px', background: '#16a34a', color: '#fff',
                        border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Sync Orders Now
                    </button>
                  )}
                </div>
              )}

              {!ordersLoading && orders.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {orders.map(order => <OrderCard key={order.id} order={order} />)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

