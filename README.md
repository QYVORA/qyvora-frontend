# QYVORA OFFSEC — Frontend

**Last Updated:** 2026-11-23

React 19 + Vite 6 frontend for the QYVORA offensive security training platform.

## Platform services

This frontend is one of four independent QYVORA services: `qyvora-frontend` (this repo, UI), `qyvora-backend` (auth, enrollment, progress, XP/CP), `qyvora-chain` (blockchain), and `qyvora-learning-content-api` (curriculum definition, validation, version metadata and content delivery; https://github.com/QYVORA/qyvora-learning-content-api.git). The frontend calls the core backend only; the backend proxies learning content from the content API. The frontend does not call the content API directly or hold its service credentials.

## Recent Features (2026)

- **Learning System V2** - Semantic block architecture with 13 component types
- **PWA Support** - Installable, offline-capable progressive web app
- **Certificate System** - Certificate template system with admin management
- **Services Methodology** - Expanded service offering documentation
- **Badge Primitives** - Reusable badge/trophy component system
- **WebP Optimization** - Automatic image conversion for faster loading

## Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | React + Vite | React 19.2.7, Vite 6.2.0 |
| Language | TypeScript | 5.8.2 |
| Styling | Tailwind CSS | 4.1.14 |
| Routing | React Router | 7.18.2 |
| Animation | Motion | 12.23.24 |
| Icons | Lucide React | 0.546.0 |
| HTTP Client | Axios | 1.15.2 |
| State | Context API | Auth, Theme, Toast, Modal |
| UI Primitives | Radix UI | Dialog, Tooltip |
| Markdown | React Markdown | 10.1.0 |
| Diagrams | XYFlow React | 12.11.2 |

## Quick Start

```bash
npm install
cp .env.example .env
# Set VITE_API_BASE_URL to your backend URL
npm run dev
```

Runs at `http://localhost:5173`.

## Environment Variables

```env
# Local dev — uses the Vite /api proxy to http://localhost:3000
VITE_API_BASE_URL=/api

# Production — points to deployed backend
VITE_API_BASE_URL=<YOUR_API_BASE_URL>
```

No frontend content API env vars or service credentials are required; service auth belongs to backend/content API.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server on port 5173 |
| `npm run build` | Production build to `dist/` |
| `npm run lint` | ESLint check |
| `npm run preview` | Preview production build locally |

## Image Optimization

The project automatically optimizes images to **WebP** for faster loading speeds.

- **Automatic Conversion**: Any `.png`, `.jpg`, or `.jpeg` file added to the `public/` folder is automatically converted to `.webp` during development or build.
- **Invisible Integration**: The development server and build process automatically serve/use the `.webp` versions even if you reference the original extension in your code.
- **Tools used**: `sharp` (for high-performance conversion) and a custom Vite plugin (`vite-plugin-webp-conversion.ts`).

To add a new image:
1. Drop your `.png` or `.jpg` into `public/`.
2. Reference it as `.webp` in your code (e.g., `<img src="/assets/my-image.webp" />`).
3. The plugin handles the rest.

## Code & Folder Structure Rules

Code ownership, directory placement, naming, shared component boundaries, and migration rules live in [Frontend Structure](docs/FRONTEND_STRUCTURE.md). This guide replaces the former hand-maintained tree, which had become inaccurate. The UI component and visual standards are indexed in [the documentation guide](docs/README.md).

## Routes

| Path | Access | Page |
|---|---|---|
| `/` | Public | Landing page (scroll-snap sections) |
| `/terms` | Public | Terms of Service |
| `/blogs/:slug` | Public | Individual blog post |
| `/anansi` | Public | Redirects to `/#anansi` (landing section) |
| `/services` | Public | Redirects to `/#services` (landing section) |
| `/hpb` | Public | Redirects to `/#bootcamp` (landing section) |
| `/courses` | Public | Redirects to `/#courses` (landing section) |
| `/team` | Public | Redirects to `/#team` (landing section) |
| `/blogs` | Public | Redirects to `/#blogs` (landing section) |
| `/leaderboard` | Public | Redirects to `/#leaderboard` (landing section) |
| `/zero-day-market` | Public | Redirects to `/#market` (landing section) |
| `/login` | Public | Login |
| `/register` | Public | Register |
| `/forgot-password` | Public | Password reset request |
| `/verify-email` | Public | Email verification |
| `/change-password` | Auth | Password change |
| `/dashboard` | Student | Main dashboard |
| `/dashboard/bootcamps/:bootcampId` | Student | Curriculum map |
| `/dashboard/bootcamps/:bootcampId/phases/:phaseId/rooms/:roomId` | Student | Room walkthrough |
| `/dashboard/courses` | Student | Enrolled courses |
| `/dashboard/courses/:courseId` | Student | Course lesson |
| `/dashboard/labs` | Student | Attack Labs overview (13 labs) |
| `/dashboard/labs/privesc` | Student | Privilege escalation lab |
| `/dashboard/labs/passwords` | Student | Password cracking lab |
| `/dashboard/labs/sql-injection` | Student | SQL injection lab |
| `/dashboard/labs/osint` | Student | OSINT lab |
| `/dashboard/labs/kill-chain` | Student | Kill chain lab |
| `/dashboard/marketplace` | Student | CP marketplace |
| `/dashboard/profile` | Student | Operator profile |
| `/dashboard/settings` | Student | Settings |
| `/dashboard/networks` | Student | Network lab |
| `/dashboard/tools/terminal` | Student | Full-screen terminal |
| `/dashboard/tools/network-visualizer` | Student | Full-screen network visualizer |
| `/mr-robot/dashboard` | Admin | Admin dashboard |
| `/:handle` | Public | Public profile |
| `/*` | Public | Catch-all 404 |

## Deployment

Deployed on Netlify. Every push to `master` triggers a production deploy.

```bash
# Build
npm run build

# Preview locally
npm run preview
```

Set `VITE_API_BASE_URL` in the Netlify project environment variables to the permanent API
host: `https://api.qyvora.org/api` (created 2026-10-19; see `knowledge/qyvora-docs/00-company-records/SUBDOMAINS.md`). Never
`https://qyvora.org/api` — that path returns `index.html`, not JSON.

## License

Copyright (c) 2026 QYVORA. All rights reserved.

This repository contains proprietary, closed-source QYVORA software. No
permission is granted to copy, redistribute, modify, sublicense, or
commercially exploit the code unless explicitly authorized in writing by
QYVORA. This is not an open-source project. See `LICENSE`.

## CI pre-push checks

Run from the repository root before pushing:

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
node scripts/check-dependabot-dirs.mjs
```
