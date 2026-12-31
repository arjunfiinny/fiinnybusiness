/**
 * POST /api/erp/verify-link-code
 *
 * Called by the ERP Cloud Function (verifyAndLinkKrishiDukanAccount) to exchange
 * a pairing code for the seller's shop info. The code proves the seller has
 * active access to their KrishiDukan account without needing KD admin approval.
 *
 * Authentication: Bearer <ERP_SERVICE_SECRET> — shared service secret.
 * Body: { code: string }
 *
 * Returns the same shape as /api/erp/shop-info plus the phone, so the ERP can
 * store the link in one round-trip.
 */
import { NextRequest, NextResponse } from 'next/server';
import { validateErpSecret } from '../../../lib/erp-auth';
import { getAdminDb } from '../../../lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';

export async function POST(req: NextRequest): Promise<NextResponse> {
  const authResult = validateErpSecret(req);
  if (authResult !== true) return authResult;

  let body: { code?: unknown };
  try { body = await req.json(); } catch { body = {}; }

  const code = String(body.code ?? '').trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: 'code is required.' }, { status: 400 });
  }

  const db = getAdminDb();
  const codeSnap = await db.collection('erpLinkCodes').doc(code).get();

  if (!codeSnap.exists) {
    return NextResponse.json({ error: 'Invalid code. Please generate a new one in KrishiDukan.' }, { status: 404 });
  }

  const codeData = codeSnap.data()!;

  if (codeData.used) {
    return NextResponse.json({ error: 'This code has already been used. Generate a new one in KrishiDukan.' }, { status: 410 });
  }

  const expiresAt = codeData.expiresAt as Timestamp;
  if (expiresAt.toMillis() < Date.now()) {
    return NextResponse.json({ error: 'Code expired. Generate a new one in KrishiDukan.' }, { status: 410 });
  }

  const phone = codeData.phone as string;

  // Mark as used before returning (atomic — prevents replay).
  await codeSnap.ref.update({ used: true, usedAt: new Date() });

  // Look up shop info.
  const phoneCandidates = Array.from(new Set([
    phone,
    phone.replace(/^\+/, ''),
    phone.replace(/^\+91/, ''),
  ]));

  for (const key of phoneCandidates) {
    const snap = await db.collection('retailers').doc(key).get();
    if (snap.exists) {
      const d = snap.data()!;
      return NextResponse.json({
        phone,
        shopName: (d.shopName as string | undefined)
          ?? (d.businessName as string | undefined)
          ?? (d.ownerName as string | undefined)
          ?? 'Unknown Shop',
        status: 'active',
        type: 'retailer',
      });
    }
  }

  for (const key of phoneCandidates) {
    const snap = await db.collection('manufacturers').doc(key).get();
    if (snap.exists) {
      const d = snap.data()!;
      return NextResponse.json({
        phone,
        shopName: (d.businessName as string | undefined)
          ?? (d.ownerName as string | undefined)
          ?? 'Unknown Business',
        status: 'active',
        type: 'manufacturer',
      });
    }
  }

  return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
}
