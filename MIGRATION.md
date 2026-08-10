# MIGRATION.md — Do clone original para a base Convex

Este documento registra a migração executada sobre o clone original
(`Camiseta_clin` / "T-Shirt Store") até o estado atual de **base neutra**.

## O que era o projeto original

- Monorepo `backend/` (Node.js + Express 5 + MongoDB/Mongoose) + `frontend/` (React + Vite).
- Auth com JWT (`jsonwebtoken` + `bcryptjs`), deploy Vercel serverless (`server.js` sem listen).
- Identidade de negócio: marca "TShirtStore", autor (Sahil Jadhav), cidade (Pune/India),
  moeda INR (₹), tamanhos de roupa, conteúdo de moda, imagens e vídeo de marca.

## Decisão de arquitetura

Por diretriz do projeto ("Convex é a infraestrutura oficial de backend/banco"),
o backend Express + MongoDB foi **substituído por Convex** — queries/mutations +
schema em `frontend/convex/`. O frontend passou a falar com o Convex via `convex/react`
(sem camada HTTP própria).

## Mapeamento API antiga → Convex

| API antiga (Express)                      | Convex (agora)                          |
|-------------------------------------------|-----------------------------------------|
| `POST /api/auth/register`                 | `auth:register`                         |
| `POST /api/auth/login`                    | `auth:login`                            |
| `POST /api/admin/auth/login`              | `auth:adminLogin` (verifica role)       |
| `GET /api/auth/verify`                    | `auth:getSession`                       |
| `POST /api/auth/logout` (inexistente)     | `auth:logout`                           |
| `GET/POST /api/products` (lista + cria)   | `products:list` / `products:create`*   |
| `GET /api/products/:id`                   | `products:get`                          |
| `PUT/DELETE /api/products/:id`            | `products:update`* / `products:remove`* |
| `GET/POST /api/cart` …                    | `cart:get/add/update/remove/clear`     |
| `POST /api/orders`                        | `orders:create`                         |
| `GET /api/orders/my-orders`               | `orders:listMy`                         |
| `GET /api/orders` (admin)                 | `orders:listAll`*                       |
| `PUT /api/orders/:id/status` (admin)      | `orders:updateStatus`*                  |
| `POST /api/admin/auth/setup-admin`        | `seed:createInitialAdmin` (sem credencial fixa!) |
| `GET /api/admin/dashboard`                | `admin:dashboardStats`*                 |
| `GET /api/user/profile`, `POST /api/user/profile` | `users:me` / `users:updateProfile` |
| `GET /api/admin/users`, `PUT …/role`      | `users:listUsers`* / `users:updateRole`* |

`*` protegida por role `admin` no servidor.

## O que foi removido

- **`backend/` inteiro** (Express, Mongoose, JWT, bcrypt, Cloudinary, Multer, dotenv, `vercel.json`).
- Frontend: `config/axios.js`, `DebugAuth.jsx`, `PageLoader.jsx`, `CurvedLoop.*`,
  dependências sem uso (`axios`, `three`, `ogl`, `postprocessing`), `public/hero.mp4`,
  `public/T.png`, `public/vite.svg`, `vercel.json`.
- **Identidade/comércio do negócio anterior**: textos de marca, hero da home,
  páginas institucionais, posts do blog, e-mail/telefone/endereço reais, mapa embutido,
  moeda INR, credenciais demo expostas (`admin@gmail.com` / `admin123`).

## O que mudou no frontend

- `main.jsx`: agora monta `ConvexProvider` (lê `VITE_CONVEX_URL`).
- `AuthContext`/`CartContext`: Convex em vez de axios; token de sessão em `localStorage`.
- Páginas de dados (Home, Products, ProductDetail, Checkout, Orders, UserProfile, Admin*):
  `useQuery`/`useMutation` no lugar de chamadas HTTP.
- Novas páginas/rotas: nenhuma rota removida; `/fabric-care` → `/care` ("Product Care").
- Constantes centralizadas em `src/config/constants.js` (moeda, imposto, nome).

## Ambiente e deploy

- `VITE_CONVEX_URL` é gerada em `frontend/.env.local` por `convex dev` (arquivo git-ignored).
- Frontend: `npm run build` → `dist/` (Vercel/Freebuff hosting).
- Convex: `npx convex deploy` para produção; roda `seed:createInitialAdmin` antes do primeiro uso.
- `npm audit fix` aplicado (0 vulnerabilidades restantes).

## Bloqueio / pendência conhecida

- O dev local do Convex usa um **deployment local** (`http://127.0.0.1:3210`) sem conta vinculada.
  Para ambientes persistentes/preview compartilhado, vincule o projeto com
  `npx convex login && npx convex init` (ou injete `CONVEX_URL`/`VITE_CONVEX_URL` do deployment
  oficial) e rode `npx convex deploy`. Isso não impede o desenvolvimento local.
