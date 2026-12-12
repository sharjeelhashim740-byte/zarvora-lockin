// Cloudflare Workers entry for Zarvora Lockin. Configuration lives in wrangler.toml (public values)
// and Worker secrets (GOOGLE_CLIENT_SECRET, payment keys), never in the code.
import { createApp } from './app.js';
import { createAiService } from './ai.js';
import { createTts } from './tts.js';
import { createSandboxProvider } from './providers/sandbox.js';
import { createPayfastProvider, PAYFAST_UAT } from './providers/payfast.js';

export function pickProvider(env) {
  const name = env.PAYMENTS_PROVIDER || '';
  if (!name) return null;
  if (name === 'sandbox') {
    if (env.ALLOW_TEST_PAYMENTS !== '1')
      throw new Error('Test payments need ALLOW_TEST_PAYMENTS=1 (never set it in production).');
    return createSandboxProvider({ secret: env.SANDBOX_SECRET || undefined });
  }
  if (name === 'payfast') {
    const apiBase = env.PAYFAST_API_BASE || PAYFAST_UAT;
    // Real money needs a deliberate switch: the live address alone is not enough.
    if (apiBase !== PAYFAST_UAT && env.PAYFAST_LIVE !== '1')
      throw new Error('Live PayFast needs PAYFAST_LIVE=1 as well as the live PAYFAST_API_BASE.');
    return createPayfastProvider({
      merchantId: env.PAYFAST_MERCHANT_ID,
      securedKey: env.PAYFAST_SECURED_KEY,
      merchantName: env.PAYFAST_MERCHANT_NAME || undefined,
      apiBase,
    });
  }
  throw new Error(`Unknown PAYMENTS_PROVIDER "${name}".`);
}

export default {
  async fetch(request, env) {
    const app = createApp({
      db: env.DB,
      env,
      assets: env.ASSETS,
      paymentProvider: pickProvider(env),
      ai: createAiService({ env }),
      tts: createTts({
        ai: env.AI,
        on: env.TTS_ON === '1',
        cache: typeof caches !== 'undefined' ? caches.default : null,
      }),
    });
    return app.handle(request);
  },
};
