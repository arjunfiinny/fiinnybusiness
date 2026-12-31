"use client";

import { useEffect, useRef, useState } from "react";
import { auth } from "../../firebase";
import { useEffectiveUser } from "../_context/effective-user-context";


export default function ErpConnectPage() {
  const { profile } = useEffectiveUser();
  const [code, setCode] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Countdown ticker
  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => {
      const s = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
      setSecondsLeft(s);
      if (s === 0) { setCode(null); setExpiresAt(null); }
    };
    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [expiresAt]);

  async function generate() {
    setLoading(true);
    setError("");
    setCode(null);
    setExpiresAt(null);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Not signed in.");
      const idToken = await user.getIdToken();
      // Pass shopPhone so admins viewing a seller's dashboard can generate on their behalf.
      const shopPhone: string | undefined = profile?.phone ?? profile?.ownerPhone;
      const res = await fetch("/api/erp/generate-link-code", {
        method: "POST",
        headers: { Authorization: `Bearer ${idToken}`, "Content-Type": "application/json" },
        body: JSON.stringify(shopPhone ? { shopPhone } : {}),
      });
      const data = await res.json() as { code?: string; expiresAt?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      setCode(data.code!);
      setExpiresAt(new Date(data.expiresAt!));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate code.");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const urgent = secondsLeft > 0 && secondsLeft <= 60;

  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <h1 className="text-xl font-bold text-gray-900 mb-1">Connect to Fiinny ERP</h1>
      <p className="text-sm text-gray-500 mb-8">
        Generate a one-time code and share it with your ERP admin. The code proves you
        own this KrishiDukan account and links your online shop to the ERP automatically.
      </p>

      {/* Steps */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 p-5 mb-6 space-y-3">
        {[
          'Click "Generate Code" below',
          'Copy the 8-character code',
          'Open Fiinny ERP → KrishiDukan → paste the code',
          'Your account links instantly — no admin approval needed',
        ].map((step, i) => (
          <div key={i} className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 text-green-700 text-xs font-bold flex items-center justify-center">
              {i + 1}
            </span>
            <span className="text-sm text-gray-700">{step}</span>
          </div>
        ))}
      </div>

      {/* Code display */}
      {code ? (
        <div className="rounded-xl border-2 border-green-300 bg-green-50 p-6 mb-5 text-center">
          <p className="text-xs font-semibold text-green-700 uppercase tracking-widest mb-2">
            Your Pairing Code
          </p>
          <p className="text-4xl font-mono font-bold tracking-[0.25em] text-gray-900 mb-4 select-all">
            {code}
          </p>
          <button
            onClick={() => void copy()}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-semibold transition-colors"
          >
            {copied ? "✓ Copied!" : "Copy Code"}
          </button>
          <p className={`mt-4 text-xs font-medium ${urgent ? "text-red-600" : "text-gray-500"}`}>
            {secondsLeft > 0
              ? `Expires in ${mins}:${secs}`
              : "Code expired — generate a new one"}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-300 p-8 mb-5 text-center text-gray-400 text-sm">
          No active code — click Generate to create one
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600 mb-4">{error}</p>
      )}

      <button
        onClick={() => void generate()}
        disabled={loading}
        className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-semibold text-sm transition-colors"
      >
        {loading ? 'Generating…' : code ? 'Generate New Code' : 'Generate Code'}
      </button>

      <p className="mt-4 text-xs text-gray-400 text-center">
        Each code is valid for 10 minutes and can only be used once.
        Generating a new code invalidates the previous one.
      </p>
    </div>
  );
}
