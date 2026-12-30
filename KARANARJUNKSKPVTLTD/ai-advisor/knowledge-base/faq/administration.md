---
title: FAQ - Administration
module: FAQ
page: Administration FAQ
document_type: faq
route: N/A
roles:
  - admin
keywords:
  - faq
  - admin
  - settings
  - invoice logo
  - branding
  - user management
  - permissions
  - gst report
  - subscription
related_pages:
  - Admin Hub
  - Settings
  - Feature Permissions
  - Roles
version: 1
---

# FAQ: Administration

## How do I change the invoice logo?

1. Go to **Administration -> Admin -> Invoice Settings** (`/admin#invoice-branding`).
   OR go to **Settings** (`/settings`) -> Invoice Branding tab.
2. Upload your business logo.
3. Fill in business name, address, and GSTIN for the invoice header.
4. Save.

## How do I add a new staff member?

1. Go to **Admin -> Manage Users** (`/admin#manage-users`).
2. Click **Add User**.
3. Enter their name, email, and assign a role.
4. Set an initial password (they can change it on first login).

## Why can't I see the GST Report?

The Analyst role cannot view GST Reports by default. Only the Admin role can.

Options:
1. If you are an admin, you should be able to see it. Check subscription plan includes `analytics` screen.
2. If you are an analyst and need access, ask your admin to enable `reports.gst.view` in **Admin -> Feature Permissions** for the analyst role.

## How do I configure which features each role can access?

1. Go to **Admin -> Feature Permissions** (`/admin#feature-permissions`).
2. Select the role you want to configure.
3. Toggle features on/off.
4. Changes apply immediately.

Admin role always has all features and cannot be restricted.

## How do I invite a retailer to the portal?

1. Go to **Admin -> Manage Retailers** (`/admin#manage-retailers`).
2. Find the retailer and click **Invite to Portal**.
3. The retailer receives login credentials to access their own profile (view-only).

## How do I set up an invoice template?

1. Go to **Admin -> Invoice Templates** (`/admin#invoice-templates`).
2. Create or edit an invoice template.
3. Configure columns, header, and footer.
4. Set it as the default template for the business.

## How do I check my subscription plan?

Go to **Pricing** (`/pricing`) to see your current plan and available upgrades.

## Why are some menu items not visible?

Navigation items are hidden when:
1. Your role does not have permission to access them.
2. Your subscription plan does not include that module/screen.
3. The item is in the temporary hidden list (feature under development).

Ask your admin to check Feature Permissions and subscription plan.

## How do I add an expense?

Go to **Expenses** (`/expenses`), click **Add Expense**, fill in the category, amount, date, and notes, then save.

Only admin and analyst roles can access Expenses.

## How do I view the audit log?

Go to **Admin -> Audit Log** (`/admin#audit-log`). Only the admin role can view this. It shows who made what changes and when.
