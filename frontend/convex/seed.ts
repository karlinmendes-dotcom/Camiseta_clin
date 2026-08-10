import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { mutation } from "./_generated/server";
import { publicUser } from "./session";
import { hashPassword } from "./auth";

/**
 * One-time setup helpers.
 *
 * - createInitialAdmin: create the first admin account with credentials you
 *   provide (no hardcoded default passwords). Only works while no admin exists.
 * - seedDemoProducts: replaces the catalog with the demo t-shirt set (10 unique
 *   models, each with its own photo). It clears existing products first, so it
 *   is safe on dev/staging databases — never run it against live production data.
 *   Run it from the Convex dashboard (`npx convex dashboard`) or with
 *   `npx convex run seed:seedDemoProducts` (from frontend/).
 */

export const createInitialAdmin = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, { name, email, password }) => {
    const existingAdmin = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "admin"))
      .first();
    if (existingAdmin) throw new ConvexError("Admin user already exists");
    if (password.length < 6) {
      throw new ConvexError("Password must be at least 6 characters");
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", cleanEmail))
      .first();
    if (existing) throw new ConvexError("User already exists");

    const userId = await ctx.db.insert("users", {
      name: name.trim(),
      email: cleanEmail,
      passwordHash: await hashPassword(password),
      role: "admin",
    });
    const user = await ctx.db.get(userId);
    return publicUser(user!);
  },
});

const DEMO_CATALOG = [
  {
    name: "Camiseta Branca Clássica",
    description:
      "A camiseta branca essencial. 100% algodão penteado, pré-encolhida, com gola redonda limpa e caimento regular que combina com tudo.",
    price: 29.99,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1200&auto=format&fit=crop",
    category: "Clássica",
    stock: 40,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Branco"],
    featured: true,
  },
  {
    name: "Camiseta Preta Essencial",
    description:
      "Um clássico do guarda-roupa em preto profundo. Algodão macio com gola estruturada e caimento que mantém a forma lavagem após lavagem.",
    price: 29.99,
    image:
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=1200&auto=format&fit=crop",
    category: "Clássica",
    stock: 35,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Preto"],
    featured: true,
  },
  {
    name: "Camiseta Box Fit",
    description:
      "Corte levemente mais largo com caimento descontraído. Tecido de peso médio dá estrutura e mantém a respirabilidade no dia a dia.",
    price: 34.99,
    image:
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?q=80&w=1200&auto=format&fit=crop",
    category: "Clássica",
    stock: 25,
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: ["Off-White"],
    featured: false,
  },
  {
    name: "Camiseta Estampada",
    description:
      "Arte serigrafada exclusiva em camiseta de algodão pesado. Cada estampa é única, feita sob encomenda e feita para durar.",
    price: 39.99,
    image:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=1200&auto=format&fit=crop",
    category: "Estampada",
    stock: 30,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Branco"],
    featured: true,
  },
  {
    name: "Camiseta Logo Street",
    description:
      "Camiseta com logo statement e estampa frontal marcante. Tons de preto sobre preto mantêm o visual discreto enquanto a estampa fala por si.",
    price: 44.99,
    image:
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=1200&auto=format&fit=crop",
    category: "Estampada",
    stock: 20,
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["Preto"],
    featured: false,
  },
  {
    name: "Camiseta Oversized",
    description:
      "Ombros caídos e silhueta ampla para um visual moderno e despojado. Tingida em peça para um toque macio e desgastado desde o primeiro dia.",
    price: 42.99,
    image:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=1200&auto=format&fit=crop",
    category: "Oversized",
    stock: 28,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Branco"],
    featured: true,
  },
  {
    name: "Camiseta Lavagem Vintage",
    description:
      "Pré-lavada para um visual e toque vintage. Desbotamento sutil de cor — não existem duas camisetas exatamente iguais.",
    price: 37.99,
    image:
      "https://images.unsplash.com/photo-1622445275576-721325763afe?q=80&w=1200&auto=format&fit=crop",
    category: "Vintage",
    stock: 22,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Tom Lavado"],
    featured: false,
  },
  {
    name: "Camiseta Premium Pesada",
    description:
      "Nossa escolha premium: algodão pesado de 240g com costuras reforçadas e gola estruturada. Feita para ser a favorita do seu dia a dia.",
    price: 54.99,
    image:
      "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=1200&auto=format&fit=crop",
    category: "Premium",
    stock: 15,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Natural", "Preto"],
    featured: false,
  },
  {
    name: "Camiseta Dry-Fit Esportiva",
    description:
      "Camiseta de performance com tecido que afasta o suor, ideal para treinos e dias quentes. Leve, seca rápido e cortada para o movimento.",
    price: 32.99,
    image:
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=1200&auto=format&fit=crop",
    category: "Esportiva",
    stock: 45,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Preto"],
    featured: false,
  },
  {
    name: "Camiseta Casual Confortável",
    description:
      "Sua camiseta de conforto. Algodão macio penteado, caimento relaxado e gola canelada — simples, versátil e fácil de combinar.",
    price: 31.99,
    image:
      "https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=1200&auto=format&fit=crop",
    category: "Clássica",
    stock: 38,
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colors: ["Neutro"],
    featured: false,
  },
];

export const seedDemoProducts = mutation({
  handler: async (ctx) => {
    // Reset: clear the current catalog, then insert the demo set.
    const existing = await ctx.db.query("products").collect();
    for (const product of existing) {
      await ctx.db.delete(product._id);
    }

    let count = 0;
    for (const item of DEMO_CATALOG) {
      await ctx.db.insert("products", item);
      count++;
    }
    return { seeded: count, replaced: existing.length };
  },
});
