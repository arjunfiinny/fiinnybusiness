---
title: Subscription and Plan Access
module: Permissions
page: Subscription Access
document_type: permission
route: /pricing
roles:
  - admin
keywords:
  - subscription
  - plan
  - pricing
  - access
  - module
  - screen
  - entitlements
related_pages:
  - Roles
  - Feature Permissions
  - Pricing
version: 1
---

# Subscription and Plan Access

## Overview

Access to ERP modules in FIINNY is gated by the tenant's subscription plan. Each plan unlocks a specific set of screens (AppScreens). Without a valid subscription, the tenant sees only the pricing page.

## Subscription Status

A tenant's subscription is in one of these states:

| Status | Access |
|---|---|
| `active` | Full access per plan |
| `trial` | Full access (trial period) |
| `past_due` | Access maintained (payment overdue) |
| `cancelled` | No access (redirected to /pricing) |
| `suspended` | No access |
| No subscription | No access (redirected to /pricing) |

## Plan Tiers

Plans are stored in `plans/{planId}` in Firestore and referenced by `tenantSubscriptions/{tenantId}.planId`.

Three built-in plan tiers exist:

### KrishiDukan Basic (shopkeeper plan)
Designed for small retail shops. Key screens:
- POS Billing, B2C Dashboard, Online Dashboard, Inventory, Order History, Online Orders, Settings, KrishiDukan, Digital Khata, Worklist (limited), Customers, Inventory Batches

Does NOT include: B2B Dashboard, Expenses, Admin hub (only settings/invoice), Analytics, Dispatch, Quotations, Warehouses

### Distributor / Retailer Plan (standard ERP)
Full B2B distributor features. All screens including:
- Dashboard, B2B Invoice, Worklist (full), Dispatch, Quotations, Delivery Challans, Supplier Ledger, Expenses, Warehouses, Manage Transport, all Dashboards, Analytics

### Manufacturer Plan
Similar to distributor plan with manufacturer-specific features.

## Screen-Level Access (`AppScreen`)

Each route in the ERP has an `appScreen` property. `hasPlanScreen(screen)` checks if that screen is included in the tenant's current plan.

If a screen is not in the plan:
- The nav item is hidden from the sidebar.
- The route redirects to `/settings` (via ProtectedRoute).

## Feature Group Gates

Some modules are further gated by feature groups within the plan:

| Feature Group | Description |
|---|---|
| `fieldSales` | Field Sales add-on (reps GPS tracking, visits, leads) |
| `supplierLedger` | Supplier Ledger module |
| `loyalty` (module) | Loyalty & Memberships program |

Feature groups are checked via `isFeatureGroupAllowed(group, planEntitlements)`.

The `loyalty` feature is a purchasable MODULE (via `/modules` page), not a plan screen. It uses `hasModule('loyalty')` and is wrapped in `ModuleGate`.

## Subscription Flow

1. New tenant signs up → no subscription → redirected to `/pricing`.
2. Admin selects a plan on `/pricing`.
3. Razorpay payment is initiated via Cloud Function.
4. On payment success, `tenantSubscriptions/{tenantId}` is created/updated.
5. AuthContext resolves entitlements from this document.
6. ERP unlocks.

## Super Admin Subscription Management

The Platform Super Admin can:
- View all tenant subscriptions at `/super-admin`.
- Manually create/modify subscriptions (bypass payment for trials, grants).
- See subscription status, plan, payment history per tenant.

## Source References
- src/utils/subscriptionPlans.ts (resolveEntitlements, isScreenAllowedByPlan, Plan type)
- src/utils/subscriptionCatalog.ts (SUBSCRIPTION_MODULES, navFeatureGroupForPath, isFeatureGroupAllowed)
- src/contexts/AuthContext.tsx (planEntitlements, hasPlanScreen, subscriptionLoading)
- src/pages/PricingPage.tsx
- src/pages/SuperAdminSubscriptionsPage.tsx
