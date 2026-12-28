/**
 * GET /api/erp/seller-products?phone=<phone>
 *
 * Returns the product catalogue assigned to a KrishiDukan seller, for import
 * into the ERP. Called by the ERP Cloud Function (syncKrishiDukanInventory).
 *
 * Authentication: Bearer <ERP_SERVICE_SECRET>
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

  // Products are keyed by retailerDocId (which may be E.164, digits, or bare phone).
  const phoneCandidates = Array.from(new Set([e164, `+${digits}`, digits, digits.slice(-10)]));

  const snaps = await Promise.all(
    phoneCandidates.map(p =>
      db.collection('products').where('retailerDocId', '==', p).get()
    )
  );

  // Deduplicate by doc ID across all phone variants.
  const seen = new Set<string>();
  const products: object[] = [];

  for (const snap of snaps) {
    for (const d of snap.docs) {
      if (seen.has(d.id)) continue;
      seen.add(d.id);
      const p = d.data();
      if (p.isActive === false) continue;

      // sellingPrice  → ERP salesRate  (what retailer charges customers on KD)
      // defaultPrice  → ERP retailerRate (base/wholesale price the retailer paid)
      // mrp           → ERP maxRetailPrice
      const sellingPrice = Number(p.sellingPrice ?? p.price ?? p.defaultPrice ?? 0);
      const defaultPrice = Number(p.defaultPrice ?? p.price ?? 0);
      const mrp          = Number(p.mrp ?? sellingPrice);

      // Parse pack size from unit string: "5 Kg" → unitSize=5, unit="Kg"
      const rawUnit = String(p.unit ?? '');
      const unitMatch = rawUnit.match(/^(\d+(?:\.\d+)?)\s*(.+)$/);
      const unitSize = unitMatch ? Number(unitMatch[1]) : null;
      const unitLabel = unitMatch ? unitMatch[2].trim() : rawUnit || 'pcs';

      products.push({
        kdProductId: d.id,
        name: String(p.name ?? ''),
        category: String(p.category ?? ''),
        description: String(p.description ?? ''),
        imageUrl: String(p.image ?? p.imageUrl ?? ''),
        // Rates
        sellingPrice,              // sales rate → ERP sellingPrice
        defaultPrice,              // retailer rate → ERP purchasePrice
        mrp,                       // MRP → ERP maxRetailPrice
        // Unit / pack size
        unit: unitLabel,
        unitSize,                  // numeric pack size (null if not parseable)
        stock: Number(p.stockQuantity ?? p.stock ?? 0),
        // GST
        hsnCode: String(p.hsnCode ?? ''),
        gstRate: Number(p.gstRate ?? 0),
        gstApplicable: p.gstApplicable === true,
        // Variants (each may have its own pack unit and price)
        // Variants keep the full unit label (e.g. "50 Kg") — ERP displays it as-is.
        variants: Array.isArray(p.variants)
          ? (p.variants as { unit: string; price: number; stock?: number }[]).map(v => ({
              unit: String(v.unit ?? ''),
              price: Number(v.price ?? 0),
              stock: Number(v.stock ?? 0),
            }))
          : [],
      });
    }
  }

  return NextResponse.json({ products, total: products.length });
}
