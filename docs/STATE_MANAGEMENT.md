# State Management

> **Status:** ✅ IMPLEMENTED  
> **Approach:** React Context + Local State (No Redux/Zustand)  
> **Contexts:** AuthContext, ThemeContext, ToastContext

## Philosophy

QYVORA Frontend uses **React Context + local component state** exclusively. No global state library (Redux, Zustand, Jotai) is used. This is intentional — the app's state is largely server-driven, and Context provides sufficient provider-level state without added complexity.

## State Architecture

```mermaid
graph TD
    A[React Context Providers] --> B[AuthContext]
    A --> C[ThemeContext]
    A --> D[ToastContext]
    E[URL State] --> F[React Router]
    G[Server State] --> H[Axios + Interceptors]
    I[Local State] --> J[useState/useReducer]
    K[Custom Hooks] --> L[usePopupManager]
    K --> M[useGsap]
    K --> N[usePreferences]
```

## Context Providers

### AuthContext

**Source:** `src/core/contexts/AuthContext.tsx`

| Value | Type | Description |
|-------|------|-------------|
| `user` | `User \| null` | Current authenticated user object |
| `isAdmin` | `boolean` | Whether user has admin role |
| `login` | `(email, password) => Promise<void>` | Authenticate and set user |
| `logout` | `() => Promise<void>` | Clear session and user |
| `loading` | `boolean` | Initial auth check in progress |

The user object contains: `uid`, `username`, `email`, `role`, `cp`, `displayName`, `avatar`, `bio`, `handle`, `socialLinks`, `joinedAt`.

### ThemeContext

**Source:** `src/core/contexts/ThemeContext.tsx`

Manages dark/light theme switching. The default mode is `system` — a device-following theme (`prefers-color-scheme`), tracked live via `matchMedia`; the inline `index.html` bootstrap applies it before first paint to avoid a flash. Users may pin `dark`/`light` or return to `system` from Settings. Explicit choices persist in `qyvora_theme`. `data-theme-persist="dark"` isolates dark-only surfaces (admin, code blocks).

### ToastContext

**Source:** `src/core/contexts/ToastContext.tsx`

| Value | Type | Description |
|-------|------|-------------|
| `addToast` | `(message, type, options?) => string` | Show a toast; returns its id |
| `removeToast` | `(id) => void` | Dismiss one toast by id |
| `clearToasts` | `() => void` | Dismiss every visible toast |

Toast types: `success`, `error`, `info`, `warning`. Optional `ToastOptions`
adds `title`, `duration` (3s–15s), `action` (`{ label, onClick }`), `id`, and
`dedupe`. Defaults: 4s success, 5s info, 6s warning, 8s error.

UX contract: every toast has a visible 44px dismiss control, a countdown
progress bar, pauses on hover/focus, supports swipe-to-dismiss and Escape, and
the stack is capped at 4 with duplicate messages replaced (not stacked).

## URL State

React Router provides URL-based state for:

- **Route parameters:** `useParams()` for `:courseId`, `:labType`, `:slug`, `:handle`
- **Location:** `useLocation()` for current path, search params
- **Match:** `useMatch()` for conditional route matching (e.g., detecting course vs. bootcamp room)
- **Navigation:** `useNavigate()` for programmatic routing

## Server State

All server state flows through the Axios client (`src/core/services/api.ts`):

- No client-side cache (React Query, SWR not used)
- Fresh data fetched on each page load
- Token refresh handled transparently by interceptors
- Error responses surfaced via ToastContext

## Custom Hooks

| Hook | Source | Purpose |
|------|--------|---------|
| `usePopupManager` | `src/core/hooks/usePopupManager.ts` | Single canonical overlay queue (onboard/consent/tour/community/install) |
| `usePWA` | `src/core/hooks/usePWA.ts` | Mirrors the PWA service singleton: install prompt, worker update, online status |
| `useAutoPlay` | `src/core/hooks/useAutoPlay.ts` | Carousel auto-advance with reduced-motion support |
| `useGsap` | `src/shared/hooks/useGsap.ts` | GSAP animation setup |
| `usePreferences` | `src/shared/hooks/usePreferences.ts` | User preference persistence |

## Local Component State

The majority of UI state lives in component-level `useState`:

- Form inputs, modals, dropdowns, tabs
- Loading states for async operations
- Optimistic UI updates
- Animation state (scroll position, visibility)

This is deliberate — keeping state local reduces re-render scope and simplifies debugging.

## Why No Global State Library

1. **Server-driven app** — Most data comes from the API, not client-generated
2. **Simple provider state** — Auth, theme, and toasts are the only cross-cutting concerns
3. **Performance** — Local state avoids unnecessary re-renders
4. **Bundle size** — No Redux/Zustand adds zero bytes
5. **Complexity** — Context + hooks covers all use cases without abstraction overhead

If the app grows to require complex client-side state (e.g., real-time collaboration, offline-first), Zustand would be the recommended addition due to its minimal API and zero boilerplate.
