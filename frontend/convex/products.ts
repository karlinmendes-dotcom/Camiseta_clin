import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireAdmin } from "./session";

const DEFAULT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

/**
 * Catalog (products) — public queries plus admin-only CRUD.
 */

export const list = query({
  args: {
    category: v.optional(v.string()),
    sort: v.optional(v.string()),
    search: v.optional(v.string()),
    page: v.optional(v.number()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const page = Math.max(1, args.page ?? 1);
    const limit = Math.min(Math.max(1, args.limit ?? 12), 50);
    const skip = (page - 1) * limit;

    const term = args.search?.trim();
    if (term) {
      const results = await ctx.db
        .query("products")
        .withSearchIndex("search_name_category", (q) => q.search("name", term))
        .collect();
      const filtered = args.category
        ? results.filter((p) => p.category === args.category)
        : results;
      return {
        products: filtered.slice(skip, skip + limit),
        totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
        currentPage: page,
        total: filtered.length,
      };
    }

    let base = args.category
      ? ctx.db.query("products").withIndex("by_category", (q) => q.eq("category", args.category))
      : ctx.db.query("products");

    if (args.sort === "price-low") base = base.order("asc", "price");
    else if (args.sort === "price-high") base = base.order("desc", "price");
    else base = base.order("desc", "_creationTime");

    const results = await base.collect();
    return {
      products: results.slice(skip, skip + limit),
      totalPages: Math.max(1, Math.ceil(results.length / limit)),
      currentPage: page,
      total: results.length,
    };
  },
});

export const get = query({
  args: { id: v.id("products") },
  handler: async (ctx, { id }) => ctx.db.get(id),
});

/** Latest products for the home page. */
export const featured = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    return ctx.db.query("products").order("desc", "_creationTime").take(limit ?? 4);
  },
});

export const create = mutation({
  args: {
    token: v.string(),
    name: v.string(),
    description: v.string(),
    price: v.number(),
    image: v.string(),
    category: v.string(),
    stock: v.number(),
    sizes: v.optional(v.array(v.string())),
    colors: v.optional(v.array(v.string())),
    featured: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    if (!args.name.trim()) throw new ConvexError("Name is required");
    if (args.price < 0 || args.stock < 0) throw new ConvexError("Invalid price or stock");
    const id = await ctx.db.insert("products", {
      name: args.name.trim(),
      description: args.description.trim(),
      price: args.price,
      image: args.image,
      category: args.category.trim(),
      stock: args.stock,
      sizes: args.sizes ?? DEFAULT_SIZES,
      colors: args.colors ?? [],
      featured: args.featured ?? false,
    });
    return ctx.db.get(id);
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    id: v.id("products"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    image: v.optional(v.string()),
    category: v.optional(v.string()),
    stock: v.optional(v.number()),
    sizes: v.optional(v.array(v.string())),
    colors: v.optional(v.array(v.string())),
    featured: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    const patch = {
      name: args.name,
      description: args.description,
      price: args.price,
      image: args.image,
      category: args.category,
      stock: args.stock,
      sizes: args.sizes,
      colors: args.colors,
      featured: args.featured,
    };
    const defined = Object.fromEntries(
      Object.entries(patch).filter(([, val]) => val !== undefined)
    );
    await ctx.db.patch(args.id, defined);
    return ctx.db.get(args.id);
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("products") },
  handler: async (ctx, { token, id }) => {
    await requireAdmin(ctx, token);
    await ctx.db.delete(id);
    return { ok: true };
  },
});
