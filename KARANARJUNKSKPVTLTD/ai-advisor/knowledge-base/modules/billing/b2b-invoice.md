---
title: B2B GST Invoice
module: Billing
page: B2B GST Invoice
document_type: page_guide
route: /b2b-invoice
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - b2b
  - gst
  - invoice
  - billing
  - gstin
  - tax
  - credit limit
  - print
  - draft
  - retailer
related_pages:
  - Worklist
  - Quotations
  - Payment Reminders
  - GST Reports
version: 1
---

# B2B GST Invoice

## Overview

The B2B GST Invoice page is for creating and printing GST-compliant B2B invoices for distributors, retailers, and other business customers. It supports configurable invoice designs, credit limit checks, draft invoices, and direct PDF printing.

## Navigation

- **Module:** Billing
- **Sidebar Section:** Main → B2B GST Invoice
- **Route:** `/b2b-invoice`

The same invoice form is also embedded within the Worklist page at `/worklist#invoices`.

## Purpose

Create, edit, and print GST invoices for B2B sales. The invoices record buyer details, HSN codes, GST rates per line item, and generate a compliant tax invoice PDF.

## Available Features

### Buyer Selection

- Search and select an existing retailer from the `retailers` collection by name or phone.
- Or enter buyer details manually:
  - Buyer name, address, state, GSTIN, license number, phone

**GSTIN Validation**: GSTIN format is validated using `gstinValidator.ts`. If GSTIN is invalid, a warning is shown.

### Line Items

Each row in the invoice contains:

| Field | Description |
|---|---|
| Item Description | Product name (auto-filled from product search) |
| Mfg Company | Manufacturer name (auto-filled) |
| SKU | Product number from Product Master |
| HSN Code | HSN code from Product Master |
| Batch No | Inventory batch number (optional) |
| Expiry Date | Product expiry (optional) |
| GST % | GST rate (5, 12, 18, 28, etc.) |
| Per | Unit of measure |
| Qty | Quantity |
| Rate | Unit selling price |
| Gross Amount | Auto-calculated: Qty × Rate |

Optional columns (enabled by invoice design):
- Packing
- MRP
- Boxes / Box Qty
- Mid-off (discount)
- Discount %

### Invoice Design

The invoice layout is configured by the admin via **Admin → Invoice Templates**. The design controls which columns appear, their order, and the invoice header/footer.

### Credit Limit Check

Before saving, the system evaluates the buyer's credit limit:
- Reads `creditLimit` and `creditLimitType` ('hard' or 'soft') from the retailer's profile.
- Projects the retailer's new outstanding after this invoice.
- If a **hard** limit would be exceeded, the invoice is blocked.
- If a **soft** limit would be exceeded, a warning is shown but the user can proceed.

### Draft Invoices

Invoices can be saved as **drafts** before finalizing:
- Drafts are stored in `invoiceDrafts` subcollection.
- Drafts do not deduct stock or affect financial totals.
- A draft number is assigned (`DRAFT-XXX`).
- Drafts can be converted to final invoices.
- Manage drafts permission: `canManageInvoiceDrafts(userRole)`.

### Payment Mode

| Mode | Description |
|---|---|
| Cash | Paid immediately |
| 15 Days | Credit with 15-day payment term |
| 30 Days | Credit with 30-day payment term |
| 45 Days | Credit with 45-day payment term |
| Credit | Open credit (no due date) |

### Invoice Locking

After saving, invoices are **locked** by default to prevent accidental edits. Admin/analyst can unlock an invoice to edit it.

### Printing

- **Print Invoice**: Opens a print-ready PDF preview rendered using headless Chromium (server-side) or the browser's print API.
- Invoice uses the configured template design and branding (logo, company name, GSTIN).
- Supports printing in multiple fonts including Noto for Marathi/Hindi characters.

### UPI QR Code

A UPI QR code for the business can be shown on the printed invoice (configured in invoice branding).

## Forms and Important Fields

| Field | Required | Notes |
|---|---|---|
| Retailer / Buyer name | Yes | Select from list or type manually |
| Buyer address | Recommended | Used on printed invoice |
| Buyer GSTIN | For B2B tax | Validated format |
| Invoice date | Yes | Defaults to today |
| Payment mode | Yes | Affects outstanding calculation |
| Line items (at least 1) | Yes | Product, qty, rate, GST% |

## Permissions

- **Roles**: admin, analyst, shopkeeper
- **App Screen**: `worklist`
- **Feature**: `worklist.invoices.create` to create; `worklist.invoices.edit` to edit; `worklist.invoices.delete` to delete
- Analyst cannot delete invoices by default (denied in `DEFAULT_FEATURE_PERMISSIONS`)

## Business Rules

- Invoice number format: `INV/YY-YY/NNN` (sequential counter).
- GST is calculated per line using `gstCalculator.ts`.
- Invoices are saved to `tenants/{tenantId}/salesOrders` with `channel: 'sale_b2b'`.
- Linked retailer's `outstandingAmount` and `totalSales` are updated on save.
- Stock deduction is performed on save (same as POS).
- Reverse stock adjustment is performed on delete.

## Related Pages

- Worklist (`/worklist`)
- Worklist → Invoices tab (`/worklist#invoices`)
- Quotations (`/quotations`) — quotations can be converted to B2B invoices
- Payment Reminders (`/payment-reminders`)
- GST Reports (`/reports#gst`)
- Invoice Templates (`/admin#invoice-templates`)
- Invoice Settings (`/admin#invoice-branding`)

## Troubleshooting

| Issue | Cause | Resolution |
|---|---|---|
| Cannot save invoice | Credit limit exceeded (hard) | Collect payment first or increase credit limit |
| GSTIN validation error | Incorrect format | Verify GSTIN with GST portal |
| Product not found | Not in Product Master | Add product in Inventory → Product Master |
| Invoice locked | Auto-lock after save | Use Unlock button (admin/analyst only) |

## Source References
- `src/pages/B2BInvoicePage.tsx`
- `src/utils/b2bInvoiceDraft.ts`
- `src/utils/retailerCreditLimit.ts`
- `src/utils/gstinValidator.ts`
- `src/utils/printB2BInvoice.ts`
- `src/utils/stockDeduction.ts`
