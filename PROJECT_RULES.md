# PROJECT_RULES.md — Regras da Base-Mãe

> Este repositório é uma **BASE REUTILIZÁVEL**, não um produto. As regras abaixo
> existem para que qualquer projeto futuro (Nail Design, Sushi, Carros, Clínica…)
> possa ser construído a partir desta base **sem carregar resíduos** de negócios
> anteriores.

## 1. Infraestrutura oficial (não substituir)

- **GitHub** → código e versionamento
- **Freebuff** → desenvolvimento e manutenção
- **Convex** → banco de dados e backend (queries/mutations/schema)
- **Vercel / Freebuff hosting** → deploy estático do frontend

Não migre para Firebase, Supabase, MongoDB, etc. Não adicione outro backend — use Convex.

## 2. O que é ESTRUTURAL (não alterar sem necessidade real)

- A stack: React + Vite + Tailwind + Convex.
- O layout da aplicação (nav, footer, rotas) e o padrão visual dark/editorial existente.
- O padrão de dados do Convex: tabelas `users`, `sessions`, `products`, `orders` (campos podem ser EXTENDIDOS, mas não remova relações sem atualizar todas as referências).
- O fluxo de autenticação (sessões) — não quebre queries/mutations funcionais.
- Os diretórios: `frontend/src/` (app) e `frontend/convex/` (backend).

## 3. O que pode ser ALTERADO livremente

- Textos, títulos, meta tags, SEO, copy de páginas estáticas.
- Marca: nome, logo, favicon, cores, imagens (marcados com `CUSTOMIZE` no código).
- Constantes de produto em `frontend/src/config/constants.js` (moeda, imposto, nome).
- Categorias, produtos, dados de demonstração (seeds).
- Campos adicionais em tabelas Convex (sempre com `convex dev --once` + atualização de referências).

## 4. O que NÃO pode entrar na base

- **Secrets**: API keys, tokens, senhas, credenciais (use env vars / API Keys do Freebuff).
- **Identidade de negócio anterior**: nomes de marca, textos comerciais, dados de catálogo antigos, imagens de produto antigas, referências a autores/empresas anteriores.
- **Código morto** e dependências sem uso.
- **Credenciais padrão hardcoded** (ex.: admin/admin123).

## 5. Convenções de código

- Componentes React em `frontend/src/`, funções Convex em `frontend/convex/`.
- Import de API Convex sempre via `../../convex/_generated/api` (nunca edite `_generated` — é gerado por `convex dev --once`).
- Texto de UI em inglês por padrão; todo conteúdo comercial marcado com `// CUSTOMIZE:`.
- Valide antes de finalizar: `npm run lint`, `npm run build`, `npx convex dev --once`.

## 6. Regra de ouro

> A base preserva **engenharia reutilizável** e **não** carrega **identidade, conteúdo ou dados** específicos que possam contaminar o próximo negócio.

Quando adaptar para um novo produto: copie a base, siga `CUSTOMIZATION.md`, e substitua placeholders — nunca deixe resíduos do negócio anterior.
