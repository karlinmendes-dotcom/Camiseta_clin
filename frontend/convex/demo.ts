import { mutation } from "./_generated/server";
import { ensureDemoUser } from "./session";

/**
 * Demo mode: materializes the shared demo user used by visitors who are not
 * signed in. Idempotent and harmless — the frontend calls it once on startup
 * when there is no session, so protected queries resolve against a real user.
 */
export const ensure = mutation({
  handler: async (ctx) => {
    const user = await ensureDemoUser(ctx);
    return { ok: true, userId: user._id, role: user.role };
  },
});
