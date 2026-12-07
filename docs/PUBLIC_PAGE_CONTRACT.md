# Public Page Contract

> Last updated: 2026-11-27

This contract defines every public marketing page. A page is not complete until it meets this contract.

## Scope

Public pages use `PublicShell`. The shell owns `PublicNavigation` and `PublicFooter`. The hero clears its own navbar space.

Every public marketing or content hero uses `PublicHeroBand`. Its default `QyvoraMark` lockup replaces company-name text in kickers, so a kicker is the page or programme name only (`Learn`, `Blog`, `Services`). Auth, utility, legal, tool-doc, simulation detail, transactional, and profile surfaces are excluded. The landing hero is the one custom flagship exception.

Static copy lives in `src/features/marketing/content`. UI components render that copy. Do not hard-code marketing text in the page component.

## Page definition

Every public page defines all fields below.

| Field | Rule |
|---|---|
| `title` | Page title. Sentence case. Used in `<title>`. |
| `description` | One short summary. Used in the meta description. |
| `ogTitle` | Social title. May match `title`. |
| `ogDescription` | Social summary. May match `description`. |
| `canonical` | Canonical URL on `qyvora.org`. One per page. |
| `hero` | Kicker, `h1`, one-sentence description, and one primary CTA. |
| `primaryContent` | Main proof or product information. |
| `internalLinks` | At least two links to live public routes. |
| `finalCta` | One final action with a working destination. |
| `lastUpdated` | ISO date. Show it on the page where users need freshness. |

Pass these fields to `SEO` and to the page data builder. Keep prerender output in parity with these fields.

## Required section order

Use these seven sections in this order. Keep the ids stable.

| Order | Section | id | Rule |
|---|---|---|---|
| 1 | Hero | `hero` | Use `PublicHeroBand` with id `hero`. One `h1`. One primary CTA. No second H1. All copy and actions stay in one left-aligned content stack; the CTA is never centered in the hero and the `h1` stays adjacent to its description. |
| 2 | Credibility strip | `credibility` | Facts, stats, marks, or approvals. No empty banner. |
| 3 | Primary content | `primary-content` | Main product or service detail. Use a card recipe from `ui/card` (`MediaCard`, `ContentCard`, `PlanCard`, `ResourceCard`, `CtaCard`) or `SectionCard`. |
| 4 | Supporting content | `supporting-content` | Use cases, process, specs, or deeper detail. |
| 5 | FAQ | `faq` | Real questions and answers via shared `FaqAccordion` (`@/shared/components/marketing`). Link to related pages where useful. |
| 6 | Related products | `related-products` | Render through `RelatedContentSection` (`@/shared/components/marketing`, a `LearningCard` grid). Give every item real artwork: service `art`, simulation `logo`, bootcamp logo, or lab badge via `getLabBadgeImage`. LearningCard's `image`/`backgroundArtworks` produce the slanted media treatment automatically. Always before the final CTA. |
| 7 | Final CTA | `final-cta` | One primary action via `FinalCtaCard`. Place it directly before the footer. |

Do not add another section between these sections. If content does not fit, add it inside a supporting section.

## Layout rules

- Mobile first. Stack content before `md`. Use grids at `md` and `lg`.
- Full width by default. Use `px-3 md:px-4 lg:px-6`.
- No page `max-w-*`.
- Use `wc-*` only for prose, code, and terminal content. Do not add `wc-cta` to page shells.
- Section descriptions under a heading use `max-w-prose`, never `.wc-prose` (which is `margin-inline: auto` and would center them).
- Related-content blocks own no padding of their own: they sit inside the page's `PublicContainer` and `space-y-*` stack.
- Use `min-h-dvh` for content sections. Never use a fixed `h-dvh`.
- Use the shared card system from `@/shared/components/ui/card` for surfaces: `MediaCard`, `ContentCard`, `ProfileCard`, `PlanCard`, `ResourceCard`, `CtaCard`, `StatCard`, `StatGroupCard`, or `SectionCard`. Use `LearningCard` for learning items.
- All cards are full width inside their grid cell. All cards use `rounded-2xl`.
- Never hand-roll a card shell. `qyvora-local/no-local-card-shell` rejects `rounded-2xl` + `border` + `bg-surface` outside the shared card system.
- Product, service, programme, simulation, and blog cards must show real artwork through `MediaCard`; use `kind="photo"` for photography and `kind="logo"`/`kind="artwork"` for the slanted layered mark treatment.
- Keep section height stable when content changes.
- Split-screen sections with sparse text use `items-center`.
- Desktop content must not enter the navbar area or the next section.

## Typography and content

- One `h1`. Headings use weight 700 and sentence case.
- Use `text-kicker` for overlines. Overlines may be uppercase only at 12px or smaller.
- Body copy uses Ubuntu. Code, paths, commands, and terminal output use JetBrains Mono.
- Use short paragraphs. Use active voice.
- Follow the site-wide [QYVORA Content Style](CONTENT_STYLE.md) for plain language, headings, lists, and readability.
- Use `useTranslation()` for all user-facing strings.
- Use `Badge` for short status labels. Do not use a heading as a kicker.

## Links and CTAs

- One primary CTA per page. Supporting CTAs are secondary.
- Every CTA has a working destination.
- Do not use `#`, `javascript:`, or disabled links as CTA destinations.
- Every internal link points to a live route in `src/shared/config/routes.ts`.
- Add at least two internal links in the body.
- Every CTA gives the user a next step. Do not end with a dead end.
- Use `Button` for CTAs and `Link` for text links.

## QYVORA AI BETA

- QYVORA AI is an indexable public beta download.
- Show it as a download notice. Do not show it as a plan card.
- Never show prices, plans, subscriptions, checkout, or enterprise offers.
- Link QYVORA AI from public navigation, the human sitemap, and Related products.
- Use one primary CTA: download.
- QYVORA means Question Your Vulnerabilities, Own Risk, Adapt.
- Use only the single accent green.

## Route and SEO parity

When you add an indexable public route, update all of these in the same change:

- `src/shared/config/routes.ts`
- `src/app/router.tsx`
- `src/shared/config/indexableRoutes.json` (path, label, category, `lastmod`, `changefreq`, `priority`)
- `src/prerender.tsx` (`routeContent`; tool routes come from the tool registry)
- Public navigation, footer, and human sitemap data
- `docs/SEO.md` if the route count changes

Then run `npm run generate:seo` to regenerate `public/sitemap.xml` and `public/llms.txt`. `prebuild` runs it automatically before `vite build`; do not hand-edit the generated assets. Private, auth, admin, student, verification, callback and dynamic routes belong in `NON_INDEXABLE_PUBLIC_ROUTES` (`src/shared/config/indexableRoutes.ts`), never in the manifest.

## Definition of done

- The seven sections appear in order.
- The page definition has every required field.
- The final CTA has one working primary action.
- The page has no dead end.
- The page is mobile first and full width.
- `qyvora-local/no-legacy-app-style` passes.
- `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` pass.
