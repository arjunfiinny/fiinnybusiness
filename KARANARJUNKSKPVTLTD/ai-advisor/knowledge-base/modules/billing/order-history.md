---
title: Order History
module: Billing
page: Order History
document_type: page_guide
route: /order-history
roles:
  - admin
  - analyst
keywords:
  - order history
  - invoice history
  - all orders
  - sales history
  - bill history
  - search invoices
  - export invoices
  - reprint invoice
  - b2b orders
  - pos orders
  - returns
  - credit note
  - ca export
related_pages:
  - POS Billing
  - B2B Invoice
  - Sales Returns
  - Digital Khata
  - Reports
version: 1
---

# Order History

## Overview

The Order History page is a unified list of all sales transactions — both B2B GST invoices and POS (B2C) bills. It allows users to search, filter, view, reprint, record returns, and export invoices.

## Navigation

- **Module:** Billing
- **Sidebar Section:** Billing → Order History (may be accessible via `/order-history`)
- **Route:** `/order-history`
- **Component:** `OrderHistoryPage`

## Purpose

Gives a complete historical view of all sales. Used for:
- Finding and reprinting a specific invoice
- Checking payment status of a bill
- Initiating a return for a B2C POS bill
- Issuing a credit note or return for a B2B invoice
- Exporting invoices for the CA/accountant (ZIP of PDFs)

## Available Features

### Filtering and Search

- **Type filter** — All / POS (B2C) / B2B
- **Search** — By bill number, retailer/customer name, or phone number
- **Date range filter** — Preset periods (today, yesterday, last 7 days, last 30 days, this month, custom range) with start/end date picker
- **Party filter** — Filter by specific retailer or customer
- **Payment status filter** — All / Paid / Unpaid / Partial
- **Advanced filters** — Additional segmentation options via `BillExportFilters` component

### Actions Per Bill

| Action | B2B | B2C/POS |
|---|---|---|
| View details | ✅ | ✅ |
| Reprint invoice / receipt | ✅ | ✅ |
| Record return | ❌ | ✅ (opens Sales Returns) |
| Issue B2B credit note | ✅ | ❌ |
| Issue B2B return (line-item) | ✅ | ❌ |

### Export

- **Export ZIP** — Download a ZIP of invoice PDFs for a date range (CA/accountant export via `exportBillsZip`)
- Export respects current filters

### Return / Credit Note

- B2C bills: Clicking return opens the Sales Returns page pre-loaded with that bill (`?orderId=<id>`)
- B2B bills: Opens `B2BReturnModal` or `B2BCreditNoteModal` for line-item returns and credit notes

## Important Fields in Bill List

| Field | Description |
|---|---|
| Bill / Order Number | Unique identifier for the transaction |
| Date | Invoice date |
| Customer / Retailer | Buyer name |
| Type | B2B GST / POS |
| Amount | Net bill amount |
| Payment Status | Paid / Unpaid / Partial / Khata |
| Has Returns | Flagged if this bill has associated returns |

## Permissions

- **Requires:** `admin` or `analyst` role
- **App Screen:** `order_history`
- Sales role: not permitted by default

## Business Rules

- Both B2B (`invoiceType: 'B2B_GST'` or `orderNumber` starts with `SO-`) and POS bills are shown from the same `salesOrders` collection
- Bills with `deleted: true` are filtered out
- Return eligibility: only B2C bills (not B2B GST, not Sales Orders starting with `SO-`) can be returned from this page
- `returnTotal` and `hasReturns` flags on the bill reflect cumulative return amounts

## Related Pages

- [POS Billing](pos-billing.md) — where B2C bills are created
- [B2B Invoice](b2b-invoice.md) — where B2B invoices are created
- [Sales Returns](sales-returns.md) — B2C return processing
- [Digital Khata](digital-khata.md) — credit/outstanding tracking

## Troubleshooting

- **Invoice not found by search:** Try searching by phone number or exact bill number. Name search uses prefix matching.
- **Return button not shown for a bill:** Confirm the bill is B2C (not B2B GST). B2B invoices use the Credit Note option instead.
- **Export ZIP takes a long time:** Large date ranges with many invoices can take 30–60 seconds to generate.

## Source References

- `src/pages/OrderHistoryPage.tsx`
- `src/components/B2BReturnModal.tsx`
- `src/components/B2BCreditNoteModal.tsx`
- `src/utils/caExport.ts` — ZIP export logic
- `src/utils/billFilters.ts` — filter logic
- Firestore collection: `tenants/{tenantId}/salesOrders`
