---
title: B2C Dashboard
module: Dashboards
page: B2C Dashboard
document_type: page_guide
route: /b2c-dashboard
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - b2c
  - dashboard
  - pos
  - retail
  - sales
  - kpi
related_pages:
  - POS Billing
  - B2B Dashboard
  - Order History
version: 1
---

# B2C Dashboard

## Overview

The B2C Dashboard shows KPIs and charts for B2C (business-to-consumer) retail sales made through the POS Billing module. It tracks daily/monthly revenue, payment methods, and outstanding Khata balances.

## Navigation

- **Module:** Dashboards
- **Sidebar Section:** Main → B2C Dashboard
- **Route:** `/b2c-dashboard`

## Purpose

Gives shopkeepers and managers a quick view of retail sales performance, including cash vs. credit breakdowns and pending Khata (credit book) dues.

## Available Features

### KPI Cards

| KPI | Description |
|---|---|
| Today's Revenue | POS net sales for today |
| Today's Orders | Count of POS bills today |
| Month's Revenue | POS net sales this calendar month |
| Month's Orders | Count of POS bills this month |
| Average Order Value | Month's revenue ÷ month's order count |
| Cash Revenue | POS revenue paid by cash this month |
| Credit Revenue | POS revenue on credit (Khata) this month |
| Pending Dues | Outstanding balance on Khata bills |
| Pending Orders | Count of Khata bills with outstanding balance |

Data is computed from the `salesOrders` collection, filtered to `channel = 'sale_pos'`.

### Revenue Chart

A composed bar+line chart showing daily POS revenue and order count. Supports 30-day and 7-day views.

### Recent Orders Table

Shows the 15 most recent POS bills with customer name, amount, payment status, and date.

## Permissions

- **Roles**: admin, analyst, shopkeeper
- **App Screen**: `b2c_dashboard` — must be in subscription plan
- Shopkeeper can see this but NOT the B2B Dashboard (no `dashboard` screen permission)

## Related Pages

- POS Billing (`/pos`)
- Digital Khata (`/digital-khata`, also at `/pos#khata`)
- Order History (`/order-history`, also at `/pos#order-history`)

## Source References
- `src/pages/B2CDashboardPage.tsx`
- `src/utils/salesReport.ts`
