---
title: POS Billing
module: Billing
page: POS Billing
document_type: page_guide
route: /pos
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - pos
  - billing
  - b2c
  - retail
  - invoice
  - cart
  - checkout
  - cash
  - upi
  - khata
  - credit
  - sales return
  - loyalty
  - print
related_pages:
  - Digital Khata
  - Order History
  - Customer Profiles
  - Sales Returns
  - B2C Dashboard
  - Loyalty & Memberships
version: 1
---

# POS Billing

## Overview

The POS (Point of Sale) Billing page is the main B2C retail billing interface. It allows cashiers to quickly add products to a cart, apply discounts, record payment using multiple methods, print receipts, and manage customer credit (Khata). It is the most feature-rich page in the ERP and contains several sub-tabs.

## Navigation

- **Module:** Billing
- **Sidebar Section:** Main → POS Billing
- **Route:** `/pos`

## Sub-Tabs

The POS page uses hash-based tabs:

| Hash | Label | Permission |
|---|---|---|
| `/pos#billing` | POS Billing (default) | `posBilling.billing.view` |
| `/pos#khata` | Digital Khata | `posBilling.khata.view` |
| `/pos#customers` | Customers | `posBilling.customers.view` |
| `/pos#order-history` | Order History | `posBilling.orderHistory.view` |
| `/pos#sales-returns` | Sales Returns | `posBilling.salesReturns.view` |

## POS Billing Tab (`/pos#billing`)

### Cart Interface

- **Product search**: Type to search products from `ratesheetItems` collection by name or barcode.
- **Add to cart**: Click a product or scan barcode to add it to the cart.
- **Quantity**: Adjust using + / - buttons or type directly.
- **Cart total**: Auto-calculated with GST.

### Multi-Tab Bills

- Up to multiple simultaneous bill tabs (like browser tabs).
- Each tab has its own cart, customer, and payment state.
- Tabs are session-scoped and not persisted to Firestore.

### Customer Entry

Fields:
- **Name** (required for Khata payment)
- **Phone number**
- **Address** (village/atPost)
- **PIN code**
- **Taluka, District** (optional)

A known customer can be searched and selected, pre-filling their details. A known retailer (from the `retailers` collection) can also be selected, linking the bill to their profile.

### Payment Methods

| Method | Notes |
|---|---|
| Cash | Denomination calculator included |
| UPI | Shows business UPI QR code |
| Card | Card payment recording |
| Wallet | Wallet payment recording |
| Khata | Records as credit; customer must have a name |

**Split payments** are supported — multiple methods can be combined for a single bill.

### Khata (Credit) Payment

If payment method includes "Khata":
- Bill is saved as partially/fully on credit.
- Entry is recorded in the `salesOrders` collection with `paymentStatus: 'Unpaid'` or `'Partial'`.
- The Khata tab reflects this outstanding balance.

### Loyalty Points

If the Loyalty module is active and enabled:
- Loyalty points are earned on every POS purchase based on `pointsPerRupee` config.
- Points can be redeemed at checkout if balance ≥ `minRedeemPoints`.
- Tier multiplier applies based on the customer's current tier.
- Configuration is managed in the Loyalty & Memberships page.

### Stock Deduction

On checkout:
- Stock quantities are deducted from `ratesheetItems` using `prepareStockDeduction()`.
- Low stock alerts are shown if deduction would bring stock below threshold.
- Stock movement records are created in the `stockMovements` collection.

### Invoice Printing

- **Print Receipt**: Opens a print dialog with the POS receipt format (`PosInvoicePreview` component).
- The invoice uses the tenant's configured branding (logo, header, footer) from `settings/invoiceBranding`.
- Supports configured invoice templates.

### Save Without Print

Bills can be saved without printing. The saved bill appears in Order History.

## Digital Khata Tab (`/pos#khata`)

Also accessible as a standalone page at `/digital-khata`. See the **Digital Khata** page guide for full details.

Displays all POS bills grouped by customer, showing outstanding balances. Payments can be recorded from this tab.

## Customers Tab (`/pos#customers`)

Embeds the full `CustomersPage` component within POS. Shows a combined view of B2C POS customers and B2B retailer customers. See the **Customer Profiles** page guide.

## Order History Tab (`/pos#order-history`)

Embeds the full `OrderHistoryPage` component within POS. Shows all past POS bills with search, filters, and reprint capability. See the **Order History** page guide.

## Sales Returns Tab (`/pos#sales-returns`)

Embeds the `SalesReturnsPage` component within POS. Allows viewing B2C sales returns. New sales return entries are created via the `/returns` route. See the **Sales Returns** page guide.

## Forms and Important Fields

| Field | Required | Notes |
|---|---|---|
| Product selection | Yes | Search or scan barcode |
| Quantity | Yes | Defaults to 1 |
| Customer name | For Khata | Required to save as credit |
| Payment method | Yes | Cash/UPI/Card/Wallet/Khata |
| Amount paid | Yes | Auto-fills from cart total |

## Permissions

- **Roles**: admin, analyst, shopkeeper
- **App Screen**: `pos` — must be in subscription plan
- Sub-tab permissions are controlled by the Feature Matrix (`posBilling.*`)
- Sales role does NOT have access to POS

## Business Rules

- Bills are saved to `tenants/{tenantId}/salesOrders` with `channel: 'sale_pos'`.
- Invoice numbers use a sequential counter stored in `settings/invoiceCounters`.
- GST calculation uses `gstCalculator.ts`.
- Stock deduction uses `stockDeduction.ts`.
- If checkout fails (e.g. stock error), the transaction is rolled back (Firestore transaction).
- Walk-in customers without a name are saved as "Walk-in Customer".

## Related Pages

- Digital Khata (`/digital-khata`)
- Customer Profiles (`/customers`)
- Order History (`/order-history`)
- Sales Returns (`/returns`, `/pos#sales-returns`)
- Loyalty & Memberships (`/loyalty`)
- B2C Dashboard (`/b2c-dashboard`)

## Troubleshooting

| Issue | Cause | Resolution |
|---|---|---|
| Product not showing in search | Product not in `ratesheetItems` or zero stock | Check Product Master or Inventory Batches |
| Cannot save as Khata | Customer name not entered | Enter customer name before checkout |
| Print not working | Browser popup blocked | Allow popups for the ERP domain |
| Stock deducted but bill failed | Partial transaction issue | Check Order History; re-verify stock |

## Source References
- `src/pages/POSPage.tsx`
- `src/utils/stockDeduction.ts`
- `src/utils/invoiceEngine.ts`
- `src/components/PosInvoicePreview.tsx`
- `src/services/invoiceTemplateService.ts`
