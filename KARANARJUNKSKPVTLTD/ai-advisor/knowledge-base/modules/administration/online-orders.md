---
title: Online Orders
module: Worklist
page: Online Orders
document_type: page_guide
route: /online-orders
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - online orders
  - ecommerce
  - delivery
  - courier
  - prepaid
  - cod
  - cash on delivery
  - fulfillment
related_pages:
  - Online Dashboard
  - Worklist
version: 1
---

# Online Orders

## Overview

The Online Orders page manages orders received from online channels (website, phone calls). It tracks order details, delivery information, fulfillment status, and payment.

## Navigation

- **Module:** Worklist
- **Sidebar Section:** Main -> Online Orders (also at /worklist#online-orders)
- **Route:** `/online-orders`

## Purpose

Track and fulfill online/e-commerce orders. Record delivery details, mark courier sent, and manage payment status.

## Available Features

### Order List

Shows all online orders sorted by creation date. For each order:
- Customer name and phone
- Order amount
- Payment method (Prepaid/COD)
- Payment status (Unpaid/Partial/Paid)
- Courier sent status
- Order date

### Create Order

A modal form with:
- Customer name, phone, alternate phone
- Delivery address
- Billing address (or same as delivery)
- Pickup address
- Products (name, quantity, unit price, discount, tax rate)
- Package details (weight, dimensions)
- Payment method (Prepaid / Cash on Delivery)
- Payment status
- Amount, partial payment
- Courier sent date
- Remarks
- Source (Website / Phone Call)

### Edit Order

Edit any existing order's details.

### Delete Order

Soft-delete an order.

### Download Invoice PDF

Generate and download a PDF invoice for the order using `downloadInvoicePDF()`.

### Export

Export orders to CSV or XLSX using PapaParse.

## Permissions

- **Roles**: admin, analyst, shopkeeper
- **App Screen**: `online_orders`

## Business Rules

- Online orders are stored in `tenants/{tenantId}/salesOrders` with `channel: 'sale_online'`.
- Payment status tracks: Unpaid, Partial, Paid.
- Courier sent status tracks whether the parcel was dispatched.

## Related Pages

- Online Dashboard (`/online-dashboard`)
- Worklist (`/worklist`)

## Source References
- src/pages/OnlineOrdersPage.tsx
