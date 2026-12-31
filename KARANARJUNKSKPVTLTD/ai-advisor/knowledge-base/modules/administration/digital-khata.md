---
title: Digital Khata (Udhari)
module: Billing
page: Digital Khata
document_type: page_guide
route: /digital-khata
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - khata
  - udhari
  - credit book
  - outstanding
  - customer credit
  - payments
  - balance
  - digital ledger
related_pages:
  - POS Billing
  - Customer Profiles
  - Order History
version: 1
---

# Digital Khata (Udhari)

## Overview

Digital Khata is the electronic credit book (Udhari book) of the business. It shows all POS bills grouped by customer, tracks outstanding balances, and allows recording payments against credit bills.

## Navigation

- **Module:** Billing
- **Sidebar Section:** Main -> Digital Khata (also at /pos#khata)
- **Route:** `/digital-khata` (standalone), `/pos#khata` (embedded in POS)

## Purpose

Track which customers owe money (Khata/Udhari). Record payments to clear outstanding dues. Print/export customer ledgers.

## Available Features

### Customer Grouped View

Bills are grouped by customer using name as the primary identifier (phone as fallback). Each customer row shows:
- Customer name
- Phone number
- Total outstanding balance
- Last transaction date

### Expand Customer

Click a customer row to see all their bills:
- Invoice/order number
- Date
- Total amount
- Amount paid
- Outstanding balance
- Payment status

### Record Payment

For any outstanding customer:
- Select payment method: Cash, UPI, NEFT, RTGS, Bank Transfer, Cheque, Other
- Enter payment amount
- Save payment (updates the bill's outstanding balance)

### Manual Entry

Add a manual Khata entry directly (without going through POS):
- Customer name, phone, address
- Amount, date, payment method
- Notes

Manual entries are marked with `source: 'manual'` and can be edited/deleted. POS-originated bills cannot be edited from Khata.

### Search

Search by customer name or phone number.

### Export

Export the Khata book to Excel (XLSX) format using `xlsx` library.

### Print Bill

For each bill, a print option is available to reprint the invoice/receipt.

### Bill Delete

Soft-delete a Khata entry (admin only). POS bills cannot be deleted here — only entries created directly in Khata.

## Permissions

- **Roles**: admin, analyst, shopkeeper
- **App Screen**: `khata`
- Feature: `posBilling.khata.view`

## Business Rules

- Khata reads from `salesOrders` collection, filtering for POS channel entries.
- Customer identity: Normalized name is the primary key (phone is fallback).
- Bills with `channel = 'sale_pos'` are shown here; B2B invoices are in Worklist.
- Returns reduce the outstanding: `returnTotal` field on the bill.

## Related Pages

- POS Billing (`/pos#billing`)
- Customer Profiles (`/customers`)
- Order History (`/pos#order-history`, `/order-history`)

## Source References
- src/pages/DigitalKhataPage.tsx
- src/utils/customerLedger.ts
