---
title: FAQ - Inventory
module: FAQ
page: Inventory FAQ
document_type: faq
route: N/A
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - faq
  - inventory
  - product
  - stock
  - barcode
  - batch
  - add product
  - stock movement
related_pages:
  - Product Master
  - Inventory Batches
  - Barcode Labels
  - Stock Movement
version: 1
---

# FAQ: Inventory

## Where can I add a new product?

Go to **Inventory -> Product Master** (`/rates` or `/inventory#products`), then click **Add Product**. Fill in the name, pricing, GST rate, HSN code, and initial stock.

## Why is a product not showing in POS?

Products must have stock > 0 to appear in POS search. Check the product's stock quantity in the Product Master. If the stock is 0, add stock via:
- An Inventory Batch entry (`/inventory-batches` or `/inventory#batches`)
- OR by editing the product and setting the stock quantity directly

## How do I add stock after purchasing from a supplier?

Two ways:
1. **Inventory Batches**: Go to `Inventory -> Inventory Batches` and add a new batch for the product.
2. **Supplier Invoice**: Create a supplier invoice in Supplier Ledger, which automatically creates inventory batch records and adds stock.

## How do I generate barcode labels?

Go to **Barcode Labels** (`/barcode`). Search for the product, optionally select a batch, set the label quantity, and click **Print Labels**.

Note: Barcode Labels is currently hidden from the navigation menu but accessible by visiting `/barcode` directly.

## How do I check stock movements?

Go to **Inventory -> Stock Movement** (`/inventory#stock-movement`). This shows every addition and deduction with the linked sale/purchase reference.

## How do I import multiple products at once?

Go to **Product Master** (`/rates`), click **CSV Template** to download the import format, fill it in, and click **Upload CSV** to import.

## How do I know which products are expiring soon?

Go to **Inventory Batches** (`/inventory-batches` or `/inventory#batches`), set the filter to "Expiring". Products expiring within 90 days appear with color-coded badges (yellow = within 90 days, orange = within 30 days, red = already expired).

## How do I view stock for a specific product?

In **Product Master** (`/rates`), the stock column shows current quantity for each product. Click the product to see its batch details.

## How do I set up a reorder alert?

Edit a product in **Product Master** and set the **Reorder Level** field. When stock falls below this level, a low-stock alert is shown at checkout.
