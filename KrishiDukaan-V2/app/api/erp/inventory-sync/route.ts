/**
 * POST /api/erp/inventory-sync
 *
 * Called by the ERP Cloud Function (syncKrishiDukanInventory) to push the
 * retailer's current stock levels into KrishiDukan. The ERP service secret
 * authenticates the call — the secret never reaches the browser.
 *
 * Body: {
 *   phone: string,                                 // E.164 seller phone
 *   items: { productId, name, price, mrp, quantity }[]
 * }
 *
 * Returns: { upserted: number, failed: number }
 */
import { NextRequest, NextResponse } from 'next/server';
import { validateErpSecret } from '../../../lib/erp-auth';
import { getAdminDb } from '../../../lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

interface SyncItem {
  productId?: string;
  name?: string;
  price?: number;
  mrp?: number;
  quantity?: number;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const authResult = validateErpSecret(req);
  if (authResult !== true) return authResult;

  let body: { phone?: unknown; items?: unknown };
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const phone = String(body.phone ?? '').trim();
  if (!phone) {
    return NextResponse.json({ error: 'phone is required.' }, { status: 400 });
  }

  const items = Array.isArray(body.items) ? (body.items as SyncItem[]) : [];

  const db = getAdminDb();

  // Confirm the seller exists.
  const phoneCandidates = Array.from(new Set([
    phone,
    phone.replace(/^\+/, ''),
    phone.replace(/^\+91/, ''),
  ]));

  let sellerRef: FirebaseFirestore.DocumentReference | null = null;
  for (const key of phoneCandidates) {
    const snap = await db.collection('retailers').doc(key).get();
    if (snap.exists) { sellerRef = snap.ref; break; }
  }
  if (!sellerRef) {
    for (const key of phoneCandidates) {
      const snap = await db.collection('manufacturers').doc(key).get();
      if (snap.exists) { sellerRef = snap.ref; break; }
    }
  }
  if (!sellerRef) {
    return NextResponse.json({ error: 'Seller not found.' }, { status: 404 });
  }

  if (items.length === 0) {
    // Ping sync — just record the last sync time.
    await sellerRef.set({ erpLastSync: FieldValue.serverTimestamp() }, { merge: true });
    return NextResponse.json({ upserted: 0, failed: 0 });
  }

  // Write inventory items to retailers/{phone}/erpInventory/{productId}.
  const batch = db.batch();
  let upserted = 0;
  let failed = 0;

  for (const item of items) {
    if (!item.productId) { failed++; continue; }
    try {
      const ref = sellerRef.collection('erpInventory').doc(item.productId);
      batch.set(ref, {
        productId: item.productId,
        name: item.name ?? null,
        price: item.price ?? null,
        mrp: item.mrp ?? null,
        quantity: item.quantity ?? 0,
        updatedAt: FieldValue.serverTimestamp(),
      }, { merge: true });
      upserted++;
    } catch {
      failed++;
    }
  }

  if (upserted > 0) {
    batch.set(sellerRef, { erpLastSync: FieldValue.serverTimestamp() }, { merge: true });
    await batch.commit();
  }

  return NextResponse.json({ upserted, failed });
}
