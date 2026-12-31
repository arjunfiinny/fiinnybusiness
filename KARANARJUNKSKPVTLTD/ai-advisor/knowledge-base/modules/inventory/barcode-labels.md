---
title: Barcode Labels
module: Inventory
page: Barcode Labels
document_type: page_guide
route: /barcode
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - barcode
  - label
  - print
  - sku
  - product
  - sticker
  - mrp
related_pages:
  - Product Master
  - Inventory Batches
version: 1
---

# Barcode Labels

## Overview

The Barcode Labels page generates and prints barcode label stickers for products. Labels include the product name, MRP, SKU barcode graphic, expiry date, and batch number.

## Navigation

- **Module:** Inventory
- **Sidebar Section:** Main → Barcode Labels *(temporarily hidden in nav but accessible via URL)*
- **Route:** `/barcode`

**Note**: As of December 2026, this route is in `TEMP_HIDDEN_NAV_PATHS` — it does not appear in the navigation drawer but is fully functional.

## Purpose

Generate printable barcode label sheets for products. Labels can be printed and affixed to product packaging.

## Available Features

### Product Search

Search products from `ratesheetItems` by name or SKU.

### Batch Selection

Select an inventory batch for the product to include the batch number and expiry date on the label.

### Label Configuration

| Field | Description |
|---|---|
| Product | Select from Product Master |
| Batch | Optional — select an inventory batch |
| Quantity | Number of labels to generate |
| SKU | Auto-filled from product |
| MRP | Auto-filled from product |
| Price | Selling price (auto-filled) |
| Batch Number | Auto-filled if batch selected |
| Expiry Date | Auto-filled if batch selected |

### Label Preview

Each label shows:
- Product name
- Barcode graphic (SVG, based on SKU)
- SKU text
- MRP price
- Expiry date (if applicable)
- Batch number (if applicable)

### Print

Click **Print Labels** to open the browser print dialog with the label sheet.

**Compact vs. Standard**: Supports compact (smaller) and standard (larger) label sizes.

## Permissions

- **Roles**: admin, analyst, shopkeeper
- **App Screen**: `inventory`
- View: `inventory.barcode.view`
- Print: `inventory.barcode.print`

## Troubleshooting

| Issue | Cause | Resolution |
|---|---|---|
| Product not found | Not in Product Master | Add product first |
| Barcode not showing | SKU is empty | Add SKU to product in Product Master |
| Print layout off | Browser zoom | Print at 100% scale |

## Source References
- `src/pages/BarcodePage.tsx`
