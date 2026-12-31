---
title: Warehouses & Godowns
module: Inventory
page: Warehouses
document_type: page_guide
route: /warehouses
roles:
  - admin
  - analyst
keywords:
  - warehouse
  - godown
  - storage location
  - stock transfer
  - godown management
  - multiple warehouses
  - low stock alert
  - transfer stock
  - godown stock
related_pages:
  - Inventory Batches
  - Stock Movement
  - Product Master
version: 1
---

# Warehouses & Godowns

## Overview

The Warehouses & Godowns page allows businesses to manage multiple physical storage locations (godowns/warehouses), track the items stored in each, monitor low-stock alerts, and transfer stock between locations.

## Navigation

- **Module:** Inventory
- **Sidebar Section:** Inventory → Warehouses (route may be hidden from nav — accessible via `/warehouses`)
- **Route:** `/warehouses`
- **Component:** `WarehousePage`

## Purpose

Businesses with multiple storage locations (e.g. a main warehouse + a shop floor) use this page to track how much of each product is stored where, receive low-stock alerts per location, and move stock between godowns.

## Available Features

### Godown Management
- **Add Godown** — Create a new storage location with name, address, manager name, and contact number
- **Delete Godown** — Remove a godown (all stock data for that godown is lost — confirmation required)
- **View all godowns** — List of all configured godowns with their stock summaries

### Stock Tracking per Godown
- Each godown can have multiple items tracked with:
  - Item name
  - Current quantity
  - Unit of measure
  - Minimum stock level (for low-stock alerts)

### Low Stock Alerts
- Items below their minimum stock level are flagged automatically
- Low stock count is shown in the summary stats bar
- Triggered when: `current quantity ≤ minimum stock level`

### Stock Transfer
- Transfer a specified quantity of an item from one godown to another
- Both source and destination godowns are updated atomically

### Generate Draft Purchase Order from Alert
- From a low-stock alert, click to auto-generate a draft Purchase Order for that item
- PO is created in `tenants/{tenantId}/purchaseOrders` with status `pending_approval`
- Suggested order quantity = `max(10, (minStock × 2) - currentQty)`
- Note: Purchase Orders route (`/purchase-orders`) is currently disabled in the nav

## Summary Stats

The page shows three tiles:
- **Total Godowns** — count of configured warehouses
- **Total SKUs Tracked** — total number of item lines across all godowns
- **Low Stock Alerts** — number of items below their minimum stock level

## Important Fields

| Field | Description |
|---|---|
| Godown Name | Required. Display name for the storage location |
| Location / Address | Optional. Physical address or area |
| Manager Name | Optional. Person in charge |
| Contact Number | Optional. Manager's phone |
| Item Name | The product/item tracked in this godown |
| Quantity | Current quantity in stock |
| Unit | Unit of measure (e.g. kg, bags, litres) |
| Min Stock | Minimum stock level before alert is triggered |

## How to Use

**Add a new godown:**
1. Go to `/warehouses`
2. Click **Add Godown**
3. Fill in name, location, manager, and contact
4. Click **Save**

**Transfer stock between godowns:**
1. Find the godown and item you want to transfer from
2. Click the transfer icon next to the item
3. Select the destination godown
4. Enter the quantity to transfer
5. Confirm — both godowns update immediately

**Respond to a low-stock alert:**
1. Identify items flagged with low stock (shown in alert count)
2. Click **Generate PO** on the item — a draft Purchase Order is created
3. Review the PO in Purchase Orders (once route is re-enabled)

## Permissions

- **Requires:** `admin` or `analyst` role (Needs verification — route protection not inspected)
- Accessible via `/warehouses` route

## Business Rules

- Godown data is stored in `tenants/{tenantId}/godowns`
- Deleting a godown is irreversible — all stock data for that location is lost
- Transfer uses a Firestore transaction — both godown updates succeed or both fail
- Generating a PO from an alert does NOT deduct stock — it only creates a draft PO

## Related Pages

- [Inventory Batches](inventory-batches.md) — batch-level stock tracking
- [Stock Movement](stock-movement.md) — view stock movements
- [Product Master](product-master.md) — product catalogue and rates

## Troubleshooting

- **Godown not appearing:** Check Firestore connectivity. Godowns load on page mount.
- **Transfer not saving:** Verify source godown has sufficient quantity.
- **Low stock alert not shown:** Ensure minimum stock levels are set for each item.

## Source References

- `src/pages/WarehousePage.tsx`
- Firestore collection: `tenants/{tenantId}/godowns`
- Firestore collection: `tenants/{tenantId}/purchaseOrders` (for generated POs)
