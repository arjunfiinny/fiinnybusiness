---
title: Field Sales
module: Sales
page: Field Sales
document_type: page_guide
route: /field-sales
roles:
  - sales
keywords:
  - field sales
  - sales rep
  - attendance
  - visit
  - lead
  - gps
  - check-in
  - expense claim
  - sales targets
related_pages:
  - Sales Targets
  - Sales Team
  - Worklist
version: 1
---

# Field Sales

## Overview

Field Sales is the mobile workspace for sales representatives. Sales reps use it to track their daily visits, log customer interactions, manage leads, record attendance (GPS check-in/out), and submit expense claims.

## Navigation

- **Module:** Sales
- **Sidebar Section:** My Workspace -> Field Sales (sales role only)
- **Route:** `/field-sales`
- **Plan gate**: Requires the `fieldSales` feature group to be enabled in the subscription plan

## Purpose

Enable field salespeople to log their daily work from their mobile device: start/end the day with GPS, record customer visits, manage leads, track attendance, and claim expenses.

## Available Tabs

| Tab | Description |
|---|---|
| Today | Today's session - start/end day, GPS tracking |
| Leads | Manage sales leads |
| Attendance | View attendance history |
| Expenses | Submit and view expense claims |
| History | Past 30 days of activity |

## Today Tab

### Start/End Day

- **Start Day**: Records GPS location, begins the day session in `fieldSalesSessions`.
- **End Day**: Records end location and time.
- GPS location is tracked every 15 minutes while the day is active.

### Log Visit

Record a customer visit:
- Customer selection (from assigned retailers)
- Visit purpose (categories: delivery, collection, complaint, demo, etc.)
- Notes / outcome

### Quick Stats

Today's visit count, collection amount, distance traveled.

## Leads Tab

Manage sales leads:
- Add new lead: lead name, contact, party type, status
- Update lead status (New, Contacted, Interested, Converted, Lost)
- View all active leads

## Attendance Tab

View attendance records with:
- Date, check-in time, check-out time
- Attendance status (Present, Absent, Half Day, etc.)

## Expenses Tab

Submit expense claims:
- Category (from EXPENSE_CATEGORIES)
- Amount
- Date
- Description / receipt
- Claims are stored in `fieldSalesExpenses`

## History Tab

Past 30 days of sessions, visits, and activity.

## Permissions

- **Roles**: sales ONLY
- Sales managers (admin/analyst) see the team overview at `/sales-team`
- Plan gate: `fieldSales` feature group must be allowed

## Business Rules

- Each sales rep can only see their own data (enforced by Firestore rules).
- Day sessions are tracked in `tenants/{tenantId}/fieldSalesSessions/{uid}`.
- GPS tracking runs at 15-minute intervals (`TRACK_INTERVAL_MS = 15 * 60 * 1000`).
- A forgotten un-ended session is automatically closed by `closeForgottenDay()`.

## Related Pages

- Sales Targets (`/sales-targets`) - sales rep's own target view
- Sales Team (`/sales-team`) - manager's view of all reps
- Worklist (`/worklist`) - order management (if worklist permission granted to sales)

## Source References
- src/pages/FieldSalesPage.tsx
- src/services/fieldSalesService.ts
