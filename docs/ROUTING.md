# Routing

> **Status:** ✅ IMPLEMENTED  
> **Source:** `src/app/router.tsx`  
> **Strategy:** React Router with lazy-loaded pages

## Architecture

Route matching and shells are defined in `src/app/router.tsx`. `src/shared/config/routes.ts` supplies named paths for links. `src/shared/config/publicRoutes.ts` is the public route metadata source; `scripts/generate-public-route-manifest.mjs` derives the indexable route JSON consumed by `indexableRoutes.ts` and the SEO/prerender tooling.

## Route ownership and navigation contract

Each route has one job. Keep route matching, route metadata, navigation links, and page state connected through the existing route configuration instead of making a page choose its own destination.

| Concern | Owner | Rule |
|---|---|---|
| Which page renders and which shell wraps it | `src/app/router.tsx` | Add explicit routes before the public profile and `*` catch-alls. Keep lazy loading and route guards here. |
| Stable paths used by links and redirects | `src/shared/config/routes.ts` | Add named constants for new paths. Preserve distinct names for a hub tab and a detail page even if they share a topic. |
| Public route metadata and navigation grouping | `src/shared/config/publicRoutes.ts` | Keep route id, shell, page type, navigation group, label, SEO and indexability aligned with the router. |
| Indexing, prerendering and sitemap output | `src/shared/config/publicRoutes.ts` (source), generated `indexableRoutes.json`, and SEO/prerender tooling | Only public pages intended for search belong here. Do not index account, admin, status, callback or user-specific routes. |
| Visible menu and footer choices | The shell's navigation configuration (`PublicNavigation`, student navigation, admin navigation, footer data) | Link to a named route constant. Every entry must resolve to an actual route or a valid query state. Menus are curated; they do not need to list every route. |
| State inside a hub page | The hub URL query string | Read and update the URL when a tab changes so links, reloads, and browser history open the same selection. |

### Choose a hub tab or a detail route

- Use a query state when the user is choosing a section of one catalogue. The Learn hub uses `/learn?tab=labs`, `/learn?tab=bootcamp`, `/learn?tab=simulations`, and `/learn?tab=cp`. The Learn menu points to these sections.
- Use a detail route when a page has its own explanation, content, SEO metadata, or next action. For example, `/learn/hpb` and `/learn/qose` are programme pages; `/learn?tab=bootcamp` is the comparison and discovery view.
- Detail pages link back to their parent hub, and hub cards link forward to detail pages. Do not replace a detail destination with a catalogue tab when the user is following a specific item, or use an item detail page as the entry point for a whole category.
- Query values are part of the route contract. Keep them typed/centralized, validate unknown values, preserve unrelated query parameters, and update them when the user changes tabs.

### Shells and access areas

- Public marketing, legal, blog, and public learning pages use `PublicShell` and `SiteTopbar`.
- Login and account setup pages use their standalone auth layout.
- Signed-in learning and account pages use `AppShell`; access checks belong to the route guards, not a second navigation system.
- Admin pages use `AdminLayout` and admin-specific destinations. Never expose admin destinations in public or student menus.
- Full-screen tools are explicit exceptions to `AppShell`; document the exception beside the route.
- HTTP-style utility states use `SystemStatusPage` for shared presentation. The `/status/:state` route and error boundary share this component so 401, 404, 500, and related states do not become unrelated one-off pages.

### Adding a route without creating drift

1. Decide the audience, shell, access rule, route shape, and whether the page is a hub, catalogue, detail, document, or utility page.
2. Add its path to `routes.ts`, then add the matching route and wrapper in `router.tsx`.
3. For public routes, add or update the `publicRoutes.ts` record. Add it to the indexable manifest only when it should be publicly searchable and prerendered.
4. Add a navigation link only where it helps users find the page. Use the shared route constant and a sentence-case label; do not duplicate a category link to a detail page when a hub tab is the intended destination.
5. Add parent/child links and update this route table when the route changes the user journey. Check desktop, mobile, direct-link, refresh, and browser-back behavior.
6. Use the shared error and loading surfaces. Avoid page-local routing, status screens, or navigation chrome that disagrees with the shell.

Use plain labels and short descriptions. A route label should tell users what opens; route descriptions should explain the next step in familiar terms.

## Route Table

### Public Routes (PublicShell)

| Path | Type | Component | Description |
|------|------|-----------|-------------|
| `/` | Page | LandingPage | Marketing landing page |
| `/terms` | Page | TermsPage | Terms of service |
| `/privacy`, `/cookies`, `/security`, `/refund-policy`, `/accessibility`, `/acceptable-use` | Page | legal pages | Legal and trust documents |
| `/learn/hpb`, `/learn/qose` | Page | HpbPage, QosePage | Bootcamp detail pages |
| `/learn/qose/payment/callback`, `/qose/payment/callback` | Page | QosePaymentResultPage | Payment return handler (not indexable) |
| `/learn` | Page | LearnPage | Learning hub (`?tab=labs`, `bootcamp`, `simulations`, or `cp`) |
| `/courses`, `/courses/:courseId` | Redirect/page | CoursePage | Legacy course entry redirects to the Labs tab; course id opens a public lab detail |
| `/learn/simulations`, `/learn/simulations/:slug` | Page | SimulationsPage, SimulationPage | Simulation catalogue and detail |
| `/services` | Page | ServicesPage | Services overview |
| `/services/basic-web-application-pentest` | Page | BasicPentestPage | Basic pentest detail |
| `/services/standard-web-application-pentest` | Page | StandardPentestPage | Standard pentest detail |
| `/services/employee-cybersecurity-bootcamp` | Page | EmployeeBootcampPage | Employee training detail |
| `/leaderboard` | Page | LeaderboardPage | Public leaderboard |
| `/market` | Page | MarketPage | Public marketplace |
| `/tools`, `/tools/:slug` | Page | ToolsIndexPage, ToolLandingPage | Tool catalogue and product pages |
| `/docs` | Page | DocsIndexPage | Documentation catalogue under PublicShell |
| `/docs/tools/:slug` | Page | ToolDocView | Tool reference under PublicShell plus feature-owned docs navigation |
| `/about`, `/about/team` | Page | AboutPage, TeamPage | Company pages |
| `/blog` | Page | BlogsPage | Blog listing |
| `/blog/:slug` | Page | BlogPostPage | Individual blog post |
| `/cp` | Page | CyberCoinPage | CyberPoints explainer |
| `/contact` | Page | ContactPage | Operations desk contact |
| `/faq`, `/resources`, `/changelog` | Page | Utility pages | FAQ, cheat sheets, release notes |
| `/credentials`, `/status`, `/status/:state`, `/sitemap` | Page | Trust/utility pages | Credentials, live status and shared HTTP/system status states, human sitemap |
| `/ai` | Page | QyvoraAiBetaPage | QYVORA AI beta page; `/beta` redirects here |
| `/verify`, `/verify/:credentialId` | Page | VerifyPage | Credential verification (not indexable) |
| `/leaderboard/all` | Redirect | `→ /leaderboard` | Legacy redirect |
| `/hpb`, `/qose`, `/simulations`, `/blogs`, `/blogs/:slug`, `/team`, `/leadership`, `/zero-day-market`, `/beta`, `/beta/qyvora-ai` | Redirect | Current public paths | Legacy public URL aliases |
| `/:handle` | Page | PublicProfilePage | Public profile catch-all (not indexable) |

### Tool Documentation Routes (PublicShell + docs navigation)

Tool documentation routes under `/docs/tools/:slug` render `ToolDocView` inside `PublicShell` and the marketing-owned docs navigation layout. Their identity comes from `src/features/marketing/data/tools/registry.ts`; public documentation routes are indexable. Old root-level tool paths redirect into the docs path.

### Auth Routes (Standalone)

| Path | Component | Description |
|------|-----------|-------------|
| `/login` | LoginPage | Email/password login |
| `/register` | RegisterPage | Account registration |
| `/auth/callback` | AuthCallbackPage | OAuth callback |
| `/change-password` | ChangePasswordPage | Password change |
| `/mr-robot` | LoginPage | Admin login (from `ADMIN_PATH`) |

### Student Routes (AppShell)

| Path | Component | Description |
|------|-----------|-------------|
| `/dashboard` | DashboardPage | Student dashboard |
| `/dashboard/qose` | QoseRegistrationPage | QOSE registration |
| `/dashboard/bootcamps` | Redirect | Redirects to `/dashboard/labs` |
| `/dashboard/bootcamps/:bootcampId` | BootcampCoursePage / QoseCoursePage | Bootcamp curriculum browser |
| `/dashboard/bootcamps/:bootcampId/modules/:moduleId/rooms/:roomId` | BootcampRoomPage | Bootcamp room (module-based) |
| `/dashboard/bootcamps/:bootcampId/phases/:phaseId/rooms/:roomId` | BootcampRoomPage | Bootcamp room (phase-based) |
| `/dashboard/courses` | Redirect | Redirects to `/dashboard/labs` |
| `/dashboard/courses/:courseId` | CourseLessonPage | Course lesson viewer |
| `/dashboard/marketplace`, `/dashboard/wallet` | MarketplacePage, WalletPage | CP marketplace and wallet |
| `/dashboard/profile`, `/dashboard/profile/:username` | ProfilePage | Own or public-facing profile view |
| `/dashboard/certificates`, `/dashboard/notifications` | CertificatesPage, NotificationsPage | Certificates and notifications |
| `/dashboard/settings`, `/dashboard/settings/:section` | SettingsPage | Account settings |
| `/dashboard/competitive`, `/dashboard/networks` | CompetitivePage, NetworksPage | Competitive and network features |
| `/dashboard/labs` | LabsPage | Lab selection grid |
| `/dashboard/labs/:labSlug` | Lab pages | Privesc, passwords, SQL injection, OSINT, kill chain, web access control, API security, automation, methodology, network security, WLAN security, AD enumeration, attack paths |
| `/dashboard/learning-blocks-demo`, `/dashboard/ui-kit` | Demo pages | DEV-only routes |

### Legacy Redirects (Student)

| Path | Redirects To |
|------|-------------|
| `/bootcamps` | `/dashboard/labs` |
| `/marketplace` | `/dashboard/marketplace` |
| `/profile` | `/dashboard/profile` |
| `/notifications` | `/dashboard/notifications` |
| `/settings` | `/dashboard/settings` |

### Tool Full-Screen Routes (no AppShell chrome)

| Path | Component | Description |
|------|-----------|-------------|
| `/dashboard/tools/terminal` | TerminalToolPage | Full-screen terminal |
| `/dashboard/tools/network-visualizer` | NetworkVizToolPage | Full-screen network visualizer |

### Admin Routes (AdminLayout)

| Path | Component | Description |
|------|-----------|-------------|
| `/mr-robot/dashboard` | AdminDashboardPage | Admin dashboard |

### Catch-All Routes

| Path | Component | Description |
|------|-----------|-------------|
| `/:handle` | PublicProfilePage | User public profile by handle |
| `*` | NotFoundPage | 404 page |

## Indexable routes

Only indexable routes from `publicRoutes.ts` are prerendered, listed in `public/sitemap.xml` and published in `public/llms.txt`. `NON_INDEXABLE_PUBLIC_ROUTES` lists excluded public or public-shell routes, including `/verify`, `/verify/:credentialId`, payment callbacks, dynamic `/courses/*`, `/:handle`, and all auth/admin/student routes. Add a public route record first, then follow the SEO workflow to regenerate derived files; see **[SEO.md](SEO.md)**.

## Route Guards

Student routes are gated by `StudentShellGate` + `StudentOnly`, admin routes by `AdminShellGate` + `AdminOnly`. Guests are redirected to `/login` with a `redirect` query parameter; admins are redirected away from student routes and vice versa.

## Lazy Loading

Page components are lazy-loaded via `React.lazy()` and wrapped in `Suspense` by the `Wrap` component, which also mounts `PageRouteReady` for the central `PageLoader`.

## Page Transitions

Routes use `AnimatePresence` from Motion with a 0.15s opacity transition.

## 404 Handling

The catch-all `*` route renders `NotFoundPage` with `<SEO noindex />`; `public/404.html` is served for unmatched static requests.
