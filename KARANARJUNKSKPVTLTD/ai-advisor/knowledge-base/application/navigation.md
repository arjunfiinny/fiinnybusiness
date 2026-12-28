---
title: Navigation Structure
module: Application
page: Navigation
document_type: navigation
route: N/A
roles:
  - admin
  - analyst
  - shopkeeper
  - sales
  - retailer
keywords:
  - navigation
  - sidebar
  - menu
  - drawer
  - navbar
  - horizontal nav
related_pages:
  - Routes
  - Application Overview
version: 1
---

# Navigation Structure

## Overview

FIINNY ERP has two navigation layers:

1. **Horizontal top navbar** (`HorizontalNavbar` component) — priority shortcuts shown at the top of every ERP page.
2. **Right-side drawer** (hamburger menu) — full navigation list opened by clicking the ☰ icon in the top-right header.

The drawer contains a **Main** section, an **Administration** section (collapsible), role-specific workspaces (Sales, Retailer), and a **Support** section.

## Header Elements

| Element | Description |
|---|---|
| Business name | Shows the tenant's `businessName` from Firestore |
| Global search | Search across all visible nav pages |
| Language switcher | English / Hindi / Marathi |
| Light/Dark toggle | Theme toggle, persisted in localStorage |
| ☰ Hamburger | Opens the right-side navigation drawer |

## Main Navigation Items (Drawer)

The following items appear in the **Main** section of the drawer. Visibility depends on user role, subscription plan (`hasPlanScreen`), and feature matrix (`can()`).

| Label | Path | Screen Key | Roles |
|---|---|---|---|
| Reports | `/reports` | `analytics` | admin, analyst, shopkeeper |
| B2B Dashboard | `/dashboard` | `dashboard` | admin, analyst |
| B2C Dashboard | `/b2c-dashboard` | `b2c_dashboard` | admin, analyst, shopkeeper |
| Online Dashboard | `/online-dashboard` | `online_dashboard` | admin, analyst, shopkeeper |
| Master Analytics | `/analytics` | `analytics` | admin, analyst, shopkeeper |
| Retailers (Partners) | `/onboarding` | `worklist` | admin, analyst |
| Worklist | `/worklist` | `worklist` | admin, analyst, shopkeeper, sales, retailer |
| Dispatch Board | `/dispatch` | `dispatch` | admin, analyst |
| POS Billing | `/pos` | `pos` | admin, analyst, shopkeeper |
| Digital Khata | `/digital-khata` | `khata` | admin, analyst, shopkeeper |
| Customer Profiles | `/customers` | `customers` | admin, analyst, shopkeeper |
| B2B GST Invoice | `/b2b-invoice` | `worklist` | admin, analyst, shopkeeper |
| Quotations | `/quotations` | `worklist` | admin, analyst |
| Payment Reminders | `/payment-reminders` | `worklist` | admin, analyst, shopkeeper |
| Supplier Ledger | `/supplier-ledger` | `worklist` | admin, analyst, shopkeeper |
| Expenses | `/expenses` | `expenses` | admin, analyst |
| Delivery Challans | `/delivery-challans` | `worklist` | admin, analyst |
| Warehouses / Godowns | `/warehouses` | `inventory` | admin, analyst |
| Inventory Batches | `/inventory-batches` | `inventory` | admin, analyst, shopkeeper |
| Barcode Labels | `/barcode` | `inventory` | admin, analyst, shopkeeper *(temporarily hidden in nav)* |
| Manage Transport | `/manage-transport` | `inventory` | admin, analyst |
| Payment Links | `/payment-links` | `worklist` | admin, analyst, shopkeeper *(temporarily hidden in nav)* |
| AI Advisor | `/ai-advisor` | `analytics` | admin, analyst *(temporarily hidden in nav + feature flag)* |
| New Sales Return | `/returns` | `pos` | admin, analyst *(temporarily hidden in nav)* |
| Loyalty & Memberships | `/loyalty` | `loyalty` | admin, analyst |
| Inventory (Product Master) | `/rates` | `inventory` | admin, analyst, shopkeeper |
| Order History | `/order-history` | `order_history` | admin, analyst, shopkeeper |
| Online Orders | `/online-orders` | `online_orders` | admin, analyst, shopkeeper |
| Sales Team | `/sales-team` | `worklist` | admin, analyst |

**Note**: Items marked "temporarily hidden in nav" still have active routes — they can be accessed by typing the URL directly or via the Global Search.

## Administration Section (Drawer)

Visible to `admin` role and `shopkeeper` (filtered by permissions):

| Label | Path | Screen Key |
|---|---|---|
| Admin | `/admin` | `admin` |
| Settings | `/settings` | `settings` |
| KrishiDukan | `/krishidukan` | `krishidukan` |
| Super Admin *(super admin only)* | `/super-admin` | — |

## Admin Hub Sub-tabs (`/admin#<tab>`)

| Hash | Label | Required Roles |
|---|---|---|
| `#manage-users` | Manage Users | admin |
| `#audit-log` | Audit Log | admin |
| `#team-performance` | Team Performance | admin |
| `#sales-target` | Sales Target | admin |
| `#data-security` | Data Security | admin |
| `#feature-permissions` | Feature Permissions | admin |
| `#manage-retailers` | Manage Retailers | admin, analyst |
| `#invoice-branding` | Invoice Settings | admin, analyst |
| `#manage-store` | Manage Store | admin, analyst |
| `#manufacturers` | Manufacturers | admin, analyst |
| `#invoice-templates` | Invoice Templates | admin, analyst |
| `#schema-builder` | UI Layout Builder | admin, analyst |

## Sales User Workspace

Sales users see a **My Workspace** section instead of the full Main nav:

- Field Sales (`/field-sales`) — if Field Sales add-on is enabled
- Sales Targets (`/sales-targets`)
- Worklist (`/worklist`) — if `permissions.sales.worklist` is true

## Retailer Portal

Retailer users (role = `retailer`) see a **My Portal** section:

- My Orders (`/worklist`) — scoped to their own profile (`/worklist/:linkedId`)
- Settings (`/settings`)

## Support Section

Visible to all authenticated users:

- Help Center (`/help`)
- Support Tickets (`/support`)

## Navigation Filtering Rules

1. **Feature flag**: `/ai-advisor` is hidden unless `AI_ADVISOR_ENABLED` is true.
2. **Subscription plan gate**: `hasPlanScreen(screenKey)` must return true.
3. **Feature group gate**: Some modules (Supplier Ledger, Field Sales) require a specific feature group to be allowed in the plan entitlements.
4. **Role gate**: `permissions[userRole][screenKey]` must be true.
5. **Feature Matrix gate**: `can('navbar.<module>.view')` must return true (admin bypasses this).
6. **Temporary hidden list**: `TEMP_HIDDEN_NAV_PATHS` removes certain paths from the visible nav while preserving their routes.

## Source References
- `src/App.tsx` (lines 272–366) — `mainNavItems`, `adminItems`, `navItems` filter logic
- `src/components/HorizontalNavbar.tsx` — Horizontal priority nav
- `src/utils/navPermissions.ts` — `NAV_PERM` mapping
- `src/utils/subscriptionCatalog.ts` — `navFeatureGroupForPath`, `isFeatureGroupAllowed`
