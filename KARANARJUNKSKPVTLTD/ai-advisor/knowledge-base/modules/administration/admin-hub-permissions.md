---
title: Admin Hub — Feature Permissions
module: Administration
page: Admin Hub
document_type: page_guide
route: /admin#feature-permissions
roles:
  - admin
keywords:
  - feature permissions
  - role permissions
  - access control
  - toggle permissions
  - navbar permissions
  - report permissions
  - pos permissions
  - inventory permissions
  - worklist permissions
related_pages:
  - Admin Hub — Manage Users & Roles
  - Subscription Access
  - Admin Hub
version: 1
---

# Admin Hub — Feature Permissions

## Overview

The Feature Permissions tab provides fine-grained control of which features each staff role can access within the ERP. It is separate from the subscription-based plan access — plan access controls whether a screen is available to the tenant at all; feature permissions control which roles within that tenant can see and use specific features.

## Navigation

- **Module:** Administration
- **Sidebar Section:** Admin → Feature Permissions
- **Route:** `/admin#feature-permissions`
- **Component:** `SuperAdminPermissionsPage` rendered inside `AdminHubPage`

## Purpose

Allows the business owner to restrict access to sensitive features (e.g. prevent a sales staff from viewing financial reports, or hide the Expenses module from analyst roles).

## Available Features

- **Per-role feature toggles** — Each permission listed can be turned on or off per role
- **Module-level grouping** — Permissions are grouped by ERP module:
  - Navbar visibility (which nav items each role sees)
  - Reports (Stock Report, GST Report, Financial Report, Sales Report)
  - Worklist features (create invoice from worklist, record payments, etc.)
  - POS Billing features
  - Supplier Ledger features
  - Inventory features
- **Admin bypass** — The `admin` role always bypasses all feature permission checks; toggles for `admin` are not shown

## Permission IDs (examples from verified implementation)

| Permission ID | Label | Module |
|---|---|---|
| `navbar.dashboard.view` | Show B2B Dashboard in navbar | Navbar |
| `navbar.pos.view` | Show POS Billing in navbar | Navbar |
| `navbar.reports.view` | Show Reports in navbar | Navbar |
| `navbar.expenses.view` | Show Expenses in navbar | Navbar |
| `reports.stock.view` | View Stock Report | Reports |
| `reports.gst.view` | View GST Report | Reports |
| `reports.financial.view` | View Financial Report | Reports |

Full list in `src/utils/featurePermissions.ts` → `PERMISSION_MODULES`.

## How to Use

1. Go to `/admin#feature-permissions`
2. Select the role column to configure (e.g. `analyst`, `sales`, or a custom role)
3. Toggle individual permissions on or off
4. Changes are saved automatically to Firestore `settings/featurePermissions`

## Permissions

- **Requires:** `admin` role only
- **App Screen:** `admin`
- The `admin` role itself is not configurable here — it always has full access

## Business Rules

- Feature permissions apply **after** subscription plan access is checked. A feature must be in the plan AND the role must have the toggle on.
- Changes take effect immediately — no page reload required for the affected user (permissions are loaded from Firestore in real time via `AuthContext`).
- Default feature permissions (what a fresh role gets before customisation) are defined in `src/utils/featurePermissions.ts` → `DEFAULT_FEATURE_PERMISSIONS`.

## Related Pages

- [Manage Users & Roles](admin-hub-users.md) — where roles are assigned to users
- [Subscription Access](../../../permissions/subscription-access.md) — plan-level access control
- [Admin Hub](admin-hub.md) — parent section

## Troubleshooting

- **A staff user can't see a nav item:** Check their role's feature permission for `navbar.<module>.view` in this section.
- **Feature is toggled on but user still can't access it:** The subscription plan may not include the screen. Check plan access in [Plans / Module Access](admin-hub-plans.md).

## Source References

- `src/pages/SuperAdminPermissionsPage.tsx`
- `src/pages/AdminHubPage.tsx`
- `src/utils/featurePermissions.ts`
- `src/contexts/AuthContext.tsx`
