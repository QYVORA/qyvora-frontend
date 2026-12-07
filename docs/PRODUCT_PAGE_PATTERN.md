# Product Page Pattern

Use this pattern for every public product page. It sits under `PUBLIC_PAGE_CONTRACT.md` and `APP-UI-SYSTEM.md`. Keep the seven-section order from the public contract.

## Pattern map

| Pattern part | Public contract section | Rule |
|---|---|---|
| `ProductHero` | Hero | One `h1`, one short description, one primary CTA. |
| `ProofStrip` | Credibility strip | Facts, stats, marks, or approvals. |
| `BodySections` | Primary content + Supporting content | Main detail in `ContentCard`/`MediaCard` and `SectionCard`. |
| `UseCases` | Supporting content | Real tasks and users. |
| `Specs` | Supporting content | Version, platform, format, scope, and limits. |
| `FAQ` | FAQ | Short questions. Link to related routes. |
| `RelatedProducts` | Related products | Approved related products only. |
| `FinalCta` | Final CTA | One final action. No width wrapper. |

## ProductHero

- Use `SectionCard` or `MediaCard` as the surface. Use full width. Pass real product artwork through `MediaCard`.
- Show the kicker, `h1`, one-sentence description, and one primary CTA.
- Use `AppLogo` for the QYVORA identity.
- Use `ProductLogo` only when the product has an approved mark.
- If no `ProductLogo` exists, use the product name as text. Do not invent a mark.
- Keep the visual region stable across breakpoints.
- Do not add a second CTA to the hero.

## ProofStrip

Use `StatGroupCard`, `StatStrip`, or a row of `StatCard` tiles. Show only facts that can be verified.

Good proof content:

- release date
- supported platforms
- user count
- certification or standard
- open-source licence
- download source

Do not use marketing claims without evidence.

## BodySections

Use `SectionCard` for each major section. Use `ContentCard` for grouped items.

- Keep each section full width.
- Use one `h2` per section.
- Use short paragraphs and lists.
- Use `wc-prose` only for long prose. Do not add `wc-cta`.
- Section descriptions use `max-w-prose`, not `wc-prose`.
- Use `CodeBlock` for commands. Use `Terminal` for terminal output.
- Use domain components for domain marks.

## UseCases

Use a grid of `ContentCard` items. Each item has:

- a short title
- one sentence of context
- the user or team
- one link to a live route or action

Do not add fake customer names. Do not add stock testimonials.

## Specs

Use a definition list, `ContentCard`, or `Card` rows. Use `DocParamTable` when it exists. Until then, use a simple table with a header row.

Suggested fields:

| Field | Example |
|---|---|
| Status | beta |
| Platform | desktop |
| Download | installer |
| Docs | tool documentation route |
| Licence | use the approved licence text |
| Last updated | ISO date |

Do not show price, tier, or subscription fields.

## FAQ

- Use three to six questions.
- Use sentence-case questions.
- Keep answers short and direct.
- Link to a real route when the answer needs more detail.
- Do not repeat the whole hero copy.

## RelatedProducts

- Render the block with `RelatedContentSection` (`src/shared/components/marketing/RelatedContentSection.tsx`). It owns `SectionHeader` and the `LearningCard` grid, and no padding of its own.
- Give every item real artwork: `image` for logos, art, and photos; `backgroundArtworks` for layered slanted media; `icon` only when no asset exists.
- Use `LearningCard` for courses, labs, and HPB rooms.
- Use `Badge` for status labels.
- Show no more than three items.
- Link only to live routes.
- Always place this section **before** `FinalCta`.

## FinalCta

Use one `FinalCtaCard` section after RelatedProducts. See `COMPONENT_IMPLEMENTATION_GUIDE.md` for its defaults. Every public route ends this way, including nested tool docs and simulation detail pages.

- Use full width. No page `max-w-*`.
- Use one primary CTA.
- Give the CTA a working destination.
- Do not add another card inside the CTA card.

## QYVORA AI BETA

QYVORA AI is a public beta download. Treat it as a download notice. Do not treat it as a plan card.

Forbidden words on QYVORA AI surfaces:

- paid
- price
- pricing
- plan
- plans
- subscription
- checkout
- enterprise offer

Rules:

- Use one primary CTA: download.
- Link the download to the approved release asset.
- Link the docs to the approved QYVORA AI doc route.
- Add the beta status to the hero and Specs.
- Add QYVORA AI to public navigation and the human sitemap.
- Do not show a purchase button. Do not show a plan grid.

## Logo and domain rules

- Use `AppLogo` for the QYVORA identity.
- Use `ProductLogo` only for an approved product mark.
- Use `CpLogo` with every CP label. Use text only when the logo cannot fit.
- Use `CourseBadge`, `LabBadge`, `BootcampBadge`, `HpbAvatar`, and `StreakIcon` for their domains.
- Use course icons from the course icon map.
- Never pass a raw hex color to a brand component. Brand components resolve accent from `var(--color-accent)`.
- Use `object-contain` for logos and marks. Use `object-cover` for media images.
