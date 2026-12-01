# Marketing component catalog

## Landing discovery cards (implemented)

- **Purpose:** Surface existing tools, AI beta, service, CyberPoints, and research destinations.
- **Structure:** Existing `ToolsResearchBlock` heading followed by five shared `Card` links with icon, title, short description, and destination label.
- **Typography and spacing:** Existing Ubuntu type tokens, section spacing, and shared card radius; no new visual tokens.
- **Background and borders:** Existing canvas and shared Card surface/border.
- **Hierarchy and CTA:** One concise description per category; the whole card is an internal link.
- **Interaction:** Normal route navigation. No popup or external tracking request.
- **Animation:** Existing `ScrollReveal`; reduced-motion behaviour remains owned by that component.
- **Responsive:** 1 column, 2 columns from `sm`, 3 columns at `lg`; content wraps within cards.
- **Accessibility:** Semantic section/heading, named links, decorative icons hidden from assistive technology, minimum 48px action row.
- **Display/dismissal:** Always shown as part of the home page; not dismissible.

No promotional dialog, popover, toast, or carousel is implemented. Reuse `Card`, `Button`, `InlineCard`, `TopStrip`, and the existing popup/message policy if future verified campaigns need UI.

