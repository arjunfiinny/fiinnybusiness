---
title: Worklist (Partners)
module: Worklist
page: Worklist
document_type: page_guide
route: /worklist
roles:
  - admin
  - analyst
  - shopkeeper
  - sales
  - retailer
keywords:
  - worklist
  - retailers
  - partners
  - outstanding
  - invoices
  - payments
  - reminders
  - tracking
  - online orders
  - dispatch
  - payment reminders
  - export
  - bulk
related_pages:
  - Worklist Details (Retailer Profile)
  - B2B GST Invoice
  - Payment Reminders
  - Dispatch Board
  - Online Orders
version: 1
---

# Worklist (Partners)

## Overview

The Worklist is the core B2B partner management hub. It displays all retailers/partners for the business, their outstanding balances, invoice history, and provides tools to manage payments, reminders, and order tracking. It also contains sub-tabs for invoices, payments, reminders, tracking, and online orders.

## Navigation

- **Module:** Worklist
- **Sidebar Section:** Main → Worklist
- **Route:** `/worklist`

## Sub-Tabs

| Hash | Label | Permission |
|---|---|---|
| `/worklist#partners` (default) | Partners | `worklist.partners.view` |
| `/worklist#invoices` | Invoices (B2B Invoice Worklist) | `worklist.invoices.view` |
| `/worklist#payments` | All Payments | `worklist.payments.view` |
| `/worklist#reminders` | Payment Reminders | `worklist.reminders.view` |
| `/worklist#tracking` | Dispatch / Tracking | `worklist.tracking.view` |
| `/worklist#online-orders` | Online Orders | `worklist.onlineOrders.view` |

## Partners Tab

### Partners Table

Shows all retailers (from `tenants/{tenantId}/retailers`) in a resizable, sortable, filterable table.

**Columns:**
| Column | Description |
|---|---|
| Select | Bulk checkbox for multi-select actions |
| Retailer Name | Business name and location |
| Contact | Phone number |
| District | Location district |
| Salesperson | Assigned salesperson (if Field Sales enabled) |
| Portfolio | Portfolio size (Big/Medium/Small) |
| Net Invoice Amount | Total invoiced amount |
| Payment Received | Total payments received |
| Outstanding | Current outstanding balance |
| Last Payment | Date of most recent payment |
| Last Bill Date | Date of most recent invoice |
| Promise Date | Derived from invoice terms |

Columns are resizable and can be hidden/shown.

### Filters

- **Search**: Search by retailer name, district, or contact
- **Financial Period**: Filter by financial year / quarter / month / custom range
- **Column filters**: Per-column text, number range, and multi-select filters
- **Outstanding filter**: Filter by outstanding amount ranges

### Sorting

Each column is sortable. Default sort is by creation date (newest first).

### Actions Per Retailer Row

| Action | Permission |
|---|---|
| View profile | `worklist.partners.view` |
| Call | `worklist.partners.call` |
| WhatsApp | `worklist.partners.whatsapp` |
| New Sales Order | `worklist.partners.newSalesOrder` |
| New B2B Invoice | `worklist.partners.newB2BInvoice` |
| Record Payment | `worklist.partners.recordPayment` |
| Send Reminder | `worklist.partners.sendReminder` |
| Edit Profile | `worklist.partners.edit` |
| Delete | `worklist.partners.delete` |

### Bulk Actions

After selecting multiple retailers:
- **Export**: Download partner worklist as PDF / Excel / CSV
- **Bulk Reminder**: Send payment reminders to all selected

### Export

Exports the partner worklist with all visible columns in PDF, XLSX, or CSV format using `downloadPartnerWorklist()`.

### Add New Partner (Retailer)

Navigates to `/onboarding` — the new retailer onboarding form. Requires `worklist.partners.create` feature permission.

## Invoices Tab (`/worklist#invoices`)

Embeds `B2BInvoiceWorklistPage` — shows all B2B invoices across all retailers in a list view with filters, search, and actions (view, print, delete).

## All Payments Tab (`/worklist#payments`)

Embeds `AllPaymentsPage` — shows all recorded payments across all retailers with date, retailer, amount, and payment method.

## Payment Reminders Tab (`/worklist#reminders`)

Embeds `PaymentRemindersPage` — shows all outstanding invoices grouped by retailer with aging buckets and reminder actions. See the **Payment Reminders** guide.

**Note**: The Analyst role does NOT have this tab visible by default (`worklist.reminders.view` denied in `ANALYST_DENIED`).

## Tracking Tab (`/worklist#tracking`)

Embeds `DispatchBoardPage` — shows sales orders by delivery status (Confirmed, Dispatched, Delivered). See the **Dispatch Board** guide.

## Online Orders Tab (`/worklist#online-orders`)

Embeds `OnlineOrdersPage`. See the **Online Orders** guide.

## Retailer Role View

When a user with `role = 'retailer'` visits `/worklist`:
- They are automatically redirected to `/worklist/:linkedId` (their own profile).
- They can only see their own invoices, payments, and product sales.
- No create/edit/delete actions are available.

## Permissions

- **Roles**: admin, analyst, shopkeeper, sales, retailer
- **App Screen**: `worklist`
- Each sub-tab has individual feature permissions (see above)
- Sales role: view-only access to Partners, Invoices, Payments, Tracking
- Retailer role: view-only access to their own profile
- Analyst role: cannot view Reminders tab by default

## Business Rules

- Outstanding amounts are computed from `computeRetailerFinancials()` using live Firestore data.
- `promiseDate` is derived from the most recent outstanding invoice's `modeOfPayment` (payment term) + `invoiceDate`.
- The table uses a "compute on load" pattern — financial columns are built from raw `salesOrders` and `payments` collections, not from denormalized fields.

## Related Pages

- Worklist Details / Retailer Profile (`/worklist/:id`)
- B2B GST Invoice (`/b2b-invoice`)
- Payment Reminders (`/payment-reminders`)
- Dispatch Board (`/dispatch`)
- Online Orders (`/online-orders`)
- Onboarding / Add New Retailer (`/onboarding`)

## Source References
- `src/pages/WorklistPage.tsx`
- `src/pages/B2BInvoiceWorklistPage.tsx`
- `src/pages/AllPaymentsPage.tsx`
- `src/pages/PaymentRemindersPage.tsx`
- `src/pages/DispatchBoardPage.tsx`
- `src/pages/OnlineOrdersPage.tsx`
- `src/utils/partnerWorklistExport.ts`
- `src/utils/retailerFinancials.ts`
