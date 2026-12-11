# QYVORA Background & Texture

How surfaces, bands, and textures are composed. Default cards use the flat
token surface ladder; the four semantic card tones use restrained accent
gradients from `src/styles/index.css` to mark visual priority. A curated set of
**purpose-generated dark background images** backs named regions such as the
landing hero, featured-learning band, final CTA, auth, and 404.

## Surface ladder (tokens)

Pages sit on `bg-canvas`. Components lift through the ladder — never use raw
hex blacks:

- `bg` → `bg-alt` → `bg-card` → `bg-elevated` (dark: `#000000` → `#080808` →
  `#050505` → `#0b0b0b`; light theme has intentional green-grey counters,
  not pure white)
- `bg-bg-card` = the default card surface; `surface`/`surface-raised` CSS
  classes compose the same tokens with `border-border-subtle`
- `bg-accent-dim` / `bg-accent/10` for accent-tinted panels and icon tiles
  (always paired with an `accent`/`border-accent/*` foreground)
- Separator bands: alternate a flat section on `bg-surface` for rhythm
  (landing Path/Proof blocks)

Card priority tones are applied only through shared `Card` variants: `hero`
for the primary objective or balance, `feature` for a notable feature, `strip`
for a supporting horizontal panel, and `header` for a section lead. Ordinary
cards remain flat. Their four gradients are tokenized in `index.css` and use
only the QYVORA accent blended into the active canvas.

## Generated background art

A curated set of generated dark scenes lives in `src/assets/backgrounds/` and
backs high-emphasis marketing regions:

| Region | Component | Files in `src/assets/backgrounds` |
|---|---|---|
| Landing hero (desktop + mobile scene) | `HeroBlock` | `hero-desktop` (left-aligned scene, `hidden lg:block`), `hero-mobile` (portrait, `object-bottom`) |
| Featured-learning band | `FeaturedLearningBlock` | `featured-learning-band` (subtle squad patrol behind the section heading and card grid) |
| HPB page header band | `PublicHeroBand` in `BootcampPageTemplate` | official HPB badge, not a generated scene |
| QOSE page header band | `PublicHeroBand` in `BootcampPageTemplate` | official QOSE badge, not a generated scene |
| CP page header band | `PublicHeroBand` in `CyberCoinPage` | `cp-header` |
| Final CTA card (Dobia signs off) | `FinalCtaCard` with `background` | `final-cta-dobia` |
| Auth hero panel | `AuthHero` | `auth-dobia` (Dobia keeps watch) |
| Not found | `NotFoundPage` / `SystemStatusPage` | `notfound-dobia` |

**Delivery**: one `.webp` (quality 80) per image is committed; the large `.png`
sources are gitignored (`src/assets/backgrounds/*.png`) and kept outside the
repo. `vite-plugin-webp-conversion` has nothing left to convert in dev, so the
committed `.webp` are the source of truth.

`FinalCtaCard` owns the final CTA pattern. Its path is
`src/shared/components/marketing/FinalCtaCard.tsx`. Every instance defaults to
the shared final CTA scene with one `wc-cta` wrapper, one `bg-canvas/70` scrim,
and a 360px/400px responsive minimum height.
`FinalCtaBlock` and `ProgrammeCtaCard` are legacy page instances. Do not copy
their markup or flatten the card into a strip. Use `FinalCtaCard` for new work.

## Public hero band

`PublicHeroBand` (`src/shared/components/marketing/PublicHeroBand.tsx`) owns the
hero region for every public marketing and content page with `DottedMapOverlay`,
a slanted official mark, and a single left-aligned content column. It reuses
`.hero-band`, `.hero-art`, and `.hero-shade`; `.learning-hero-*` remain aliases
for learning detail heroes. Auth, utility, legal, tool-doc, simulation detail,
transactional, and profile surfaces are out of scope. The landing hero remains
the one custom flagship hero.

`PublicHeroBand` defaults the lockup mark and decorative art to `QyvoraMark`.
Use the logo instead of a company-name prefix in kickers: `Learn`, `Blog`,
`Services`, and so on. Pass `mark` for programme or product marks such as
`BootcampLogo` or `CpLogo`.

Every public hero must keep the kicker, `h1`, description, metadata, stats, and
actions in one left-aligned stack. The action row is always at the start of the
content column, never centered in the page. Desktop pages keep the mark and
description at the left gutter; decorative art never carries content.

Pass `heroArtSrc` for image marks (bootcamp logos, product logos) or `heroArt`
for inline SVG overrides. Do not add generated background art to a public hero.

## Accent dotted map overlay

`DottedMapOverlay` reuses `getDottedMapBg` from `src/shared/utils/dottedMap.ts`. It is the only approved non-raster background texture. Use it on high-emphasis headers, not on ordinary cards:

- `ProfileBanner` — profile header only.
- `LearningHero` — course, lab, and bootcamp detail headers.
- `PublicHeroBand` — public page heroes with a slanted official mark.
- `DashboardHero` — the one dominant dashboard banner.
- Blog `CTA` cards.
- `CertificateRenderer` — certificate preview at very low opacity.

Keep the parent `relative`, place the overlay before the content, and use low opacity. The overlay is `pointer-events-none`, so it must never wrap controls. Do not stack it over generated art or add a scrim over it.

**Implementation pattern** (all of these, every time):

1. Region root: `relative overflow-hidden` (+ the region's surface token).
2. Decorative image first child:
   `<img src={…} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover" />`.
   Hero desktop/mobile swap via `hidden lg:block` / `block lg:hidden`; the
   mobile scene uses `object-bottom` so the squad stays visible on tall phones.
3. Content sits in a `relative` sibling above the image.
4. Region root carries `data-theme-persist="dark"` so copy keeps dark-theme
   tokens (light-on-dark) even in light mode — the images are dark scenes.
   `ProgrammeHeroCard` pins the root for programme heroes. `FinalCtaCard` pins
   the root when `background` is set. A page does not add this root.
5. **Never** put an opacity/scrim/blur overlay over the art — colors stay full.
   Readability comes from the dark art + forced-light text, not from dimming.

The old `bg-gradient-to-* from-canvas via-canvas/85 to-transparent` hero and
carousel edge fades were removed when this art landed — no canvas-fade masks
remain.

## Available CSS texture utilities

`src/styles/index.css`:

- `.dot-grid` — 24px radial accent-dot texture (`--dot-color`).
- `.grid-fade` — faint column grid with a fade-to-transparent backdrop.
- `.border-beam` / `.nav-border-beam` — animated 1px conic/linear accent
  borders (`@property --beam-angle` or the nav sweep). Inner content needs
  `relative z-content-raised`.
- Dark-persistence: `data-theme-persist="dark"` forces dark tokens on a subtree
  even in light mode. Used by `PublicFooter`, `AdminLayout`, `AuthFormLayout`,
  `CodeBlock`, `NotFoundPage`, and every generated-art region listed above.
  This is how dark terminal/code blocks (and copy over dark art) survive the
  light theme.

Some utilities are currently unreatched (kept as system utilities) — verify
they are needed for a feature before using; do not stack them.

## Light theme behavior (Phase G.27)

- Light mode is not "everything white": `[data-theme="light"]` overrides in
  `index.css` set soft green-grey counters (`#E9ECE4` canvas) with intentional
  shadows and stronger borders; surfaces deepen as they lift
  (`#DFE3D8` → `#D3D9CB`), mirroring the dark ramp.
- Terminals and code blocks stay dark technical in light mode: `CodeBlock`
  carries `data-theme-persist="dark"`, and `SimulatedTerminal` is hardcoded
  dark (`#0c0c0c`) with the accent-green cursor/exec palette.
- Regions backed by the generated dark art keep dark tokens via
  `data-theme-persist="dark"` (the same mechanism), so they read correctly in
  both themes.
- `--color-hero-*` variables exist for the dark and light hero glow; use the
  token, not a hardcoded light/dark value.

## Rules

- Raster background art is used **only** on the regions listed above;
  everything else stays on flat token surfaces.
- All public content heroes share `PublicHeroBand`; do not re-inline the
  `relative overflow-hidden` + `<img>` + `relative` copy pattern on a page.
- `PageHeader` and `PageHero` are not public page heroes. Use them only on
  excluded app, utility, legal, or tool surfaces.
- Public hero content is always left-aligned. Never center the CTA or separate
  the `h1` from its description on desktop.
- Never write `QYVORA · Page` kickers. The default `QyvoraMark` lockup replaces
  the company name; the kicker names only the page or programme.
- `FinalCtaCard` owns every final CTA panel. Pass the shared scene with
  `background`. `FinalCtaBlock` and `ProgrammeCtaCard` are legacy page instances.
  Do not copy their markup or add a second CTA panel over the same art.
- No `drop-shadow` on every card; only the one raised-overlay shadow
  (`--elevation-raised`) and accent glows on high-emphasis elements.
- In dark mode keep pure black (`#000000`) for the canvas; in light mode use the
  green-grey counter, never sterile white.
- No opacity/blur/scrim over the generated art — images keep full color.
- Texture (dots/border beam) belongs on a handful of high-emphasis elements,
  never scattered across whole pages.
