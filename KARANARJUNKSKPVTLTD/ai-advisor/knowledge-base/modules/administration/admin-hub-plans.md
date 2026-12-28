---
title: Admin Hub — Plans & Module Access
module: Administration
page: Admin Hub
document_type: page_guide
route: /admin#schema-builder
roles:
  - admin
keywords:
  - plans
  - module access
  - subscription plan
  - screen access
  - plan management
  - upgrade plan
  - plan entitlements
related_pages:
  - Subscription Access
  - Admin Hub
  - Pricing
version: 1
---

# Admin Hub — Plans & Module Access

## Overview

The Plans / Module Access section (accessible via the Super Admin panel and certain admin views) controls which ERP screens are available to a tenant based on their subscription plan. This is the plan-level access layer — separate from role-based feature permissions.

## Navigation

- **Module:** Administration
- **Route:** `/admin` (plan management sub-tabs are part of the Admin Hub or Super Admin flows)
- **Note:** Tenant admins can VIEW their current plan but cannot change it here — plan changes go through the billing/pricing flow at `/pricing`.

## Purpose

Plan access determines which screens are available to the entire tenant. For example, the `Starter` plan may not include advanced analytics or the AI Advisor. The `Growth` plan unlocks additional screens.

## Available Screens (AppScreen identifiers)

The following screens are gated by plan subscription:

| Screen ID | Feature |
|---|---|
| `dashboard` | B2B Dashboard |
| `pos` | POS Billing |
| `worklist` | Worklist |
| `inventory` | Inventory |
| `khata` | Digital Khata |
| `expenses` | Expenses |
| `analytics` | Analytics |
| `admin` | Admin Hub |
| `invoice_templates` | Invoice Templates |
| `schema_builder` | UI Layout Builder |
| `manage_retailers` | Manage Retailers |
| `manage_store` | Manage Store |
| `krishidukan` | KrishiDukan Integration |
| `loyalty` | Loyalty & Memberships |
| `audit_log` | Audit Log |
| `customers` | Customer Profiles |

Full list in `src/contexts/AuthContext.tsx` → `AppScreen` type.

## How Plan Access Works

1. When a user logs in, `AuthContext` resolves the tenant's active subscription from `tenantSubscriptions/{id}`.
2. The subscription links to a `plans/{planId}` document that defines the allowed `AppScreen` set.
3. `hasPlanScreen(screen)` returns `true` or `false` for any screen check.
4. Routes are protected by `ProtectedRoute` which calls `hasPlanScreen`.
5. Nav items are hidden if the plan does not include the screen.

## Permissions

- **Viewing current plan:** `admin` role
- **Changing plan:** Handled via `/pricing` → Razorpay payment flow
- **Super Admin plan management:** Super Admin portal only

## Business Rules

- A tenant with no active subscription is RESTRICTED — only Settings is accessible.
- Plan entitlements are fail-closed: unknown plan IDs resolve to no access.
- The `admin` role still needs the plan to include the screen — plan gates override role permissions.

## Related Pages

- [Subscription Access](../../../permissions/subscription-access.md) — full permission documentation
- [Feature Permissions](admin-hub-permissions.md) — role-level toggles within the plan
- [Admin Hub](admin-hub.md) — parent section

## Source References

- `src/utils/subscriptionPlans.ts`
- `src/utils/subscriptionCatalog.ts`
- `src/contexts/AuthContext.tsx`
- `src/pages/PricingPage.tsx`
