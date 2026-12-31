---
title: Retailer Profile (Worklist Details)
module: Worklist
page: Retailer Profile
document_type: page_guide
route: /worklist/:id
roles:
  - admin
  - analyst
  - shopkeeper
  - sales
  - retailer
keywords:
  - retailer
  - profile
  - outstanding
  - invoices
  - payments
  - sales history
  - credit limit
  - notes
  - statement
  - product sales
  - returns
  - drafts
related_pages:
  - Worklist
  - B2B GST Invoice
  - Payment Reminders
version: 1
---

# Retailer Profile (Worklist Details)

## Overview

The Retailer Profile page shows the full history and financial position of a single retailer/partner. It is accessible by clicking any retailer in the Worklist partners table or by visiting `/worklist/:id` directly.

## Navigation

- **Module:** Worklist
- **Sidebar Section:** Worklist → Partners → (click retailer name)
- **Route:** `/worklist/:id`

## Purpose

The central place to manage an individual retailer's relationship: view their invoices, record payments, send reminders, check outstanding dues, review product purchase history, and add notes.

## Available Tabs

| Tab | Permission | Description |
|---|---|---|
| B2B Orders | `worklist.retailerProfile.b2bOrders.view` | All invoices/orders for this retailer |
| Payments | `worklist.retailerProfile.payments.view` | All recorded payments |
| Product Sales Overview | `worklist.retailerProfile.productSalesOverview.view` | Product-wise sales analysis |
| Sales Returns | `worklist.retailerProfile.salesReturns.view` | B2B returns/credit notes |
| Invoice Drafts | `canManageInvoiceDrafts(role)` | Saved draft invoices |
| Notes | — | Sales call notes |

## Profile Header

Displays:
- Retailer name, location (atPost, taluka, district, state)
- Phone, email, GSTIN, license number
- Portfolio size (Big/Medium/Small)
- Last called at, last ordered at
- **Total Sales**, **Total Paid**, **Outstanding** (computed live from salesOrders + payments)
- Credit limit (if configured)

### Financial Summary

| Metric | Source |
|---|---|
| Total Sales | Sum of live salesOrder amounts for this retailer |
| Total Paid | Sum of all payment records |
| Outstanding | Total Sales − Total Paid |

Computed by `computeRetailerFinancials()` from raw Firestore data, not from denormalized fields.

## B2B Orders Tab

Shows all sales orders (invoices) for this retailer:

- Filter by financial period (this month, this FY, custom)
- Columns: Order number, date, amount, payment status, payment method, actions
- **Actions per row**: View invoice, Print, Edit (if unlocked), Add Payment, Delete (admin only)
- **Add Payment**: Records payment against a specific invoice; allows partial payments, payment method selection, and optional proof attachment (image/PDF upload)
- **Print invoice**: Opens the B2B invoice PDF preview

## Payments Tab

Shows all payment records for this retailer:

- Payment date, amount, payment method, linked order number, notes
- Payment ID (auto-generated)
- Attachment (payment proof image or document)
- Edit/delete payment records

## Product Sales Overview Tab

Aggregates all invoices to show:
- Which products this retailer has purchased
- Total quantity and total revenue per product
- Useful for tracking retailer-product relationships

## Sales Returns Tab

Shows B2B sales returns (credit notes) raised against this retailer's invoices. See the **Returns** guide for details.

## Invoice Drafts Tab

Shows unsaved draft invoices for this retailer. Available only to roles with `canManageInvoiceDrafts` permission. Drafts can be converted to final invoices.

## Notes Tab

Add and view sales call notes:
- Note content (free text)
- "Talked To" field (contact name)
- Date (auto-set to now)
- Notes are stored in `tenants/{tenantId}/retailers/{id}/notes` subcollection

## Other Actions (Header Buttons)

| Action | Permission | Description |
|---|---|---|
| Call | `worklist.partners.call` | Opens phone call |
| WhatsApp | `worklist.partners.whatsapp` | Opens WhatsApp chat |
| New B2B Invoice | `worklist.partners.newB2BInvoice` | Opens B2BInvoicePage pre-filled with this retailer |
| New Sales Order | `worklist.partners.newSalesOrder` | Opens SalesOrderPage for this retailer |
| Edit Profile | `worklist.partners.edit` | Edit retailer details |
| Retailer Statement | — | Generate and print/download account statement |
| Send Reminder | `worklist.partners.sendReminder` | Send WhatsApp payment reminder |

## Retailer Portal View (Read-Only)

When a user with `role = 'retailer'` visits their own profile (`/worklist/:linkedId`):
- All write actions are hidden (view-only mode)
- They see their own orders, payments, product sales, and returns
- Cannot see notes or other retailers

## Credit Limit Feature

If `creditLimit` and `creditLimitType` are set on the retailer:
- **Hard limit**: B2B invoices that would exceed this limit are blocked.
- **Soft limit**: Warning shown but invoice can still proceed.
- Credit settings can be edited in the Edit Profile modal.

## Permissions

- **Role gate**: admin, analyst, shopkeeper, sales, retailer
- **Feature**: `worklist.retailerProfile.view` required to open this page
- Write actions require individual feature permissions (edit, delete, addPayment, etc.)
- Analyst cannot edit collection settings or delete orders by default

## Related Pages

- Worklist (`/worklist`)
- B2B GST Invoice (`/b2b-invoice`)
- Payment Reminders (`/payment-reminders`)
- Sales Returns (`/returns`)

## Source References
- `src/pages/WorklistDetailsPage.tsx`
- `src/utils/retailerFinancials.ts` — `computeRetailerFinancials()`
- `src/utils/statementGenerator.ts` — Retailer statement PDF
- `src/utils/retailerCreditLimit.ts`
- `src/components/OutstandingInvoice.tsx`
- `src/components/RetailerSalesReturnsTab.tsx`
