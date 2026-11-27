# Marketing Map

> Last updated: 2026-11-25

This document maps public marketing surfaces to the shared UI contract.

## Route groups

- Home: `/`
- Programmes: `/hpb`, `/qose`, `/learn`
- Services: `/services` plus detail routes
- Tools: `/tools` plus tool doc routes
- Simulations: `/simulations` plus lab routes
- Company: `/about`, `/team`, `/contact`, `/faq`, `/resources`, `/status`, `/changelog`
- Blog: `/blogs` plus post routes
- Legal: `/terms`, `/privacy`, `/cookies`, `/security`, `/refund-policy`, `/accessibility`, `/acceptable-use`
- Releases: `/beta`, `/beta/qyvora-ai`

## Visual contract

- `PublicShell` owns navigation and footer.
- Hero sections clear their own navbar space.
- Final CTA sections fill the viewport width.
- Cards use `rounded-2xl`; controls use `rounded-md`.
- Sections are filled compositions, not lone small banners.
- Use `LearningCard` for all learning items.
- Static copy lives in `src/features/marketing/content`; navigation paths live in `src/shared/config/routes.ts`.

## Product message rules

- QYVORA AI is BETA download only. Never show prices, plans, subscriptions, checkout or enterprise offers.
- The QYVORA AI status label is the fixed `BETA` label from `QYVORA_AI_BETA_LABEL`.
- The `/beta/qyvora-ai` download target comes from `VITE_QYVORA_AI_BETA_DOWNLOAD_URL`; the page, details, and prerender copy share that source.
- Details and prerender copy keep the phrase `14 embedded QYVORA framework binaries`.
- Related framework cards on the QYVORA AI page come from `QYVORA_AI_BETA_RELATED_PRODUCTS` and are BETA-only.
- QYVORA means Question Your Vulnerabilities, Own Risk, Adapt.
- Do not use another green accent or add promotional gradients.

## Validation

Run the full validation suite after marketing changes. Check prerender and sitemap parity when routes change.
