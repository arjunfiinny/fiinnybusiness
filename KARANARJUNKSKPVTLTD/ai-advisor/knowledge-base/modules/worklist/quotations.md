---
title: Quotations
module: Worklist
page: Quotations
document_type: page_guide
route: /quotations
roles:
  - admin
  - analyst
keywords:
  - quotation
  - quote
  - estimate
  - b2b
  - convert invoice
  - draft
  - buyer
related_pages:
  - B2B GST Invoice
  - Worklist
version: 1
---

# Quotations

## Overview

The Quotations page allows businesses to create price quotations for buyers. Quotations can be sent to customers and later converted into B2B GST invoices once accepted.

## Navigation

- **Module:** Worklist
- **Sidebar Section:** Main → Quotations
- **Route:** `/quotations`

## Purpose

Create formal price quotes for prospects or existing retailers. Track their status (draft, sent, accepted, rejected, expired). Convert accepted quotations directly into invoices.

## Available Features

### Quotation List

Displays all quotations sorted by creation date. Shows:
- Quote number (`QUO/YY-YY/NNN`)
- Buyer name
- Quote date and validity date
- Total amount
- Status badge

### Quotation Statuses

| Status | Description |
|---|---|
| Draft | Created but not yet sent |
| Sent | Sent to the buyer |
| Accepted | Buyer has accepted |
| Rejected | Buyer has declined |
| Expired | Past validity date |
| Converted | Has been converted to an invoice |

### Create Quotation

Fields:
- **Buyer Name** (required)
- **Buyer Contact** (phone)
- **Buyer GSTIN**
- **Buyer Address**
- **Valid Until** date (defaults to 30 days from today)
- **Notes**

**Line Items**: Each line has description, quantity, rate, GST%, and auto-calculated amount.

### Send via WhatsApp

After saving a quotation, it can be shared via WhatsApp using the `whatsappNumber()` utility. This opens a WhatsApp link with a brief message.

### Convert to Invoice

A quotation with status `draft`, `sent`, or `accepted` can be converted to a B2B GST invoice:
1. Click **Convert to Invoice** button.
2. The system creates a new sales order in `salesOrders` collection.
3. The quotation status is updated to `converted` with the linked invoice ID.

## Forms and Important Fields

| Field | Required | Notes |
|---|---|---|
| Buyer Name | Yes | — |
| Valid Until | Yes | Defaults to 30 days |
| Line items (at least 1) | Yes | Description, qty, rate, GST% |

## Permissions

- **Roles**: admin, analyst
- **App Screen**: `worklist`
- Shopkeeper cannot access quotations (gated by `BASIC_PLAN_HIDDEN_PATHS` for shopkeeper role)

## Business Rules

- Quote number is auto-generated: `QUO/YY-YY/NNN` based on sequential count.
- Totals include GST: `amount = quantity × rate × (1 + gstPct/100)`.
- Conversion creates a salesOrder in `tenants/{tenantId}/salesOrders`.

## Related Pages

- B2B GST Invoice (`/b2b-invoice`)
- Worklist (`/worklist`)

## Source References
- `src/pages/QuotationsPage.tsx`
