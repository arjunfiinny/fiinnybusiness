---
title: Workflow - POS Billing (B2C Checkout)
module: Workflows
page: POS Checkout
document_type: workflow
route: /pos
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - pos
  - b2c
  - checkout
  - billing
  - cash
  - upi
  - khata
  - print receipt
related_pages:
  - POS Billing
  - Digital Khata
  - Loyalty
version: 1
---

# Workflow: POS Billing (B2C Checkout)

## Purpose

Bill a retail (B2C) customer at the point of sale.

## Prerequisites

- Role: admin, analyst, or shopkeeper
- Plan must include the `pos` screen
- Products must be in the Product Master with stock

## Starting Page

`/pos` (or `/pos#billing`)

## Steps

1. **Open POS Billing**
   Navigate to POS Billing from the sidebar or dashboard quick action.

2. **Search/Scan Products**
   - Type a product name in the search box to find it.
   - OR scan the product's barcode.
   - Products with zero stock are shown with a low-stock warning.

3. **Add to Cart**
   - Click the product card to add it to the cart.
   - Adjust quantity using + / - buttons or type the quantity.

4. **Enter Customer Details (Optional)**
   - For Khata (credit) payment, customer name is REQUIRED.
   - Enter: name, phone, address (optional).
   - OR search an existing customer to auto-fill.

5. **Select Payment Method**
   - Choose: Cash, UPI, Card, Wallet, or Khata.
   - For split payments: select multiple methods and enter amounts for each.
   - For Cash: use the denomination calculator to calculate change.
   - For UPI: a QR code for the business appears.

6. **Apply Loyalty Points (If Loyalty Module Active)**
   - If the customer has enough points (>= minRedeemPoints), a redemption option appears.
   - Enter points to redeem; the discount is applied to the cart total.

7. **Complete Checkout**
   Click **Checkout** / **Save & Print**.
   - Stock is deducted.
   - Bill is saved to `salesOrders` with `channel: 'sale_pos'`.
   - Invoice number is assigned.
   - Loyalty points are added to the customer's balance (if loyalty active).

8. **Print Receipt**
   - A print dialog opens automatically, or click Print.
   - The receipt shows business name, items, amounts, and payment details.

## Expected Outcome

- Bill saved to Firestore under `salesOrders`.
- Stock deducted from `ratesheetItems`.
- Stock movement logged.
- Bill appears in Digital Khata (if Khata payment) and Order History.

## Errors and Restrictions

| Error | Cause | Resolution |
|---|---|---|
| Product not in search | Not in Product Master | Add product in Inventory |
| Cannot save as Khata | No customer name | Enter customer name |
| Low stock warning | Stock below threshold | Accept or restock |

## Related Workflows

- Recording a payment for a Khata bill
- Creating a Sales Return (refund)
