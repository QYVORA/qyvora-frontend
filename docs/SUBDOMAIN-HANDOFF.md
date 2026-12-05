# QYVORA Subdomain Handoff

> Current as of 2026-12-04. This is a handoff for continuing the subdomain and frontend routing work in another session. The user manages Cloudflare and Netlify dashboards; this document records the configuration and code changes discussed here.

## Goal and decisions

- Keep `qyvora.org` as the main production website on Netlify.
- Give the frontend subdomains distinct entry pages by redirecting their root URLs to existing or new frontend routes.
- `chain.qyvora.org` serves a public frontend chain information page at `/chain`. It does **not** point to the blockchain backend.
- `docs.qyvora.org` serves the documentation index at `/docs`; individual tool documentation pages keep their existing routes.
- `api.qyvora.org` and `content.qyvora.org` are backend services on Render, not Netlify frontend aliases.
- Staging is deliberately deferred until last. The Cloudflare `staging` record exists, but a separate staging deployment and its UI/environment configuration have not been completed.
- Do not create `lab`, mail, or CTF domains as part of this work. The user said the lab is not ready and explicitly excluded mail and CTF.

## Cloudflare DNS state supplied by the user

Cloudflare was configured by the user before the frontend deploy. The pasted DNS table showed these records (all were DNS-only):

| Type | Name | Target / value | Role |
|---|---|---|---|
| A | `@` | `75.2.60.5` | Apex website record |
| CNAME | `www` | `qyvora.netlify.app` | Netlify; Netlify redirects `www` to the primary domain |
| CNAME | `status` | `qyvora.netlify.app` | Frontend status page |
| CNAME | `chain` | `qyvora.netlify.app` | Frontend chain page |
| CNAME | `docs` | `qyvora.netlify.app` | Frontend documentation index |
| CNAME | `ai` | `qyvora.netlify.app` | Frontend AI page |
| CNAME | `api` | `qyvora-backend.onrender.com` | Core backend on Render |
| CNAME | `content` | `qyvora-learning-content-api.onrender.com` | Learning content API on Render |
| CNAME | `staging` | `qyvora.netlify.app` | Present DNS target, but not yet a separate staging deployment |
| TXT | `@` | Google site verification token | Search Console ownership |

These values reflect the screenshot/text the user provided. Recheck the Cloudflare dashboard if the live records are in question; do not recreate records without checking first.

## Netlify domain state

The user's latest Netlify screenshot showed the `qyvora.org` project with:

- `qyvora.org` as the primary domain
- `www.qyvora.org` redirecting automatically to the primary domain
- `status.qyvora.org` and `chain.qyvora.org` as domain aliases
- `ai.qyvora.org` as a domain alias
- HTTPS / Let's Encrypt enabled for the listed domains

At that screenshot, `docs.qyvora.org` was not listed. The user then added the remaining domain(s) and said the Netlify setup was done. A live HTTP check subsequently confirmed `docs.qyvora.org` reaches the `/docs/` route successfully.

Netlify project settings documented in `docs/DEPLOYMENT.md`:

- Build command: `npm run build`
- Publish directory: `dist`
- Production branch: `master`
- Production API variable: `VITE_API_BASE_URL=https://api.qyvora.org/api`

No frontend API credentials belong in Netlify. The API base URL is public and the backend/content service credentials stay on the backend.

## Frontend routing and pages

The host-specific root redirects are in [`public/_redirects`](../public/_redirects):

| Host root | Frontend route | Purpose |
|---|---|---|
| `status.qyvora.org/` | `/status` | General QYVORA system status |
| `chain.qyvora.org/` | `/chain` | Public QYVORA chain overview and status information |
| `docs.qyvora.org/` | `/docs` | Searchable index of tool documentation |
| `ai.qyvora.org/` | `/beta/qyvora-ai` | QYVORA AI beta page |

Netlify normalizes these routes to a trailing slash in the browser. The site also has the SPA fallback in `netlify.toml` for client-side routes.

The frontend implementation adds `ChainPage.tsx`, `DocsIndexPage.tsx`, route registrations, docs navigation links, prerender/indexable-route entries, and updated sitemap/LLM assets. Existing individual tool doc paths remain in place; `/docs` is their catalogue/landing page.

## Deploy and live verification

The frontend changes were committed and pushed to `origin/master`:

- Commit: `9464289cc` — `feat(frontend): add chain landing and docs index`
- Repository: `QYVORA/qyvora-frontend`
- Netlify is configured to build from `master`.

Live HTTP checks after the push followed the Netlify redirects and returned HTTP 200 at:

- `https://chain.qyvora.org/chain/`
- `https://status.qyvora.org/status/`
- `https://docs.qyvora.org/docs/`
- `https://ai.qyvora.org/beta/qyvora-ai/`

The root requests first returned Netlify redirects; then Netlify's URL normalization redirected to trailing-slash paths, which returned 200. `www.qyvora.org` remains the primary-domain redirect.

If a browser still shows stale landing-page content, check the address bar first: after redirect it should contain the route above. Retry in a private window or hard refresh to rule out cached app/service-worker content. If the URL is correct but the visible page is still the landing page, inspect the Netlify deploy that serves the site and the client-side route registration.

## Staging: intentionally deferred

Do not configure staging as part of the completed production subdomain setup. `staging.qyvora.org` currently has a Cloudflare DNS record pointing to the production Netlify hostname, which does not make it an isolated staging environment. When the user is ready to do staging last:

1. Decide whether staging gets a separate Netlify site or another explicitly isolated deployment.
2. Deploy the intended staging branch/build there.
3. Assign `staging.qyvora.org` to that staging deployment, not to the production site's aliases.
4. Point the Cloudflare CNAME at the staging deployment's Netlify hostname.
5. Decide the staging API target. The documented default is the production API; using it could make staging actions affect production data. Prefer a staging backend if one exists.
6. Add a staging visual indicator only if requested as part of that later work. No staging banner/component or staging-specific environment configuration is currently part of the frontend changes pushed above.

## Files and unrelated workspace state

Relevant implementation: [`netlify.toml`](../netlify.toml), [`public/_redirects`](../public/_redirects), [`src/app/router.tsx`](../src/app/router.tsx), the new public `ChainPage` and `DocsIndexPage`, docs navigation, prerendering, and indexable route metadata.

At handoff time, the workspace also showed a deleted `continue_AI.sh` and an untracked `external/QYVORA-CHAIN-LOGO-PROMPT.md`. They were unrelated to the subdomain work and were intentionally excluded from commit `9464289cc`; don't discard or include them without checking with the user.
