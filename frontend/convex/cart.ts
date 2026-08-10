import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireUser } from "./session";

/**
 * Shopping cart — stored on the user document, keyed by product + size.
 * Returns cart items populated with the full product document.
 */

async function getPopulatedCart(ctx: any, userId: any) {
  const user = await ctx.db.get(userId);
  const items = user?.cart ?? [];
  const populated = [];
  for (const item of items) {
    const product = await ctx.db.get(item.productId);
    if (product) populated.push({ product, quantity: item.quantity, size: item.size });
  }
  return populated;
}

export const get = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const user = await requireUser(ctx, token);
    return getPopulatedCart(ctx, user._id);
  },
});

export const add = mutation({
  args: {
    token: v.string(),
    productId: v.id("products"),
    quantity: v.number(),
    size: v.string(),
  },
  handler: async (ctx, { token, productId, quantity, size }) => {
    const user = await requireUser(ctx, token);
    if (!size) throw new ConvexError("Size is required");

    const product = await ctx.db.get(productId);
    if (!product) throw new ConvexError("Product not found");

    const cart = user.cart ?? [];
    const existingIndex = cart.findIndex(
      (item) => item.productId === productId && item.size === size
    );

    let nextCart;
    if (existingIndex > -1) {
      nextCart = cart.map((item, i) =>
        i === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
      );
    } else {
      nextCart = [...cart, { productId, quantity, size }];
    }

    await ctx.db.patch(user._id, { cart: nextCart });
    return getPopulatedCart(ctx, user._id);
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    productId: v.id("products"),
    quantity: v.number(),
    size: v.string(),
  },
  handler: async (ctx, { token, productId, quantity, size }) => {
    const user = await requireUser(ctx, token);
    const cart = user.cart ?? [];
    const index = cart.findIndex(
      (item) => item.productId === productId && item.size === size
    );
    if (index === -1) throw new ConvexError("Item not found in cart");

    const nextCart = cart.map((item, i) =>
      i === index ? { ...item, quantity: Math.max(1, quantity) } : item
    );
    await ctx.db.patch(user._id, { cart: nextCart });
    return getPopulatedCart(ctx, user._id);
  },
});

export const remove = mutation({
  args: {
    token: v.string(),
    productId: v.id("products"),
    size: v.string(),
  },
  handler: async (ctx, { token, productId, size }) => {
    const user = await requireUser(ctx, token);
    if (!size) throw new ConvexError("Size is required to remove item");

    const cart = (user.cart ?? []).filter(
      (item) => !(item.productId === productId && item.size === size)
    );
    await ctx.db.patch(user._id, { cart });
    return getPopulatedCart(ctx, user._id);
  },
});

export const clear = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const user = await requireUser(ctx, token);
    await ctx.db.patch(user._id, { cart: [] });
    return { ok: true };
  },
});
