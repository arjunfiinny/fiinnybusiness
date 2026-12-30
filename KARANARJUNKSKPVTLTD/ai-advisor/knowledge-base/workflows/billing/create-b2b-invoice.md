---
title: Workflow - Create a B2B GST Invoice
module: Workflows
page: Create B2B Invoice
document_type: workflow
route: /b2b-invoice
roles:
  - admin
  - analyst
  - shopkeeper
keywords:
  - b2b invoice
  - create invoice
  - gst
  - billing
  - print invoice
  - retailer billing
related_pages:
  - B2B GST Invoice
  - Worklist
  - GST Reports
version: 1
---

# Workflow: Create a B2B GST Invoice

## Purpose

Create a GST-compliant B2B tax invoice for a retailer or business customer.

## Prerequisites

- User must have the `admin`, `analyst`, or `shopkeeper` role
- Plan must include the `worklist` screen
- Feature: `worklist.invoices.create` must be enabled
- Products must be added to the Product Master
- Retailer must be in the Worklist (or buyer details entered manually)

## Starting Page

`/b2b-invoice` or `/worklist#invoices` -> click "New Invoice"

## Steps

1. **Open B2B Invoice**
   Navigate to Main -> B2B GST Invoice or click "New Invoice" from Worklist.

2. **Select Retailer (or enter manually)**
   - Search for an existing retailer by name or phone number.
   - OR enter buyer details manually: name, address, state, GSTIN.
   - If a known retailer is selected, their details auto-fill.

3. **Set Invoice Date and Payment Mode**
   - Invoice date defaults to today. Change if needed.
   - Select payment mode: Cash, 15 Days, 30 Days, 45 Days, or Credit.

4. **Add Line Items**
   For each product:
   - Search and select a product (auto-fills MRP, rate, HSN, batch info).
   - Set quantity.
   - Adjust rate if needed.
   - Set GST percentage.
   - The gross amount auto-calculates.
   - Click + to add more rows.

5. **Review Credit Limit**
   If the retailer has a credit limit set:
   - A hard limit will block saving if exceeded.
   - A soft limit shows a warning but allows proceeding.

6. **Review Total**
   The invoice footer shows:
   - Subtotal (taxable value)
   - GST breakdown (CGST + SGST or IGST)
   - Grand total (in figures and words)

7. **Save Invoice**
   Click **Save Invoice** (or **Save Draft** to save without finalizing).
   - Stock is deducted from Product Master.
   - Invoice number is assigned (INV/YY-YY/NNN format).
   - Retailer's outstanding amount is updated.

8. **Print Invoice**
   Click **Print** to open the invoice PDF preview.
   - Browser print dialog opens.
   - Or click **Download** to save as PDF.

## Expected Outcome

- A new sales order document is created in `tenants/{tenantId}/salesOrders`.
- Retailer's `outstandingAmount` is updated.
- Stock is deducted from `ratesheetItems`.
- Stock movement record is created.
- Invoice appears in Worklist -> Invoices tab and the retailer's profile.

## Errors and Restrictions

| Error | Cause | Resolution |
|---|---|---|
| Credit limit exceeded | Retailer over hard limit | Collect payment first |
| Product not found | Not in Product Master | Add product in Inventory |
| GSTIN invalid | Wrong format | Verify buyer GSTIN |
| Invoice locked after save | Auto-lock behavior | Use Unlock to edit |

## Related Workflows

- Recording a payment against an invoice
- Converting a Quotation to an Invoice
- Creating a Delivery Challan
