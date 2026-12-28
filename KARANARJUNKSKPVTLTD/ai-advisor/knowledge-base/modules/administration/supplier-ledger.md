---
title: Supplier Ledger
module: Administration
page: Supplier Ledger
document_type: page_guide
route: /supplier-ledger
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - supplier
  - ledger
  - purchase
  - vendor
  - invoice
  - payment
  - outstanding
  - purchase order
  - debit note
related_pages:
  - Expenses
  - Financial Reports
  - Inventory Batches
version: 1
---

# Supplier Ledger

## Overview

The Supplier Ledger manages relationships with suppliers/vendors. It tracks purchase invoices, payments made to suppliers, outstanding balances, and payment reminders. It is the accounts-payable module of FIINNY ERP.

## Navigation

- **Module:** Administration
- **Sidebar Section:** Main -> Supplier Ledger
- **Route:** `/supplier-ledger`

## Sub-Tabs

| Hash | Label | Permission |
|---|---|---|
| `/supplier-ledger#suppliers` (default) | Suppliers | `supplierLedger.suppliers.view` |
| `/supplier-ledger#payments` | Invoices | `supplierLedger.payments.view` |
| `/supplier-ledger#reminders` | Payment Reminders | `supplierLedger.reminders.view` |
| `/supplier-ledger#reports` | Reports | `supplierLedger.reports.view` |

## Suppliers Tab

### Supplier List

Shows all suppliers from `tenants/{tenantId}/suppliers`. Columns:
- Supplier name
- Supplier type (Supplier/Transporter)
- GSTIN
- Phone
- Outstanding balance
- Total invoiced
- Total paid
- Next payment date

### Add Supplier

Modal form with fields:
- Name (required)
- GSTIN
- Address
- Email
- Phone
- Supplier type (Supplier, Transporter, etc.)

### Supplier Detail View

Click a supplier to see their full detail page at `/supplier-ledger/:id`.

## Supplier Detail Page (`/supplier-ledger/:id`)

Full history for a single supplier:
- All purchase invoices
- All payments recorded
- Debit notes (adjustments)
- Purchase orders
- Payment reminders
- Outstanding balance
- Reports

## Invoices Tab

Shows all supplier purchase invoices across all suppliers. Each invoice has:
- Invoice number, date
- Supplier name
- Total amount
- Amount paid
- Outstanding balance
- Payment status

### Supplier Invoice (Purchase Invoice)

A supplier invoice can be created from `/supplier-invoice`. It records a purchase from a supplier and optionally posts it to inventory (creates inventory batch records).

Fields:
- Supplier (required)
- Invoice number
- Invoice date
- Due date
- Line items (product, quantity, unit, rate, GST)
- Total amount

## Payment Reminders Tab

Shows upcoming payment commitments to suppliers with reminder functionality. Similar to customer payment reminders but for outward payments.

## Reports Tab

Supplier-wise purchase reports, aging analysis, and payment summary.

## Export

Export supplier bills as ZIP (PDF invoices) for CA filing using `exportBillsZip()`.

## Permissions

- **Roles**: admin, analyst, shopkeeper
- **App Screen**: `worklist` (plan screen), controlled by `supplierLedger.*` feature permissions
- Feature-gated by the `supplierLedger` feature group in subscription catalog

## Business Rules

- Suppliers are stored in `tenants/{tenantId}/suppliers`.
- Supplier invoices are in `tenants/{tenantId}/supplierInvoices`.
- Payments to suppliers are in `tenants/{tenantId}/supplierPayments`.
- Posting a supplier invoice to inventory creates records in `inventoryBatches`.

## Related Pages

- Expenses (`/expenses`)
- Financial Reports (`/reports#financial`)
- Inventory Batches (`/inventory-batches`)
- Manage Transport (`/manage-transport`)

## Source References
- src/pages/SupplierLedgerPage.tsx
- src/pages/SupplierLedgerDetailPage.tsx
- src/pages/SupplierInvoicePage.tsx
