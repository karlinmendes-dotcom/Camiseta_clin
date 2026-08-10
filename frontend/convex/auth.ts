import { v } from "convex/values";
import { ConvexError } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { publicUser } from "./session";

/**
 * Authentication built on opaque session tokens.
 *
 * Passwords are hashed with PBKDF2 (SHA-256, 100k iterations) using the Web
 * Crypto API, which is available in the Convex runtime — no native modules.
 * Tokens are stored in the `sessions` table with a 30-day TTL.
 *
 * Hardening note: for OAuth / magic links / password reset, adopt Convex Auth
 * (better-auth) later — see ARCHITECTURE.md.
 */

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const PBKDF2_ITERATIONS = 100_000;

// ---------- crypto helpers ----------

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

async function deriveKey(password: string, salt: string): Promise<Uint8Array> {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: new TextEncoder().encode(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return new Uint8Array(bits);
}

/** Returns "salt:hash" — the salt is random per password. */
export async function hashPassword(password: string): Promise<string> {
  const salt = toHex(randomBytes(16));
  const hash = toHex(await deriveKey(password, salt));
  return `${salt}:${hash}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = toHex(await deriveKey(password, salt));
  return candidate === hash;
}

async function createSession(ctx: MutationCtx, userId: string): Promise<string> {
  const token = toHex(randomBytes(32));
  await ctx.db.insert("sessions", {
    token,
    userId: userId as any,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

// ---------- public API ----------

export const register = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, { name, email, password }) => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName) throw new ConvexError("Name is required");
    if (!cleanEmail.includes("@")) throw new ConvexError("Please include a valid email");
    if (password.length < 6) throw new ConvexError("Password must be at least 6 characters");

    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", cleanEmail))
      .first();
    if (existing) throw new ConvexError("User already exists");

    const userId = await ctx.db.insert("users", {
      name: cleanName,
      email: cleanEmail,
      passwordHash: await hashPassword(password),
      role: "user",
    });
    const token = await createSession(ctx, userId);
    const user = await ctx.db.get(userId);
    return { token, user: publicUser(user!) };
  },
});

export const login = mutation({
  args: { email: v.string(), password: v.string() },
  handler: async (ctx, { email, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", cleanEmail))
      .first();

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new ConvexError("Invalid credentials");
    }

    const token = await createSession(ctx, user._id);
    return { token, user: publicUser(user) };
  },
});

/** Same as login, but only allowed for accounts with role "admin". */
export const adminLogin = mutation({
  args: { email: v.string(), password: v.string() },
  handler: async (ctx, { email, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", cleanEmail))
      .first();

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new ConvexError("Invalid credentials");
    }
    if (user.role !== "admin") {
      throw new ConvexError("Access denied. Admin privileges required");
    }

    const token = await createSession(ctx, user._id);
    return { token, user: publicUser(user) };
  },
});

export const logout = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", token))
      .first();
    if (session) await ctx.db.delete(session._id);
  },
});

/** Verifies a token and returns the current user (or null). */
export const getSession = query({
  args: { token: v.string() },
  handler: async (ctx: QueryCtx, { token }) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", token))
      .first();
    if (!session || session.expiresAt < Date.now()) return { user: null };

    const user = await ctx.db.get(session.userId);
    if (!user) return { user: null };
    return { user: publicUser(user) };
  },
});
