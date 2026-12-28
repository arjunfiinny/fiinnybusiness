/**
 * POST /api/erp/generate-link-code
 *
 * Called by an authenticated KrishiDukan seller from their dashboard.
 * Generates a short-lived pairing code they can share with their ERP admin
 * to prove they own this KrishiDukan account — no KD admin approval needed.
 *
 * Authentication: Firebase ID token (Bearer) of the logged-in seller.
 * Rate: any previous unused code for this phone is invalidated before creating a new one.
 */
import { NextRequest, NextResponse } from 'next/server';
import { requireSeller } from '../../../lib/seller-auth';
import { getAdminDb } from '../../../lib/firebase-admin';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';

const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
// No ambiguous chars (I, O, 0, 1) for easy transcription.
const CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LEN = 8;

function generateCode(): string {
  let code = '';
  for (let i = 0; i < CODE_LEN; i++) {
    code += CHARSET[Math.floor(Math.random() * CHARSET.length)];
  }
  return code;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  // Admins can generate a code on behalf of any shop by passing shopPhone in the body.
  let shopPhone: string | null = null;
  try {
    const body = await req.clone().json() as { shopPhone?: unknown };
    shopPhone = typeof body.shopPhone === 'string' ? body.shopPhone : null;
  } catch { /* no body — regular seller self-service */ }

  const caller = await requireSeller(req, shopPhone);
  if (caller instanceof NextResponse) return caller;

  const db = getAdminDb();
  const phone = caller.phone;
  const expiresAt = Timestamp.fromMillis(Date.now() + CODE_TTL_MS);

  // Invalidate any existing unused codes for this phone.
  const existing = await db.collection('erpLinkCodes')
    .where('phone', '==', phone)
    .where('used', '==', false)
    .get();
  const batch = db.batch();
  existing.docs.forEach(d => batch.delete(d.ref));

  // Generate a unique code (retry on collision — astronomically unlikely).
  let code = generateCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    const snap = await db.collection('erpLinkCodes').doc(code).get();
    if (!snap.exists) break;
    code = generateCode();
  }

  batch.set(db.collection('erpLinkCodes').doc(code), {
    phone,
    expiresAt,
    used: false,
    createdAt: FieldValue.serverTimestamp(),
  });

  await batch.commit();

  return NextResponse.json({
    code,
    expiresAt: expiresAt.toDate().toISOString(),
  });
}
