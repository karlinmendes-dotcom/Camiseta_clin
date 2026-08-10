// ---------------------------------------------------------------------------
// Business-neutral app configuration.
// This is the single place to adjust store-level values when adapting this
// base template to a new product. See CUSTOMIZATION.md for details.
// ---------------------------------------------------------------------------

/** Display name used in fallback UI contexts. */
export const SITE_NAME = 'Sua Loja'

/** Currency symbol rendered next to prices. */
export const CURRENCY = '$'

/** Sales tax rate applied at checkout (0.08 = 8%). */
export const TAX_RATE = 0.08

/** Free shipping threshold amount (set to null to hide the message). */
export const FREE_SHIPPING_THRESHOLD = null

/**
 * Shared demo user — the site runs in demo / portfolio mode, so anyone can
 * access every part of it (cart, checkout, orders, admin) without logging in.
 */
export const DEMO_USER = {
  _id: 'demo',
  name: 'Visitante',
  email: 'visitante@demo.local',
  role: 'admin',
}
