---
title: Admin Hub — Invoice Settings & Manage Store
module: Administration
page: Admin Hub
document_type: page_guide
route: /admin#invoice-branding
roles:
  - admin
  - analyst
keywords:
  - invoice settings
  - invoice branding
  - business logo
  - gstin
  - upi qr
  - invoice header
  - invoice footer
  - manage store
  - online store
  - store products
  - business profile
related_pages:
  - B2B Invoice
  - Invoice Templates
  - Admin Hub
  - Settings
version: 1
---

# Admin Hub — Invoice Settings & Manage Store

## Overview

This document covers two related Admin Hub tabs: **Invoice Settings** (`/admin#invoice-branding`) and **Manage Store** (`/admin#manage-store`).

---

## Invoice Settings (`/admin#invoice-branding`)

### Purpose

Configure the branding information that appears on all printed B2B invoices and POS receipts: business name, address, GSTIN, logo, footer text, and UPI QR code.

### Available Features

- **Business name** — Appears in the invoice header
- **Business address** — Full address printed on invoices
- **GSTIN** — GST Identification Number for GST-compliant invoices
- **Logo** — Upload business logo (appears on invoice header)
- **Footer text** — Custom text at the bottom of every invoice (e.g. "Thank you for your business")
- **UPI QR code** — Razorpay or UPI QR code printed on invoice for easy payment
- **Phone / contact details** — Printed on invoice

### How to Use

1. Go to `/admin#invoice-branding`
2. Fill in business details (name, address, GSTIN)
3. Upload logo if needed
4. Set footer text
5. Add UPI QR code / Razorpay Key ID if collecting online payments
6. Click **Save**

### Business Rules

- Invoice branding data is stored in `tenants/{tenantId}/settings/invoiceBranding`
- Changes apply immediately to all future printed invoices
- GSTIN is used in GST calculation and must be a valid 15-character GSTIN
- Invoice Settings is also accessible from `/settings` → Invoice Branding tab

### Permissions

- **Requires:** `admin` or `analyst` role
- **App Screen:** `invoice_settings`

---

## Manage Store (`/admin#manage-store`)

### Purpose

Manage the online store product catalogue for the KrishiDukan marketplace. Add, edit, and configure which products are available for online ordering.

### Available Features

- **Add product to store** — List a product for online purchase
- **Edit product details** — Update price, description, images
- **Manage store categories**
- **Enable/disable product** — Control product visibility in the online store
- **Stock configuration** — Set available stock for online orders

### How to Use

1. Go to `/admin#manage-store`
2. Click **Add Product** or select an existing product
3. Configure details (name, price, images, category)
4. Enable the product for online visibility
5. Save

### Permissions

- **Requires:** `admin` or `analyst` role
- **App Screen:** `manage_store`

---

## Related Pages

- [B2B Invoice](../billing/b2b-invoice.md) — where invoice branding is used
- [Invoice Templates](admin-hub-invoice-templates.md) — layout design for invoices
- [Settings](../../settings/settings.md) — also contains Invoice Branding tab
- [Admin Hub](admin-hub.md) — parent section

## Source References

- `src/pages/InvoiceSettingsPage.tsx`
- `src/pages/AdminStoreProductsPage.tsx`
- `src/pages/AdminHubPage.tsx`
