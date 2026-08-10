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
 * - seedDemoProducts: inserts neutral placeholder catalog items when the
 *   products table is empty, so the shop has something to render. Run it from
 *   the Convex dashboard or delete it once real data exists.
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

export const seedDemoProducts = mutation({
  handler: async (ctx) => {
    const existing = await ctx.db.query("products").first();
    if (existing) return { seeded: false, count: 0 };

    const demo = [
      {
        name: "Demo Item — One",
        description:
          "Neutral placeholder product. Replace or delete this catalog entry with your own items.",
        price: 49.99,
        image:
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop",
        category: "General",
        stock: 25,
        sizes: ["S", "M", "L", "XL"],
        colors: ["Black", "White"],
        featured: true,
      },
      {
        name: "Demo Item — Two",
        description:
          "Neutral placeholder product. Replace or delete this catalog entry with your own items.",
        price: 79.99,
        image:
          "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1000&auto=format&fit=crop",
        category: "General",
        stock: 12,
        sizes: ["M", "L", "XL"],
        colors: ["Red", "Blue"],
        featured: true,
      },
      {
        name: "Demo Item — Three",
        description:
          "Neutral placeholder product. Replace or delete this catalog entry with your own items.",
        price: 29.99,
        image:
          "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?q=80&w=1000&auto=format&fit=crop",
        category: "General",
        stock: 40,
        sizes: ["S", "M", "L"],
        colors: ["Green", "Gray"],
        featured: false,
      },
      {
        name: "Demo Item — Four",
        description:
          "Neutral placeholder product. Replace or delete this catalog entry with your own items.",
        price: 99.99,
        image:
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1000&auto=format&fit=crop",
        category: "Premium",
        stock: 8,
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: ["Black"],
        featured: false,
      },
    ];

    let count = 0;
    for (const item of demo) {
      await ctx.db.insert("products", item);
      count++;
    }
    return { seeded: true, count };
  },
});
