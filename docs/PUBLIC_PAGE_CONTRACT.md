# Public Page Contract

> Last updated: 2026-11-25

This document defines the required shape of every public marketing page.

## Scope

Public pages use `PublicShell`. The shell owns `PublicNavigation` and `PublicFooter`. Hero sections clear their own navbar space.

## Required structure

1. One `h1` in the page hero or `PageHeader`.
2. One canonical `SEO` block with title, description and canonical URL.
3. Page-level content uses `px-3 md:px-4 lg:px-6`; do not add `max-w-*` page containers.
4. Content sections use `min-h-dvh`, never fixed `h-dvh`.
5. Use shared primitives from `src/shared/components/ui`.
6. Use `Button` for CTAs, `Card` or `SectionCard` for surfaces, and `Link` for internal destinations.
7. Use `text-kicker` for overline text. Overlines may be uppercase only at 12px or smaller.
8. Headings are weight 700 and sentence case.
9. Static page copy lives in `src/features/marketing/content`; UI components render that data instead of hard-coding marketing text.

## Product rules

- QYVORA AI is an indexable **public beta download**; link it from public navigation and the human sitemap. Do not show prices, plans, subscriptions, checkout or enterprise offers.
- QYVORA means Question Your Vulnerabilities, Own Risk, Adapt.
- Use the single accent green. Do not introduce another accent color.

## SEO and prerender parity

When adding a public route, update all of these in the same change:

- `src/shared/config/routes.ts`
- `src/app/router.tsx`
- `vite.config.ts` prerender routes
- `src/prerender.tsx` route content
- `public/sitemap.xml`
- Public navigation, footer and human sitemap data
- `docs/SEO.md` if the route count changes

## Validation

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. For v2 surface files, `qyvora-local/no-legacy-app-style` must pass.
