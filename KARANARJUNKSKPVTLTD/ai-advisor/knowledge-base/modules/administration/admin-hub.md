---
title: Admin Hub
module: Administration
page: Admin Hub
document_type: page_guide
route: /admin
roles:
  - admin
  - analyst
keywords:
  - admin
  - administration
  - manage users
  - audit log
  - team performance
  - sales target
  - data security
  - feature permissions
  - manage retailers
  - invoice settings
  - manage store
  - manufacturers
  - invoice templates
  - schema builder
related_pages:
  - Settings
  - Feature Permissions
  - Invoice Templates
  - Manage Users
version: 1
---

> **Detailed sub-section documentation is available in separate files:**
> - [Manage Users & Roles](admin-hub-users.md)
> - [Invoice Templates](admin-hub-invoice-templates.md)
> - [UI Layout Builder / Schema Builder](admin-hub-schema-builder.md)
> - [Feature Permissions](admin-hub-permissions.md)
> - [Plans / Module Access](admin-hub-plans.md)
> - [WhatsApp Templates](admin-hub-whatsapp.md)
> - [Manage Store](admin-hub-store.md)
> - [Subscriptions](admin-hub-subscriptions.md)

# Admin Hub

## Overview

The Admin Hub is the central administration area for business owners and administrators. It is a single-page hub at /admin with a vertical sidebar navigation and multiple sub-sections accessible via URL hash tabs.

## Navigation

- **Module:** Administration
- **Sidebar Section:** Administration -> Admin
- **Route:** `/admin`

## Sub-Sections

Access each section via `/admin#<id>`:

| Hash | Label | Required Roles |
|---|---|---|
| manage-users | Manage Users | admin |
| audit-log | Audit Log | admin |
| team-performance | Team Performance | admin |
| sales-target | Sales Target | admin |
| data-security | Data Security | admin |
| feature-permissions | Feature Permissions | admin |
| manage-retailers | Manage Retailers | admin, analyst |
| invoice-branding | Invoice Settings | admin, analyst |
| manage-store | Manage Store | admin, analyst |
| manufacturers | Manufacturers | admin, analyst |
| invoice-templates | Invoice Templates | admin, analyst |
| schema-builder | UI Layout Builder | admin, analyst |

## Manage Users (`/admin#manage-users`)

- Add, edit, and remove staff users (admin, analyst, shopkeeper, sales, custom roles)
- Assign roles to users
- Set per-role landing pages
- View all team members

## Audit Log (`/admin#audit-log`)

- View a chronological log of all significant actions in the ERP
- Tracks: who did what, when, on which record
- Stored in `tenants/{tenantId}/auditLog`
- Requires admin role + `audit_log` screen

## Team Performance (`/admin#team-performance`)

- Monthly performance dashboard for the sales team
- Shows invoiced amount, collected amount, and target vs. achievement per salesperson
- Also accessible as a standalone page at `/team-performance`

## Sales Target (`/admin#sales-target`)

- Set monthly sales targets for individual salespersons
- Targets are used in the Sales Targets page and Team Performance dashboard
- Stored in `tenants/{tenantId}/salesTargets/{YYYY-MM}`

## Data Security (`/admin#data-security`)

- Configure which data sub-tabs retailer portal users can see on their profile
- Controls `RETAILER_ALLOWED` feature permissions
- Prevents retailers from seeing data the business wants to keep private

## Feature Permissions (`/admin#feature-permissions`)

- Fine-grained control of which features each role can access
- Organized by module (Navbar, Reports, Worklist, POS Billing, Supplier Ledger, Inventory)
- Each feature has a toggle per role
- Changes are saved to `settings/featurePermissions`
- Admin role always bypasses all checks

## Manage Retailers (`/admin#manage-retailers`)

- Bulk management of retailer records
- Invite retailers to the portal (creates retailer portal login)
- Reset retailer portal access
- View all retailers with their portal status

## Invoice Settings (`/admin#invoice-branding`)

- Configure invoice header: business name, address, GSTIN, logo
- Configure footer text
- Set UPI QR code for payments
- These settings are used on all printed B2B invoices and POS receipts

## Manage Store (`/admin#manage-store`)

- Manage the online store (KrishiDukan marketplace)
- Add/edit products available for online purchase
- Manage store categories and pricing

## Manufacturers (`/admin#manufacturers`)

- Add and manage manufacturer/brand records
- Manufacturers can be assigned to sales orders and products
- Required for the Sales Order workflow

## Invoice Templates (`/admin#invoice-templates`)

- Design and manage B2B invoice layout templates
- Configure which columns appear on the invoice
- Set column order, header/footer text
- Templates are used in B2B Invoice printing

## UI Layout Builder / Schema Builder (`/admin#schema-builder`)

- Configure custom UI forms for the business
- Add custom fields to retailer profiles
- Used for business-specific data collection

## Permissions

- **Roles**: admin (full access), analyst (some sections)
- **App Screen**: `admin`
- Plan gate applies: each sub-section requires its `appScreen` to be in the subscription plan

## Related Pages

- Settings (`/settings`)
- Feature Permissions is part of Admin Hub
- Invoice Branding is also embedded in Settings (`/settings` -> Invoice Branding tab)

## Source References
- src/pages/AdminHubPage.tsx
- src/pages/AdminPage.tsx
- src/pages/AuditLogPage.tsx
- src/pages/TeamPerformancePage.tsx
- src/pages/DataSecurityPage.tsx
- src/pages/SuperAdminPermissionsPage.tsx
- src/pages/ManageRetailersPage.tsx
- src/pages/InvoiceSettingsPage.tsx
- src/pages/AdminStoreProductsPage.tsx
- src/pages/ManufacturersPage.tsx
- src/pages/InvoiceTemplateBuilderPage.tsx
- src/pages/SchemaBuilderPage.tsx
