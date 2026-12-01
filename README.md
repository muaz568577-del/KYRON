# KYRON — AI Social Commerce Platform

**Bangla (Default) & English AI Operations Co-Pilot for Bangladeshi Home-Based Social Sellers**

KYRON turns messy WhatsApp, Messenger, Facebook comment, and Facebook Live chats into structured, tracked, delivered, and paid orders — while keeping the seller in complete control through 1-tap Approval Cards.

## Key Principles
- **No Login Wall (Demo Mode)**: Every route (`/`, `/app`, `/demo-user`, `/demo-admin`, `/admin`, `/data`, `/security`, `/architecture`, `/presentation`, `/pitchdeck`, `/audit`, `/docs`, `/prompt`) is publicly reachable with a Seller / Reseller / Admin Persona Switcher. `/security` documents production SMS OTP + RBAC + PostgreSQL Row-Level Security.
- **Bilingual by Default**: Bangla (default) + English toggle on every page, persisted in `localStorage`, rendered with Noto Sans Bengali and `৳` currency formatting.
- **Radical Honesty**: WhatsApp, Messenger, bKash, Nagad, Pathao, Steadfast, and RedX run through clearly labelled `SIMULATED` adapters with documented production interfaces.
- **Seeded, Not Empty**: 25 Bangladeshi products, 30 customers, 60 orders, 8 resellers (5/8/12% tiers), 3 live selling sessions, 40 Banglish/Bangla conversations, and a 20-message Parser Test Suite.
- **Responsible AI & Security**: Prompt-injection defense, suggest-only COD risk scoring (excluding religion, gender, ethnicity), KB-grounded Customer Care citations, and an append-only hash-chained Audit Log (`/audit`).

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```
