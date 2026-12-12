import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// Unhashed files in public/ get a content version in their URL, so a cache-first
// service worker can never pair a new index.html with an old script or stylesheet.
const VERSIONED_PUBLIC = ['js/morrow-app.js', 'legacy.css', 'design-system.css', 'style-utilities.css', 'polish.css'];
function publicVersion(file) {
  const path = 'public/' + file;
  if (!existsSync(path)) return 'dev';
  return createHash('sha256').update(readFileSync(path)).digest('hex').slice(0, 10);
}
const versions = Object.fromEntries(VERSIONED_PUBLIC.map((file) => [file, publicVersion(file)]));
const versionPublicRefs = {
  name: 'morrow-version-public-refs',
  transformIndexHtml(html) {
    return VERSIONED_PUBLIC.reduce(
      (out, file) => out.replaceAll(`href="./${file}"`, `href="./${file}?v=${versions[file]}"`),
      html,
    );
  },
};

const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "worker-src 'self'",
  "manifest-src 'self'",
].join('; ');

export default defineConfig({
  base: './',
  server: { headers: { 'Content-Security-Policy': csp } },
  preview: { headers: { 'Content-Security-Policy': csp } },
  define: { __MORROW_APP_VERSION__: JSON.stringify(versions['js/morrow-app.js']) },
  plugins: [versionPublicRefs],
  build: { target: 'es2022', sourcemap: false, cssCodeSplit: true },
});
