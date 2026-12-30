---
title: Product Master (Inventory)
module: Inventory
page: Product Master
document_type: page_guide
route: /rates
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - product
  - inventory
  - rate sheet
  - product master
  - add product
  - edit product
  - stock
  - pricing
  - hsn
  - gst
  - barcode
  - csv import
  - export
related_pages:
  - Inventory Batches
  - Barcode Labels
  - POS Billing
  - B2B GST Invoice
version: 1
---

# Product Master (Inventory)

## Overview

The Product Master (also called Rate Sheet or Inventory) is where all products are managed. It is the central catalog of products that appear in POS Billing, B2B invoices, and inventory reports.

## Navigation

- **Module:** Inventory
- **Sidebar Section:** Main → Inventory (Product Master) at `/rates`
  - Also accessible as the first tab at `/inventory#products`
- **Route:** `/rates` (standalone), `/inventory#products` (as sub-tab)

## Purpose

Add, edit, and manage products including pricing, GST rates, HSN codes, stock levels, units, and more.

## Available Features

### Product List

A sortable, filterable table of all products from `tenants/{tenantId}/ratesheetItems`.

**Columns:**
- Product name
- Category / type
- MRP (Maximum Retail Price)
- Retailer Price
- Selling Price
- Purchase Price
- GST %
- Stock quantity
- Unit
- Barcode / SKU

### Search and Filter

- Text search by product name
- Filter by category
- Filter by stock status (in-stock, low-stock, out-of-stock)
- Sort by name, price, stock level

### Add Product

A modal/form to add a new product:

| Field | Description |
|---|---|
| Product Name | Required |
| Category | Product category (e.g., Fertilizer, Pesticide) |
| Type | Sub-type |
| MRP | Maximum retail price |
| Retailer Price | Wholesale/trade price |
| Selling Price | Actual selling price |
| Purchase Price | Cost price |
| GST % | GST rate (0, 5, 12, 18, 28) |
| HSN Code | Harmonized System of Nomenclature code |
| Product Number (SKU) | Internal product number |
| Base Unit | Base unit of measure |
| Box Capacity | Units per box |
| Unit Size | Numeric package size (e.g., 5 for "5 Kg") |
| Packing | Free-text packing description |
| Barcode | Product barcode |
| Initial Stock | Starting stock quantity |
| Reorder Level | Low-stock threshold |
| Image URL | Product image |

### Edit Product

Click a product to edit all fields. Changes are saved to `ratesheetItems`.

### Delete Product

Soft-deletes the product (sets `deleted: true`). The product no longer appears in lists or searches.

### CSV Import

Import products in bulk:
1. Download the CSV template.
2. Fill in the product data.
3. Upload the CSV.

Requires `inventory.productMaster.csv.upload` feature permission.

### CSV / PDF / Excel Export

Export the full product catalog in PDF, Excel, or CSV format. Requires `inventory.productMaster.csv.export` permission.

### Stock Management

Stock quantity on each product is updated by:
- POS checkout (stock deducted)
- B2B invoice save (stock deducted)
- Inventory Batch postings (stock added)
- Sales Returns (stock returned)

## Permissions

- **Roles**: admin, analyst, shopkeeper
- **App Screen**: `inventory`
- **Feature permissions**:
  - View: `inventory.productMaster.view`
  - Add: `inventory.productMaster.add`
  - Edit: `inventory.productMaster.edit`
  - CSV Export: `inventory.productMaster.csv.export`
  - CSV Template: `inventory.productMaster.csv.template`
  - CSV Import: `inventory.productMaster.csv.upload`

## Business Rules

- Products in `ratesheetItems` are the source of truth for product search in POS and B2B invoice.
- Stock is tracked per product via the `quantity` field.
- Barcode scanning in POS looks up products by their `barcode` field.
- GST is computed per line item during billing, not stored on the bill at a fixed rate.

## Related Pages

- Inventory Batches (`/inventory-batches`, `/inventory#batches`)
- Barcode Labels (`/barcode`)
- Stock Movement (`/inventory#stock-movement`)
- POS Billing (`/pos`)
- B2B GST Invoice (`/b2b-invoice`)

## Source References
- `src/pages/RateSheetPage.tsx`
- `src/pages/InventoryPage.tsx`
