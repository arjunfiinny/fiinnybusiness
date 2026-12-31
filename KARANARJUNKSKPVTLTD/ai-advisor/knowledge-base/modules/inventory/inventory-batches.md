---
title: Inventory Batches
module: Inventory
page: Inventory Batches
document_type: page_guide
route: /inventory-batches
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - inventory
  - batch
  - expiry
  - stock
  - purchase
  - supplier invoice
  - batch number
  - manufacturing date
  - expiry date
related_pages:
  - Product Master
  - Supplier Ledger
  - Stock Movement
  - Barcode Labels
version: 1
---

# Inventory Batches

## Overview

The Inventory Batches page tracks individual product batches with batch numbers, expiry dates, and stock quantities. It is used to manage FIFO stock, track expiring items, and record batch-level purchase details.

## Navigation

- **Module:** Inventory
- **Sidebar Section:** Main → Inventory Batches (also at `/inventory#batches`)
- **Route:** `/inventory-batches` (standalone), `/inventory#batches` (sub-tab)

## Purpose

Track batch-wise inventory — particularly useful for agri-inputs (pesticides, fertilizers) that have batch numbers, manufacturing dates, and expiry dates.

## Available Features

### Batch List

Shows all inventory batches from `tenants/{tenantId}/inventoryBatches`.

**Columns:**
- Product name
- Batch number
- Expiry date (with color-coded badge)
- Mfg date
- Quantity in this batch
- Purchase rate
- MRP
- Supplier
- Source invoice ID

### Expiry Badge Colors

| Color | Condition |
|---|---|
| Red | Already expired |
| Orange | Expiring within 30 days |
| Yellow-amber | Expiring within 90 days |
| Green | More than 90 days to expiry |

### Filter by Status

- All
- Expiring (within 90 days)
- Expired

### Search

Filter by product name or batch number.

### Add New Batch

A form to manually add a batch:

| Field | Required | Notes |
|---|---|---|
| Product | Yes | Select from Product Master |
| Batch Number | Yes | — |
| Expiry Date | Yes | YYYY-MM-DD |
| Mfg Date | Optional | — |
| Quantity | Yes | Stock quantity |
| Purchase Rate | Optional | Cost per unit |
| MRP | Optional | — |
| Supplier | Optional | Supplier name |

Requires `inventory.registers.add` feature permission.

### Delete Batch

Removes the batch record (requires confirmation).

### Source Invoice Link

If a batch was created from a Supplier Invoice, the source invoice ID is shown and links back to it.

## Permissions

- **Roles**: admin, analyst, shopkeeper
- **App Screen**: `inventory`
- View: `inventory.registers.view`
- Add: `inventory.registers.add`

## Business Rules

- Batches are stored in `tenants/{tenantId}/inventoryBatches`.
- When a Supplier Invoice is posted, it creates batch records automatically.
- Batch data (batch number, expiry) can appear on printed B2B invoices.
- POS billing can reference batch data when the product has a linked batch.

## Related Pages

- Product Master (`/rates`, `/inventory#products`)
- Supplier Ledger (`/supplier-ledger`) — Supplier Invoice creates batches
- Stock Movement (`/inventory#stock-movement`)
- Barcode Labels (`/barcode`)

## Source References
- `src/pages/InventoryBatchPage.tsx`
