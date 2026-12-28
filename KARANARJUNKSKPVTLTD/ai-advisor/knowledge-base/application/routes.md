---
title: Application Routes Reference
module: Application
page: Routes
document_type: navigation
route: N/A
roles:
  - admin
  - analyst
keywords:
  - routes
  - url
  - paths
  - navigation
related_pages:
  - Navigation
  - Application Overview
version: 1
---

# Application Routes Reference

## Public Routes (No Auth Required)

| Path | Component | Description |
|---|---|---|
| `/` | `LandingPage` | Marketing landing page |
| `/login` | `LoginPage` | Firebase Auth login (email/phone) |
| `/about` | `AboutPage` | About FIINNY |
| `/privacy` | `PrivacyPage` | Privacy policy |
| `/terms` | `TermsPage` | Terms of service |
| `/refund-policy` | `RefundPolicyPage` | Refund policy |
| `/contact` | `ContactPage` | Contact page |
| `/resources` | `ResourcesPage` | Agricultural resources |
| `/store` | `StorefrontPage` | Public storefront |
| `/pay/:token` | `PaymentLandingPage` | Customer payment page (Razorpay) |
| `/receipt/:tenantId/:receiptId` | `DigitalReceiptPage` | Digital receipt view |
| `/v-checkout/:tenantId/:token` | `VCheckoutPage` | Checkout page |
| `/feedback-submit` | `CustomerFeedbackSubmitPage` | Customer feedback form |
| `/auth/handoff` | `ErpHandoffPage` | KrishiDukan → ERP auth handoff |

## Authenticated Routes (All Roles)

| Path | Component | Required Role | App Screen |
|---|---|---|---|
| `/client-onboarding` | `ClientOnboardingPage` | Any | — |
| `/pricing` | `PricingPage` | Any | — |
| `/help` | `HelpCenterPage` | Any | — |
| `/help/:articleId` | `HelpArticlePage` | Any | — |
| `/support` | `SupportTicketsPage` | Any | — |
| `/settings` | `SettingsPage` | Any | `settings` |

## Owner / Admin Routes

| Path | Component | Required Roles | App Screen |
|---|---|---|---|
| `/dashboard` | `DashboardPage` | admin, analyst | `dashboard` |
| `/b2c-dashboard` | `B2CDashboardPage` | admin, analyst, shopkeeper | `b2c_dashboard` |
| `/online-dashboard` | `OnlineDashboardPage` | admin, analyst, shopkeeper | `online_dashboard` |
| `/analytics` | `AnalyticsPage` | admin, analyst, shopkeeper | `analytics` |
| `/reports` | `ReportsPage` | admin, analyst, shopkeeper | `analytics` |
| `/gst-reports` | `GSTReportsPage` | admin, analyst, shopkeeper | `analytics` |
| `/financial-reports` | `FinancialReportsPage` | admin, analyst, shopkeeper | `analytics` |
| `/worklist` | `WorklistPage` | admin, analyst, sales, retailer, shopkeeper | `worklist` |
| `/worklist/:id` | `WorklistDetailsPage` | admin, analyst, sales, retailer, shopkeeper | `worklist` |
| `/onboarding` | `OnboardingPage` | admin, analyst | `worklist` |
| `/b2b-invoice` | `B2BInvoicePage` | admin, analyst, shopkeeper | `worklist` |
| `/quotations` | `QuotationsPage` | admin, analyst | `worklist` |
| `/payment-reminders` | `PaymentRemindersPage` | admin, analyst, shopkeeper | `worklist` |
| `/supplier-ledger` | `SupplierLedgerPage` | admin, analyst, shopkeeper | `worklist` |
| `/supplier-ledger/:id` | `SupplierLedgerDetailPage` | admin, analyst, shopkeeper | `worklist` |
| `/delivery-challans` | `DeliveryChallansPage` | admin, analyst | `worklist` |
| `/dispatch` | `DispatchBoardPage` | admin, analyst | `dispatch` |
| `/pos` | `POSPage` | admin, analyst, shopkeeper | `pos` |
| `/digital-khata` | `DigitalKhataPage` | admin, analyst, shopkeeper | `khata` |
| `/customers` | `CustomersPage` | admin, analyst, shopkeeper | `customers` |
| `/customers/:id` | `CustomerProfilePage` | admin, analyst, shopkeeper | `customers` |
| `/order-history` | `OrderHistoryPage` | admin, analyst, shopkeeper | `order_history` |
| `/online-orders` | `OnlineOrdersPage` | admin, analyst, shopkeeper | `online_orders` |
| `/rates` | `RateSheetPage` | admin, analyst, shopkeeper | `inventory` |
| `/inventory` | `InventoryPage` | admin, analyst, shopkeeper | `inventory` |
| `/inventory-batches` | `InventoryBatchPage` | admin, analyst, shopkeeper | `inventory` |
| `/warehouses` | `WarehousePage` | admin, analyst | `inventory` |
| `/barcode` | `BarcodePage` | admin, analyst, shopkeeper | `inventory` |
| `/manage-transport` | `ManageTransportPage` | admin, analyst | `inventory` |
| `/expenses` | `ExpensePage` | admin, analyst | `expenses` |
| `/supplier-invoice` | `SupplierInvoicePage` | admin, analyst, shopkeeper | `worklist` |
| `/careoff-sync` | `CareOffReconcilePage` | admin, analyst | `accounts` |
| `/payment-links` | `PaymentLinkPage` | admin, analyst, shopkeeper | `worklist` |
| `/ai-advisor` | `AIAdvisorPage` | admin, analyst | `analytics` |
| `/modules` | `ModuleMarketplacePage` | admin, analyst, shopkeeper | `analytics` |
| `/returns` | `ReturnsPage` | admin, analyst | `pos` |
| `/loyalty` | `LoyaltyPage` | admin, analyst | `loyalty` |
| `/admin` | `AdminHubPage` | admin, analyst | `admin` |
| `/sales-order/new` | `SalesOrderPage` | admin, analyst | `worklist` |
| `/sales-order/:id` | `SalesOrderPage` | admin, analyst | `worklist` |
| `/sales-targets` | `SalesTargetsPage` | admin, sales | `worklist` |
| `/sales-team` | `SalesTeamPage` | admin, analyst | — |
| `/team-performance` | `TeamPerformancePage` | Feature: `navbar.teamPerformance.view` | — |
| `/krishidukan` | `KrishiDukanPage` | admin, shopkeeper | `krishidukan` |

## Sales-Role-Only Routes

| Path | Component | Required Role |
|---|---|---|
| `/field-sales` | `FieldSalesPage` | sales |

## Portal Routes

| Path | Component | Required Role |
|---|---|---|
| `/retailer-portal` | `RetailerPortalPage` | retailer |
| `/manufacturer-portal` | `ManufacturerPortalPage` | manufacturer |

## Super Admin Route

| Path | Component | Access |
|---|---|---|
| `/super-admin` | `SuperAdminSubscriptionsPage` | `requireSuperAdmin` only |

## Redirect Routes (Legacy Deep Links)

| Old Path | Redirects To |
|---|---|
| `/admin/manage-store` | `/admin#manage-store` |
| `/admin/manage-roles` | `/admin#feature-permissions` |
| `/admin/data-security` | `/admin#data-security` |
| `/admin/audit-log` | `/admin#audit-log` |
| `/admin/manage-retailers` | `/admin#manage-retailers` |
| `/admin/manufacturers` | `/admin#manufacturers` |
| `/admin/invoice-settings` | `/admin#invoice-branding` |
| `/admin/schema-builder` | `/admin#schema-builder` |
| `/admin/invoice-templates` | `/admin#invoice-templates` |
| `/admin/team-performance` | `/admin#team-performance` |
| `/admin/sales-targets` | `/admin#sales-target` |
| `/sales-returns` | `/pos#sales-returns` |
| `/blog`, `/changelog`, `/download`, `/careers` | `/` (home) |

## Temporarily Disabled Routes

The following routes have components and Firestore collections but are **hidden from the navigation** and **disabled as routes**:

| Route | Reason |
|---|---|
| `/purchase-orders` | Worklist Purchase Orders — incomplete/broken (disabled 2026-07-03) |
| `/feedback` | Customer Feedback — under redevelopment (disabled 2026-07-06) |

## Source References
- `src/App.tsx` (lines 730–891) — Route definitions
