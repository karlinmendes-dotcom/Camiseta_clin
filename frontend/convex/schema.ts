import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

/**
 * Convex schema for the base e-commerce template.
 *
 * Tables:
 * - users:    registered accounts (role: "user" | "admin"), profile fields and cart items.
 * - sessions: opaque session tokens (30-day TTL) used for authentication.
 * - products: catalog items.
 * - orders:   order snapshots (product data is copied into the order at creation time).
 *
 * Naming is intentionally business-neutral so it can be reused by any future product.
 */
export default defineSchema({
  users: defineTable({
    name: v.string(),
    email: v.string(),
    passwordHash: v.string(),
    role: v.union(v.literal("user"), v.literal("admin")),
    phone: v.optional(v.string()),
    address: v.optional(v.string()),
    city: v.optional(v.string()),
    state: v.optional(v.string()),
    zipCode: v.optional(v.string()),
    cart: v.optional(
      v.array(
        v.object({
          productId: v.id("products"),
          quantity: v.number(),
          size: v.string(),
        })
      )
    ),
  })
    .index("by_email", ["email"])
    .index("by_role", ["role"]),

  sessions: defineTable({
    token: v.string(),
    userId: v.id("users"),
    expiresAt: v.number(),
  })
    .index("by_token", ["token"])
    .index("by_user", ["userId"]),

  products: defineTable({
    name: v.string(),
    description: v.string(),
    price: v.number(),
    image: v.string(),
    sizes: v.optional(v.array(v.string())),
    colors: v.optional(v.array(v.string())),
    category: v.string(),
    stock: v.number(),
    featured: v.optional(v.boolean()),
  })
    .searchIndex("search_name_category", {
      searchField: "name",
      filterFields: ["category"],
    })
    .index("by_category", ["category"])
    .index("by_price", ["price"]),

  orders: defineTable({
    userId: v.id("users"),
    items: v.array(
      v.object({
        productId: v.id("products"),
        name: v.string(),
        image: v.string(),
        price: v.number(),
        quantity: v.number(),
        size: v.optional(v.string()),
      })
    ),
    totalAmount: v.number(),
    shippingAddress: v.object({
      name: v.string(),
      address: v.string(),
      city: v.string(),
      state: v.string(),
      zipCode: v.string(),
      country: v.optional(v.string()),
    }),
    paymentStatus: v.union(
      v.literal("pending"),
      v.literal("completed"),
      v.literal("failed")
    ),
    orderStatus: v.union(
      v.literal("processing"),
      v.literal("shipped"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["orderStatus"]),
});
