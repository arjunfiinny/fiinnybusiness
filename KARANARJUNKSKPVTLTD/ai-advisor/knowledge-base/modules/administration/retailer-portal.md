---
title: Retailer Portal
module: Administration
page: Retailer Portal
document_type: page_guide
route: /retailer-portal
roles:
  - retailer
keywords:
  - retailer portal
  - retailer login
  - self service
  - place order
  - order status
  - retailer account
  - b2b self serve
  - retailer view
  - portal access
related_pages:
  - Worklist
  - Admin Hub — Manage Retailers
  - B2B Invoice
  - Manage Users & Roles
version: 1
---

# Retailer Portal

## Overview

The Retailer Portal is a simplified ERP view designed specifically for the `retailer` role — shops or businesses that buy from the tenant. Retailers can view their order history, check account details, and place new orders directly through the portal without needing to contact the distributor.

## Navigation

- **Module:** Administration
- **Route:** `/retailer-portal`
- **Component:** `RetailerPortalPage`
- **Access:** Only accessible to users with the `retailer` role and a valid `linkedId` (their retailer record ID)

## Purpose

Enables B2B self-service: retailers can browse the product catalogue, place orders, track order status, and view their account information — without calling or messaging the distributor.

## Available Features

### Two Tabs

**Orders Tab (`orders`):**
- View all orders placed by this retailer (from `salesOrders` where `retailerId == linkedId`)
- Orders sorted newest first
- Each order shows:
  - Order number
  - Date
  - Status badge (Draft / Confirmed / Dispatched / Delivered / Cancelled)
  - Line items summary
- **Place New Order** button — opens product selection modal

**Account Tab (`account`):**
- View retailer account details (name, GSTIN, contact info)
- Account information loaded from `tenants/{tenantId}/retailers/{linkedId}`

### Place New Order (Self-Serve Ordering)

1. Click **Place New Order** button
2. Product selection modal opens — shows all available products from the tenant's product catalogue
3. Search products by name
4. Add products to cart with quantity
5. View cart total (calculated at B2B rate + applicable GST)
6. Click **Place Order**

Order is created in `salesOrders` with:
- `status: 'draft'`
- `paymentStatus: 'Pending'`
- `type: 'b2b_self_serve'`

The distributor then processes, confirms, and dispatches the order from their Worklist.

## Status Badges

| Status | Meaning |
|---|---|
| Draft | Order placed by retailer, awaiting distributor review |
| Confirmed | Distributor has confirmed the order |
| Dispatched | Order shipped to retailer |
| Delivered | Order delivered and complete |
| Cancelled | Order was cancelled |

## Permissions

- **Role:** `retailer` only — this page is inaccessible to `admin`, `analyst`, or other roles
- The retailer must have a `linkedId` set in their user record — this links them to their specific retailer profile
- **App Screen:** `worklist` (retailer role gets `worklist: true` in `defaultPermissions`)

## How Retailers Get Access

1. Admin adds the retailer record via Worklist or Manage Retailers
2. Admin invites the retailer to the portal (from `/admin#manage-retailers` → Invite to Portal)
3. Retailer receives an invite and sets up their account with the `retailer` role
4. `linkedId` on the user record connects them to their specific retailer document

## Business Rules

- Retailers can only view their own orders (`where('retailerId', '==', linkedId)`)
- Orders placed via the portal start in `draft` status — the distributor must confirm them
- Product prices shown to the retailer are B2B rates (`b2bRate` field on products)
- GST is applied per product's `taxRate`
- Retailers cannot see other retailers' data or the distributor's business analytics

## Data Security

The `/admin#data-security` tab (Data Security section in Admin Hub) controls which data sub-sections are visible to retailer portal users. The admin can restrict what retailers see on their account page.

## Related Pages

- [Worklist](../worklist/worklist.md) — distributor view of retailer orders
- [Admin Hub — Manage Retailers](admin-hub-users.md) — where portal invites are sent
- [B2B Invoice](../billing/b2b-invoice.md) — invoices generated from retailer orders

## Troubleshooting

- **Retailer sees "Loading your account..." forever:** Their `linkedId` may not be set, or the retailer document may not exist.
- **Retailer can't place orders:** Check that the product catalogue has at least one product, and the retailer's `linkedId` is correct.
- **Retailer doesn't have portal access:** They need to be invited via `/admin#manage-retailers` → Invite to Portal.

## Source References

- `src/pages/RetailerPortalPage.tsx`
- `src/contexts/AuthContext.tsx` — `retailer` role and `linkedId` field
- Firestore collections: `tenants/{tenantId}/retailers`, `tenants/{tenantId}/salesOrders`, `tenants/{tenantId}/products`
