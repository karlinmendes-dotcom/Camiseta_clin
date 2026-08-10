import { ConvexError } from "convex/values";
import type { QueryCtx, MutationCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";

/**
 * DEMO MODE — this is a portfolio / demo site: every part of it is accessible
 * to anyone, without logging in. When there is no valid session token, protected
 * functions fall back to a shared demo user (role "admin"), so cart, checkout,
 * orders, profile and the admin console all work for visitors.
 *
 * To lock the site down again, remove the `getDemoUser` fallback below and
 * restore the `throw new ConvexError("Not authenticated")` behavior.
 */
const DEMO_EMAIL = "visitante@demo.local";
const DEMO_ID = "demo"; // virtual id used only until the demo user exists in the DB

/**
 * Finds the shared demo user, creating it when the context allows writes
 * (mutations/actions). Queries are read-only, so they fall back to a virtual
 * demo user until a mutation materializes the real document.
 */
export async function ensureDemoUser(ctx: MutationCtx): Promise<Doc<"users">> {
  const existing = await ctx.db
    .query("users")
    .withIndex("by_email", (q) => q.eq("email", DEMO_EMAIL))
    .first();
  if (existing) return existing;

  const id = await ctx.db.insert("users", {
    name: "Visitante (Modo Demonstração)",
    email: DEMO_EMAIL,
    passwordHash: "demo", // never matches any password — cannot be used to log in
    role: "admin",
  });
  const user = await ctx.db.get(id);
  if (!user) throw new ConvexError("Demo user unavailable");
  return user;
}

/** Demo user for read-only contexts (queries) before the real doc exists. */
function virtualDemoUser(): Doc<"users"> {
  return {
    _id: DEMO_ID as any,
    _creationTime: 0,
    name: "Visitante (Modo Demonstração)",
    email: DEMO_EMAIL,
    passwordHash: "demo",
    role: "admin",
  } as Doc<"users">;
}

/** Returns (creating on first use) the shared demo user used in demo mode. */
async function getDemoUser(ctx: QueryCtx | MutationCtx): Promise<Doc<"users">> {
  const existing = await ctx.db
    .query("users")
    .withIndex("by_email", (q) => q.eq("email", DEMO_EMAIL))
    .first();
  if (existing) return existing;

  const canWrite = typeof (ctx.db as any).insert === "function";
  if (canWrite) return ensureDemoUser(ctx as MutationCtx);
  return virtualDemoUser();
}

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

/**
 * Returns the current user. In demo mode, visitors without a valid session are
 * mapped to the shared demo user instead of being rejected.
 */
export async function requireUser(
  ctx: QueryCtx | MutationCtx,
  token?: string | null
): Promise<Doc<"users">> {
  const user = await getUserByToken(ctx, token);
  if (!user) return getDemoUser(ctx);
  return user;
}

/**
 * Returns the current user only when they are an admin, otherwise throws.
 * In demo mode the shared demo user has the admin role, so the admin console
 * is also open to visitors.
 */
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
