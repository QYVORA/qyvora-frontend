# Messaging System

> Last updated: 2026-11-25

This document defines the public contact and admin messaging surfaces, and the shared message engine used by new message UI.

## Message engine

The message type set is fixed: `info`, `success`, `warning`, `error`, `beta`, and `coming-soon`. The allowed message surfaces are `toast`, `inline`, `top-strip`, and `pwa-stack`.

| Type | Default surface | Dismissible | Notes |
|---|---|---|---|
| `info` | `inline` | Yes | Short page notice. |
| `success` | `toast` | Yes | Transient action result. |
| `warning` | `inline` | No | Persistent warning; `pwa-stack` for system status. |
| `error` | `inline` | No | Persistent error; `pwa-stack` for system status. |
| `beta` | `inline` | No | Use `InlineCard`. Never a toast or popup. |
| `coming-soon` | `top-strip` | Yes | Use `TopStrip`. Never a toast or popup. |

`src/shared/messaging/messagePolicy.ts` scores every type on four dimensions: urgency, persistence, user action, and interruption. Higher total score means higher importance; `selectMessageSurface()` converts that score into a lower numeric priority value (lower number = higher priority). The engine is pure: it receives a descriptor and returns `{ surface, priority, reason }`.

A descriptor may suggest a surface with `requestedSurface`. The engine honours it only when that surface is allowed for the type, and otherwise falls back to the policy default with an explicit reason. `requestedSurface: 'popup'` is always rejected.

**Popups are not message surfaces.** `DialogContent` and `BottomSheet` are decision UI, not a destination for `selectMessageSurface()`. Route popup gating through `usePopupManager`. `ConsentBanner`, `CommunityPopup`, and `PwaStatus` keep their existing roles and are not repurposed as message channels.

## Message primitives

- `Notice` (`src/shared/components/ui/Notice.tsx`) renders the fixed message type set inline with the policy role (`alert` for errors, `status` otherwise).
- `TopStrip` (`src/shared/components/layout/TopStrip.tsx`) renders slim, full-width `beta` and `coming-soon` notices in document flow. It shows a dismiss control only when the policy allows it.
- `InlineCard` (`src/shared/components/ui/InlineCard.tsx`) renders `beta` and `coming-soon` cards. It uses `rounded-2xl` and has no popup chrome.
- Use `ToastContext` only for transient `success`, `info`, and `warning` action feedback selected by the engine.
- Use `PwaStatus` only for passive PWA status selected by the engine. Do not mount new message primitives inside PWA components.

All user-facing strings use `useTranslation()` at the call site. The primitives accept nodes and do not hardcode English copy.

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
