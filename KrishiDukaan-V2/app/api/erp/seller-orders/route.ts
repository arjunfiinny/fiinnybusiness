/**
 * GET /api/erp/seller-orders?phone=<phone>&limit=<n>&after=<iso>&status=<status>
 *
 * Returns a paginated list of orders placed to a KrishiDukan seller's shop,
 * for display inside the ERP's /krishidukan page.
 *
 * Authentication: Bearer <ERP_SERVICE_SECRET>
 *
 * Query parameters:
 *   phone  — seller phone in any normalizable format (required)
 *   limit  — page size, default 20, capped at 50
 *   after  — ISO 8601 timestamp cursor from the previous page's nextCursor
 *   status — optional filter: placed | accepted | dispatched | delivered | etc.
 *
 * PII handling: customerPhone is masked before leaving this server.
 * Full phone numbers are never sent to the ERP.
 *
 * Uses the composite index (sellerPhone ASC, createdAt DESC) which exists in
 * firestore.indexes.json and handles the most common seller dashboard query.
 */
import { NextRequest, NextResponse } from 'next/server';
import { Timestamp } from 'firebase-admin/firestore';
import { validateErpSecret, normalizePhoneDigits, toE164 } from '../../../lib/erp-auth';
import { getAdminDb } from '../../../lib/firebase-admin';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

function maskPhone(phone?: string): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 5) return '•••••';
  return `+91 ••••• ${digits.slice(-5)}`;
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const authResult = validateErpSecret(req);
  if (authResult !== true) return authResult;

  const params = req.nextUrl.searchParams;

  const rawPhone = params.get('phone') ?? '';
  const digits = normalizePhoneDigits(rawPhone);
  if (!digits) {
    return NextResponse.json({ error: 'A valid phone number is required.' }, { status: 400 });
  }
  const e164 = toE164(digits);

  const limitParam = parseInt(params.get('limit') ?? String(DEFAULT_LIMIT), 10);
  const limit = Number.isFinite(limitParam) && limitParam > 0
    ? Math.min(limitParam, MAX_LIMIT)
    : DEFAULT_LIMIT;

  const afterParam = params.get('after');
  const statusFilter = params.get('status') ?? null;

  const db = getAdminDb();

  // Build base query. Composite index (sellerPhone ASC, createdAt DESC) covers this.
  let baseQuery = db.collection('orders')
    .where('sellerPhone', '==', e164)
    .orderBy('createdAt', 'desc');

  // Cursor-based pagination via createdAt timestamp.
  if (afterParam) {
    const afterMs = Date.parse(afterParam);
    if (!Number.isNaN(afterMs)) {
      baseQuery = baseQuery.startAfter(Timestamp.fromMillis(afterMs)) as typeof baseQuery;
    }
  }

  const snap = await baseQuery.limit(limit + 1).get();
  const hasMore = snap.docs.length > limit;
  const docs = hasMore ? snap.docs.slice(0, limit) : snap.docs;

  // Apply optional status filter in-memory to avoid requiring an extra composite index.
  const filtered = statusFilter
    ? docs.filter(d => d.data().status === statusFilter)
    : docs;

  const orders = filtered.map(docSnap => {
    const d = docSnap.data();
    const createdAt: string | null = (d.createdAt as Timestamp | undefined)
      ?.toDate()
      .toISOString() ?? null;

    return {
      id: docSnap.id,
      status: (d.status as string | undefined) ?? 'unknown',
      createdAt,
      customerName: (d.customerName as string | undefined) ?? '',
      customerPhone: maskPhone(d.customerPhone as string | undefined),
      items: ((d.items as unknown[]) ?? []).map((item: unknown) => {
        const i = item as Record<string, unknown>;
        return {
          name: (i.name as string | undefined) ?? '',
          qty: (i.qty as number | undefined) ?? 0,
          variantUnit: (i.variantUnit as string | undefined) ?? null,
          price: (i.price as number | undefined) ?? 0,
          lineTotal: (i.lineTotal as number | undefined) ?? 0,
        };
      }),
      subtotal: (d.subtotal as number | undefined) ?? 0,
      deliveryCharge: (d.deliveryCharge as number | undefined) ?? 0,
      totalGstAdded: (d.totalGstAdded as number | undefined) ?? 0,
      grandTotal: (d.grandTotal as number | undefined) ?? (d.total as number | undefined) ?? 0,
      payment: d.payment
        ? {
            status: ((d.payment as Record<string, unknown>).status as string | undefined) ?? 'pending',
            paidAt: ((d.payment as Record<string, unknown>).paidAt as string | undefined) ?? null,
            mode: ((d.payment as Record<string, unknown>).mode as string | undefined) ?? null,
            refundedAmount: ((d.payment as Record<string, unknown>).refundedAmount as number | undefined) ?? null,
          }
        : null,
      invoiceNumber: (d.invoiceNumber as string | undefined) ?? null,
      tracking: d.tracking
        ? {
            url: ((d.tracking as Record<string, unknown>).url as string | undefined) ?? '',
            stage: (d.shipment as Record<string, unknown> | undefined)?.stage ?? null,
          }
        : null,
    };
  });

  const nextCursor = hasMore && docs.length > 0
    ? ((docs[docs.length - 1].data().createdAt as Timestamp | undefined)
        ?.toDate()
        .toISOString() ?? null)
    : null;

  return NextResponse.json({ orders, hasMore, nextCursor });
}
