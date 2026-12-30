---
title: User Roles
module: Permissions
page: Roles
document_type: permission
route: N/A
roles:
  - admin
  - analyst
  - shopkeeper
  - sales
  - retailer
  - manufacturer
keywords:
  - roles
  - admin
  - analyst
  - shopkeeper
  - sales
  - retailer
  - manufacturer
  - permissions
  - access
related_pages:
  - Feature Permissions
  - Subscription Access
version: 1
---

# User Roles

## Overview

FIINNY ERP has 7 built-in roles and supports custom roles created by admins. Each role determines what pages, features, and data a user can access.

## Built-In Roles

### admin

The business owner role with full access to all features.

- Access: All pages, all features, all admin sections
- Can: Create/edit/delete everything, manage users, configure settings, view all reports, manage roles
- Cannot: Access platform Super Admin (requires separate super admin identity)
- Landing page: `/dashboard`
- Bypasses the Feature Matrix (feature permission checks)

### analyst

Business analyst with broad read + limited write access.

- Access: Most pages (dashboard, worklist, inventory, POS, reports)
- Cannot by default:
  - Delete partners, invoices, orders
  - View Payment Reminders
  - View Financial Reports or GST Reports
  - Access Admin section (admin screen)
  - Edit collection settings on retailers
  - Edit Product Sales Overview
- Landing page: `/dashboard`

### shopkeeper

Basic-plan shop owner using the KrishiDukan tier.

- Access: B2C Dashboard, POS Billing, Digital Khata, Inventory (limited), Settings, KrishiDukan, Online Orders, Order History, Customers, Inventory Batches, Worklist (limited)
- Cannot: B2B Dashboard, Admin hub, Expenses, Quotations, Delivery Challans, Warehouses, Manage Transport, Analytics, Field Sales, Sales Targets
- Landing page: `/pos`

### sales

Field sales representative.

- Access: Sales Targets (`/sales-targets`), Field Sales (`/field-sales` - if plan enabled), Worklist (`/worklist` - view only, if permission granted)
- Confined to: `/sales-targets`, `/field-sales`, `/worklist`, `/help`, `/support`
- Cannot: Access any dashboard, reports, inventory, POS, admin, or settings
- Landing page: `/field-sales` (if Field Sales add-on enabled), else `/sales-targets`

### retailer

Retailer portal user - a customer/partner who places orders from the business.

- Access: Their own Worklist profile (`/worklist/:linkedId`), Settings, Help, Support
- Read-only: Can see their own invoices, payments, product sales, sales returns
- Cannot: See other retailers, create/edit/delete anything
- Confined to: `/worklist/:linkedId`, `/settings`, `/help`, `/support`

### manufacturer

Manufacturer portal user.

- Access: Manufacturer portal (`/manufacturer-portal`) only
- Confined to: `/manufacturer-portal`

### customer

Customer role (minimal access).

- Access: Settings only
- Used for end-consumer accounts

## Custom Roles

Admins can create custom roles in the Admin Hub. Custom roles:
- Are stored in `tenants/{tenantId}/settings/customRoles`
- Have a custom label and optional template role to base permissions on
- Permissions are configured in the Feature Permissions section
- Custom role users are treated like `admin` or `analyst` in nav visibility (isOwner check)

## Role-Based Landing Pages

After login, each role is redirected to their landing page:

| Role | Default Landing | Configurable |
|---|---|---|
| admin | `/dashboard` (or plan default) | Yes |
| analyst | `/dashboard` (or plan default) | Yes |
| shopkeeper | `/pos` | No |
| sales | `/field-sales` or `/sales-targets` | Yes (confined) |
| retailer | `/worklist/:linkedId` | No |
| manufacturer | `/manufacturer-portal` | No |
| Super Admin | `/super-admin` | No |

Admins can configure custom landing pages for each role in the Admin Hub.

## Role Permission Defaults

Each role has a default permission matrix for `AppScreen` access. Stored in `defaultPermissions` in AuthContext.

The defaults can be overridden per tenant via Admin -> Feature Permissions (saves to `settings/rolePermissions`).

## Source References
- src/contexts/AuthContext.tsx (defaultPermissions, BuiltInRole, UserRole)
- src/utils/featurePermissions.ts (DEFAULT_FEATURE_PERMISSIONS, ANALYST_DENIED)
- src/App.tsx (role-based redirect logic, landing pages)
