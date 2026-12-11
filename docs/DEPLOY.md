# Putting Zarvora Lockin online (free, Cloudflare)

Lockin runs on the same free Cloudflare account as the ZARVORA app:

- **Address:** https://zarvora-lockin.zarvora79.workers.dev (the website at `/`, the app at `/app/`)
- **Cost:** Rs 0. Workers Free allows 100,000 requests a day, and D1 Free allows 5 GB.

## One-time steps for the founder

1. **Allow Lockin in your Google sign-in settings.**
   - Open https://console.cloud.google.com, then **APIs & Services → Credentials**, and open the OAuth client whose ID starts with `991184061676-`.
   - Under **Authorized redirect URIs**, add `https://zarvora-lockin.zarvora79.workers.dev/api/auth/google/callback` and save.
   - Under **OAuth consent screen**, the publishing status must be **In production** so anyone can sign in. In "Testing", only listed test users can. With only the email scope, Google does not require a review.
2. **Give the Worker the client secret.**
   - From the project folder, run `npx wrangler secret put GOOGLE_CLIENT_SECRET` and paste the secret from the same Google page when asked.
   - Do this only after the first deploy has created the Worker.
   - Never paste the secret into chat or a file.

## Deploying (Claude runs this after the founder says OK)

```bash
pnpm lint && pnpm test && pnpm build:site
```

On the first deploy only, create the database and put its `database_id` in `wrangler.toml`:

```bash
npx wrangler d1 create zarvora-lockin
```

Then:

```bash
npx wrangler d1 migrations apply zarvora-lockin --remote
```

```bash
npx wrangler deploy
```

After deploying, check https://zarvora-lockin.zarvora79.workers.dev/api/health.

## Later

- **Own domain** (e.g. `zarvora.app`): add the domain to Cloudflare, attach it to the Worker under **Settings → Domains & Routes**, and update `APP_URL` and the Google redirect URI.
- **Payments:** they stay off (`PAYMENTS_PROVIDER = ""`) until the PayFast adapter is built from PayFast's integration guide and the founder approves going live. Payment keys go in Worker secrets.
