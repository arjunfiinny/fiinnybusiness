---
title: FAQ - Billing
module: FAQ
page: Billing FAQ
document_type: faq
route: N/A
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - faq
  - billing
  - invoice
  - print
  - gst
  - pos
  - b2b
  - payment mode
  - credit
related_pages:
  - POS Billing
  - B2B GST Invoice
  - Worklist
version: 1
---

# FAQ: Billing

## How do I create a B2B invoice?

1. Go to **Main -> B2B GST Invoice** (`/b2b-invoice`).
2. Search for the retailer or enter buyer details.
3. Add products to the invoice line items.
4. Set the payment mode and date.
5. Click **Save Invoice**.
6. Click **Print** to print or download the invoice.

See the full guide: B2B GST Invoice page guide.

## How do I print a POS receipt?

After checkout in POS Billing (`/pos#billing`), click the **Print** button. The browser print dialog opens. Set the printer and print.

If the print dialog does not open, check if popups are blocked in the browser settings.

## How do I create a B2C bill at the counter?

1. Go to **POS Billing** (`/pos`).
2. Search or scan product barcodes to add them to the cart.
3. Enter the customer's name (required for Khata/credit).
4. Select a payment method (Cash, UPI, Khata, etc.).
5. Click **Checkout** / **Save & Print**.

## How do I bill a customer on credit (Udhari/Khata)?

In POS Billing:
1. Add products to the cart.
2. Enter the customer's name (required).
3. Select **Khata** as the payment method.
4. Complete checkout.

The customer's outstanding balance will appear in Digital Khata (`/pos#khata`).

## How do I record when a customer pays their Khata bill?

1. Go to **Digital Khata** (`/pos#khata` or `/digital-khata`).
2. Find the customer.
3. Click their bill and select **Record Payment**.
4. Enter the amount and payment method.
5. Save.

## How do I add a GST rate to an invoice?

GST rates come from the product's configuration in the Product Master. If GST is not showing:
1. Go to **Inventory -> Product Master** (`/rates`).
2. Find the product and edit it.
3. Set the GST % field (5, 12, 18, 28, etc.) and HSN Code.
4. Next time you add this product to an invoice, GST will auto-populate.

## Can I edit an invoice after saving?

Yes, but invoices are **locked by default** after saving to prevent accidental changes.

To edit:
1. Open the invoice in B2B GST Invoice or the retailer profile.
2. Click the **Unlock** button (admin/analyst only).
3. Make changes and save again.

## How do I save an invoice as a draft?

In B2B GST Invoice, click **Save Draft** instead of Save Invoice. Drafts are stored separately and do not affect stock or financials until finalized.

## Why is the Credit Limit blocking my invoice?

If a retailer has a **hard credit limit** and the new invoice would exceed it, the save is blocked. Options:
- Record a payment from the retailer first to reduce outstanding.
- Increase the credit limit in the retailer's profile (Edit Profile).
- Change the limit type to "soft" to allow overrides with a warning.

## How do I issue a Quotation?

Go to **Quotations** (`/quotations`), click **New Quotation**, fill in buyer details and line items, and click **Save as Draft** or **Send**. A quotation can later be converted to a B2B invoice.
