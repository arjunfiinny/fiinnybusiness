---
title: Workflow - Record a Payment from a Retailer
module: Workflows
page: Record Payment
document_type: workflow
route: /worklist/:id
roles:
  - admin
  - analyst
keywords:
  - payment
  - record payment
  - outstanding
  - clear dues
  - receipts
  - payment proof
related_pages:
  - Retailer Profile
  - Worklist
  - Payment Reminders
version: 1
---

# Workflow: Record a Payment from a Retailer

## Purpose

Record a payment received from a retailer against their outstanding invoices.

## Prerequisites

- Role: admin or analyst
- Feature: `worklist.retailerProfile.b2bOrders.addPayment` or `worklist.partners.recordPayment`

## Starting Page

Worklist -> Retailer Profile (`/worklist/:id`) -> B2B Orders tab.

## Steps

1. **Open Retailer Profile**
   Go to Worklist and click on the retailer's name.

2. **Go to B2B Orders Tab**
   Click the "B2B Orders" tab to see all invoices.

3. **Click "Add Payment" on a specific invoice**
   Click the payment button next to the invoice you want to record payment for.

4. **Fill Payment Details**
   - **Amount**: Payment amount received
   - **Payment Date**: Defaults to today
   - **Payment Method**: Cash, UPI, NEFT, RTGS, Bank Transfer, Cheque, Other
   - **Notes**: Optional remarks
   - **Linked Orders**: Optionally link the payment to specific invoice(s)
   - **Attachment**: Upload payment proof (image or PDF) - optional

5. **Save Payment**
   Click Save.
   - Payment record is saved to `tenants/{tenantId}/payments`.
   - Invoice's `amountPaid` and `paymentStatus` are updated.
   - Retailer's `totalPaid` and `outstandingAmount` are updated.

## Alternative: Record Payment from Worklist List

1. In Worklist -> Partners tab, find the retailer row.
2. Click the payment icon or "Record Payment" action.
3. Same payment modal opens.

## Expected Outcome

- Payment record saved in Firestore.
- Retailer's outstanding balance reduced.
- Invoice status updated (Partial if partial payment, Paid if fully settled).
- Payment appears in the Payments tab of the retailer profile.

## Errors and Restrictions

- Payment amount cannot exceed the invoice outstanding amount (soft validation).
- Payment proof file types: images and PDF.

## Related Workflows

- Sending a payment reminder before receiving payment
- Generating a retailer account statement
