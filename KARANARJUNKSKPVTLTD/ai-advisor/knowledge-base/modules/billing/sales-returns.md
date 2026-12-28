---
title: Sales Returns (B2C)
module: Billing
page: Sales Returns
document_type: page_guide
route: /returns
roles:
  - admin
  - analyst
keywords:
  - sales return
  - return bill
  - refund
  - b2c return
  - pos return
  - return reason
  - refund method
  - return receipt
  - credit adjustment
  - stock return
  - return note
related_pages:
  - Order History
  - POS Billing
  - Digital Khata
  - Inventory Batches
version: 1
---

# Sales Returns (B2C)

## Overview

The Sales Returns page allows staff to process returns for B2C (POS) bills. Users search for the original bill, select which items and quantities are being returned, choose a return reason and refund method, and generate a return receipt.

## Navigation

- **Module:** Billing
- **Sidebar Section:** Billing (route is hidden from nav — accessible via `/returns` or from Order History)
- **Route:** `/returns`
- **Component:** `ReturnsPage`
- **Deep link:** `/returns?orderId=<id>` pre-loads a specific bill's return form (used from Order History)

## Purpose

Handles product returns from B2C (walk-in / retail) customers. Returns update stock levels and record the refund. Only B2C POS bills are eligible — B2B GST invoices use Credit Notes instead.

## Available Features

### Bill Search
- Search for the original B2C bill by:
  - Bill number (exact match)
  - Phone number (8+ digits)
  - Customer name (prefix match)
- Results show only B2C bills (not B2B GST or Sales Orders starting with `SO-`)
- Bills with `deleted: true` or `status: cancelled` are excluded

### Return Line Items
- After selecting a bill, all line items are shown
- For each item, enter the return quantity (must be ≤ original quantity sold)
- Items not being returned can be left at 0

### Return Reason
Pre-defined reasons (select one):
- Defective / Damaged
- Wrong Item Delivered
- Customer Changed Mind
- Quality Not Satisfactory
- Expired / Near Expiry
- Other

### Refund Method
Pre-defined options (select one):
- Cash
- Store Credit
- Khata Adjustment
- UPI / Bank Transfer

### Notes
- Optional free-text notes for the return

### Print Return Receipt
- After submission, a return receipt can be printed in A5 or A4 format
- Receipt shows returned items, amounts, reason, and refund method
- Uses the same invoice branding (logo, business name) as the original bill

## How to Use

1. Go to `/returns`
2. Enter the bill number, phone, or customer name and click **Search**
3. Select the bill from search results
4. Enter the return quantity for each item being returned
5. Select return reason
6. Select refund method
7. Add optional notes
8. Click **Submit Return**
9. Print the return receipt if needed

## Important Fields

| Field | Required | Description |
|---|---|---|
| Bill identifier | Yes | Bill number, phone, or name to find the original bill |
| Return quantity per item | Yes | How many units of each product are being returned |
| Return reason | Yes | Standard reason for the return |
| Refund method | Yes | How the customer is reimbursed |
| Notes | No | Additional context |
| Bill format | No | A5 (default) or A4 for receipt printing |

## Permissions

- **Requires:** `admin` or `analyst` role (Needs verification — exact screen key not confirmed)
- Route is hidden from nav (`TEMP_HIDDEN_NAV_PATHS` in App.tsx) but accessible via URL

## Business Rules

- **Only B2C bills are returnable** via this page. B2B GST invoices require a Credit Note from Order History.
- Stock is updated when a return is submitted — returned quantities are added back to inventory via `prepareStockReturn` and `recordStockMovements`
- The original bill is updated with:
  - `returnedQty: { [lineIdx]: qty }` — per-line returned quantities
  - `returnTotal` — total value returned
  - `returnIds` — array of return document IDs
  - `hasReturns: true`
- A new return document is created in `tenants/{tenantId}/salesReturns`
- A return cannot be initiated on a bill that is `deleted` or `cancelled`
- Cancelled bills cannot be returned

## GST / Amount Calculations

- Return amount per line = `mrp × returnQty × (1 + gstPct/100)`
- GST is calculated per line using the item's `gstPct` field (defaults to 5% if not set)
- Total return amount is the sum of all returned line amounts

## Related Pages

- [Order History](order-history.md) — search and open returns from here
- [POS Billing](pos-billing.md) — where the original B2C bill was created
- [Digital Khata](digital-khata.md) — Khata Adjustment refund method affects outstanding balance
- [Inventory Batches](inventory-batches.md) — stock is updated after return

## Troubleshooting

- **Bill not found in search:** Confirm the bill is a B2C (POS) bill, not a B2B invoice. Try searching by exact bill number.
- **Return button greyed out / not available:** The bill may be cancelled or already fully returned.
- **Stock not updated after return:** Check if `stockDeduction` utilities ran correctly; verify the product has a `productId` on the line item.

## Source References

- `src/pages/ReturnsPage.tsx`
- `src/utils/stockDeduction.ts` — stock update logic on return
- `src/components/PosInvoicePreview.tsx` — receipt preview component
- Firestore collections: `tenants/{tenantId}/salesOrders`, `tenants/{tenantId}/salesReturns`
