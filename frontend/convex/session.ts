import { ConvexError } from "convex/values";
import type { QueryCtx, MutationCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";

/**
 * Returns the user associated with a session token, or null when the token is
 * missing, unknown or expired. Expired sessions are deleted opportunistically.
 */
export async function getUserByToken(
  ctx: QueryCtx | MutationCtx,
  token?: string | null
): Promise<Doc<"users"> | null> {
  if (!token) return null;

  const session = await ctx.db
    .query("sessions")
    .withIndex("by_token", (q) => q.eq("token", token))
    .first();

  if (!session) return null;

  if (session.expiresAt < Date.now()) {
    await ctx.db.delete(session._id);
    return null;
  }

  return ctx.db.get(session.userId);
}

/** Returns the current user or throws when the session is invalid. */
export async function requireUser(
  ctx: QueryCtx | MutationCtx,
  token?: string | null
): Promise<Doc<"users">> {
  const user = await getUserByToken(ctx, token);
  if (!user) throw new ConvexError("Not authenticated");
  return user;
}

/** Returns the current user only when they are an admin, otherwise throws. */
export async function requireAdmin(
  ctx: QueryCtx | MutationCtx,
  token?: string | null
): Promise<Doc<"users">> {
  const user = await requireUser(ctx, token);
  if (user.role !== "admin") {
    throw new ConvexError("Access denied. Admin privileges required");
  }
  return user;
}

/** Safe user shape to return to the client (never exposes the password hash). */
export function publicUser(user: Doc<"users">) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address,
    city: user.city,
    state: user.state,
    zipCode: user.zipCode,
  };
}
