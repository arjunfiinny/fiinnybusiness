---
title: FIINNY ERP Application Overview
module: Application
page: Overview
document_type: application_overview
route: /
roles:
  - admin
  - analyst
  - shopkeeper
  - sales
  - retailer
keywords:
  - fiinny
  - erp
  - overview
  - technology stack
  - architecture
  - karanarjun
related_pages:
  - Navigation
  - Routes
version: 1
---

# FIINNY ERP Application Overview

## Overview

FIINNY ERP (internally branded as KaranArjun ERP) is a production-grade, cloud-based SaaS ERP for Indian retail and distribution businesses, primarily serving agri-input retailers, distributors, and manufacturers. It is a multi-tenant platform where each business (tenant) operates in an isolated data environment.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, React Router v6 |
| State / Auth | Firebase Auth (email + phone OTP), React Context |
| Database | Cloud Firestore (multi-tenant, real-time) |
| Backend | Firebase Cloud Functions (Node.js, `asia-south1` region) |
| File Storage | Firebase Storage |
| Payments | Razorpay (payment links + subscriptions) |
| AI Advisor | OpenAI via Cloud Function proxy |
| PDF Generation | Headless Chromium (`@sparticuz/chromium`) + Noto fonts |
| WhatsApp | WhatsApp Business API (via Cloud Function) |
| Hosting | Firebase Hosting |
| i18n | react-i18next — English, Hindi, Marathi |

## Application Entry Points

- **Landing page**: `/` — Public marketing page
- **Login**: `/login` — Firebase Auth (email or phone OTP)
- **ERP app**: `/dashboard` (admin/analyst), `/pos` (shopkeeper), `/field-sales` (sales), `/worklist` (retailer)
- **Super Admin**: `/super-admin` — Platform-level administration (superadmin@fiinny.com only)

## Multi-Tenant Architecture

Every business tenant has an isolated data namespace in Firestore:

```
/tenants/{tenantId}/products
/tenants/{tenantId}/salesOrders
/tenants/{tenantId}/retailers
/tenants/{tenantId}/invoices
/tenants/{tenantId}/...
```

The `tenantId` is resolved from the authenticated user's Firestore profile (`users/{uid}.tenantId`). The helper `getTenantCollection()` / `getTenantDoc()` from `src/utils/tenantPath.ts` enforces this throughout the codebase.

## Code Splitting

Each of the ~50 page components is lazy-loaded (React `lazy` + `Suspense`) to reduce initial bundle size. Routes are defined centrally in `src/App.tsx`.

## Source References
- `src/App.tsx` — All routes, nav config, layout
- `src/firebase.ts` — Firebase SDK initialization
- `src/contexts/AuthContext.tsx` — Auth, roles, subscription entitlements
- `src/utils/tenantPath.ts` — Multi-tenant Firestore helpers
- `functions/src/` — Cloud Functions
