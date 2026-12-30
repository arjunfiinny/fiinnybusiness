---
title: Workflow - Add a New Product
module: Workflows
page: Add Product
document_type: workflow
route: /rates
roles:
  - admin
  - analyst
keywords:
  - add product
  - new product
  - product master
  - inventory
  - rate sheet
related_pages:
  - Product Master
  - Inventory Batches
version: 1
---

# Workflow: Add a New Product

## Purpose

Add a new product to the FIINNY ERP Product Master so it can be used in POS billing and B2B invoices.

## Prerequisites

- Role: admin or analyst (shopkeeper if permitted)
- Feature: `inventory.productMaster.add`

## Starting Page

`/rates` (Inventory -> Product Master) or `/inventory#products`.

## Steps

1. **Open Product Master**
   Navigate to Inventory -> Product Master (or click Rates/Inventory from sidebar).

2. **Click "Add Product"**
   Click the + or "Add Product" button.

3. **Fill Product Details**

   Required:
   - **Product Name**
   - **MRP** (Maximum Retail Price)
   - **Selling Price**

   Recommended:
   - **Category** (e.g., Fertilizer, Pesticide, Seed)
   - **GST %** (0, 5, 12, 18, or 28)
   - **HSN Code** (for GST invoicing)
   - **Base Unit** (e.g., Bag, Bottle, Kg)
   - **Box Capacity** (units per box)
   - **Initial Stock** (starting quantity)
   - **Reorder Level** (stock threshold for low-stock alerts)

   Optional:
   - Retailer Price, Purchase Price
   - Product Number (SKU)
   - Barcode
   - Unit Size (e.g., 5 for "5 Kg bag")
   - Packing description
   - Manufacturer/Company name
   - Product image URL

4. **Save**
   Click Save.
   - Product is created in `tenants/{tenantId}/ratesheetItems`.

## Expected Outcome

- Product appears in Product Master list.
- Product is searchable in POS Billing and B2B Invoice.
- Initial stock is set as the starting quantity.

## CSV Bulk Import

To add many products at once:
1. Click "CSV Template" to download the import template.
2. Fill in products in the CSV.
3. Click "Upload CSV" to import all at once.

## Troubleshooting

| Issue | Cause | Resolution |
|---|---|---|
| Product not showing in POS | Product has zero stock | Add stock via Inventory Batches |
| GST not calculating | GST% not set | Edit product and set GST% |
