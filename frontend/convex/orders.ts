import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireUser, requireAdmin } from "./session";

const ORDER_STATUSES = ["processing", "shipped", "delivered", "cancelled"] as const;

/**
 * Orders — each order stores a snapshot of the purchased items (name, image,
 * price at purchase time) so history stays stable even if the catalog changes.
 */

export const create = mutation({
  args: {
    token: v.string(),
    items: v.array(
      v.object({
        productId: v.id("products"),
        quantity: v.number(),
        price: v.number(),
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
  },
  handler: async (ctx, { token, items, totalAmount, shippingAddress }) => {
    const user = await requireUser(ctx, token);
    if (!items.length) throw new ConvexError("Order must contain at least one item");

    const snapshot = [];
    for (const item of items) {
      const product = await ctx.db.get(item.productId);
      if (!product) throw new ConvexError("Product not found");
      snapshot.push({
        productId: product._id,
        name: product.name,
        image: product.image,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
      });
    }

    const orderId = await ctx.db.insert("orders", {
      userId: user._id,
      items: snapshot,
      totalAmount,
      shippingAddress,
      paymentStatus: "pending",
      orderStatus: "processing",
    });

    // Clear the user's cart after a successful order.
    await ctx.db.patch(user._id, { cart: [] });

    return ctx.db.get(orderId);
  },
});

export const listMy = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const user = await requireUser(ctx, token);
    return ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc", "_creationTime")
      .collect();
  },
});

export const listAll = query({
  args: { token: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, { token, limit }) => {
    await requireAdmin(ctx, token);
    const orders = await ctx.db
      .query("orders")
      .order("desc", "_creationTime")
      .take(limit ?? 10);
    return { orders, total: await ctx.db.query("orders").count() };
  },
});

export const updateStatus = mutation({
  args: {
    token: v.string(),
    orderId: v.id("orders"),
    orderStatus: v.union(
      v.literal("processing"),
      v.literal("shipped"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
  },
  handler: async (ctx, { token, orderId, orderStatus }) => {
    await requireAdmin(ctx, token);
    if (!ORDER_STATUSES.includes(orderStatus)) {
      throw new ConvexError("Invalid order status");
    }
    await ctx.db.patch(orderId, { orderStatus });
    return ctx.db.get(orderId);
  },
});
