---
title: Delivery Challans
module: Worklist
page: Delivery Challans
document_type: page_guide
route: /delivery-challans
roles:
  - admin
  - analyst
keywords:
  - delivery challan
  - challan
  - dispatch
  - vehicle
  - driver
  - convert invoice
related_pages:
  - B2B GST Invoice
  - Worklist
  - Dispatch Board
version: 1
---

# Delivery Challans

## Overview

Delivery Challans are documents issued when goods are dispatched before invoicing. The page allows creating, managing, and converting challans to B2B invoices once delivery is confirmed.

## Navigation

- **Module:** Worklist
- **Sidebar Section:** Main → Delivery Challans
- **Route:** `/delivery-challans`

## Purpose

Track goods dispatched to buyers before invoice creation. Challans track delivery status and can be converted to invoices when billing is ready.

## Available Features

### Challan List

Shows all challans sorted by creation date. Columns:
- Challan number (`DC/YY-YY/NNN`)
- Date
- Buyer name
- Status badge
- Vehicle number

### Challan Statuses

| Status | Description |
|---|---|
| Pending | Dispatched, not yet delivered |
| Delivered | Delivery confirmed |
| Invoiced | Converted to a B2B invoice |

### Create Delivery Challan

Fields:
- **Buyer Name** (required)
- **Buyer Contact**
- **Buyer Address**
- **Vehicle No.** (transport vehicle registration)
- **Driver Name**
- **Notes**

**Line Items**: Each line has description, quantity, and unit (default: 'Nos').

### Mark as Delivered

Change a Pending challan to Delivered status.

### Convert to Invoice

A Pending or Delivered challan can be converted to a B2B GST invoice:
1. Click **Convert to Invoice**.
2. The system creates a sales order in `salesOrders`.
3. Challan status updates to `converted` with the linked invoice ID.

## Forms and Important Fields

| Field | Required | Notes |
|---|---|---|
| Buyer Name | Yes | — |
| Vehicle No. | Recommended | Used on the challan document |
| Line items (at least 1) | Yes | Description, qty, unit |

## Permissions

- **Roles**: admin, analyst
- **App Screen**: `worklist`
- Not accessible to shopkeeper (in `BASIC_PLAN_HIDDEN_PATHS`)

## Business Rules

- Challan number format: `DC/YY-YY/NNN` (sequential).
- Conversion creates a record in `tenants/{tenantId}/salesOrders`.

## Related Pages

- B2B GST Invoice (`/b2b-invoice`)
- Dispatch Board (`/dispatch`)
- Worklist (`/worklist`)

## Source References
- `src/pages/DeliveryChallansPage.tsx`
