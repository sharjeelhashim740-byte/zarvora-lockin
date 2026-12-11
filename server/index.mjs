// Start the Zarvora Lockin server.
//   PORT=8080 DB_PATH=./data/lockin.db STATIC_DIR=site-dist COOKIE_SECURE=1 node server/index.mjs
// Behind HTTPS in production, set COOKIE_SECURE=1. ALLOWED_ORIGINS is a comma-separated list
// of extra origins allowed to POST (normally empty: the site and API share one origin).
// PAYMENTS_PROVIDER=sandbox turns on the local test checkout (refused when COOKIE_SECURE=1).
// PUBLIC_URL (e.g. https://lockin.example) is used to build payment return links.
// TRUST_PROXY=1 when running behind Caddy, so rate limits see each visitor's real address.
import { createLockinServer } from './app.mjs';
import { loadEnvFile } from './env.mjs';
import { createSandboxProvider } from './providers/sandbox.mjs';

loadEnvFile(); // private keys from .env.local, if present

function pickProvider(name) {
  if (!name) return null;
  if (name === 'sandbox') return createSandboxProvider();
  if (name === 'payfast') {
    // Built from PayFast's merchant integration guide once the merchant account is approved.
    throw new Error('The PayFast adapter is not built yet: it needs the PayFast merchant integration guide.');
  }
  throw new Error(`Unknown PAYMENTS_PROVIDER "${name}". Use sandbox or payfast.`);
}
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || '127.0.0.1';
const { server } = createLockinServer({
  dbPath: process.env.DB_PATH || 'data/lockin.db',
  staticDir: process.env.STATIC_DIR || 'site-dist',
  secureCookies: process.env.COOKIE_SECURE === '1',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || '').split(',').filter(Boolean),
  paymentProvider: pickProvider(process.env.PAYMENTS_PROVIDER || ''),
  publicUrl: process.env.PUBLIC_URL || '',
  trustProxy: process.env.TRUST_PROXY === '1',
});
server.listen(port, host, () => console.log(`Zarvora Lockin server on http://${host}:${port}`));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
