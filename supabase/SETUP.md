# NovaCart — Supabase Setup & Migration Guide

## 1. Create a Supabase Project
1. Sign in at [supabase.com](https://supabase.com) and create a new PostgreSQL project (recommended region: `ap-south-1` Mumbai for lowest latency across India).
2. Copy **Project URL** and **anon public key** from **Project Settings → API**.

## 2. Configure Environment Variables
Create `/home/rakshitap866/nova/.env` from `.env.example`:

```env
VITE_SUPABASE_URL="https://<your-project-ref>.supabase.co"
VITE_SUPABASE_ANON_KEY="<your-anon-public-key>"
VITE_APP_URL="http://localhost:3000"
```

> **Security:** Never place `SUPABASE_SERVICE_ROLE_KEY` or `RAZORPAY_KEY_SECRET` in `.env` with a `VITE_` prefix or in frontend code.

## 3. Run Database Migrations & Seed Data
In the Supabase SQL Editor (or via Supabase CLI `supabase db push`), execute in order:

1. `supabase/migrations/20261225000001_initial_schema.sql` — Creates all 14 relational tables, indexes, constraints, and `auth.users` profile trigger.
2. `supabase/migrations/20261225000002_rls_and_storage.sql` — Enables RLS on all 14 tables, adds role-escalation guard, and creates the `product-images` Storage bucket with admin-only write policies.
3. `supabase/migrations/20261225000003_functions.sql` — Installs rating recalculation trigger, verified-purchase check, `validate_coupon_code`, atomic `create_validated_order`, `cancel_customer_order`, `request_order_return`, and `get_admin_analytics` RPCs.
4. `supabase/seed.sql` — Inserts 4 categories, 24 INR-priced products, product images, variants, and 4 coupons (`NOVACART10`, `WELCOME500`, `FESTIVE15`, `OFFICE1000`).

## 4. Existing SQLite Data Migration Notes
A read-only snapshot was exported to `supabase/migration_export.json` without modifying `backend/db.sqlite3`:
- `users`: 3 accounts (`rakshitap866@gmail.com` admin, `rrrr@gmail.com`, `aditi@gmail.com`)
- `products`, `categories`, `orders`, `order_items`, `reviews`, `addresses`, `coupons`: **0 records** (catalog was unseeded in SQLite).

Because Supabase Auth (GoTrue) manages password hashes securely, do not import raw Django PBKDF2 password hashes. Have those 3 users sign up (or invite them from **Supabase Dashboard → Authentication → Users**), then promote the admin account via SQL Editor:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'rakshitap866@gmail.com';
```

## 5. Enable Razorpay Online Payments (Optional)
Online payment methods (`upi`, `card`, `netbanking`) remain marked `pending_integration` until Razorpay secrets are configured:

```bash
supabase secrets set RAZORPAY_KEY_ID="rzp_test_xxxxxxxx"
supabase secrets set RAZORPAY_KEY_SECRET="your_razorpay_secret"
supabase functions deploy create-razorpay-order
supabase functions deploy verify-razorpay-payment
```

## 6. Run the Frontend Locally
Once Supabase `.env` values are saved, run Vite directly without needing Django:

```bash
npx vite --port 3000
```

(After verifying everything works end-to-end against your live Supabase project, Django files under `backend/` can be removed and `package.json` `"dev"` updated to `"vite"`.)
