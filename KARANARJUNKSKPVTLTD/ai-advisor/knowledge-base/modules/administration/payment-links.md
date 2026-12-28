---
title: Payment Links
module: Administration
page: Payment Links
document_type: page_guide
route: /payment-links
roles:
  - admin
  - analyst
keywords:
  - payment link
  - razorpay
  - online payment
  - collect payment
  - payment url
  - share payment link
  - qr code payment
  - whatsapp payment link
  - invoice payment
  - payment status
related_pages:
  - B2B Invoice
  - Digital Khata
  - Payment Reminders
  - Settings
version: 1
---

# Payment Links

## Overview

The Payment Links page allows businesses to generate secure online payment links for invoices and share them with customers via WhatsApp or any messaging platform. Customers pay directly via Razorpay without needing the ERP access.

## Navigation

- **Module:** Administration
- **Sidebar Section:** Hidden from nav — accessible via `/payment-links`
- **Route:** `/payment-links`
- **Component:** `PaymentLinkPage`

## Purpose

Enables contactless payment collection by generating a Razorpay-powered payment URL for any unpaid invoice. The link can be copied and sent to the customer; payment is processed online without cash or in-person interaction.

## Available Features

### Payment Link List

- Shows all payment links created by the tenant
- Summary stats:
  - **Total Collected** — sum of all paid links
  - **Total Pending** — sum of all active (unpaid) links
- Link statuses:
  - `active` — awaiting payment, within 7-day expiry window
  - `paid` — payment received
  - `expired` — 7 days passed without payment

### Create a Payment Link

Fields required:
- **Invoice** — Select from list of unpaid invoices (invoices with `paymentStatus !== 'Paid'`)
- **Amount** — Pre-filled from invoice total; can be overridden with a custom amount
- **Description** — Optional text shown to the customer on the payment page (auto-populated from invoice number)

### Share Options

- **Copy Link** — Copies the payment URL (`/pay/<token>`) to clipboard; shows a tick confirmation for 2 seconds
- **Send via WhatsApp** — Opens WhatsApp web with a pre-formatted message:
  - Customer name, amount due, description, and payment link
  - Valid for 7 days message included

### Payment URL Structure

Generated URL: `<origin>/pay/<token>` — publicly accessible, no login required for the customer.

## How to Use

**Create a payment link:**
1. Go to `/payment-links`
2. Click **+ Create Payment Link**
3. Select the invoice from the dropdown
4. Verify or override the amount
5. Add optional description
6. Click **Generate Link**

**Send the link:**
1. Find the newly created link in the list
2. Click **Copy** to copy to clipboard, then paste in SMS / email / WhatsApp
3. Or click **WhatsApp** to open a pre-written WhatsApp message

## Important Fields

| Field | Description |
|---|---|
| Invoice | The unpaid invoice to link payment to |
| Amount | Payment amount (defaults to invoice total) |
| Description | Text shown on the payment page |
| Status | active / paid / expired |
| Token | Unique identifier in the payment URL |
| Created At | When the link was generated |
| Paid At | When payment was received (if paid) |
| Expires At | 7 days from creation |

## Permissions

- **Requires:** `admin` or `analyst` role (Needs verification — exact screen key not confirmed in route configuration)
- Route is hidden from nav (`TEMP_HIDDEN_NAV_PATHS`) but accessible via URL

## Business Rules

- Payment links expire automatically after **7 days** from creation
- The public payment landing page (`/pay/<token>`) does not require the customer to log in
- Payment data is stored in two places:
  - `tenants/{tenantId}/paymentLinks` — tenant-scoped copy
  - `paymentLinks_public/{token}` — public copy accessible by the payment page without auth
- Razorpay Key ID is read from `tenants/{tenantId}/settings/razorpay` (or falls back to `settings/invoiceBranding`)
- If no Razorpay key is configured, the link is created but payment collection will fail — configure Razorpay first in Settings

## Setup Requirement

For payment links to work, Razorpay must be configured:
1. Set up a Razorpay account
2. Add your Razorpay Key ID in Settings → Invoice Settings or the Razorpay settings doc

## Related Pages

- [B2B Invoice](../billing/b2b-invoice.md) — invoices used as the source for payment links
- [Payment Reminders](../worklist/payment-reminders.md) — send WhatsApp reminders for outstanding dues
- [Digital Khata](../billing/digital-khata.md) — track paid/unpaid outstanding amounts
- [Settings](../../settings/settings.md) — Razorpay key configuration

## Troubleshooting

- **Payment link shows "expired":** Links are valid for 7 days only. Create a new link.
- **Customer reports payment failed:** Verify Razorpay Key ID is configured. Check the Razorpay dashboard for failed transaction details.
- **Link not visible after creation:** Refresh the page — links load on mount.

## Source References

- `src/pages/PaymentLinkPage.tsx`
- Firestore collections: `tenants/{tenantId}/paymentLinks`, `paymentLinks_public`
- `functions/src/payments.ts` — Razorpay order creation and webhook verification
