---
title: B2B Dashboard
module: Dashboards
page: B2B Dashboard
document_type: page_guide
route: /dashboard
roles:
  - admin
  - analyst
keywords:
  - b2b
  - dashboard
  - sales
  - retailers
  - revenue
  - kpi
  - quick actions
  - outstanding
related_pages:
  - Worklist
  - B2B GST Invoice
  - Analytics
  - Master Analytics
version: 1
---

# B2B Dashboard

## Overview

The B2B Dashboard is the primary home screen for admin and analyst users. It shows KPIs for B2B (business-to-business) sales, a live retailer list, revenue charts, and quick action tiles to jump to any ERP module.

## Navigation

- **Module:** Dashboards
- **Sidebar Section:** Main → B2B Dashboard
- **Route:** `/dashboard`

## Purpose

Gives an at-a-glance view of the business's B2B performance: today's revenue, monthly sales, pending dues, and retailer portfolio size. Quick actions allow navigating to any part of the ERP in one click.

## Available Features

### KPI Cards

| KPI | Description |
|---|---|
| Today's Revenue | Total B2B net sales value for today |
| Today's Orders | Count of B2B orders placed today |
| Month's Revenue | Total B2B net sales this calendar month |
| Month's Orders | Count of B2B orders this month |
| Total Revenue | All-time total B2B net revenue |
| Pending Dues | Total outstanding amount owed by retailers |
| Pending Orders | Count of orders with outstanding balance |

Revenue is computed from the `salesOrders` collection, filtered to `channel = 'sale_b2b'` using `resolveSalesBill()`.

### Retailer Statistics

Shows a summary of the retailer portfolio:

- Total retailers
- Big retailers (portfolioSize = 'Big')
- Medium retailers
- Small retailers

Excludes POS channel retailers and soft-deleted entries.

### Recent Retailers List

Shows the 15 most recently added retailers with their name, location, and portfolio size. Clicking a retailer navigates to their Worklist profile.

### Sales Chart

A line/bar chart showing B2B daily revenue over the past 30 days. Rendered by the `SalesChart` component.

### Quick Action Tiles

Customizable grid of action tiles. Each tile navigates to a specific ERP page. The list of available tiles includes all major modules:

| Tile | Destination |
|---|---|
| POS Billing | `/pos#billing` |
| Digital Khata | `/pos#khata` |
| Inventory | `/inventory#products` |
| Analytics | `/analytics` |
| Dispatch Board | `/worklist#tracking` |
| B2B Invoice | `/worklist#invoices` |
| Quotations | `/quotations` |
| Payment Reminders | `/worklist#reminders` |
| Delivery Challans | `/delivery-challans` |
| GST Reports | `/reports#gst` |
| Financial Reports | `/reports#financial` |
| Warehouses | `/warehouses` |
| Barcode Labels | `/barcode` |
| Order History | `/pos#order-history` |
| Online Orders | `/online-orders` |
| B2C Dashboard | `/b2c-dashboard` |
| Online Dashboard | `/online-dashboard` |
| AI Advisor | `/ai-advisor` |
| New Retailer | `/onboarding` |
| Manufacturers | `/admin#manufacturers` |
| Payment Links | `/payment-links` |

Quick actions can be reordered and customized per user.

## How to Use

1. Navigate to `/dashboard` after login (auto-redirects admin/analyst users on login).
2. View KPI summary at the top.
3. Click any quick action tile to navigate to that module.
4. Scroll down to see recent retailers.
5. Use the sales chart to track daily revenue trends.

## Permissions

- **Roles**: admin, analyst only.
- **App Screen**: `dashboard` — must be in the tenant's subscription plan.
- Shopkeeper users who access `/b2c-dashboard` see a similar dashboard for B2C sales.

## Business Rules

- Revenue figures use `resolveSalesBill()` logic which handles multiple invoice shapes.
- Outstanding dues are summed from `bill.outstanding` on live B2B orders only.
- `channel !== 'pos'` and `!deleted` filters are applied before computing retailer stats.

## Related Pages

- B2B GST Invoice (`/b2b-invoice`)
- Worklist (`/worklist`)
- Master Analytics (`/analytics`)
- B2C Dashboard (`/b2c-dashboard`)

## Source References
- `src/pages/DashboardPage.tsx`
- `src/hooks/useAnalyticsCollection.ts`
- `src/utils/salesReport.ts` — `resolveSalesBill()`
- `src/hooks/useReceivables.ts`
