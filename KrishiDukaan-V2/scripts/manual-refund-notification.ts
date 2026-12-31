/**
 * One-shot script to manually queue an order_refund_initiated WA notification.
 *
 * Usage:
 *   npx tsx scripts/manual-refund-notification.ts
 *
 * The script writes a waNotifications doc with status "pending".
 * The Cloud Function trigger picks it up and sends the WhatsApp message.
 *
 * Run with --apply to actually write; default is dry-run.
 */
import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const args = process.argv.slice(2);
const APPLY = args.includes("--apply");
const projectId =
  args.find((a) => a.startsWith("--project="))?.split("=")[1] ??
  "krishidukan-e8315";

// ── Notification parameters ──────────────────────────────────────────────────
const PHONE = "919567400703"; // E164 without +
const CUSTOMER_NAME = "Sir";
const PRODUCT_SUMMARY = "Bayer Roundup";
const REFUND_AMOUNT = "530"; // integer rupees — ₹ is baked into the template
const REASON = "Product is now Out of Stock";
// ─────────────────────────────────────────────────────────────────────────────

async function main() {
  if (getApps().length === 0) initializeApp({ projectId });
  const db = getFirestore();

  const docId = `refund_manual_${PHONE}_${Date.now()}`;
  const payload = {
    phone: PHONE,
    message: `Refund of ₹${REFUND_AMOUNT} initiated for order (manual)`,
    template: "order_refund_initiated",
    payload: {
      customerName: CUSTOMER_NAME,
      productSummary: PRODUCT_SUMMARY,
      refundAmount: REFUND_AMOUNT,
      reason: REASON,
    },
    source: { event: "refund_initiated_manual", entityType: "manual" },
    status: "pending",
    type: "order",
    metaMessageId: null,
    createdAt: FieldValue.serverTimestamp(),
    sentAt: null,
    deliveredAt: null,
    readAt: null,
    failedAt: null,
    retryCount: 0,
    maxRetries: 3,
    lastError: null,
  };

  console.log("── Refund Notification Preview ─────────────────────────────");
  console.log(`  Doc ID     : waNotifications/${docId}`);
  console.log(`  To         : +${PHONE}`);
  console.log(`  Template   : order_refund_initiated`);
  console.log(`  {{1}} customerName  : ${CUSTOMER_NAME}`);
  console.log(`  {{2}} productSummary: ${PRODUCT_SUMMARY}`);
  console.log(`  {{3}} refundAmount  : ₹${REFUND_AMOUNT}`);
  console.log(`  {{4}} reason        : ${REASON}`);
  console.log("────────────────────────────────────────────────────────────");

  if (!APPLY) {
    console.log("\nDRY RUN — pass --apply to actually send.");
    process.exit(0);
  }

  await db.collection("waNotifications").doc(docId).create(payload);
  console.log(`\n✓ Queued: waNotifications/${docId}`);
  console.log("  The CF trigger will dispatch it within seconds.");
  process.exit(0);
}

main().catch((e) => {
  console.error("FATAL:", e instanceof Error ? e.stack : String(e));
  process.exit(1);
});
