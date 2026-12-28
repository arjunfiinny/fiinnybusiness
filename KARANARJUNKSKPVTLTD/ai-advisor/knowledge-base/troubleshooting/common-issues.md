---
title: Common Issues and Resolutions
module: Troubleshooting
page: Common Issues
document_type: troubleshooting
route: N/A
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - troubleshooting
  - common issues
  - errors
  - fix
  - problem
  - not working
related_pages:
  - POS Billing
  - B2B GST Invoice
  - Product Master
  - Subscription Access
version: 1
---

# Common Issues and Resolutions

## Billing Issues

### Product not showing in POS search

**Cause**: Product has zero stock, or product does not exist in Product Master.

**Resolution**:
1. Go to Inventory -> Product Master (`/rates`).
2. Check if the product exists. If not, add it.
3. If it exists, check the stock quantity. If zero, add stock via Inventory Batches or edit the product's stock field directly.

### Invoice not saving - "Credit limit exceeded"

**Cause**: The retailer has a hard credit limit and this invoice would exceed it.

**Resolution**:
1. Record a payment from the retailer to reduce outstanding.
2. OR increase the credit limit in the retailer's profile (Edit Profile -> Credit Limit).
3. OR change the credit limit type from "hard" to "soft" to allow overrides with a warning.

### Print dialog not opening

**Cause**: Browser is blocking popups.

**Resolution**:
1. Check the browser's address bar for a popup blocked notification.
2. Allow popups for the FIINNY ERP domain.
3. Try again.

### GSTIN validation error

**Cause**: The GSTIN format is incorrect or incomplete.

**Resolution**:
1. Verify the GSTIN on the GST portal (gst.gov.in).
2. GSTIN format: 2-digit state code + 10-digit PAN + 1 digit entity number + "Z" + check digit. Total 15 characters.
3. Correct the GSTIN and save.

## Permission Issues

### Cannot access a page - Redirected to /settings

**Cause**: Your subscription plan does not include this screen.

**Resolution**:
1. Go to Pricing (`/pricing`) to see your current plan.
2. Upgrade to a plan that includes the required module.
3. Contact your admin if you believe you should have access.

### A button or feature is missing

**Cause**: Feature permission is disabled for your role.

**Resolution**:
1. Ask your admin to check **Admin -> Feature Permissions** (`/admin#feature-permissions`).
2. Enable the required feature for your role.

### I can't see Payment Reminders

**Cause**: The Analyst role does not have `worklist.reminders.view` permission by default.

**Resolution**:
1. Admin should go to **Admin -> Feature Permissions**.
2. Enable "Payment Reminders -> View" for the Analyst role.
3. OR log in as Admin to send reminders.

## Inventory Issues

### Stock went negative after a sale

**Cause**: Stock was deducted at checkout even though it was already at zero (possible if stock was not set correctly).

**Resolution**:
1. Verify the stock quantity in Product Master.
2. Add a manual stock adjustment or create an Inventory Batch entry to correct the balance.

### Barcode labels page not found

**Cause**: Barcode Labels (`/barcode`) is currently hidden from the navigation menu.

**Resolution**:
1. Navigate directly by typing `/barcode` in the browser URL.
2. Or use Global Search to find "Barcode Labels".

## Reports Issues

### GST Report shows no data

**Cause**: No invoices with GST exist for the selected month, or the month/year filter is incorrect.

**Resolution**:
1. Verify that B2B invoices with GSTIN and GST products were created for the selected period.
2. Check the month/year selector in the GST Report.
3. Ensure products have GST% and HSN codes set.

### Financial Report shows zero expenses

**Cause**: Expenses have not been entered in the Expenses module.

**Resolution**:
1. Go to Expenses (`/expenses`) and add expense records.
2. Financial Report reads from the `expenses` Firestore collection.

## Login Issues

### Stuck on loading after login

**Cause**: Subscription or permission data is still loading, or Firestore is offline.

**Resolution**:
1. Wait 5-10 seconds for the loading to complete.
2. If still loading, refresh the page.
3. Check internet connectivity.
4. If the issue persists, try signing out and signing back in.

### Wrong page after login

**Cause**: Role-based landing page redirect is configured to a different page.

**Resolution**:
1. Admins can change landing pages in Admin -> Manage Users for each role.
2. Use the sidebar to navigate to the desired page manually.
