---
title: Admin Hub — UI Layout Builder (Schema Builder)
module: Administration
page: Admin Hub
document_type: page_guide
route: /admin#schema-builder
roles:
  - admin
  - analyst
keywords:
  - schema builder
  - ui layout builder
  - custom fields
  - retailer profile fields
  - custom forms
  - field configuration
related_pages:
  - Worklist
  - Retailer Profile
  - Admin Hub
version: 1
---

# Admin Hub — UI Layout Builder (Schema Builder)

## Overview

The UI Layout Builder (internally called Schema Builder) allows admins to add custom fields to retailer profiles and other ERP forms. This is used when the business needs to track additional data beyond the standard fields — for example, a fertilizer distributor might add a "License Number" field to retailer profiles.

## Navigation

- **Module:** Administration
- **Sidebar Section:** Admin → UI Layout Builder
- **Route:** `/admin#schema-builder`
- **Component:** `SchemaBuilderPage` rendered inside `AdminHubPage`

## Purpose

Different businesses have different data requirements. The Schema Builder allows customisation of UI forms without code changes — the admin defines the extra fields, and they appear in the relevant ERP screens.

## Available Features

- **Add custom field** — Define a new field (text, number, date, dropdown, checkbox)
- **Configure field label** — Set the display name for the field
- **Set field as required or optional**
- **Assign field to a form** — Specify which form/entity the field belongs to (e.g. Retailer Profile)
- **Reorder fields** — Control field display order
- **Delete custom field**

## How to Use

1. Go to `/admin#schema-builder`
2. Select the form/entity to extend (e.g. Retailer)
3. Click **Add Field**
4. Enter the field label, type, and whether it is required
5. Save — the field appears in the target form immediately

## Permissions

- **Requires:** `admin` or `analyst` role
- **App Screen:** `schema_builder`
- Plan gate: `schema_builder` screen must be in subscription plan

## Business Rules

- Custom fields are stored in `tenants/{tenantId}/schemaFields` or equivalent (Needs verification — check SchemaBuilderPage.tsx)
- Deleting a custom field does not delete existing data stored in that field — it only hides the field from the form
- Field IDs are auto-generated and must not be changed after data has been entered

## Related Pages

- [Worklist / Retailer Profile](../worklist/retailer-profile.md) — where custom retailer fields appear
- [Admin Hub](admin-hub.md) — parent section

## Troubleshooting

- **Custom field not appearing:** Check that the field is assigned to the correct form entity and that the subscription plan includes the `schema_builder` screen.

## Source References

- `src/pages/SchemaBuilderPage.tsx`
- `src/pages/AdminHubPage.tsx`
- `src/services/schemaService.ts`
