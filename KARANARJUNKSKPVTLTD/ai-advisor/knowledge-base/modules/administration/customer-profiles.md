---
title: Customer Profiles
module: Administration
page: Customer Profiles
document_type: page_guide
route: /customers
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - customers
  - customer list
  - customer profile
  - b2c customers
  - b2b retailers
  - customer outstanding
  - customer purchase history
  - customer search
  - customer export
  - district filter
  - customer sort
related_pages:
  - POS Billing
  - Digital Khata
  - Worklist
  - Order History
version: 1
---

# Customer Profiles

## Overview

The Customer Profiles page provides a unified view of all customers — both B2B retailers (from invoices and worklist) and B2C (walk-in POS customers). It supports search, filtering by type/district/date, sorting, and export.

## Navigation

- **Module:** Administration
- **Sidebar Section:** Accessible via `/customers`
- **Route:** `/customers`
- **Component:** `CustomersPage`
- **Also embedded:** As a sub-tab in POS Billing page (`fullWidth` prop mode)

## Purpose

Provides a single customer directory consolidating all business relationships — both B2B partners from the worklist and B2C customers from POS billing. Shows outstanding amounts, last purchase date, and total sales per customer.

## Available Features

### Customer List

- Shows all customers derived from sales order history
- Each row shows:
  - Customer name
  - Type: **B2C** (POS) or **B2B Retailer**
  - Phone number
  - District / location
  - Last order date
  - Total sales (cumulative)
  - Outstanding balance

### Filters

- **Search** — by name or phone number
- **District filter** — filter by customer's district
- **Type filter** — All / B2C / B2B Retailer
- **Date range** — All Time / Today / Yesterday / Last 7 Days / Last 30 Days / Custom Range
  - Custom range: start and end date pickers

### Sorting

Sortable columns:
- Last Purchase (default, descending)
- Name (A–Z)
- Total Sales (highest first)
- Outstanding (highest first)
- District

Sort direction is toggleable (ascending / descending).

### Export

Export the filtered customer list in three formats:
- **PDF** — formatted table
- **Excel (.xlsx)**
- **CSV**

Export always uses the currently filtered and sorted set.

### Shopkeeper Role Restriction

When the `shopkeeper` role views this page, only B2C customers are shown (POS channel only). B2B retailer customers are hidden.

## How to Use

**Find a customer:**
1. Go to `/customers`
2. Type name or phone in the search box
3. Use district or type filter to narrow down

**Export customer list:**
1. Apply desired filters
2. Click **Export** button
3. Select format (PDF / Excel / CSV)

**View customer details:**
- Click on a customer row to open their profile (Customer Profile Detail page at `/customers/:id` — Needs verification)

## Permissions

- **Requires:** `admin`, `analyst`, or `shopkeeper` role
- **App Screen:** `customers`
- Shopkeeper role: B2C customers only

## Business Rules

- Customer data is aggregated from `salesOrders` and customer ledger hooks — not a separate customer collection
- Outstanding balance = total invoiced minus total paid across all their orders
- `unassignedDue` represents outstanding amounts not attributed to a known customer profile
- The `useCustomerBooks` hook is the data source — it aggregates and normalises customer data

## Related Pages

- [POS Billing](../billing/pos-billing.md) — where B2C customers are created during billing
- [Digital Khata](../billing/digital-khata.md) — credit/outstanding balance per customer
- [Worklist](../worklist/worklist.md) — B2B retailer management
- [Order History](../billing/order-history.md) — full transaction history per customer

## Troubleshooting

- **Customer not in list:** Customer data is derived from sales orders; a customer appears only after at least one transaction has been recorded.
- **Outstanding balance looks wrong:** Check Digital Khata for the most accurate outstanding breakdown.

## Source References

- `src/pages/CustomersPage.tsx`
- `src/hooks/useCustomerBooks.ts`
- `src/utils/customerProfilesFilter.ts`
- `src/utils/customerProfilesExport.ts`
