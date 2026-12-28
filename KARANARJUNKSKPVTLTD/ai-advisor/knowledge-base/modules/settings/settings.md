---
title: Settings
module: Settings
page: Settings
document_type: page_guide
route: /settings
roles:
  - admin
  - analyst
  - shopkeeper
  - retailer
keywords:
  - settings
  - business profile
  - invoice branding
  - language
  - appearance
  - security
  - theme
  - profile
related_pages:
  - Admin Hub
  - Invoice Settings
version: 1
---

# Settings

## Overview

The Settings page provides access to business-level preferences and profile configuration. It is accessible to all roles but shows only the sections relevant to the user's role.

## Navigation

- **Module:** Settings
- **Sidebar Section:** Administration -> Settings
- **Route:** `/settings`

## Sub-Sections (Tabs)

| Tab | Description |
|---|---|
| Business Profile | Business name, industry |
| Invoice Branding | Logo, GSTIN, address on invoices |
| Appearance | Light/dark theme preference |
| UI Builder (Admins) | Link to schema builder (admin only) |
| Language & Region | Language selection (English/Hindi/Marathi) |
| Security & Access | Password and access settings |
| Multi-Company | Multi-company management (if applicable) |
| Install App (PWA) | Instructions to install FIINNY as a PWA |
| About Platform | Platform version and info |

## Business Profile

- Edit the business name and industry
- Saved to `settings/profile` in the tenant's Firestore subcollection

## Invoice Branding

- Embedded `InvoiceSettingsPage` component
- Configure: business name, address, GSTIN, logo URL, header/footer text, UPI QR code
- Saved to `settings/invoiceBranding`

## Language & Region

- Select the application language: English, Hindi (हिंदी), Marathi (मराठी)
- Language is applied immediately via react-i18next
- Note: Preference appears to be browser/session-scoped (not persisted to Firestore from Settings page)

## Appearance

- Light/Dark theme toggle
- Theme is persisted to localStorage as `fiinny-theme`

## Security & Access

- Embedded `ManageRolesPage` component
- Shows role-based access settings for the current tenant

## Permissions

- **Roles**: All authenticated roles (admin, analyst, shopkeeper, retailer, sales)
- **App Screen**: `settings`
- Invoice Branding sub-tab requires `invoice_settings` screen permission

## Source References
- src/pages/SettingsPage.tsx
- src/pages/InvoiceSettingsPage.tsx
- src/pages/ManageRolesPage.tsx
