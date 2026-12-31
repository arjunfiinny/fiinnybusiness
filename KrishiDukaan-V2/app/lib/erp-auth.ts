/**
 * Authentication helpers for the /api/erp/* endpoints.
 *
 * These routes are called server-to-server by the ERP Cloud Functions,
 * not by browser clients. They are authenticated with a shared secret
 * (ERP_SERVICE_SECRET env var) rather than Firebase ID tokens.
 *
 * The secret must match KD_ERP_SERVICE_SECRET in the ERP functions/.env.
 * Rotate both values simultaneously if the secret is ever compromised.
 */
import { NextRequest, NextResponse } from 'next/server';

/** Returns true if the request carries the correct ERP service secret. */
export function validateErpSecret(req: NextRequest): true | NextResponse {
  const secret = process.env.ERP_SERVICE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: 'ERP integration not configured on this server.' },
      { status: 503 },
    );
  }
  const header = req.headers.get('Authorization') ?? '';
  const provided = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (provided !== secret) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }
  return true;
}

/** Strips non-digits. Returns null if fewer than 10 digits remain. */
export function normalizePhoneDigits(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 10 ? digits : null;
}

/** Returns E.164: assumes Indian (+91) if exactly 10 digits. */
export function toE164(digits: string): string {
  if (digits.length === 10) return `+91${digits}`;
  return `+${digits}`;
}
