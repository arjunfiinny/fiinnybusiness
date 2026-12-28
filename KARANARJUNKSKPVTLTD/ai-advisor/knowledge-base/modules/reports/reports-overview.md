---
title: Reports (Overview)
module: Reports
page: Reports
document_type: page_guide
route: /reports
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - reports
  - stock report
  - sales report
  - financial report
  - gst report
  - stock statement
related_pages:
  - GST Reports
  - Financial Reports
  - Stock Report
  - Sales Report
version: 1
---

# Reports (Overview)

## Overview

The Reports page is a tabbed hub for all business reports. It consolidates five report types: Stock Report, Sales Report, Financial Report, GST Report, and Stock Statement.

## Navigation

- **Module:** Reports
- **Sidebar Section:** Main -> Reports
- **Route:** `/reports`

## Sub-Tabs

| Hash | Label | Permission |
|---|---|---|
| `/reports#stock` (default) | Stock Report | `reports.stock.view` |
| `/reports#sales` | Sales Report | `reports.sales.view` |
| `/reports#financial` | Financial Report | `reports.financial.view` |
| `/reports#gst` | GST Report | `reports.gst.view` |
| `/reports#statement` | Stock Statement | `reports.stock.view` |

## Permission Notes

Analyst role cannot view Financial Report or GST Report by default. Admin can re-enable via Feature Permissions.

## Stock Report

Shows current stock levels for all products including quantity, reorder level, and low-stock indicators. Export to PDF/Excel/CSV.

## Sales Report

Shows B2B and B2C sales data with date range, retailer, and product filters.

## Financial Report

Multi-tab: Summary, P&L, Balance Sheet, Day Book. Sources: salesOrders, expenses, supplierInvoices.

## GST Report

GSTR-1 Summary, GSTR-3B, B2B Register, B2CS Register. Filter by month and year.

## Stock Statement

Stock position with tax-wise and supplier-wise breakdown.

## Source References
- src/pages/ReportsPage.tsx
- src/pages/StockReportPage.tsx
- src/pages/SalesReportPage.tsx
- src/pages/FinancialReportsPage.tsx
- src/pages/GSTReportsPage.tsx
