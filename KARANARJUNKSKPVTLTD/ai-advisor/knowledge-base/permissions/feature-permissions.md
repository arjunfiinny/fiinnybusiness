---
title: Feature Permissions
module: Permissions
page: Feature Permissions
document_type: permission
route: /admin#feature-permissions
roles:
  - admin
keywords:
  - feature permissions
  - access control
  - feature matrix
  - navbar permissions
  - module permissions
  - role permissions
related_pages:
  - Roles
  - Subscription Access
  - Admin Hub
version: 1
---

# Feature Permissions

## Overview

Feature Permissions is the granular access control system for FIINNY ERP. It controls which specific features each role can see and use, beyond the basic screen-level (AppScreen) permissions.

## Navigation

- **Module:** Administration
- **Sidebar Section:** Admin -> Feature Permissions
- **Route:** `/admin#feature-permissions`

## Two-Layer Permission System

FIINNY uses two layers of access control:

### Layer 1: AppScreen Permissions (Coarse)

Controlled by `settings/rolePermissions` and default role permissions in `AuthContext`.
- Grants/denies access to entire pages (e.g., the entire Worklist, POS, Inventory).
- Used by `ProtectedRoute` to block unauthorized users from even loading a page.

### Layer 2: Feature Permissions (Fine-grained)

Controlled by `settings/featurePermissions`.
- Grants/denies access to specific buttons, tabs, and actions within a page.
- Used by `useFeaturePermissions()` hook throughout the app.
- Admin role always has all features (bypasses all checks).

## Feature Permission Modules

### Main Navbar

Controls which navigation items appear in the sidebar for each role.

| Feature ID | Label |
|---|---|
| navbar.dashboard.view | B2B Dashboard - Show in navbar |
| navbar.b2cDashboard.view | B2C Dashboard - Show in navbar |
| navbar.analytics.view | Analytics - Show in navbar |
| navbar.worklist.view | Worklist - Show in navbar |
| navbar.pos.view | POS Billing - Show in navbar |
| navbar.supplierLedger.view | Supplier Ledger - Show in navbar |
| navbar.inventory.view | Inventory - Show in navbar |
| navbar.teamPerformance.view | Team Performance - Show in navbar |
| navbar.reports.view | Reports - Show in navbar |
| navbar.expenses.view | Expenses - Show in navbar |
| navbar.barcode.view | Barcode Labels - Show in navbar |
| navbar.help.view | Help Center - Show in navbar |

### Reports Module

| Feature ID | Description |
|---|---|
| reports.stock.view | View Stock Report |
| reports.sales.view | View Sales Report |
| reports.financial.view | View Financial Report |
| reports.gst.view | View GST Report |

Analyst cannot view financial or GST reports by default.

### Worklist Module

#### Partners section

| Feature ID | Description |
|---|---|
| worklist.partners.view | View partner list |
| worklist.partners.create | Add New Partner |
| worklist.partners.edit | Edit Partner Profile |
| worklist.partners.delete | Delete Partner |
| worklist.partners.recordPayment | Record Payment |
| worklist.partners.call | Call |
| worklist.partners.whatsapp | WhatsApp |
| worklist.partners.export | Export (PDF/Excel/CSV) |
| worklist.partners.sendReminder | Send Reminder |
| worklist.partners.newSalesOrder | New Sales Order |
| worklist.partners.newB2BInvoice | New B2B GST Invoice |

#### Retailer Profile section

| Feature ID | Description |
|---|---|
| worklist.retailerProfile.view | View Retailer Profile |
| worklist.retailerProfile.editCollectionSettings | Edit Collection Settings |
| worklist.retailerProfile.b2bOrders.view | View B2B Orders tab |
| worklist.retailerProfile.b2bOrders.addPayment | Add Payment |
| worklist.retailerProfile.b2bOrders.editOrder | Edit Order |
| worklist.retailerProfile.b2bOrders.deleteOrder | Delete Order |
| worklist.retailerProfile.payments.view | View Payments tab |
| worklist.retailerProfile.payments.edit | Edit Payments |
| worklist.retailerProfile.productSalesOverview.view | View Product Sales Overview tab |
| worklist.retailerProfile.productSalesOverview.edit | Edit Product Sales |
| worklist.retailerProfile.salesReturns.view | View Sales Returns tab |

#### Other Worklist sections

| Feature ID | Description |
|---|---|
| worklist.invoices.view | View Invoices |
| worklist.invoices.create | Create Invoice |
| worklist.invoices.edit | Edit Invoice |
| worklist.invoices.delete | Delete Invoice |
| worklist.payments.view | View Payments |
| worklist.payments.addPayment | Add Payment |
| worklist.reminders.view | View Payment Reminders |
| worklist.tracking.view | View Tracking/Dispatch |
| worklist.onlineOrders.view | View Online Orders |

### POS Billing Module

| Feature ID | Description |
|---|---|
| posBilling.billing.view | Access POS Billing tab |
| posBilling.khata.view | Access Khata tab |
| posBilling.customers.view | Access Customers tab |
| posBilling.orderHistory.view | Access Order History tab |
| posBilling.salesReturns.view | Access Sales Returns tab |

### Supplier Ledger Module

| Feature ID | Description |
|---|---|
| supplierLedger.suppliers.view | View Suppliers |
| supplierLedger.payments.view | View Invoices |
| supplierLedger.reminders.view | View Reminders |
| supplierLedger.reports.view | View Reports |

### Inventory Module

| Feature ID | Description |
|---|---|
| inventory.productMaster.view | View Product Master |
| inventory.productMaster.add | Add Product |
| inventory.productMaster.edit | Edit Product |
| inventory.productMaster.csv.export | Export CSV |
| inventory.productMaster.csv.template | Download CSV Template |
| inventory.productMaster.csv.upload | Upload CSV |
| inventory.registers.view | View Inventory Batches |
| inventory.registers.add | Add Batch |
| inventory.stockMovements.view | View Stock Movements |
| inventory.barcode.view | View Barcode Labels |
| inventory.barcode.print | Print Barcode Labels |
| inventory.transfer.view | View Transport |
| inventory.transfer.add | Add Transporter |
| inventory.transfer.edit | Edit Transporter |
| inventory.transfer.delete | Delete Transporter |

## Default Denials per Role

### Analyst (ANALYST_DENIED)

By default, analyst CANNOT:
- Delete partners, invoices, or orders
- View Payment Reminders
- View Financial Reports or GST Reports
- Edit collection settings on retailer profiles
- Edit Product Sales Overview

### Sales (SALES_ALLOWED - allowlist)

Sales role has an explicit allowlist:
- view partners, call, whatsapp
- view invoices, payments, tracking
- view their retailer profile tabs (read-only)

### Retailer (RETAILER_ALLOWED - allowlist)

Retailer portal has an explicit allowlist (view-only):
- Their own invoices, payments, product sales, sales returns

### Shopkeeper

All features granted (true for all permissions).

## How to Change Feature Permissions

1. Go to Admin -> Feature Permissions (`/admin#feature-permissions`)
2. Select the role to configure
3. Toggle individual features on/off
4. Changes are saved immediately to `settings/featurePermissions` in Firestore

Admin role cannot have features disabled (bypasses all checks).

## Source References
- src/utils/featurePermissions.ts (PERMISSION_MODULES, DEFAULT_FEATURE_PERMISSIONS)
- src/hooks/useFeaturePermissions.ts
- src/pages/SuperAdminPermissionsPage.tsx
