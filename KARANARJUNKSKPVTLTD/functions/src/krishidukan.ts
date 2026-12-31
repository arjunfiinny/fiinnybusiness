/**
 * ERP ↔ KrishiDukan integration Cloud Functions.
 *
 * These three endpoints let an ERP admin connect their KrishiDukan seller
 * account to their ERP tenant, fetch their online orders, and disconnect when
 * needed. All communication with the KrishiDukan server is backend-to-backend
 * (using a shared service secret) so no KrishiDukan credentials are ever
 * exposed to the browser.
 *
 * Security model (server-enforced; nothing from the client is trusted):
 *   • Caller must present a valid ERP Firebase ID token.
 *   • Caller's tenantId is read from users/{uid} in Firestore — never from
 *     the request body — so a user cannot act for a different tenant.
 *   • Caller must hold role 'admin' or 'shopkeeper' within that tenant.
 *   • The KrishiDukan phone number is provided by the caller but only stored
 *     after the KrishiDukan server confirms the account exists.
 *   • Orders are fetched through the KrishiDukan API; ERP Cloud Functions
 *     never read the KrishiDukan Firestore directly.
 */

import * as admin from 'firebase-admin';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import * as logger from 'firebase-functions/logger';
import { onRequest } from 'firebase-functions/v2/https';
import corsLib from 'cors';
import type { Request, Response } from 'express';

// ─── CORS ─────────────────────────────────────────────────────────────────────
const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'https://finny-erp-uat.web.app',
  'https://karanarjun-pvt-ltd.web.app',
  'https://karanarjunerp.com',
  'https://www.karanarjunerp.com',
];
const cors = corsLib({ origin: ALLOWED_ORIGINS, methods: ['GET', 'POST', 'OPTIONS'] });

// ─── KrishiDukan config (lazy — not at module load) ───────────────────────────
function getKdSecret(): string {
  const v = process.env.KD_ERP_SERVICE_SECRET;
  if (!v) throw httpError(500, 'KrishiDukan service secret not configured (KD_ERP_SERVICE_SECRET missing)');
  return v;
}
function getKdApiBase(): string {
  return (process.env.KD_API_BASE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
function httpError(status: number, msg: string): HttpError {
  return new HttpError(status, msg);
}

/** Verifies the ERP Firebase ID token from Authorization header. */
async function authenticate(req: Request): Promise<admin.auth.DecodedIdToken> {
  const header = req.headers.authorization ?? '';
  if (!header.startsWith('Bearer ')) throw httpError(401, 'Missing or malformed Authorization header');
  try {
    return await admin.auth().verifyIdToken(header.slice(7));
  } catch {
    throw httpError(401, 'Invalid or expired ID token');
  }
}

interface CallerContext {
  uid: string;
  tenantId: string;
  role: string;
}

/**
 * Reads the caller's tenantId and role from Firestore (never from the request).
 * Throws 403 if the caller is not an admin or shopkeeper.
 */
async function resolveCallerContext(uid: string): Promise<CallerContext> {
  const snap = await getFirestore().doc(`users/${uid}`).get();
  if (!snap.exists) throw httpError(403, 'User record not found.');
  const d = snap.data()!;
  const tenantId = d.tenantId as string | undefined;
  const role = d.role as string | undefined;
  if (!tenantId) throw httpError(403, 'No tenant associated with this account.');
  if (role !== 'admin' && role !== 'shopkeeper') {
    throw httpError(403, 'Only admins and shopkeepers can manage the KrishiDukan connection.');
  }
  return { uid, tenantId, role };
}

/** Wraps a handler in CORS + unified error handling. */
function withCors(handler: (req: Request, res: Response) => Promise<void>) {
  return (req: Request, res: Response): void => {
    cors(req, res, async () => {
      try {
        await handler(req, res);
      } catch (err) {
        if (err instanceof HttpError) {
          res.status(err.status).json({ error: err.message });
        } else {
          logger.error('[krishidukan] Unhandled error', err);
          res.status(500).json({ error: 'Internal server error' });
        }
      }
    });
  };
}

/** GETs a KrishiDukan API endpoint with the shared service secret. */
async function kdGet(path: string): Promise<{ ok: boolean; status: number; data: unknown }> {
  const url = `${getKdApiBase()}${path}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${getKdSecret()}` },
  });
  let data: unknown;
  try { data = await res.json(); } catch { data = null; }
  return { ok: res.ok, status: res.status, data };
}

/** POSTs to a KrishiDukan API endpoint with the shared service secret. */
async function kdPost(path: string, body: unknown): Promise<{ ok: boolean; status: number; data: unknown }> {
  const url = `${getKdApiBase()}${path}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${getKdSecret()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  let data: unknown;
  try { data = await res.json(); } catch { data = null; }
  return { ok: res.ok, status: res.status, data };
}

// ─── verifyAndLinkKrishiDukanAccount ─────────────────────────────────────────
/**
 * POST /api/krishidukan/link
 * Body: { code: string }
 *
 * Exchanges a KrishiDukan pairing code for the seller's shop info, then stores
 * the link in tenants/{tenantId}/settings/krishidukan. The code is generated by
 * the seller in their KrishiDukan dashboard and proves account ownership without
 * requiring KD admin approval.
 *
 * If a link already exists for the same phone, the call is idempotent (updates
 * cached shop info). If a DIFFERENT phone is already linked, returns 409 —
 * the caller must unlink first.
 */
export const verifyAndLinkKrishiDukanAccount = onRequest(
  { region: 'asia-south1' },
  withCors(async (req, res) => {
    if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }

    const decoded = await authenticate(req);
    const caller = await resolveCallerContext(decoded.uid);

    const code = String((req.body as Record<string, unknown>)?.code ?? '').trim().toUpperCase();
    if (!code) throw httpError(400, 'A pairing code is required.');

    // Exchange the code for shop info via KrishiDukan server.
    const kdRes = await kdPost('/api/erp/verify-link-code', { code });
    if (kdRes.status === 404 || kdRes.status === 410) {
      const msg = (kdRes.data as { error?: string })?.error ?? 'Invalid or expired code.';
      throw httpError(400, msg);
    }
    if (!kdRes.ok) {
      logger.error('[krishidukan] verify-link-code error', { status: kdRes.status, data: kdRes.data });
      throw httpError(502, 'Could not reach KrishiDukan. Please try again.');
    }

    const shopInfo = kdRes.data as {
      phone: string;
      shopName?: string;
      status?: string;
      type?: string;
    };
    const e164 = shopInfo.phone;

    // Check for conflicting existing link.
    const settingsRef = getFirestore().doc(
      `tenants/${caller.tenantId}/settings/krishidukan`,
    );
    const existing = await settingsRef.get();
    if (existing.exists) {
      const linked = existing.data()?.kdLinkedPhone as string | undefined;
      if (linked && linked !== e164) {
        throw httpError(
          409,
          `This tenant already has a different KrishiDukan account linked (${linked}). Unlink it first.`,
        );
      }
    }

    const now = FieldValue.serverTimestamp();
    await settingsRef.set(
      {
        kdLinkedPhone: e164,
        kdShopName: shopInfo.shopName ?? null,
        kdShopStatus: shopInfo.status ?? null,
        kdShopType: shopInfo.type ?? 'retailer',
        kdLinkedAt: now,
        kdLinkedBy: caller.uid,
        kdStatusUpdatedAt: now,
      },
      { merge: true },
    );

    logger.info(`[krishidukan] ${caller.tenantId} linked to KD account ${e164} via pairing code`);
    res.json({
      linked: true,
      phone: e164,
      shopName: shopInfo.shopName ?? null,
      shopStatus: shopInfo.status ?? null,
    });
  }),
);

// ─── getKrishiDukanOrders ─────────────────────────────────────────────────────
/**
 * GET /api/krishidukan/orders?limit=<n>&after=<iso>&status=<status>
 *
 * Fetches the caller's tenant's KrishiDukan online orders. The linked phone is
 * read from settings/krishidukan — the caller cannot supply their own phone.
 * Also refreshes the cached shop status on each call.
 */
export const getKrishiDukanOrders = onRequest(
  { region: 'asia-south1' },
  withCors(async (req, res) => {
    if (req.method !== 'GET') { res.status(405).json({ error: 'Method not allowed' }); return; }

    const decoded = await authenticate(req);
    const caller = await resolveCallerContext(decoded.uid);

    const settingsSnap = await admin.firestore()
      .doc(`tenants/${caller.tenantId}/settings/krishidukan`)
      .get();

    const kdLinkedPhone = settingsSnap.data()?.kdLinkedPhone as string | undefined;
    if (!kdLinkedPhone) {
      throw httpError(400, 'No KrishiDukan account linked. Connect an account first.');
    }

    // Build the KD API URL forwarding pagination params.
    const { limit, after, status } = req.query as Record<string, string | undefined>;
    const qp = new URLSearchParams();
    qp.set('phone', kdLinkedPhone);
    if (limit) qp.set('limit', limit);
    if (after) qp.set('after', after);
    if (status) qp.set('status', status);

    const kdRes = await kdGet(`/api/erp/seller-orders?${qp.toString()}`);
    if (!kdRes.ok) {
      logger.error('[krishidukan] seller-orders error', { status: kdRes.status, data: kdRes.data });
      throw httpError(502, 'Could not fetch orders from KrishiDukan. Please try again.');
    }

    // Opportunistically refresh cached shop status — only write back blocking states
    // (suspended/rejected) so we never overwrite an 'active' link with 'pending_review'.
    void kdGet(`/api/erp/shop-info?phone=${encodeURIComponent(kdLinkedPhone)}`).then(infoRes => {
      if (infoRes.ok) {
        const info = infoRes.data as { status?: string };
        if (info.status === 'suspended' || info.status === 'rejected') {
          getFirestore()
            .doc(`tenants/${caller.tenantId}/settings/krishidukan`)
            .set(
              { kdShopStatus: info.status, kdStatusUpdatedAt: FieldValue.serverTimestamp() },
              { merge: true },
            )
            .catch(() => {});
        }
      }
    });

    res.json(kdRes.data);
  }),
);

// ─── syncKrishiDukanInventory ─────────────────────────────────────────────────
/**
 * POST /api/krishidukan/sync-inventory
 * Body: { items: { productId, name, price, mrp, quantity }[] }
 *
 * Proxies an inventory update to KrishiDukan using the service secret so the
 * ERP API key never lives in browser memory. Items may be an empty array for a
 * "ping" sync that lets KD record the connection is active.
 */
export const syncKrishiDukanInventory = onRequest(
  { region: 'asia-south1' },
  withCors(async (req, res) => {
    if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }

    const decoded = await authenticate(req);
    const caller = await resolveCallerContext(decoded.uid);

    const settingsSnap = await getFirestore()
      .doc(`tenants/${caller.tenantId}/settings/krishidukan`)
      .get();
    const kdLinkedPhone = settingsSnap.data()?.kdLinkedPhone as string | undefined;
    if (!kdLinkedPhone) {
      throw httpError(400, 'No KrishiDukan account linked.');
    }

    // Fetch the seller's KrishiDukan product catalogue.
    const kdRes = await kdGet(`/api/erp/seller-products?phone=${encodeURIComponent(kdLinkedPhone)}`);
    if (!kdRes.ok) {
      logger.error('[krishidukan] seller-products error', { status: kdRes.status, data: kdRes.data });
      throw httpError(502, 'Could not fetch products from KrishiDukan. Please try again.');
    }

    interface KdProduct {
      kdProductId: string;
      name: string;
      category: string;
      description: string;
      imageUrl: string;
      sellingPrice: number;    // → ERP sellingPrice (sales rate)
      defaultPrice: number;    // → ERP purchasePrice (retailer rate)
      mrp: number;             // → ERP maxRetailPrice
      unit: string;            // → ERP unitMeasure + baseUnit (label only, e.g. "Kg")
      unitSize: number | null; // → ERP unitSize (numeric pack size, e.g. 50)
      stock: number;
      hsnCode: string;
      gstRate: number;
      gstApplicable: boolean;
      variants: { unit: string; price: number; stock: number }[];
    }

    const { products } = kdRes.data as { products: KdProduct[] };
    if (!products?.length) {
      res.json({ upserted: 0, failed: 0, message: 'No products found on KrishiDukan.' });
      return;
    }

    // Upsert products into tenants/{tenantId}/products keyed by kdProductId.
    const db = getFirestore();
    const colRef = db.collection(`tenants/${caller.tenantId}/products`);
    const now = FieldValue.serverTimestamp();

    // Batch writes (max 500 per batch).
    let upserted = 0;
    let failed = 0;
    const BATCH_SIZE = 400;

    for (let i = 0; i < products.length; i += BATCH_SIZE) {
      const chunk = products.slice(i, i + BATCH_SIZE);
      const batch = db.batch();
      for (const p of chunk) {
        try {
          // Check for existing ERP product with this kdProductId to avoid duplicates.
          const existing = await colRef.where('kdProductId', '==', p.kdProductId).limit(1).get();
          const ref = existing.empty ? colRef.doc() : existing.docs[0].ref;
          batch.set(ref, {
            kdProductId:    p.kdProductId,
            name:           p.name,
            category:       p.category   || null,
            description:    p.description || null,
            imageUrl:       p.imageUrl   || null,
            // Rates mapped to ERP field names
            sellingPrice:   p.sellingPrice,            // sales rate
            maxRetailPrice: p.mrp || p.sellingPrice,   // MRP
            purchasePrice:  p.defaultPrice || p.sellingPrice, // retailer/purchase rate
            // Unit & pack size — ERP reads baseUnit/unitMeasure for label, unitSize for number
            unitMeasure:    p.unit || 'pcs',
            baseUnit:       p.unit || 'pcs',
            unitSize:       p.unitSize ?? null,
            // Stock
            stock:          p.stock,
            stockQuantity:  p.stock,
            // GST
            hsnCode:        p.hsnCode || null,
            gstRate:        p.gstRate,
            gstApplicable:  p.gstApplicable,
            // Variants (each carries unit, unitSize, price, stock)
            variants:       p.variants,
            // Metadata
            source:         'krishidukan',
            syncedAt:       now,
            updatedAt:      now,
          }, { merge: true });
          upserted++;
        } catch (e) {
          logger.warn('[krishidukan] failed to upsert product', { kdProductId: p.kdProductId, e });
          failed++;
        }
      }
      await batch.commit();
    }

    logger.info(`[krishidukan] synced ${upserted} products for ${caller.tenantId}`);
    res.json({ upserted, failed });
  }),
);

// ─── importKdOrders ───────────────────────────────────────────────────────────
/**
 * POST /api/krishidukan/import-orders
 *
 * Fetches orders from KrishiDukan and upserts them into
 * tenants/{tenantId}/kdOrders/{orderId}.
 *
 * Strategy:
 *   - Skip cancelled and rejected orders entirely.
 *   - Terminal orders (delivered) already in Firestore are never overwritten.
 *   - Active orders (placed/accepted/dispatched/out_for_delivery/reassigning)
 *     are always refreshed with the latest status from KD.
 *   - Fetches up to 10 pages (500 orders) per call.
 */
export const importKdOrders = onRequest(
  { region: 'asia-south1', timeoutSeconds: 120 },
  withCors(async (req, res) => {
    if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }

    const decoded = await authenticate(req);
    const caller = await resolveCallerContext(decoded.uid);

    const settingsSnap = await getFirestore()
      .doc(`tenants/${caller.tenantId}/settings/krishidukan`)
      .get();
    const kdLinkedPhone = settingsSnap.data()?.kdLinkedPhone as string | undefined;
    if (!kdLinkedPhone) throw httpError(400, 'No KrishiDukan account linked.');

    const SKIP    = new Set(['cancelled', 'rejected']);
    const TERMINAL = new Set(['delivered', 'cancelled', 'rejected']);

    const db = getFirestore();
    const col = db.collection(`tenants/${caller.tenantId}/kdOrders`);

    // Load IDs of orders already saved as terminal so we don't overwrite them.
    const terminalSnap = await col.where('isTerminal', '==', true).select().get();
    const savedTerminalIds = new Set(terminalSnap.docs.map(d => d.id));

    const MAX_PAGES = 10;
    const PAGE_SIZE = 50;
    let cursor: string | null = null;
    let upserted = 0;
    let skipped = 0;

    for (let page = 0; page < MAX_PAGES; page++) {
      const qp = new URLSearchParams({ phone: kdLinkedPhone, limit: String(PAGE_SIZE) });
      if (cursor) qp.set('after', cursor);

      const kdRes = await kdGet(`/api/erp/seller-orders?${qp.toString()}`);
      if (!kdRes.ok) {
        logger.error('[importKdOrders] seller-orders error', { status: kdRes.status });
        throw httpError(502, 'Could not fetch orders from KrishiDukan.');
      }

      const { orders, hasMore, nextCursor } = kdRes.data as {
        orders: {
          id: string; status: string; createdAt: string | null;
          customerName: string; customerPhone: string;
          items: unknown[]; subtotal: number; deliveryCharge: number;
          totalGstAdded: number; grandTotal: number;
          payment: unknown; invoiceNumber: string | null; tracking: unknown;
        }[];
        hasMore: boolean;
        nextCursor: string | null;
      };

      const batch = db.batch();
      const now = FieldValue.serverTimestamp();

      for (const order of orders) {
        if (SKIP.has(order.status)) { skipped++; continue; }

        const isTerminal = TERMINAL.has(order.status);

        // Terminal orders already saved — don't overwrite.
        if (isTerminal && savedTerminalIds.has(order.id)) { skipped++; continue; }

        batch.set(col.doc(order.id), {
          kdOrderId:      order.id,
          status:         order.status,
          isTerminal,
          createdAt:      order.createdAt ? new Date(order.createdAt) : null,
          customerName:   order.customerName,
          customerPhone:  order.customerPhone,
          items:          order.items,
          subtotal:       order.subtotal,
          deliveryCharge: order.deliveryCharge,
          totalGstAdded:  order.totalGstAdded,
          grandTotal:     order.grandTotal,
          payment:        order.payment ?? null,
          invoiceNumber:  order.invoiceNumber ?? null,
          tracking:       order.tracking ?? null,
          source:         'krishidukan',
          syncedAt:       now,
        }, { merge: true });
        upserted++;
      }

      await batch.commit();

      if (!hasMore || !nextCursor) break;
      cursor = nextCursor;
    }

    logger.info(`[importKdOrders] ${caller.tenantId}: upserted=${upserted} skipped=${skipped}`);
    res.json({ upserted, skipped });
  }),
);

// ─── unlinkKrishiDukanAccount ─────────────────────────────────────────────────
/**
 * POST /api/krishidukan/unlink
 *
 * Removes the KrishiDukan link and all cached shop info from the tenant's
 * settings. Does not delete any locally-cached order data (there is none —
 * orders are always fetched live from KrishiDukan).
 */
export const unlinkKrishiDukanAccount = onRequest(
  { region: 'asia-south1' },
  withCors(async (req, res) => {
    if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }

    const decoded = await authenticate(req);
    const caller = await resolveCallerContext(decoded.uid);

    const settingsRef = getFirestore().doc(
      `tenants/${caller.tenantId}/settings/krishidukan`,
    );

    await settingsRef.set(
      {
        kdLinkedPhone: FieldValue.delete(),
        kdShopName: FieldValue.delete(),
        kdShopStatus: FieldValue.delete(),
        kdShopType: FieldValue.delete(),
        kdLinkedAt: FieldValue.delete(),
        kdLinkedBy: FieldValue.delete(),
        kdStatusUpdatedAt: FieldValue.delete(),
      },
      { merge: true },
    );

    logger.info(`[krishidukan] ${caller.tenantId} unlinked KrishiDukan account`);
    res.json({ unlinked: true });
  }),
);
