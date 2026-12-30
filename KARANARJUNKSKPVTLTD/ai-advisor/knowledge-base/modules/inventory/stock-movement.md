---
title: Stock Movement
module: Inventory
page: Stock Movement
document_type: page_guide
route: /inventory#stock-movement
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - stock movement
  - stock history
  - inventory log
  - deduction
  - addition
  - sales
  - purchase
related_pages:
  - Product Master
  - Inventory Batches
  - Supplier Ledger
version: 1
---

# Stock Movement

## Overview

The Stock Movement tab shows a log of all stock changes — additions (from supplier invoices) and deductions (from sales). It provides a full audit trail of inventory movements.

## Navigation

- **Module:** Inventory
- **Sidebar Section:** Inventory → Stock Movement tab
- **Route:** `/inventory#stock-movement`

## Purpose

Understand why stock levels changed — trace every deduction to a specific sale and every addition to a supplier invoice.

## Available Features

### Movement Log

Shows all stock movement records from `tenants/{tenantId}/stockMovements`.

**Columns:**
- Date
- Product name
- Movement type (Sale, Purchase/Addition, Return)
- Quantity (positive = addition, negative = deduction)
- Reference (invoice/order number)
- User who made the change

### Filters

- Date range filter
- Product filter
- Movement type filter

## Permissions

- **Roles**: admin, analyst, shopkeeper
- View: `inventory.stockMovements.view`

## Business Rules

- Stock movement records are created by:
  - `recordStockMovements()` in `stockDeduction.ts` — called on POS checkout and B2B invoice save
  - Supplier Invoice posting — adds stock
  - Sales Returns — returns stock

## Related Pages

- Product Master (`/inventory#products`)
- Inventory Batches (`/inventory#batches`)
- Supplier Ledger (`/supplier-ledger`) — creates additions via invoices

## Source References
- `src/pages/StockMovementPage.tsx`
- `src/utils/stockDeduction.ts` — `recordStockMovements()`
