---
title: Glossary of Business Terms
module: Glossary
page: Business Terms
document_type: glossary
route: N/A
roles:
  - admin
  - analyst
  - shopkeeper
  - sales
  - retailer
keywords:
  - glossary
  - terms
  - definitions
  - b2b
  - b2c
  - gst
  - khata
  - udhari
  - worklist
  - retailer
  - challan
  - erp
version: 1
---

# Glossary of Business Terms

## ERP Terms

**ERP (Enterprise Resource Planning)**
Software that integrates all business processes — billing, inventory, accounts, and reporting — into a single system.

**Tenant**
A single business using FIINNY ERP. Each tenant has isolated data. Your business is one tenant.

**Tenant ID**
The internal identifier for your business in FIINNY. Used to scope all Firestore data.

## People and Roles

**Retailer / Partner**
A business customer who buys from your business. Retailers can be invited to the FIINNY Retailer Portal to view their own invoices and outstanding.

**Manufacturer**
A product manufacturer linked to your business. Manufacturers can access a manufacturer portal.

**Shopkeeper**
A shop owner using the KrishiDukan basic plan tier. Has limited ERP access focused on POS billing.

**Sales Rep**
A field sales employee who visits customers and records visits, attendance, and leads using the Field Sales module.

**Admin**
The business owner or primary administrator with full ERP access.

**Analyst**
A business analyst with broad read access but limited admin/delete capabilities.

## Billing Terms

**B2B (Business-to-Business)**
Sales made to other businesses (retailers, distributors). Tracked via B2B GST Invoice and Worklist.

**B2C (Business-to-Consumer)**
Sales made directly to end consumers. Tracked via POS Billing.

**GST (Goods and Services Tax)**
The indirect tax applied to goods and services in India. FIINNY calculates CGST + SGST (intra-state) or IGST (inter-state).

**CGST / SGST / IGST**
Central GST + State GST (for intra-state sales) or Integrated GST (for inter-state sales).

**HSN Code**
Harmonized System of Nomenclature — a code that classifies goods for GST purposes.

**GSTIN (GST Identification Number)**
A 15-character alphanumeric number assigned to GST-registered businesses.

**MRP (Maximum Retail Price)**
The maximum price at which a product can be sold to end consumers.

**Invoice Number**
A unique number assigned to each invoice. Format in FIINNY: INV/YY-YY/NNN.

**Outstanding / Dues**
The amount a customer or retailer still owes. Calculated as Total Sales minus Total Paid.

**Credit Limit**
A maximum outstanding amount allowed for a retailer before new invoices are blocked (hard) or warned (soft).

## Credit and Payment Terms

**Khata / Udhari**
Traditional Indian credit book. FIINNY's Digital Khata is the electronic equivalent — it tracks who owes money on POS credit sales.

**Payment Mode / Terms**
When payment is expected: Cash (immediately), 15 Days, 30 Days, 45 Days, or Credit (open-ended).

**Payment Link**
A Razorpay payment URL sent to a customer for online payment against an invoice.

**Promise Date**
The expected payment date derived from an invoice's payment terms (invoiceDate + creditDays).

## Inventory Terms

**Batch / Inventory Batch**
A specific purchase lot of a product with its own batch number, manufacturing date, and expiry date.

**Stock Movement**
A record of every stock addition (from purchases) and deduction (from sales).

**Reorder Level**
The stock threshold below which a low-stock alert is triggered.

**Barcode**
A product identifier printed as a scannable label. FIINNY supports SKU-based barcodes.

## Document Terms

**Sales Order**
An order placed by a retailer that is tracked through the fulfillment pipeline (Confirmed -> Dispatched -> Delivered).

**Delivery Challan**
A document sent with goods before invoicing, confirming what was dispatched.

**Quotation**
A price estimate sent to a buyer before confirming an order. Can be converted to an invoice.

**Purchase Order**
An order placed by your business to a supplier. (Note: Worklist Purchase Orders is currently disabled.)

**Supplier Invoice**
A bill received from a supplier for goods purchased. Recorded in the Supplier Ledger.

**Debit Note**
A document issued by the buyer to reduce the amount owed to a supplier (e.g., for returned goods or overcharging).

## Analytics Terms

**GSTR-1**
Monthly GST return for outward supplies (B2B and B2C sales).

**GSTR-3B**
Monthly summarized GST return showing total sales, purchases, and tax payable.

**B2B Register**
List of all B2B invoices with GSTIN for GSTR-1 B2B section.

**B2CS Register**
List of B2C small invoices (consumers without GSTIN) for GSTR-1 B2CS section.

**Financial Year (FY)**
In India, the financial year runs from April 1 to March 31.

## Technology Terms

**Firestore**
Google Cloud's NoSQL document database — FIINNY's primary database.

**Cloud Function**
Server-side code (Node.js) running on Firebase for secure operations like payment processing and AI queries.

**PWA (Progressive Web App)**
A web app that can be installed on a device like a native app. FIINNY supports PWA installation.

**KrishiDukan**
FIINNY's B2C agri-input marketplace. Linked to the ERP via the KrishiDukan module.
