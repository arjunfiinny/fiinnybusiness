---
title: Workflow - Add a New Retailer
module: Workflows
page: Add Retailer
document_type: workflow
route: /onboarding
roles:
  - admin
  - analyst
keywords:
  - add retailer
  - new partner
  - onboarding
  - retailer registration
  - retailer profile
related_pages:
  - Worklist
  - Retailer Profile
  - Onboarding
version: 1
---

# Workflow: Add a New Retailer

## Purpose

Register a new retailer/partner in the FIINNY ERP system.

## Prerequisites

- Role: admin or analyst
- Feature: `worklist.partners.create` must be enabled
- Plan: `worklist` screen must be in subscription

## Starting Page

`/onboarding` (Retailers -> Add New) or Worklist -> Add New Partner button.

## Steps

1. **Navigate to Onboarding**
   - Click **Retailers** in the sidebar -> Opens `/onboarding`.
   - OR go to Worklist -> click **Add New Partner**.

2. **Fill in Retailer Details**

   Required:
   - **Name**: Business/shop name
   - **Phone Number**: Primary contact number

   Optional but recommended:
   - Email
   - Country / State / District / Taluka / Village (atPost)
   - Full Address
   - GSTIN (for GST-registered retailers)
   - License Number (fertilizer/pesticide license)
   - Portfolio Size: Big / Medium / Small
   - Credit Limit and Credit Limit Type (Hard/Soft)

3. **Save**
   Click **Save Retailer**.
   - The retailer is created in `tenants/{tenantId}/retailers`.
   - User is redirected to the Worklist.

## Expected Outcome

- New retailer document created in Firestore.
- Retailer appears in the Worklist partners table.
- Can now create B2B invoices and sales orders for this retailer.

## Related Workflows

- Invite retailer to the portal
- Create a B2B invoice for the retailer
- Record a payment from the retailer
