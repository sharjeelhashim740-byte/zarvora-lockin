import { defineConfig } from 'vite';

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
  build: { target: 'es2022', sourcemap: false, cssCodeSplit: true },
});
