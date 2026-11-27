# Button System

Use this document for every action control in the frontend.

## Core rule

A standard button has one horizontal row:

`[leading icon] Label [trailing icon]`

Keep the label and icons on the same line. Center all items vertically. Do not stack an icon above a label unless the control is a documented navigation tile.

Use the shared `Button` or `IconButton` component. Use `btn-primary`, `btn-secondary`, or `btn-danger` only when a React component cannot be used.

## Sizes

| Size | Use | Height |
| --- | --- | --- |
| `sm` | Dense rows and small toolbar actions | 44px |
| `md` | Default actions | 44px |
| `lg` | Primary page actions and final CTAs | 48px |

Do not make a large CTA taller than other large CTAs. A full-width button is allowed on mobile. The content inside the button still stays horizontal.

## Tokens

Use the global `--button-*` tokens in `src/styles/index.css` for height, horizontal padding, icon size, and gap. Do not add one-off `py-*`, `px-*`, `h-*`, or `gap-*` overrides to a shared button.

## States

Every button must support:

- hover
- active
- focus-visible
- disabled
- loading with `aria-busy`

A loading button keeps its label and shows a spinner. It does not change width when loading starts.

## Exceptions

These controls keep their own visual treatment:

- carousel arrows and pagination dots
- segmented controls and tabs
- `role="switch"` controls
- input adornments
- icon-only table actions
- terminal and simulator controls

Keep a minimum touch target of 44px for these controls. Use a clear `aria-label` on icon-only controls.

## Verification

Before you call a page done:

1. Open the page source and list every action control.
2. Confirm each control uses the shared system or a documented exception.
3. Confirm the label stays horizontal at mobile width.
4. Confirm loading and disabled states do not change layout.
5. Run typecheck, lint, tests, and build.
