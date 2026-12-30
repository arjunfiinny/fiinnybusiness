---
title: Payment Reminders
module: Worklist
page: Payment Reminders
document_type: page_guide
route: /payment-reminders
roles:
  - admin
  - shopkeeper
keywords:
  - payment
  - reminder
  - outstanding
  - whatsapp
  - aging
  - overdue
  - bulk reminder
  - invoice reminder
  - retailer
  - cooldown
related_pages:
  - Worklist
  - Retailer Profile
  - B2B GST Invoice
version: 1
---

# Payment Reminders

## Overview

The Payment Reminders page is used to send WhatsApp payment reminders to retailers with outstanding invoices. It supports both invoice-level and retailer-level views, aging bucket filters, bulk sending, and reminder history tracking.

## Navigation

- **Module:** Worklist
- **Sidebar Section:** Main → Payment Reminders (also at `/worklist#reminders`)
- **Route:** `/payment-reminders`

## Purpose

Help collection teams identify overdue invoices and send timely WhatsApp reminders to retailers. Tracks reminder history and enforces a cooldown to prevent spamming.

## Available Features

### View Modes

| Mode | Description |
|---|---|
| Invoice View | Shows each outstanding invoice as a separate row |
| Retailer View | Groups invoices by retailer, showing total outstanding |

Switch between views using the toggle at the top.

### Aging Buckets

Filter outstanding invoices by how long they have been overdue:

| Bucket | Range |
|---|---|
| All | All outstanding invoices |
| 0–15 Days | Invoices 0–14 days overdue |
| 15–30 Days | Invoices 15–29 days overdue |
| 30–60 Days | Invoices 30–59 days overdue |
| 60–90 Days | Invoices 60–89 days overdue |
| 90+ Days | Invoices 90+ days overdue |

Aging is calculated from the invoice `dueDate` if set, otherwise from the invoice date.

### Individual Reminder

For each invoice row, there is a **Send Reminder** button:
1. Opens a WhatsApp link with a pre-composed message including:
   - Retailer name
   - Invoice number
   - Outstanding amount
   - Business name
2. The link opens WhatsApp in a new tab (or native app on mobile).
3. After sending, a reminder record is saved to `paymentReminders` collection.

### Bulk Reminder

1. Select multiple invoices (checkboxes).
2. Click **Send Bulk Reminders**.
3. The system shows a step-by-step sending interface.
4. Each reminder is sent one by one with status tracking.
5. Items can be skipped.

### Reminder Cooldown

- **3-day cooldown**: If a reminder was sent to a retailer within the last 3 days, the reminder button for their invoices shows a cooldown indicator.
- Prevents sending the same retailer multiple reminders in quick succession.
- Cooldown is enforced per retailer (not per invoice).

### Reminder History

- All sent reminders are tracked in the `paymentReminders` Firestore collection.
- Displays: last reminded date, number of reminders sent.

### Due Date Badge

Each invoice displays a due date badge:
- Green: Not yet due
- Yellow: Due soon
- Red: Overdue

### Invoice Details

Each invoice row shows:
- Retailer name and phone number
- Invoice/order number
- Invoice date
- Amount outstanding
- Payment mode (credit terms)

## Forms and Important Fields

No form input is required. The reminder content is auto-generated from invoice data.

## Permissions

- **Roles**: admin, shopkeeper
- **App Screen**: `worklist`
- **Feature**: `worklist.reminders.view`
- **Analyst role** does NOT have this feature by default (denied in `ANALYST_DENIED`)
- Sales role cannot access this page

## Business Rules

- Only invoices with `outstanding > 0` are shown.
- Invoices that are marked as deleted/returned are excluded.
- WhatsApp reminder uses `whatsappNumber()` utility to format the phone number correctly.
- Reminder records store: `orderId`, `retailerId`, `retailerName`, `outstandingAmount`, `channel: 'whatsapp'`, `initiatedBy`, `status`.

## Related Pages

- Worklist (`/worklist`)
- Retailer Profile (`/worklist/:id`)
- B2B GST Invoice (`/b2b-invoice`)

## Troubleshooting

| Issue | Cause | Resolution |
|---|---|---|
| Reminder button disabled | 3-day cooldown not expired | Wait 3 days or use a different retailer entry |
| WhatsApp does not open | Incorrect phone number format | Verify retailer phone in profile |
| Invoice not showing | Invoice not outstanding or soft-deleted | Check invoice status in Worklist |

## Source References
- `src/pages/PaymentRemindersPage.tsx`
- `src/utils/paymentReminder.ts` — `billAgeDays()`, `billAgeText()`, `whatsappNumber()`
