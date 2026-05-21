# InkFlow

Booking and deposit management for tattoo artists. Flat $29/month — zero platform fees on deposits.

## Stack

- **Next.js 15** — App Router, Server Components, Server Actions
- **Supabase** — PostgreSQL, Auth, Storage, RLS
- **Stripe Connect** — destination charges (deposits go direct to artist)
- **Stripe Billing** — subscription management
- **Resend** — transactional email + automated reminders
- **shadcn/ui + Tailwind v4** — UI components
- **Vercel** — hosting + cron jobs

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local` with your real values (see `.env.example` for all required keys).

### 3. Set up Supabase

1. Create a project at [app.supabase.com](https://app.supabase.com)
2. Copy your Project URL and API keys into `.env.local`
3. Run the migration in the Supabase SQL editor:

```sql
-- paste contents of supabase/migrations/001_initial_schema.sql
```

### 4. Set up Stripe

1. Create a Stripe account and enable Connect at [dashboard.stripe.com/connect](https://dashboard.stripe.com/connect)
2. Create two products in the Dashboard:
   - **Solo Pro** — $29/month recurring
   - **Studio** — $79/month recurring
3. Copy the price IDs into `.env.local`
4. Add a webhook endpoint pointing to `https://yourdomain.com/api/stripe/webhook` with these events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`

### 5. Set up Resend

1. Create an account at [resend.com](https://resend.com)
2. Add and verify your sending domain
3. Copy your API key into `.env.local`

### 6. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment (Vercel)

1. Push this repo to GitHub
2. Import the project at [vercel.com/new](https://vercel.com/new)
3. Add all environment variables from `.env.example` in the Vercel dashboard
4. Set `NEXT_PUBLIC_APP_URL` to your production domain
5. Deploy

The `vercel.json` cron is pre-configured to hit `/api/reminders` hourly to send appointment reminders.

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Login, signup, onboarding
│   ├── (dashboard)/     # Artist dashboard, calendar, clients
│   ├── (marketing)/     # Landing page + public booking pages (/[slug])
│   └── api/             # Stripe webhooks, appointments, reminders cron
├── components/ui/       # shadcn components
└── lib/
    ├── supabase/        # Client, server, server actions
    ├── stripe/          # Stripe client
    └── resend/          # Email templates
supabase/
└── migrations/          # SQL migrations (run manually in Supabase)
```

## Pricing

| Plan | Price | Limit |
|------|-------|-------|
| Free | $0 | 10 bookings/month |
| Solo Pro | $29/month | Unlimited |
| Studio | $79/month | Up to 5 artists |
