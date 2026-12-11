# API Integration

> **Status:** ✅ IMPLEMENTED  
> **Source:** `src/core/services/api.ts`  
> **Client:** Axios with interceptors for auth and CSRF

## Service boundary

The frontend calls the core backend only. `qyvora-learning-content-api` is a separate
service that owns curriculum definitions, validation, version metadata and content
delivery; the core backend is its sole authorized client. Backend -> content API is
implemented for lesson/lab reads. The frontend has no content API references, no
content API env vars and no service credentials. Production learning routes render
structured blocks returned by the backend; legacy local content files remain only
where older non-learning routes still import them.

**Data calls:** use the validated `request` wrapper from `src/core/services/request.ts`
for all API reads (see AGENTS.md "API Data Safety"); `api.ts` is the transport and
interceptor layer, not the entry point for component/service data calls.

## Architecture

```mermaid
graph LR
    A[Component] --> B[Axios Instance]
    B --> C[Request Interceptor]
    C --> D[Bearer Token + CSRF Header]
    D --> E[Backend API]
    E --> F[Response Interceptor]
    F --> G{Status?}
    G -->|200| H[Return Data]
    G -->|401| I[Silent Refresh]
    I --> J[Retry Request]
    G -->|403| K[CSRF Recovery]
    K --> L[Retry Request]
    G -->|Other| M[Reject Promise]
```

## Learning Content Reads

`src/core/services/learningContent.ts` calls the backend learning proxy only:

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `getLesson(lessonId)` | `GET /student/learning/lessons/:lessonId` | Structured lesson blocks for `LearningContentRenderer` |
| `getLab(labId)` | `GET /student/learning/labs/:labId` | Structured lab blocks |
| `listModuleLessons(moduleId)` | `GET /student/learning/modules/:moduleId/lessons` | Metadata-only lesson list |

Responses are validated by zod schemas in `src/core/services/responseSchemas.ts`. `apiBlockAdapter.ts` maps API block shapes to frontend `LearningBlock` types. The frontend never requests `x-include-answers` or calls the content API directly.

## Runtime Fetch Exceptions

All QYVORA backend data reads go through `request`. Two browser-only call sites use `fetch` because they do not read QYVORA backend data:

| File | Purpose | Required guard |
|---|---|---|
| `src/features/marketing/components/tools/hooks/useToolRelease.ts` | Public GitHub release lookup for install buttons | Zod `githubReleaseSchema` through `safeParse`, with a safe unavailable fallback |
| `src/features/marketing/landing/utils/landingCache.ts` | Cache Storage prefetch of landing-page images | Cache Storage API only; binary responses are not parsed as data |

`src/core/services/__tests__/apiDataSafety.test.ts` enforces these exceptions and checks that every static `request.*` URL has an explicit schema in `src/core/services/responseSchemas.ts`. A new raw `fetch` or `authApi` call, a missing schema, or removal of an exception's guard marker fails the test.

## Axios Instances

**Source:** `src/core/services/api.ts`

### Primary Instance (`api`)

Used for all API calls except token refresh:

```typescript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,  // Send httpOnly cookies
});
```

### Auth Instance (`authApi`)

Separate instance for `/auth/refresh` only — avoids infinite interceptor loop:

```typescript
const authApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
});
```

## Request Interceptor

Adds authentication headers to every outgoing request:

| Header | Value | Source |
|--------|-------|--------|
| `Authorization` | `Bearer <accessToken>` | In-memory token |
| `X-CSRF-Token` | `<csrfToken>` | localStorage |

## Response Interceptor

Handles two scenarios:

### 401 Unauthorized → Silent Refresh

1. Extract refresh token from httpOnly cookie
2. Call `/auth/refresh` via `authApi`
3. Extract new access token from response
4. Update in-memory token
5. Retry original request

Refresh is **de-duplicated** — concurrent 401s share a single refresh promise.

### 403 Forbidden → CSRF Recovery

1. On `Invalid/Missing CSRF token`, call `GET /auth/me` (CSRF-exempt); refresh the access token first if none is held in memory
2. Seed/update the CSRF token from that response (clear the stale local token if absent)
3. Retry the original request with the recovered CSRF token once

## Token Storage Model

| Token | Storage | Lifetime |
|-------|---------|----------|
| Access token | In-memory (JS variable) | ~15 minutes |
| Refresh token | httpOnly cookie | ~7 days |
| CSRF token | localStorage | Until refresh |
| Session hint | localStorage | Until logout |

**Security rationale:** Access token never touches localStorage to prevent XSS extraction. Refresh token in httpOnly cookie prevents JavaScript access. CSRF token in localStorage enables double-submit pattern.

## API Base URL

- **Production:** `VITE_API_BASE_URL` environment variable
- **Development:** Vite proxy (`/api` → `http://localhost:3000`)
- **Fallback:** `/api` (relative path)

## Service Files

| Service | Source | Purpose |
|---------|--------|---------|
| `lab.service` | `features/student/services/lab.service.ts` | Lab flag verification, progress |
| `pwa` | `core/services/pwa.ts` | Service worker, install prompt, update lifecycle, web push |

> Note: The frontend has no direct chain client. `chain.service.ts` and `tokenBalance.ts` were removed (2026-08); CP balances are read via `GET /api/cp/balance` through the validated `request` wrapper (`core/services/request.ts`), which uses the Axios transport in `core/services/api.ts`.

## Dev Proxy

Configured in `vite.config.ts`:

```typescript
proxy: {
  '/api':     { target: 'http://localhost:3000', changeOrigin: true },
  '/uploads': { target: 'http://localhost:3000', changeOrigin: true },
}
```

## Error Response Format

All API errors follow a standard shape:

```typescript
{
  error: string;        // Human-readable message
  code?: string;        // Machine-readable code
  statusCode: number;   // HTTP status
}
```

Special error codes trigger specific UI behavior:

| Code | Behavior |
|------|----------|
| `EMAIL_NOT_VERIFIED` | Redirect to verify-email page |
| `ACCOUNT_LOCKED` | Show lockout message |
| `CSRF_INVALID` | Auto-recover with new CSRF token |
