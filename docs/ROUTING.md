# Routing

> **Status:** ✅ IMPLEMENTED  
> **Source:** `src/app/router.tsx`  
> **Strategy:** React Router with lazy-loaded pages

## Architecture

Routes are defined in `src/app/router.tsx` — the single source of truth for all client-side routing. Indexable static routes (the subset that is prerendered and published to sitemap/llms) live in `src/shared/config/indexableRoutes.json`; `src/shared/config/indexableRoutes.ts` exports the typed `PATHS`, `ROUTES` and `NON_INDEXABLE_PUBLIC_ROUTES`.

## Route Table

### Public Routes (PublicShell)

| Path | Type | Component | Description |
|------|------|-----------|-------------|
| `/` | Page | LandingPage | Marketing landing page |
| `/terms` | Page | TermsPage | Terms of service |
| `/privacy`, `/cookies`, `/security`, `/refund-policy`, `/accessibility`, `/acceptable-use` | Page | legal pages | Legal and trust documents |
| `/hpb` | Page | HpbPage | Hacker Protocol Bootcamp overview (no per-phase public routes) |
| `/qose` | Page | QosePage | Offensive Security Engineer Bootcamp overview |
| `/qose/payment/callback` | Page | QosePaymentResultPage | Payment return handler (not indexable) |
| `/learn` | Page | LearnPage | Public learning hub (`?tab=` deep-links) |
| `/courses`, `/courses/:courseId` | Page/redirect | CoursePage | Legacy course entry and public lab detail (not indexable) |
| `/simulations` | Page | SimulationsPage | Public simulation catalogue |
| `/simulations/:slug` | Page | SimulationPage | Simulation detail (`/simulations/terminal` and `/simulations/network-visualizer` are indexable) |
| `/services` | Page | ServicesPage | Services overview |
| `/services/basic-web-application-pentest` | Page | BasicPentestPage | Basic pentest detail |
| `/services/standard-web-application-pentest` | Page | StandardPentestPage | Standard pentest detail |
| `/services/employee-cybersecurity-bootcamp` | Page | EmployeeBootcampPage | Employee training detail |
| `/leaderboard` | Page | LeaderboardPage | Public leaderboard |
| `/zero-day-market` | Page | MarketPage | Public marketplace |
| `/tools` | Page | ToolsIndexPage | Tool documentation index |
| `/about`, `/team`, `/leadership` | Page | About/Team/Leadership pages | Company pages |
| `/blogs` | Page | BlogsPage | Blog listing |
| `/blogs/:slug` | Page | BlogPostPage | Individual blog post (the eight published posts are indexable) |
| `/cp` | Page | CyberCoinPage | CyberPoints explainer |
| `/contact` | Page | ContactPage | Operations desk contact |
| `/faq`, `/resources`, `/changelog` | Page | Utility pages | FAQ, cheat sheets, release notes |
| `/credentials`, `/status`, `/sitemap` | Page | Trust/utility pages | Credentials, live status, human sitemap |
| `/beta`, `/beta/qyvora-ai` | Page | Beta pages | Indexable public beta announcements |
| `/verify`, `/verify/:credentialId` | Page | VerifyPage | Credential verification (not indexable) |
| `/leaderboard/all` | Redirect | `→ /leaderboard` | Legacy redirect |
| `/blogs/hacker-protocol-book` | Redirect | `→ /blogs/hacker-protocol-bootcamp` | Legacy redirect |
| `/:handle` | Page | PublicProfilePage | Public profile catch-all (not indexable) |

### Tool Documentation Routes (DocsShell)

Fifteen explicit routes — `/anansi`, `/toha3ee`, `/jabari`, `/aksum`, `/shaka`, `/nzinga`, `/sekhmet`, `/mansa`, `/amanirenas`, `/amina`, `/sundiata`, `/timbuktu`, `/kush`, `/imhotep`, `/qyvora-common` — render `ToolDocView`. Their identity comes from `src/features/marketing/data/tools/registry.ts`; all are indexable.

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

Only the manifest routes are prerendered, listed in `public/sitemap.xml` and published in `public/llms.txt`. `NON_INDEXABLE_PUBLIC_ROUTES` lists every excluded public or public-shell route, including `/verify`, `/verify/:credentialId`, `/qose/payment/callback`, dynamic `/courses/*`, `/:handle`, and all auth/admin/student routes. Add an indexable route by editing the manifest and running `npm run generate:seo`; see **[SEO.md](SEO.md)**.

## Route Guards

Student routes are gated by `StudentShellGate` + `StudentOnly`, admin routes by `AdminShellGate` + `AdminOnly`. Guests are redirected to `/login` with a `redirect` query parameter; admins are redirected away from student routes and vice versa.

## Lazy Loading

Page components are lazy-loaded via `React.lazy()` and wrapped in `Suspense` by the `Wrap` component, which also mounts `PageRouteReady` for the central `PageLoader`.

## Page Transitions

Routes use `AnimatePresence` from Motion with a 0.15s opacity transition.

## 404 Handling

The catch-all `*` route renders `NotFoundPage` with `<SEO noindex />`; `public/404.html` is served for unmatched static requests.
