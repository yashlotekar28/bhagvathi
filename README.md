# Bhagvathi — Bilingual Multi-Subadmin Storefront

A clean, modern Indian farm-fresh storefront for **Bhagvathi** (A2 desi cow ghee, farm-fresh country eggs, organic haldi, wood-pressed oils, raw honey & daily essentials) with full **English + Hindi (हिंदी)** language switching and a **Main Admin → Subadmin Link** architecture.

## Key Features
- **One Master Catalog, Many Partner Links**: Main Admin manages all products, pack sizes, prices, stock, and photos in one place (`/admin/products`). Changes reflect instantly on the primary website (`/`) and every subadmin link (`/s/:slug`).
- **Simple Cart + WhatsApp Order Messaging**: No order tracking or complicated customer accounts. Customers add items to cart, enter delivery details, and send their pre-filled order message straight to WhatsApp (`wa.me`). Orders from `/` go to Main Admin; orders from `/s/:slug` go to that subadmin's WhatsApp and account.
- **Strict Subadmin Isolation**: Each subadmin logs into `/subadmin` and sees **only their own orders and customers**. No subadmin can view another subadmin's data (enforced in both UI and PostgreSQL Row Level Security).
- **Main Admin Sales Breakdown**: Main Admin (`/admin`) sees total sales, direct store sales, and a per-subadmin breakdown of orders, customers, and revenue.
- **Full Bilingual UI (English & हिंदी)**: Instant language switch across the storefront, checkout, WhatsApp order message, Main Admin portal, and Subadmin portal.
- **Works Out of the Box**: Includes an interactive **Local Demo Mode** (`localStorage`) when Supabase keys are not set, and switches automatically to **Supabase + PostgreSQL RLS** when `.env` is configured.

## Local Development
```bash
npm install
npm run dev
```

### Demo Accounts (Local Demo Mode only)
- **Main Admin**: `admin@bhagvathi.in` / `admin123`
- **Subadmin (Rahul `/s/rahul`)**: `rahul@bhagvathi.in` / `rahul123`
- **Subadmin (Priya `/s/priya`)**: `priya@bhagvathi.in` / `priya123`

## Production Backend Setup (Supabase)
1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/001_initial_schema.sql` and `supabase/migrations/002_seed_products.sql` in the SQL Editor.
3. Create your Main Admin user in Supabase Auth, then insert their row into `public.profiles` with `role = 'main_admin'`.
4. (Optional) Deploy `supabase/functions/create-subadmin` so Main Admin can create subadmin logins directly from `/admin/subadmins`.
5. Copy `.env.example` to `.env` and fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
