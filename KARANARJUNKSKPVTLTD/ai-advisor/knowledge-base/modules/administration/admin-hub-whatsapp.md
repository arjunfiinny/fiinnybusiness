---
title: Admin Hub — WhatsApp Templates
module: Administration
page: Admin Hub
document_type: page_guide
route: /admin
roles:
  - admin
keywords:
  - whatsapp templates
  - whatsapp marketing
  - offer campaign
  - whatsapp notification
  - wa templates
  - promotional message
related_pages:
  - Payment Reminders
  - Admin Hub
version: 1
---

# Admin Hub — WhatsApp Templates

## Overview

The WhatsApp Templates section allows admins to manage WhatsApp message templates used for marketing campaigns and payment reminders. Templates are pre-approved message formats sent to customers via WhatsApp Business API.

## Navigation

- **Module:** Administration
- **Route:** `/admin/whatsapp/templates` or as a tab within the Admin area (Needs verification — exact hash/route may vary)
- **Component:** Part of the Admin area WhatsApp management

## Purpose

Enables the business to send branded WhatsApp messages to retailers and customers — including promotional offers, payment reminders, and announcements.

## Available Features

- **View templates** — List of available WhatsApp message templates
- **Marketing Offer Flow** — Send promotional offer messages to selected contacts
  - Two marketing offer templates are available (free and paid Navratri/seasonal templates)
  - Sent synchronously via `/api/wa/offer-campaign` backend endpoint
  - Sent messages are logged to `waNotifications` collection
- **Template status** — Templates may be pending approval from WhatsApp Business API

## Important Business Rules

- WhatsApp templates must be pre-approved by Meta/WhatsApp before they can be used
- Marketing messages can only be sent to customers who have opted in
- Sent messages are recorded in the `waNotifications` Firestore collection for history
- Payment reminder WhatsApp messages (from Payment Reminders page) are separate from this section

## Permissions

- **Requires:** `admin` role
- **App Screen:** `admin`

## Related Pages

- [Payment Reminders](../worklist/payment-reminders.md) — sends individual WhatsApp reminders for outstanding dues
- [Admin Hub](admin-hub.md) — parent section

## Troubleshooting

- **Template not sending:** The WhatsApp Business API template may require approval first. Check template status.
- **Message not received:** Verify the recipient's phone number is correct and they have not blocked the sender.

## Source References

- `src/pages/AdminHubPage.tsx`
- `functions/src/whatsappReceipts.ts` — WhatsApp delivery Cloud Function
