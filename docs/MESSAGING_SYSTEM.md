# Messaging System

> Last updated: 2026-11-25

This document defines the public contact and admin messaging surfaces.

## Public surfaces

- `ContactModal` handles quick contact from public pages.
- `ContactPage` handles the full contact form.
- `ServiceRequestModal` handles service enquiries.

Use `Field`, `Input`, `Textarea`, `Select`, `Button` and `InlineAlert`. Every input has a connected label, hint and error. Errors use a live region.

## Admin surfaces

- `InboxTab` reads contact and service messages.
- `BroadcastTab` writes and sends announcements.

Rows that act like buttons must be real `button` elements. Async confirmation keeps the dialog open until the request resolves.

## Data rules

- All reads and writes go through `request` from `@/core/services/request`.
- Every endpoint has a schema in `src/core/services/responseSchemas.ts`.
- Never call the learning content API directly from the frontend.

## Product rules

- All user-facing strings use `useTranslation()`.
- Use sentence-case labels.
- Do not add prefixes such as `REQ-` to identifiers.

## Validation

Run the full validation suite after messaging changes. Confirm keyboard access, focus visibility, label association and error announcement.
