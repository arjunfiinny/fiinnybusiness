---
title: Expenses
module: Expenses
page: Expenses
document_type: page_guide
route: /expenses
roles:
  - admin
  - analyst
keywords:
  - expense
  - add expense
  - business expense
  - category
  - salary
  - rent
  - electricity
  - travel
  - marketing
related_pages:
  - Financial Reports
  - Supplier Ledger
version: 1
---

# Expenses

## Overview

The Expenses page allows businesses to record and track operational expenses. It supports categorized expense entry, search/filter, and visual analytics with charts.

## Navigation

- **Module:** Expenses
- **Sidebar Section:** Main -> Expenses
- **Route:** `/expenses`

## Purpose

Record business expenses (salary, rent, electricity, travel, marketing, etc.) and analyze spending patterns.

## Available Features

### Expense List

Shows all expenses sorted by date. Columns: name, category, amount, date, linked employee.

### Add Expense

Fields:
- Name (description)
- Category (select from predefined list)
- Amount (INR)
- Date (YYYY-MM-DD, defaults to today)
- Linked Employee (optional, select from team users)
- Notes (optional)

### Expense Categories

Employee Salary, Subscription, Cloud Services, Internet, Electricity, Office Rent, Office Supplies, Travel, Maintenance, Marketing, Miscellaneous.

Custom categories are also accepted.

### Edit and Delete

Existing expenses can be edited or deleted.

### Search and Filter

- Text search by expense name
- Filter by category
- Filter by date range
- Sort by name, category, amount, or date

### Analytics

Visual charts:
- Monthly spending by category (bar chart)
- Expense distribution (pie chart)

### Linked Employee

Expenses (especially salary) can be linked to a specific employee from the tenant's user list.

## Permissions

- **Roles**: admin, analyst
- **App Screen**: `expenses`
- Shopkeeper does NOT have access

## Business Rules

- Expenses are saved to `tenants/{tenantId}/expenses`.
- The Financial Report includes expenses in P&L calculations.
- Employee salary expenses are linked via `linkedEmployeeId`.

## Related Pages

- Financial Reports (`/reports#financial`)
- Supplier Ledger (`/supplier-ledger`) - for supplier payments

## Source References
- src/pages/ExpensePage.tsx
