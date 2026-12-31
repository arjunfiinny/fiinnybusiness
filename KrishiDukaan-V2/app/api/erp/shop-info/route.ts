/**
 * GET /api/erp/shop-info?phone=<phone>
 *
 * Called by the ERP Cloud Function (verifyAndLinkKrishiDukanAccount) to confirm
 * that a KrishiDukan retailer or manufacturer account exists for a given phone
 * number before the ERP stores the cross-project link.
 *
 * Authentication: Bearer <ERP_SERVICE_SECRET> — shared service secret,
 * never exposed to browser clients.
 *
 * Returns the shop's name and status so the ERP can display confirmation to
 * the admin and cache the shop name alongside the link.
 */
import { NextRequest, NextResponse } from 'next/server';
import { validateErpSecret, normalizePhoneDigits, toE164 } from '../../../lib/erp-auth';
import { getAdminDb } from '../../../lib/firebase-admin';

export async function GET(req: NextRequest): Promise<NextResponse> {
  const authResult = validateErpSecret(req);
  if (authResult !== true) return authResult;

  const rawPhone = req.nextUrl.searchParams.get('phone') ?? '';
  const digits = normalizePhoneDigits(rawPhone);
  if (!digits) {
    return NextResponse.json({ error: 'A valid phone number is required.' }, { status: 400 });
  }

  const e164 = toE164(digits);
  const db = getAdminDb();

  // KrishiDukan stores retailer and manufacturer docs keyed by their E.164 phone.
  // Try E.164 first, then fall back to bare digits variants for older records.
  const phoneCandidates = Array.from(new Set([e164, `+${digits}`, digits]));

  for (const key of phoneCandidates) {
    const snap = await db.collection('retailers').doc(key).get();
    if (snap.exists) {
      const d = snap.data()!;
      return NextResponse.json({
        phone: e164,
        shopName: (d.shopName as string | undefined)
          ?? (d.businessName as string | undefined)
          ?? (d.ownerName as string | undefined)
          ?? 'Unknown Shop',
        status: (d.status as string | undefined)
          ?? ((d.active as boolean | undefined) ? 'active' : 'pending_review'),
        type: 'retailer',
      });
    }
  }

  for (const key of phoneCandidates) {
    const snap = await db.collection('manufacturers').doc(key).get();
    if (snap.exists) {
      const d = snap.data()!;
      return NextResponse.json({
        phone: e164,
        shopName: (d.businessName as string | undefined)
          ?? (d.ownerName as string | undefined)
          ?? 'Unknown Business',
        status: (d.active as boolean | undefined) ? 'active' : 'pending_review',
        type: 'manufacturer',
      });
    }
  }

  return NextResponse.json(
    { error: 'No KrishiDukan account found for this phone number.' },
    { status: 404 },
  );
}
