# CUSTOMIZATION.md — Como adaptar esta base para um novo produto

> Fluxo sugerido: (1) copie/renomeie o repositório → (2) siga este guia de cima
> para baixo → (3) rode `npm run lint`, `npm run build` e `npx convex dev --once`.

## 1. Constantes de produto

`frontend/src/config/constants.js`

| Constante | O que controla |
|-----------|----------------|
| `SITE_NAME` | Nome exibido em contextos de UI |
| `CURRENCY` | Símbolo de moeda nos preços |
| `TAX_RATE` | Imposto aplicado no checkout (0.08 = 8%) |
| `FREE_SHIPPING_THRESHOLD` | Limite de frete grátis (ou `null`) |

## 2. Marca e identidade (placeholders marcados com `CUSTOMIZE`)

- **Wordmark / logo** → `src/components/layout/Navbar.jsx` (caixa "A" + "YOURSTORE") e `src/components/layout/Footer.jsx`.
- **Favicon** → `frontend/public/favicon.svg` (substitua o arquivo).
- **SEO / meta tags** → `frontend/index.html` (title, description, keywords, OG/Twitter).
- **Hero (home)** → `src/pages/Home.jsx` (headlines "YOUR / STORY", tagline, marquee, features, newsletter).
- **Páginas institucionais** → `About.jsx`, `ContactUs.jsx` (endereço/telefone/e-mail fictícios), `Journal.jsx` (posts demo), `Terms.jsx`, `Privacy.jsx`, `ShippingReturns.jsx`, `Sizeguide.jsx`, `FabricCare.jsx` (renomeado conceitualmente para "Product Care").
- A identidade visual (dark/editorial) é **intencionalmente preservada** — é engenharia reutilizável. Altere quando criar a marca do novo produto.

## 3. Catálogo

- Catálogo de demonstração (camisas personalizadas): rode a mutação **`seed:seedDemoProducts`** no dashboard do Convex (ou `npx convex run seed:seedDemoProducts`) — ela substitui o catálogo atual por 10 modelos de camisa com fotos únicas (use apenas em dev/staging).
- Crie/edite/exclua produtos pelo painel admin (`/admin/dashboard`) — as categorias padrão do seed são `Clássica`, `Estampada`, `Oversized`, `Vintage`, `Premium`, `Esportiva` (sincronizadas com `ProductFilters.jsx`).
- Filtros de preço da vitrine → `src/components/products/ProductFilters.jsx` (faixas em unidades da moeda configurada).

## 4. Banco Convex

- Para **adicionar campos** a uma tabela: edite `convex/schema.ts`, rode `npx convex dev --once` (aplica o schema e regenera tipos), depois atualize as referências no frontend.
- Para **novas tabelas** (ex.: "agendamentos" para uma clínica): crie a tabela no schema + um módulo em `convex/` (ex.: `appointments.ts`) com queries/mutations, e consuma com `useQuery`/`useMutation` na UI.
- Enums de status de pedido vivem em `convex/schema.ts` e `convex/orders.ts`.

## 5. Rotas

- Rotas da SPA → `src/App.jsx`. Adicione páginas em `src/pages/`.
- A rota de "Produto" `/product/:id` e o fluxo carrinho→checkout→pedidos são genéricos e funcionam para qualquer produto.

## 6. Texto e idioma

- A UI está em inglês. Para outro idioma, edite os arquivos de página (não há i18n — adicione uma lib só se necessário).

## 7. Configuração de ambiente

| Variável | Onde | Obrigatória |
|----------|------|-------------|
| `VITE_CONVEX_URL` | `frontend/.env.local` (gerada por `convex dev`) | Sim (produção e dev) |

Segredos (API keys de pagamento, e-mail, etc.) nunca vão para o código: use as **API Keys** do Freebuff ou variáveis de ambiente do deploy, e leia no backend via `process.env` em actions Convex (`"use node"`).
