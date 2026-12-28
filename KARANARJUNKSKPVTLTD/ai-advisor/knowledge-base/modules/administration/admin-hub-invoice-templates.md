---
title: Admin Hub — Invoice Templates
module: Administration
page: Admin Hub
document_type: page_guide
route: /admin#invoice-templates
roles:
  - admin
  - analyst
keywords:
  - invoice template
  - invoice layout
  - invoice design
  - print template
  - invoice columns
  - invoice builder
  - b2b invoice template
related_pages:
  - B2B Invoice
  - Invoice Settings
  - Admin Hub
version: 1
---

# Admin Hub — Invoice Templates

## Overview

The Invoice Templates tab allows admins and analysts to design and manage custom B2B invoice layout templates. Templates control which columns appear on printed invoices, their order, and how the invoice is formatted.

## Navigation

- **Module:** Administration
- **Sidebar Section:** Admin → Invoice Templates
- **Route:** `/admin#invoice-templates`
- **Component:** `InvoiceTemplateBuilderPage` rendered inside `AdminHubPage`

## Purpose

Businesses have different printing requirements. Some need a simple bill with product name and amount; others need GST breakdowns, batch numbers, MRP, discounts, and HSN codes. Invoice Templates let the admin configure the exact columns and layout for their business.

## Available Features

- **Create template** — Design a new invoice layout from scratch
- **Edit template** — Modify an existing template's columns and settings
- **Set default template** — Mark a template as the default used for all new B2B invoices
- **Column configuration** — Choose which fields appear: product name, HSN, batch, qty, unit, MRP, rate, discount, taxable value, GST%, CGST, SGST, amount, etc.
- **Column ordering** — Drag to reorder columns
- **Header / footer text** — Custom text in the invoice header and footer
- **Preview** — Live preview of the template before saving

## How to Use

**Create a new template:**
1. Go to `/admin#invoice-templates`
2. Click **New Template**
3. Enter a template name
4. Toggle the columns you want visible
5. Drag to reorder columns as needed
6. Add optional header/footer text
7. Click **Preview** to verify layout
8. Click **Save**

**Set a template as default:**
1. Find the template in the list
2. Click **Set as Default**
3. All future B2B invoices will use this template

## Permissions

- **Requires:** `admin` or `analyst` role
- **App Screen:** `invoice_templates`
- Plan gate: `invoice_templates` screen must be in subscription plan

## Business Rules

- Templates are stored in `tenants/{tenantId}/invoice_templates`
- Only one template can be the default at a time
- If no default is set, the system uses the built-in template
- Templates affect printed output only — they do not change how invoice data is stored

## Related Pages

- [B2B Invoice](../billing/b2b-invoice.md) — where the template is used during printing
- [Invoice Settings](admin-hub-store.md) — header/footer branding (logo, address, GSTIN)
- [Admin Hub](admin-hub.md) — parent section

## Source References

- `src/pages/InvoiceTemplateBuilderPage.tsx`
- `src/pages/AdminHubPage.tsx`
- `src/services/invoiceTemplateService.ts`
