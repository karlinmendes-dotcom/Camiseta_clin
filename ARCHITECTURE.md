# ARCHITECTURE.md

## Overview

```
GitHub ──▶ Freebuff (dev) ──▶ React/Vite app ──▶ Convex (backend + DB)
                                  │
                                  └─▶ Vercel / Freebuff hosting (static dist/)
```

The frontend is a static React SPA. All data access goes through the Convex client
(`convex/react`). There is **no custom HTTP API server** — the old Express/MongoDB
backend was fully replaced by Convex functions.

## Frontend structure (`frontend/src/`)

```
src/
├── main.jsx                  # Entry — ConvexProvider + ConvexReactClient
├── App.jsx                   # Router + AuthProvider + CartProvider + layout
├── config/
│   └── constants.js          # SITE_NAME, CURRENCY, TAX_RATE (customization point)
├── context/
│   ├── AuthContext.jsx       # login/register/logout + session verification
│   └── CartContext.jsx       # server cart (signed-in) + localStorage cart (guest)
├── pages/
│   ├── Home.jsx              # hero + latest arrivals (products.featured)
│   ├── Products.jsx          # catalog list w/ filter, sort, search, pagination
│   ├── ProductDetail.jsx     # single product + related
│   ├── Cart.jsx / Checkout.jsx / Orders.jsx / UserProfile.jsx
│   ├── auth/Login.jsx, auth/Register.jsx
│   └── admin/AdminLogin.jsx, admin/AdminDashboard.jsx
└── components/
    ├── layout/               # Navbar, Footer, static pages (Privacy, Terms, …)
    └── products/             # ProductCard, ProductGrid, ProductFilters
```

## Convex backend (`frontend/convex/`)

### Schema (`schema.ts`) — tables

| Table      | Purpose                                             | Key indexes            |
|------------|-----------------------------------------------------|------------------------|
| `users`    | Accounts: name, email, passwordHash, role, profile, embedded `cart[]` | `by_email`, `by_role` |
| `sessions` | Opaque auth tokens with 30-day TTL                  | `by_token`, `by_user`  |
| `products` | Catalog: name, description, price, image, sizes, colors, category, stock | `by_category`, `by_price`, search index |
| `orders`   | Order snapshot: items (product data copied at purchase), totals, shipping | `by_user`, `by_status` |

### Functions

| Module    | Queries                                     | Mutations                                            |
|-----------|---------------------------------------------|------------------------------------------------------|
| `auth.ts` | `getSession`                                | `register`, `login`, `adminLogin`, `logout`          |
| `products.ts` | `list` (page/filter/sort/search), `get`, `featured` | `create`*, `update`*, `remove`*               |
| `cart.ts` | `get`                                       | `add`, `update`, `remove`, `clear`                   |
| `orders.ts` | `listMy`, `listAll`*                       | `create`, `updateStatus`*                            |
| `users.ts` | `me`, `listUsers`*                          | `updateProfile`, `updateRole`*                       |
| `admin.ts` | `dashboardStats`*                           |                                                     |
| `seed.ts` |                                             | `createInitialAdmin`, `seedDemoProducts`             |

`*` = admin-only (checks `role === "admin"` server-side via `session.requireAdmin`).

### Auth flow

1. `register`/`login` hash the password with **PBKDF2 (SHA-256, 100k iterations, per-user salt)** using Web Crypto, insert a `sessions` row with a random token, and return `{ token, user }`.
2. The frontend stores the token in `localStorage` and passes it as an argument to protected queries/mutations.
3. `getSession` verifies the token on app load (and clears it if invalid/expired).
4. All admin functions re-verify `role === "admin"` server-side — the UI check is not a security boundary.

> **Hardening path:** for OAuth / magic links / password reset, adopt **Convex Auth (better-auth)** and replace the token argument with `ctx.auth`. Everything else stays the same.

### Data notes

- Passwords are never returned to the client (`publicUser` strips `passwordHash`).
- Orders snapshot product name/image/price at purchase time so history is stable.
- `_generated/` is produced by `npx convex dev --once` — never edit it by hand.

## Convex commands

```bash
cd frontend
npx convex dev --once      # typecheck + push to local dev deployment + codegen
npx convex dashboard       # open dashboard (run seeds here)
npx convex deploy          # push to the production deployment
```

## Deployment

- The static site is built with `npm run build` (output: `frontend/dist/`) and hosted on Vercel/Freebuff hosting.
- Convex is deployed separately via `convex deploy` (or the Convex dashboard) against the **same project** whose URL is in `VITE_CONVEX_URL`.
- `frontend/.env.local` is git-ignored: every environment provides its own `VITE_CONVEX_URL`.
