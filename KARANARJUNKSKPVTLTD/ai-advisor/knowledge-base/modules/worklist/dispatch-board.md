---
title: Dispatch Board
module: Worklist
page: Dispatch Board
document_type: page_guide
route: /dispatch
roles:
  - admin
  - analyst
keywords:
  - dispatch
  - tracking
  - delivery
  - order status
  - confirmed
  - dispatched
  - delivered
  - transport
related_pages:
  - Worklist
  - B2B GST Invoice
  - Manage Transport
version: 1
---

# Dispatch Board

## Overview

The Dispatch Board provides a visual view of sales orders by delivery status. It shows orders as they move through the fulfillment pipeline from Order Placed → Dispatched → Delivered.

## Navigation

- **Module:** Worklist
- **Sidebar Section:** Main → Dispatch Board (also at `/worklist#tracking`)
- **Route:** `/dispatch`

## Purpose

Track and manage the dispatch and delivery status of B2B sales orders. Update order statuses, add transporter details, and view the invoice link for each order.

## Available Features

### Status Tabs

| Tab | Status | Color |
|---|---|---|
| Order Placed | `confirmed` | Amber |
| Dispatched | `dispatched` | Green |
| Delivered | `delivered` | Green |

Only orders with status in `['confirmed', 'dispatched', 'delivered']` are shown.

### Order Cards

Each card shows:
- Retailer name and location
- Order number
- Order date
- Order amount
- Invoice link (opens B2B invoice)

### Status Transitions

Orders can be moved forward through the pipeline:
- Confirmed → Dispatched
- Dispatched → Delivered

Each transition updates the `status` field in the `salesOrders` document.

### Add Transporter

An **Add Transporter** button opens the `AddTransporterModal`. Allows linking a transporter to an order with vehicle and driver details.

### Sales User View

Sales users see a filtered view — only orders for their assigned retailers (determined by `useSalesFilter()`).

## Permissions

- **Roles**: admin, analyst, (sales — view only for assigned retailers)
- **App Screen**: `dispatch`

## Related Pages

- Worklist (`/worklist`)
- B2B GST Invoice (`/b2b-invoice`)
- Manage Transport (`/manage-transport`)

## Source References
- `src/pages/DispatchBoardPage.tsx`
- `src/hooks/useSalesFilter.ts`
