---
title: Financare
order: 1
published: true
featured: true
cover: /media/financare.webp
description: Personal money manager for tracking your finance
year: 2026
client: Personal Development
role: Fullstack
tags:
  - React Native
  - Express Js
  - Svelte
liveUrl: https://financareapp.vercel.app/
repoUrl: https://github.com/primustdie/financare
---
## Overview

Financare is a personal money manager I designed and built end to end. It tracks accounts, records income, expenses and transfers, and plans recurring or one-time payments with reminders before they are due. It ships as a mobile app for iOS and Android and as a web app, both running on the same API.

## The challenge

**\[Why you built it: e.g. what was missing in the finance apps you tried before.\]**

- Keep bank accounts, e-wallets and cash in one place
- Never miss a recurring payment
- Give the same experience on a phone and in the browser

![](/media/screenshot-2026-12-17-at-12-00-46.png)

## Approach

### One API, two apps

The product lives in one repository: a REST API built with **Bun, Express 5, Drizzle ORM and PostgreSQL**, a mobile app built with **Expo and React Native**, and a **SvelteKit** web app that mirrors the mobile app screen for screen.

> 💡 Balances are never stored. They are always computed from transactions (initial balance, plus income, minus expenses, plus or minus transfers), so they can never drift out of sync.

### Docs before code

Before building, I wrote the product documents in the repository: user flows, API endpoints, the data model (ERD) and the design.

## Key features

### Accounts and transactions

Bank, e-wallet and cash accounts, archived instead of deleted. Transactions support categories, tags, location, notes, item lines, up to 5 receipt photos and templates. Deleted transactions stay in the trash for 30 days.

### Plans and reminders

Recurring plans (optionally recorded automatically) and one-time plans, with reminders on the due day or 1, 3 or 7 days before, respecting each user’s reminder time and quiet hours.

### Statistics

A summary of any period compared with the previous one, spending by category, and a monthly income and expense trend.

**\[Screenshot: statistics screen\]**

## Outcome

Financare is in active development. **\[Current status: what is live today and what comes next.\]**

- **\[A result or number, e.g. how long you have used it to track your own money\]**