# FIINNY ERP Knowledge Base Audit

Generated: 2026-12-28

---

## Summary

| Metric | Count |
|---|---|
| Total modules discovered | 12 |
| Total pages documented | 25 |
| Total features documented | 80+ |
| Total workflows documented | 5 |
| Permission areas covered | 3 |
| FAQ topics covered | 5 |
| Troubleshooting entries | 15+ |
| Total documents created | 42 |

---

## Modules Discovered

| Module | Pages Found | Pages Documented |
|---|---|---|
| Dashboards | B2B Dashboard, B2C Dashboard, Online Dashboard, Master Analytics | 2 of 4 (partial) |
| Billing | POS Billing, B2B GST Invoice, Digital Khata, Quotations, Delivery Challans | 5 of 5 |
| Worklist | Worklist, Retailer Profile, Payment Reminders, Dispatch Board, Dispatch Board | 5 of 5 |
| Inventory | Product Master, Inventory Batches, Barcode Labels, Stock Movement, Warehouses, Transport | 4 of 6 (partial) |
| Reports | Reports Hub, GST Reports, Financial Reports, Stock Report, Sales Report | 1 doc covering all 5 |
| Expenses | Expenses | 1 of 1 |
| Administration | Admin Hub (12 sub-tabs), Settings, Supplier Ledger | 3 of 3 (sub-tabs partially) |
| Sales | Field Sales, Sales Targets, Sales Team, Team Performance | 1 of 4 |
| Online | Online Orders, Online Dashboard | 1 of 2 (partial) |
| Loyalty | Loyalty & Memberships | 1 of 1 |
| Integrations | KrishiDukan, Payment Links, AI Advisor | 0 of 3 (not documented separately) |
| Support | Help Center, Support Tickets | 0 of 2 (not documented) |

---

## Pages Fully Documented

1. B2B Dashboard (`/dashboard`)
2. B2C Dashboard (`/b2c-dashboard`)
3. POS Billing (`/pos`) — all sub-tabs
4. B2B GST Invoice (`/b2b-invoice`)
5. Digital Khata (`/digital-khata`)
6. Worklist (`/worklist`) — all sub-tabs
7. Retailer Profile (`/worklist/:id`) — all sub-tabs
8. Payment Reminders (`/payment-reminders`)
9. Quotations (`/quotations`)
10. Delivery Challans (`/delivery-challans`)
11. Dispatch Board (`/dispatch`)
12. Product Master (`/rates`, `/inventory#products`)
13. Inventory Batches (`/inventory-batches`)
14. Barcode Labels (`/barcode`)
15. Stock Movement (`/inventory#stock-movement`)
16. Reports Hub (`/reports`) — covers all 5 sub-tabs in one doc
17. Expenses (`/expenses`)
18. Admin Hub (`/admin`) — covers all 12 sub-tabs in one doc
19. Settings (`/settings`)
20. Supplier Ledger (`/supplier-ledger`)
21. Field Sales (`/field-sales`)
22. Online Orders (`/online-orders`)
23. Loyalty & Memberships (`/loyalty`)

---

## Pages Not Yet Documented (Needs Manual Review)

| Page | Route | Reason |
|---|---|---|
| Online Dashboard | `/online-dashboard` | Not inspected in depth |
| Master Analytics | `/analytics` | Not inspected in depth |
| Warehouses | `/warehouses` | File not deeply inspected |
| Manage Transport | `/manage-transport` | File not deeply inspected |
| Customer Profiles | `/customers` | Briefly reviewed only |
| Customer Profile Detail | `/customers/:id` | Not inspected |
| Order History | `/order-history` | Not inspected separately (embedded in POS) |
| Sales Returns | `/returns` | Not inspected separately |
| Sales Targets | `/sales-targets` | Briefly reviewed |
| Sales Team | `/sales-team` | Briefly reviewed |
| Team Performance | `/team-performance` | Briefly reviewed |
| KrishiDukan | `/krishidukan` | Briefly reviewed |
| Payment Links | `/payment-links` | Briefly reviewed |
| AI Advisor | `/ai-advisor` | Reviewed; feature is hidden (flag + temp hidden) |
| Help Center | `/help` | Not inspected |
| Support Tickets | `/support` | Not inspected |
| Retailer Portal | `/retailer-portal` | Not inspected |
| Manufacturer Portal | `/manufacturer-portal` | Not inspected |
| Pricing | `/pricing` | Not inspected |
| Module Marketplace | `/modules` | Not inspected |
| Supplier Invoice | `/supplier-invoice` | Not inspected separately |
| CareOff Reconcile | `/careoff-sync` | Not inspected |
| Sales Order (new/edit) | `/sales-order/new`, `/sales-order/:id` | Not inspected |

---

## Disabled / Temporarily Hidden Features

| Feature | Status | Note |
|---|---|---|
| Purchase Orders (`/purchase-orders`) | Route disabled (2026-07-03) | Component exists, do not document as available |
| Customer Feedback (`/feedback`) | Route disabled (2026-07-06) | Component exists, do not document as available |
| AI Advisor (nav) | Hidden in nav (`TEMP_HIDDEN_NAV_PATHS`) + feature flag | Route still active, accessible via URL |
| Barcode Labels (nav) | Hidden in nav (`TEMP_HIDDEN_NAV_PATHS`) | Route still active |
| Payment Links (nav) | Hidden in nav (`TEMP_HIDDEN_NAV_PATHS`) | Route still active |
| Returns (nav) | Hidden in nav (`TEMP_HIDDEN_NAV_PATHS`) | Route still active |
| Modules/Marketplace (nav) | Hidden in nav (`TEMP_HIDDEN_NAV_PATHS`) | Route still active |

---

## Incomplete or Uncertain Functionality

| Area | Status | Notes |
|---|---|---|
| WhatsApp reminder delivery | `needs_verification` | Only the WhatsApp link is generated client-side; delivery confirmation is not tracked in frontend |
| Payment Links (Razorpay) | `partial` | Frontend creates the link; webhook/confirmation logic is in Cloud Functions |
| AI Advisor (Cloud Function) | `partial` | Frontend builds context and calls CLOUD_FN_URL; OpenAI prompt structure not inspected |
| Invoice PDF (Chromium) | `partial` | `printB2BInvoice()` initiates; server rendering details in Cloud Function |
| Subscription lifecycle | `partial` | Frontend resolves entitlements from Firestore; Razorpay webhook handling in Cloud Functions |
| Field Sales GPS tracking | `needs_verification` | GPS points are logged but map/tracking display UI not fully inspected |
| CareOff Reconcile | `needs_verification` | Page exists but not inspected |

---

## Key Source Files Inspected

| File | Purpose |
|---|---|
| `src/App.tsx` | All routes, nav config, layout, role redirects |
| `src/contexts/AuthContext.tsx` | Auth, roles, permissions, subscription entitlements |
| `src/utils/featurePermissions.ts` | Feature permission tree, defaults |
| `src/utils/subscriptionPlans.ts` | Plan resolution, screen access |
| `src/utils/subscriptionCatalog.ts` | Feature groups, nav gating |
| `src/pages/DashboardPage.tsx` | B2B Dashboard |
| `src/pages/B2CDashboardPage.tsx` | B2C Dashboard |
| `src/pages/POSPage.tsx` | POS Billing (most complex page) |
| `src/pages/WorklistPage.tsx` | Worklist partners + sub-tabs |
| `src/pages/WorklistDetailsPage.tsx` | Retailer profile |
| `src/pages/B2BInvoicePage.tsx` | B2B GST Invoice |
| `src/pages/PaymentRemindersPage.tsx` | Payment Reminders |
| `src/pages/DigitalKhataPage.tsx` | Digital Khata |
| `src/pages/InventoryPage.tsx` | Inventory hub tabs |
| `src/pages/RateSheetPage.tsx` | Product Master |
| `src/pages/InventoryBatchPage.tsx` | Inventory Batches |
| `src/pages/BarcodePage.tsx` | Barcode Labels |
| `src/pages/ReportsPage.tsx` | Reports hub |
| `src/pages/GSTReportsPage.tsx` | GST Report |
| `src/pages/FinancialReportsPage.tsx` | Financial Report |
| `src/pages/ExpensePage.tsx` | Expenses |
| `src/pages/AdminHubPage.tsx` | Admin Hub |
| `src/pages/SettingsPage.tsx` | Settings |
| `src/pages/SupplierLedgerPage.tsx` | Supplier Ledger |
| `src/pages/OnlineOrdersPage.tsx` | Online Orders |
| `src/pages/QuotationsPage.tsx` | Quotations |
| `src/pages/DeliveryChallansPage.tsx` | Delivery Challans |
| `src/pages/DispatchBoardPage.tsx` | Dispatch Board |
| `src/pages/FieldSalesPage.tsx` | Field Sales |
| `src/pages/LoyaltyPage.tsx` | Loyalty & Memberships |
| `src/pages/SalesTargetsPage.tsx` | Sales Targets (brief) |
| `src/pages/AIAdvisorPage.tsx` | AI Advisor (brief) |
| `src/pages/CustomersPage.tsx` | Customer Profiles (brief) |
| `src/pages/OnboardingPage.tsx` | Add New Retailer |
| `src/pages/KrishiDukanPage.tsx` | KrishiDukan (brief) |
| `src/pages/PaymentLinkPage.tsx` | Payment Links (brief) |

---

## Recommendations for Improving Documentation Quality

1. **Complete undocumented pages**: The 23 undocumented pages (Warehouses, Transport, Customer Profiles, Sales Returns, etc.) should each get a dedicated page guide.

2. **Split Admin Hub**: The Admin Hub document covers 12 sub-sections in one file. For better RAG retrieval, consider splitting into separate documents per sub-section (e.g., separate guides for Manage Users, Invoice Templates, Feature Permissions, etc.).

3. **Document Cloud Functions**: The backend Cloud Functions (payments, AI, WhatsApp) should have their own technical documentation with input/output schemas.

4. **Add screenshot references**: Document which UI elements (buttons, tabs) trigger what actions. Currently text-only.

5. **Multi-language FAQ**: Add FAQ entries in Hindi and Marathi since the ERP supports these languages.

6. **Version tracking**: Set up a process to update KB documents when the ERP version changes. The `version` field in frontmatter should be incremented.

7. **Verify disabled features**: Re-check Purchase Orders and Customer Feedback pages once they are re-enabled.

8. **Document business-specific workflows**: The ERP is used by agri-input distributors — add more India-specific workflows like GSTR-1 filing, fertilizer license tracking, crop-season inventory management.

9. **Index by user intent**: Add more FAQ entries phrased as user questions ("How do I..."), especially for less obvious features.
