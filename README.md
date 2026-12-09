# GrocerySage

GrocerySage is a TypeScript full-stack grocery planning app. The Next.js app lives in `frontend/`; the Express API and MongoDB models live in `backend/`. There is no authentication yet, so data is shared by this local app instance. Keep it private until user accounts and access controls are implemented.

## Features

- Save Walmart, Target, Kroger, Costco, and other store memberships.
- Build a MongoDB-backed shopping list with item suggestions, quantities, and stores.
- Match list items against illustrative mock deals.
- Generate a starter weekly dinner plan and view matching mock recipes.

## Requirements

- Node.js 20 or newer and npm.
- A MongoDB Atlas cluster (the free tier is sufficient).

## Setup

1. In `backend/`, copy `.env.example` to `.env` and set `MONGODB_URI` to your Atlas connection string. In Atlas, allow the development machine's IP and create a database user with access to the GrocerySage database.
2. From the project root, install dependencies:

   ```sh
   npm install
   ```

3. Start both services:

   ```sh
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000). The API listens on [http://localhost:4000](http://localhost:4000).

The frontend defaults to `http://localhost:4000` for its API URL. To change it, set `NEXT_PUBLIC_API_URL` using `frontend/.env.example`. The backend uses `CLIENT_ORIGIN` to configure CORS.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET, POST | `/api/memberships` | List memberships and save a membership |
| GET, POST | `/api/shopping-list` | List items and add a shopping item |
| PATCH, DELETE | `/api/shopping-list/:id` | Update or remove a shopping item |
| GET | `/api/deals` | Return sample deals matched to unchecked list items |
| POST | `/api/meal-plan` | Generate the sample weekly meal plan |
| GET | `/api/recipes` | Return recipes that pair with the sample meal plan |
| GET | `/api/health` | Check API availability |

Deals, meal plans, and recipes are intentionally mock data. Replace the focused datasets in `backend/src/data/suggestions.ts` with provider integrations as needed.

## Build

```sh
npm run build
```

No authentication or per-user data isolation is included. Add authentication and authorization before deploying this app for multiple users.
