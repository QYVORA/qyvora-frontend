# System Status Pages

Use this document for error, maintenance, and utility pages.

## Architecture

Use one renderer and one config registry. Do not create a separate page component for each status code.

- Config: `src/shared/config/systemStatus.ts`
- Renderer: `src/shared/components/system/SystemStatusPage.tsx`
- Route wrapper: `/status/:state`
- Unknown states fall back to `404`.

## Supported states

The registry supports these states:

- `400` Bad request
- `401` Sign in required
- `403` Access denied
- `404` Page not found
- `408` Request timed out
- `429` Too many requests
- `500` Something went wrong
- `502` Bad gateway
- `503` Service unavailable
- `504` Gateway timed out
- `maintenance`
- `offline`
- `browser`

## Content rules

Use short sentences. State what happened. State what the reader can do next.

Never show:

- stack traces
- database errors
- internal hostnames
- API keys or tokens
- raw request bodies
- user identifiers

Optional items render only when config provides them. The renderer must not leave empty sections or large blank gaps.

## Actions

Each state may define one primary action and one secondary action. Use the shared `Button` component. Do not render a disabled action.

Useful actions include:

- go to the home page
- go to the dashboard
- sign in
- retry
- open system status
- open contact

## Integration

- Replace the old 404 page content with the config-driven renderer.
- Render `500` through the shared `ErrorBoundary`.
- Add non-indexable routes for `/status/:state`.
- Keep `/status` for live service status. It is a different page.

## Verification

1. Render every registered state in a test.
2. Confirm no sensitive values reach the DOM.
3. Confirm optional sections do not render empty space.
4. Confirm mobile and desktop layouts use the same component.
5. Run typecheck, lint, tests, and build.
