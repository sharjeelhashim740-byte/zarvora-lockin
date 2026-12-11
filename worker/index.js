// Cloudflare Workers entry for Zarvora Lockin. Configuration lives in wrangler.toml (public values)
// and Worker secrets (GOOGLE_CLIENT_SECRET, payment keys), never in the code.
import { createApp } from './app.js';
import { createSandboxProvider } from './providers/sandbox.js';

export function pickProvider(env) {
  const name = env.PAYMENTS_PROVIDER || '';
  if (!name) return null;
  if (name === 'sandbox') {
    if (env.ALLOW_TEST_PAYMENTS !== '1')
      throw new Error('Test payments need ALLOW_TEST_PAYMENTS=1 (never set it in production).');
    return createSandboxProvider({ secret: env.SANDBOX_SECRET || undefined });
  }
  if (name === 'payfast') {
    // Built from PayFast's merchant integration guide once the merchant account is approved.
    throw new Error('The PayFast adapter is not built yet: it needs the PayFast merchant integration guide.');
  }
  throw new Error(`Unknown PAYMENTS_PROVIDER "${name}".`);
}

export default {
  async fetch(request, env) {
    const app = createApp({ db: env.DB, env, assets: env.ASSETS, paymentProvider: pickProvider(env) });
    return app.handle(request);
  },
};
