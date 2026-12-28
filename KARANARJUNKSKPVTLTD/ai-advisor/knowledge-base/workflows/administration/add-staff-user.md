---
title: Workflow - Add a Staff User
module: Workflows
page: Add Staff User
document_type: workflow
route: /admin#manage-users
roles:
  - admin
keywords:
  - add user
  - staff
  - team member
  - invite user
  - role assignment
  - manage users
related_pages:
  - Admin Hub
  - Roles
  - Feature Permissions
version: 1
---

# Workflow: Add a Staff User

## Purpose

Add a new team member (staff, analyst, salesperson, or shopkeeper) to the ERP.

## Prerequisites

- Role: admin ONLY
- Plan: `admin` screen must be in subscription

## Starting Page

`/admin#manage-users`

## Steps

1. **Open Admin Hub**
   Navigate to Administration -> Admin -> Manage Users tab.

2. **Click "Add User" or "Invite Member"**
   Opens the user creation form.

3. **Fill User Details**
   - **Name**
   - **Email** (the user will sign in with this email)
   - **Phone** (optional, for phone OTP users)
   - **Role**: Select from admin, analyst, shopkeeper, sales, or any custom roles

4. **Set Initial Password**
   The admin sets an initial password. The user will be prompted to change it on first login.

5. **Save**
   The user is created in Firebase Auth and their `users/{uid}` document is created with the role and tenantId.

6. **Assign Districts/Retailers (For Sales Role)**
   For sales reps, optionally configure:
   - Assigned Districts: which geographic districts this rep covers
   - Assigned Retailers: specific retailers assigned to this rep

## Expected Outcome

- New user can log in with their email/password.
- They see only the screens and features permitted for their role.
- Their user document is created in Firestore with `tenantId` and `role`.

## Related Workflows

- Configuring feature permissions for the user's role
- Setting a custom landing page for the user's role
