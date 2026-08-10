import { v } from "convex/values";
import { query } from "./_generated/server";
import { requireAdmin } from "./session";

/**
 * Admin dashboard aggregates.
 *
 * Note: totalRevenue sums every order's totalAmount. If you add a real payment
 * provider, switch to filtering by paymentStatus === "completed".
 */
export const dashboardStats = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);

    const totalProducts = await ctx.db.query("products").count();
    const totalOrders = await ctx.db.query("orders").count();
    const totalUsers = await ctx.db.query("users").count();

    const allOrders = await ctx.db.query("orders").collect();
    const totalRevenue = allOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    const recentOrders = await ctx.db
      .query("orders")
      .order("desc", "_creationTime")
      .take(5);

    const popularProducts = await ctx.db
      .query("products")
      .order("desc", "_creationTime")
      .take(5);

    return {
      stats: {
        totalProducts,
        totalOrders,
        totalUsers,
        totalRevenue,
      },
      recentOrders,
      popularProducts,
    };
  },
});
