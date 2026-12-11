# New Feature Rule

> Last updated: 2026-11-25

Use this checklist before adding a feature to the frontend.

## Before writing UI

1. Read [App UI System v2](APP-UI-SYSTEM.md), [Component Catalog](COMPONENT_CATALOG.md), `src/styles/index.css` and nearby components.
2. Search `src/shared/components` for an existing primitive.
3. Do not duplicate a catalogued component.
4. Do not introduce new tokens, effects or radius scales.

## Architecture

- Follow [Frontend Structure](FRONTEND_STRUCTURE.md) for feature ownership, directory placement, naming, and shared-component boundaries.
- Import with `@/`.
- Application composition may import features; feature modules may import `shared` and `core`. Keep `shared` and `core` independent of feature modules.
- Use `request` for API reads and writes.
- Add a response schema for every endpoint.
- Keep the frontend out of the learning content API.

## Accessibility

- Use real buttons and links.
- Connect labels to inputs.
- Announce errors with live regions.
- Keep focus visible.
- Respect reduced motion.

## Completion

- Add or update the relevant docs.
- Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`.
- Do not commit unless asked.
