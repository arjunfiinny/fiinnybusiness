---
title: Loyalty and Memberships
module: Billing
page: Loyalty and Memberships
document_type: page_guide
route: /loyalty
roles:
  - admin
  - analyst
keywords:
  - loyalty
  - points
  - rewards
  - membership
  - tier
  - redeem
  - earn
  - customer loyalty
related_pages:
  - POS Billing
  - Customer Profiles
version: 1
---

# Loyalty and Memberships

## Overview

The Loyalty and Memberships page manages the customer loyalty program. Admins can configure how points are earned, set redemption rules, and define membership tiers (Silver, Gold, Platinum, etc.). Customers earn points on POS purchases and can redeem them for discounts.

## Navigation

- **Module:** Billing
- **Sidebar Section:** Main -> Loyalty & Memberships
- **Route:** `/loyalty`
- **Module gate**: Requires the `loyalty` module to be enabled

## Purpose

Build customer loyalty by rewarding repeat purchases. Configure the loyalty program settings and view customer point balances.

## Available Features

### Loyalty Configuration

| Setting | Description |
|---|---|
| Points per Rupee | How many points earned per INR spent (default: 1) |
| Points Value | Rupee value of 1 point when redeeming (default: 0.25) |
| Minimum Redeem Points | Minimum balance required to redeem (default: 100) |
| Enabled | Toggle the loyalty program on/off |

### Membership Tiers

Define tiers (e.g., Silver, Gold, Platinum):
- Tier name
- Minimum points threshold
- Points multiplier (e.g., Gold members earn 2x points)

Default tiers: Silver (0 points, 1x), Gold (500 points, 1.5x), Platinum (2000 points, 2x).

Tiers are determined by the customer's current points balance.

### Customer Points Dashboard

View all customers with loyalty data:
- Customer name, phone
- Current points balance
- Total spend
- Total points earned / redeemed
- Current tier

### Search

Search customers by name or phone.

## How Points Work (POS Integration)

At POS checkout:
1. Points earned = (bill amount) x (pointsPerRupee) x (tier multiplier).
2. If customer has >= minRedeemPoints, they can choose to redeem points.
3. Redemption discount = (points redeemed) x (pointsValue).
4. Points are stored in `tenants/{tenantId}/loyalty/{phone}`.

## Permissions

- **Roles**: admin, analyst
- **App Screen**: `loyalty`
- **Module gate**: `hasModule('loyalty')` must be true (loyalty module purchased)
- Wrapped in `ModuleGate` component: users without the module see an upgrade prompt

## Business Rules

- Loyalty config is in `tenants/{tenantId}/settings/loyaltyConfig`.
- Customer loyalty data is in `tenants/{tenantId}/loyalty/{phone}`.
- Tier is computed at display time by sorting tiers by minPoints descending.
- POS only activates loyalty if `isLoyaltyActive()` returns true (module enabled AND config.enabled != false).

## Related Pages

- POS Billing (`/pos`) - where points are earned and redeemed
- Customer Profiles (`/customers`)

## Source References
- src/pages/LoyaltyPage.tsx
- src/pages/POSPage.tsx (loyalty integration)
