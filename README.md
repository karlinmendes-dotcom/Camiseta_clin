# Base Store — Reusable Full-Stack Template

A clean, business-neutral e-commerce foundation: **React 19 + Vite + Tailwind CSS 4** on the frontend and **Convex** (serverless database + backend) behind it. It ships with authentication, a product catalog, a shopping cart, checkout, order history, an admin console, and every piece of the original business identity stripped out — so you can adapt it to any product ("Nail Design", "Sushi", "Hambúrguer", "Car Sales", "Clinic Scheduling", …) without carrying over another business's leftovers.

## Stack

| Layer     | Technology                                        |
|-----------|---------------------------------------------------|
| Frontend  | React 19, Vite 7, Tailwind CSS 4, React Router 7  |
| Backend   | Convex (queries, mutations, schema)               |
| Auth      | Email + password (PBKDF2 hashed), session tokens  |
| Hosting   | Vercel / Freebuff static hosting (frontend)       |
| Infra     | GitHub (code), Freebuff (dev), Convex (data), Vercel (hosting) |

## Quickstart

```bash
cd frontend
npm install

# Runs the Convex backend (local, writes VITE_CONVEX_URL to .env.local and
# generates types) together with the Vite dev server
npm run dev          # http://localhost:5173
```

You can also run the same commands from the repo root (workspaces):
`npm install`, then `npm run dev` / `npm run build`.

Environment: the app reads `VITE_CONVEX_URL` from `frontend/.env.local` (created automatically by `convex dev`). See `CUSTOMIZATION.md` for other config values and `ARCHITECTURE.md` for how everything is wired.

## Useful scripts (in `frontend/`)

```bash
npm run dev        # Vite dev server
npm run build      # Production build -> dist/
npm run lint       # ESLint
npm run preview    # Preview the production build
```

## Deploying

- **Vercel**: a root [`vercel.json`](./vercel.json) already wires the monorepo — it runs
  `npm run build` (which builds `frontend/`) and serves the static output in
  `frontend/dist/` with SPA fallback. Set `VITE_CONVEX_URL` in the Vercel project env
  vars to point at your deployed Convex project (see `CUSTOMIZATION.md` for the full
  environment table).
- **Convex**: deploy the backend separately with `npx convex deploy` (from `frontend/`),
  then run `seed:createInitialAdmin` on first use.

## Demo mode (open access)

This is a **demo / portfolio site**: every area is accessible to anyone, without
logging in. When there is no session, protected functions fall back to a shared
demo user (admin role), so browsing, cart, checkout, orders, profile and the
admin console all work for visitors. Creating an account is optional — login
and registration remain available for those who want their own profile.

> To lock the site down later, remove the demo fallback in
> `frontend/convex/session.ts` (`requireUser`) and restore the throw.

## First-time setup (admin account)

There are no hardcoded default credentials. After starting Convex:

1. Open the Convex dashboard (`npx convex dashboard`) and run the **`seed:createInitialAdmin`** mutation with your own name/email/password.
2. (Optional) Run **`seed:seedDemoProducts`** to insert neutral placeholder products so the shop renders something.
3. Sign in at `/admin/login`.

## Documentation

| File                  | Purpose                                              |
|-----------------------|------------------------------------------------------|
| `PROJECT_RULES.md`    | Non-negotiable rules of this base                    |
| `ARCHITECTURE.md`     | How the app is organized (frontend + Convex)         |
| `CUSTOMIZATION.md`    | Where to change copy, branding, and behavior         |
| `MIGRATION.md`        | What was removed/migrated from the original project  |

## License

MIT.
