---
title: Admin Hub — Manage Users & Roles
module: Administration
page: Admin Hub
document_type: page_guide
route: /admin#manage-users
roles:
  - admin
keywords:
  - manage users
  - add user
  - staff
  - roles
  - custom roles
  - team
  - user management
  - landing page
related_pages:
  - Feature Permissions
  - Admin Hub
  - Settings
version: 1
---

# Admin Hub — Manage Users & Roles

## Overview

The Manage Users tab is the staff user management section inside the Admin Hub. Admins can invite team members, assign roles, configure custom roles, and control which page each role lands on after login.

## Navigation

- **Module:** Administration
- **Sidebar Section:** Admin → Manage Users
- **Route:** `/admin#manage-users`
- **Component:** `AdminPage` rendered inside `AdminHubPage`

## Purpose

Allows the business admin to build their team inside the ERP by adding staff accounts, assigning roles, and controlling access.

## Available Features

- **Add staff user** — Create a new ERP user with email and role
- **Edit user role** — Change an existing user's role
- **Remove user** — Delete a staff account
- **Assign custom roles** — Assign tenant-defined custom roles (created under Roles tab)
- **Set per-role landing page** — Configure which page a role sees first after login (overrides built-in defaults)
- **Custom Roles** — Create and name custom role definitions based on built-in role templates

## Built-In Roles

| Role | Description |
|---|---|
| `admin` | Full access to all modules |
| `analyst` | Read-mostly access; no user management or admin tools |
| `sales` | Worklist only; no billing, inventory, or reports |
| `shopkeeper` | KrishiDukan basic plan — B2C billing, online orders, inventory |
| `retailer` | Read-only portal for shops buying from this tenant |
| `manufacturer` | Settings access only |
| `customer` | Settings access only |

Custom roles can be created with any name and use a built-in role as the starting permission template.

## How to Use

**Add a new user:**
1. Go to `/admin#manage-users`
2. Click **Add User** button
3. Enter name, email, and select role
4. Save — the user receives an invite email

**Change a user's role:**
1. Find the user in the list
2. Click the edit (pencil) icon
3. Select new role from dropdown
4. Save

**Set a landing page for a role:**
1. In the per-role landing page section, select the role
2. Enter or select the route the role should land on after login (e.g. `/worklist`)
3. Save — overrides the built-in default for that role

## Permissions

- **Requires:** `admin` role
- **App Screen:** `admin`
- Plan gate: `admin` screen must be in subscription plan

## Business Rules

- The `admin` role cannot be assigned as a custom role — it is always the owner/super-role.
- A user can only belong to one role at a time.
- Removing a user from this list does not delete their Firebase Auth account; it removes their ERP access.
- Per-role landing pages override built-in defaults only if explicitly set; otherwise the system default applies.

## Related Pages

- [Feature Permissions](admin-hub-permissions.md) — control fine-grained access per role
- [Admin Hub](admin-hub.md) — parent section
- [Settings](../../settings/settings.md)

## Troubleshooting

- **User can't see a module after being added:** Check their role's screen permissions in [Feature Permissions](admin-hub-permissions.md) and ensure the subscription plan includes that screen.
- **User logs in and sees wrong page:** Check per-role landing page configuration in this section.

## Source References

- `src/pages/AdminPage.tsx`
- `src/pages/AdminHubPage.tsx`
- `src/contexts/AuthContext.tsx` — `BuiltInRole`, `CustomRole`, `defaultPermissions`
