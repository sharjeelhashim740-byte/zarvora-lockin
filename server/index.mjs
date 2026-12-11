// Start the Zarvora Lockin server.
//   PORT=8080 DB_PATH=./data/lockin.db STATIC_DIR=site-dist COOKIE_SECURE=1 node server/index.mjs
// Behind HTTPS in production, set COOKIE_SECURE=1. ALLOWED_ORIGINS is a comma-separated list
// of extra origins allowed to POST (normally empty: the site and API share one origin).
import { createLockinServer } from './app.mjs';

const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || '127.0.0.1';
const { server } = createLockinServer({
  dbPath: process.env.DB_PATH || 'data/lockin.db',
  staticDir: process.env.STATIC_DIR || 'site-dist',
  secureCookies: process.env.COOKIE_SECURE === '1',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || '').split(',').filter(Boolean),
});
server.listen(port, host, () => console.log(`Zarvora Lockin server on http://${host}:${port}`));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
