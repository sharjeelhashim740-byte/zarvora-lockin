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
- **Payments:** off until the steps in "PayFast" below are done.

## PayFast (Pakistan)

The connector is `worker/providers/payfast.js`: hosted checkout, so card and wallet details are typed on PayFast's own page and never reach this server. Pro turns on only when PayFast's `validation_hash` matches.

1. **Merchant account (founder):** sign up at gopayfast.com. PayFast sends a **Merchant ID** and **Secured Key** for the test environment (UAT), then live ones after approval. Ask them to confirm the return and notification fields (`err_code`, `basket_id`, `validation_hash`) match this connector.
2. **Keys (founder types them; never paste them in chat):**
   `npx wrangler secret put PAYFAST_MERCHANT_ID` and `npx wrangler secret put PAYFAST_SECURED_KEY`
3. **Test mode:** set `PAYMENTS_PROVIDER = "payfast"` in `wrangler.toml` and deploy. Checkout uses `ipguat.apps.net.pk` with PayFast's test cards; no real money.
4. **Live (founder's explicit OK):** put the live keys in the same two secrets, then add to `[vars]`:
   `PAYFAST_API_BASE = "<live address from PayFast>"` and `PAYFAST_LIVE = "1"`. Both are needed; the live address alone is refused.

Optional: `PAYFAST_MERCHANT_NAME` (default "Zarvora Lockin").
