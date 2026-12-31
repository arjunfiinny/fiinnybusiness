---
title: FAQ - Payments
module: FAQ
page: Payments FAQ
document_type: faq
route: N/A
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - faq
  - payments
  - outstanding
  - reminders
  - payment link
  - razorpay
  - record payment
  - dues
related_pages:
  - Payment Reminders
  - Worklist
  - Retailer Profile
version: 1
---

# FAQ: Payments

## How do I check retailer outstanding payments?

1. Go to **Worklist** (`/worklist`).
2. The partners table shows the **Outstanding** column for each retailer.
3. OR click on a retailer to open their profile -> B2B Orders tab shows each invoice's outstanding.

## How do I send a payment reminder to a retailer?

1. Go to **Payment Reminders** (`/payment-reminders` or `/worklist#reminders`).
2. Find the retailer or invoice.
3. Click **Send Reminder** (WhatsApp message will open with the outstanding amount).

A 3-day cooldown prevents sending the same retailer multiple reminders in quick succession.

## How do I send bulk payment reminders?

1. Go to **Payment Reminders** (`/payment-reminders`).
2. Select the invoices/retailers you want to remind (checkboxes).
3. Click **Send Bulk Reminders**.
4. The system guides you through sending each reminder one by one.

## How do I record a payment received from a retailer?

1. Go to **Worklist** -> click the retailer's name.
2. In their profile, go to the **B2B Orders** tab.
3. Click **Add Payment** next to the invoice.
4. Enter amount, date, payment method, and optionally attach a proof.
5. Save.

## How do I filter outstanding invoices by aging?

In **Payment Reminders** (`/payment-reminders`), use the aging bucket filters:
- 0–15 days, 15–30 days, 30–60 days, 60–90 days, 90+ days

## How do I view all payments received?

Go to **Worklist -> All Payments tab** (`/worklist#payments`). This shows all payments across all retailers with date, amount, and method.

## Can I create a payment link for online payment?

Yes. Go to **Payment Links** (`/payment-links`). Select an invoice, enter the amount, and click **Create Link**. Share the generated link with the customer. The customer can pay online via Razorpay.

Note: Payment Links is currently hidden from the navigation menu but accessible at `/payment-links` directly.

## How do I record a supplier payment?

Go to **Supplier Ledger** (`/supplier-ledger`) -> select the supplier -> go to their detail page -> record payment against an invoice.
