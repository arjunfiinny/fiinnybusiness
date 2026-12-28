---
title: Admin Hub — Subscriptions & Audit Log
module: Administration
page: Admin Hub
document_type: page_guide
route: /admin#audit-log
roles:
  - admin
keywords:
  - audit log
  - action history
  - who did what
  - activity log
  - subscriptions
  - data security
  - retailer portal access
  - sales targets
  - team performance
related_pages:
  - Admin Hub — Manage Users & Roles
  - Admin Hub — Plans & Module Access
  - Admin Hub
version: 1
---

# Admin Hub — Subscriptions, Audit Log & Supporting Tabs

## Overview

This document covers the remaining Admin Hub tabs: **Audit Log**, **Team Performance**, **Sales Target**, and **Data Security**.

---

## Audit Log (`/admin#audit-log`)

### Purpose

View a chronological record of all significant actions taken by any user in the ERP — who changed what, when, and on which record.

### Available Features

- Chronological action feed — newest first
- Shows: user name, action description, affected record, timestamp
- Stored in `tenants/{tenantId}/auditLog`
- Read-only — cannot edit or delete log entries

### Permissions

- **Requires:** `admin` role
- **App Screen:** `audit_log`

---

## Team Performance (`/admin#team-performance`)

### Purpose

Monthly performance dashboard for the sales team. Shows invoiced amount, collected amount, and target vs. achievement per salesperson.

### Available Features

- Per-salesperson performance breakdown
- Monthly view (select month)
- Shows: invoiced amount, collected amount, target, achievement %
- Also accessible as a standalone page at `/team-performance`

### Permissions

- **Requires:** `admin` role
- **App Screen:** `admin`

---

## Sales Target (`/admin#sales-target`)

### Purpose

Set monthly sales targets for individual salespersons. These targets are displayed in the Team Performance dashboard and Sales Targets page.

### Available Features

- Set target amount per salesperson per month
- Stored in `tenants/{tenantId}/salesTargets/{YYYY-MM}`
- Existing targets can be edited each month

### How to Use

1. Go to `/admin#sales-target`
2. Select the month
3. Enter the target amount for each salesperson
4. Save

### Permissions

- **Requires:** `admin` role
- **App Screen:** `admin`

---

## Data Security (`/admin#data-security`)

### Purpose

Configure which data sub-tabs are visible to retailers when they log into the Retailer Portal. Prevents retailers from seeing data the business wants to keep private (e.g. outstanding amounts, pricing details).

### Available Features

- Toggle visibility of each data section for the retailer portal role
- Controls `RETAILER_ALLOWED` feature permissions
- Affects the Retailer Portal view only — does not affect admin or staff access

### Permissions

- **Requires:** `admin` role
- **App Screen:** `admin`

---

## Related Pages

- [Manage Users & Roles](admin-hub-users.md)
- [Plans & Module Access](admin-hub-plans.md)
- [Admin Hub](admin-hub.md) — parent section
- [Retailer Portal](retailer-portal.md)

## Source References

- `src/pages/AuditLogPage.tsx`
- `src/pages/TeamPerformancePage.tsx`
- `src/pages/SalesTargetsAdminPage.tsx`
- `src/pages/DataSecurityPage.tsx`
- `src/pages/AdminHubPage.tsx`
