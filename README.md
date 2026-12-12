# GrocerySage

GrocerySage is a full-stack TypeScript grocery planning app built with Next.js App Router, Tailwind CSS, and Supabase (PostgreSQL, Auth, Row-Level Security, and Realtime).

## Features

- **Accounts & Households:** Email/password authentication via Supabase Auth. New signups automatically provision a profile, personal household, and starter shopping list.
- **Row-Level Security:** Every table is protected by Postgres RLS policies scoped to household membership.
- **Store Memberships:** Save and manage Walmart, Target, Kroger, Costco, and other store membership cards per household.
- **Live Shopping Lists:** Add, check off, and remove grocery items with quantities, preferred stores, and live updates via Supabase Realtime.
- **Deals, Meal Plans & Recipes:** Match sample deals to unchecked shopping list items and explore weekly meal plans and recipes (ready to swap for live providers in `src/lib/data/suggestions.ts`).

## Architecture

- **Frontend & API:** Single Next.js 15 App Router application at the repo root (`src/app/`).
- **Database & Auth:** Supabase PostgreSQL with `@supabase/ssr` cookie-based sessions (`src/lib/supabase/`).
- **Data Access Layer:** Provider queries are encapsulated in `src/lib/repositories/` so domain logic stays decoupled from Supabase SDK details.
- **Schema Migrations:** Version-controlled SQL migrations live in `supabase/migrations/`.

### Core Schema

- `public.profiles`
- `public.households`
- `public.household_members`
- `public.memberships`
- `public.shopping_lists`
- `public.shopping_list_items`

## Requirements

- Node.js 20 or newer and npm.
- A Supabase project with the SQL migrations in `supabase/migrations/` applied.

## Setup

1. Copy `.env.example` to `.env.local` and set your Supabase credentials:

   ```sh
   cp .env.example .env.local
   ```

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
   ```

2. Install dependencies:

   ```sh
   npm install
   ```

3. Start the development server:

   ```sh
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## API Routes

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| GET, POST | `/api/memberships` | Required | List or add household memberships |
| DELETE | `/api/memberships/[id]` | Required | Remove a membership |
| GET, POST | `/api/shopping-list` | Required | List or add shopping list items |
| PATCH, DELETE | `/api/shopping-list/[id]` | Required | Update or remove a shopping item |
| GET | `/api/deals` | Required | Match sample deals to unchecked list items |
| POST | `/api/meal-plan` | Public | Generate a starter weekly meal plan |
| GET | `/api/recipes` | Public | List starter recipes or filter by meal names |
| GET | `/api/health` | Public | Check API availability |

## Build & Lint

```sh
npm run lint
npm run build
```
