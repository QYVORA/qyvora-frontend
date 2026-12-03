ARCHIVED. See docs/APP-UI-SYSTEM.md, docs/UI-PATTERN-INVENTORY.md, docs/UI-PRINCIPLES.md, AGENTS.md.

# QYVORA — Navigation, Menus, Buttons & UI Consistency Audit and Implementation

## 1. OBJECTIVE

Conduct a comprehensive audit and controlled improvement of the existing QYVORA navigation system and related UI elements.

This task covers:

- Public website navigation.
- Public website top bars.
- Student dashboard navigation.
- Student dashboard top bars.
- Dropdown menus.
- Multi-level cascading flyout menus.
- Navigation buttons and their labels.
- Product icons and logos.
- Mobile navigation and responsive behavior.
- Navigation routing and interaction consistency.

The objective is to make the existing QYVORA interface accurate, consistent, functional, accessible, and professionally structured.

**This is NOT a redesign.**

Do not invent a new UI system, replace existing components unnecessarily, or introduce a different visual identity.

You must first understand the actual codebase, existing UI architecture, routing, assets, design tokens, and implemented features. All implementation decisions must be based on evidence from the repository.

---

# 2. CRITICAL RULE: UNDERSTAND BEFORE IMPLEMENTING

Do not start modifying components immediately.

Your first responsibility is to investigate the existing application.

Do not rely on:
- Assumptions about what QYVORA should contain.
- Generic cybersecurity platform conventions.
- Your own interpretation of what navigation items should exist.
- Outdated documentation without verifying the implementation.
- Previously generated code or imagined component structures.

Use the actual repository as your primary source of truth.

## 2.1 Repository investigation

Inspect:

1. Frontend directory structure.
2. Existing navigation components.
3. Public layout components.
4. Student dashboard layout components.
5. Top-bar components.
6. Dropdown and menu components.
7. Mobile navigation components.
8. Route definitions.
9. Authentication and authorization logic.
10. Product pages and their actual availability.
11. Existing icon and logo assets.
12. Design tokens and component styles.
13. Responsive breakpoints.
14. Existing UI documentation.

Search the codebase for navigation-related components, including but not limited to:

- Navbar
- Navigation
- Header
- Topbar
- Sidebar
- Dropdown
- Menu
- Flyout
- MobileMenu
- DashboardLayout
- PublicLayout

These are search terms, not instructions to create components with these names.

Identify the actual components being used.

## 2.2 Build an evidence-based navigation inventory

Before implementation, document the current navigation structure.

For each navigation item, identify:

| Property | What to establish |
|---|---|
| Label | Actual text displayed |
| Destination | Actual route or action |
| Component | Component responsible for rendering it |
| Visibility | Public, authenticated, student, admin, etc. |
| Interaction | Link, button, dropdown, or flyout |
| Icon | Current asset or icon implementation |
| Mobile behavior | How it appears on smaller screens |
| Status | Working, broken, outdated, or duplicated |

Inspect the actual routes before deciding whether an item belongs in the public navbar or student dashboard.

If a destination does not exist, do not invent it.

If a feature is still in beta, represent its status accurately.

If a route requires authentication, preserve the existing authentication behavior.

## 2.3 Identify inconsistencies

Compare the actual implementation against the displayed navigation.

Look for:

- Buttons with incorrect names.
- Buttons pointing to incorrect destinations.
- Duplicate navigation items.
- Missing navigation items.
- Dropdowns containing outdated links.
- Features displayed in the wrong navigation group.
- Incorrect product icons.
- Generic placeholder icons.
- Inconsistent naming between public and authenticated interfaces.
- Links that do not work.
- Buttons that look interactive but have no action.
- Mobile navigation that differs incorrectly from desktop navigation.

Do not fix anything until the relevant component, route, and intended behavior have been established.

---

# 3. PUBLIC NAVBAR AUDIT

Inspect the existing public navbar in detail.

Establish what the ideal navigation structure should be based on the actual QYVORA website and its available features.

Do not automatically preserve every existing button if its label or destination is incorrect.

Do not automatically add every available route to the navbar either.

The public navbar should help a new visitor understand and access the main areas of QYVORA without unnecessary complexity.

Investigate the following:

### A. Navigation labels

- Do the labels accurately describe their destinations?
- Are the names consistent with the actual pages?
- Are there confusing abbreviations?
- Are there outdated names?
- Are there duplicated concepts?
- Are product names represented correctly?

### B. Navigation hierarchy

Determine which items should be:

- Direct navigation links.
- Dropdown triggers.
- Multi-level flyout triggers.
- External links.
- Calls to action.

Only introduce hierarchy when the actual application structure justifies it.

### C. Existing dropdowns

Inspect the two existing dropdown menus.

Determine:

- Their current contents.
- Whether their contents are accurate.
- Whether the grouping makes sense.
- Whether all links work.
- Whether they contain unnecessary items.
- Whether additional nesting is justified.

Preserve the existing functionality wherever it is correct.

### D. Product and platform visibility

Investigate the actual availability and routes of:

- QYVORA AI.
- Annansi.
- Beta page.
- Learning platform.
- Bootcamp-related destinations.
- Other publicly accessible QYVORA products and services.

These are investigation targets, not mandatory additions.

Only expose features that actually exist and have an appropriate destination.

Do not advertise unfinished features as fully released products.

---

# 4. CASCADING FLYOUT MENU SYSTEM

Implement a multi-level cascading menu system inspired by the interaction model of Windows File Explorer.

This is an important requirement.

We do not want every nested dropdown embedded inside the parent dropdown.

We want independently positioned flyout panels that remain visually and functionally connected to their parent menu items.

## 4.1 Expected interaction

Example:

Main navigation dropdown:

- Learning
- Products
- Resources
- Company

When a user hovers over or activates Products:

A separate flyout panel opens beside the original dropdown.

For example:

Products
    QYVORA AI  >
    Annansi      >
    Other tools  >

When QYVORA AI is activated, another separate flyout panel can appear beside its parent.

The hierarchy must support additional levels when required.

The exact menu contents must come from actual implemented features and routes.

## 4.2 Positioning

Each child menu must:

- Render as a separate visual panel.
- Appear beside its parent item or parent menu.
- Maintain a clear visual relationship with the parent.
- Avoid clipping outside the viewport.
- Adjust its position when there is insufficient space.
- Support left-side positioning when right-side space is unavailable.
- Maintain appropriate stacking and z-index behavior.

Avoid positioning errors caused by parent containers with overflow restrictions.

Investigate portal-based rendering if the existing architecture requires it.

Do not introduce portals unnecessarily.

## 4.3 Interaction behavior

Implement reliable interaction handling.

Requirements:

- Parent menus remain open while child menus are active.
- Moving the pointer between menu levels must not close the menus.
- Small pointer movement gaps must not cause accidental dismissal.
- Use a reasonable close delay.
- Cancel pending close behavior when the pointer enters a related menu.
- Activating a parent item with children should open its child panel.
- Clicking outside should close the menu.
- Escape should close the appropriate menu level.
- Selecting a navigation destination should close the menu.
- Avoid opening multiple unrelated menu trees simultaneously.

Do not make the menus excessively sensitive to pointer movement.

## 4.4 Accessibility

Support:

- Keyboard navigation.
- Tab navigation.
- Arrow-key navigation where appropriate.
- Enter and Space activation.
- Escape dismissal.
- Visible focus states.
- Appropriate ARIA attributes.
- Correct menu expanded states.

Use semantic elements and appropriate interaction patterns.

Do not use hover as the only way to access nested navigation.

## 4.5 Mobile behavior

Desktop flyout positioning is not appropriate for every mobile screen.

On mobile:

- Use a touch-friendly nested navigation interaction.
- Display child levels in a clear panel, expanded section, or navigable subview.
- Provide a clear way to return to the parent level.
- Avoid tiny touch targets.
- Avoid horizontal overflow.
- Preserve the hierarchy of the desktop navigation.
- Ensure menus do not cover essential controls unexpectedly.

Do not force desktop hover behavior onto mobile devices.

---

# 5. STUDENT DASHBOARD NAVIGATION AND TOP BAR

Audit the student dashboard separately from the public website.

Do not assume that public navigation and dashboard navigation should contain identical items.

Understand the actual student experience.

Inspect:

- Student dashboard header.
- Student top bar.
- Dashboard navigation.
- Dropdown triggers.
- User/account menus.
- Learning-related shortcuts.
- Product shortcuts.
- Notifications.
- Mobile navigation.
- Any existing contextual navigation.

## 5.1 Naming consistency

Check whether dashboard buttons accurately represent their functionality.

Examples of potential issues:

- Incorrect button labels.
- Unclear icons.
- Inconsistent product naming.
- Links that point to outdated destinations.
- Duplicate shortcuts.
- Missing active states.
- Inconsistent naming between dashboard pages.

Correct only verified issues.

## 5.2 Dashboard interaction

Ensure:

- Dropdowns open and close correctly.
- Nested menus behave consistently.
- Active navigation states are accurate.
- Navigation does not break authentication.
- Protected routes remain protected.
- User-specific controls retain their existing functionality.
- Menu states do not interfere with other dashboard interactions.

Do not change dashboard business logic.

---

# 6. MOBILE NAVIGATION AUDIT

Mobile navigation must be treated as a real interface, not a compressed desktop navbar.

Inspect the existing mobile implementation.

Pay particular attention to:

- Logo positioning.
- Primary calls to action.
- Menu trigger positioning.
- Navigation item order.
- Dropdown behavior.
- Nested navigation.
- Touch target sizes.
- Scroll behavior.
- Viewport overflow.
- Menu dismissal.
- Text wrapping.
- Responsive spacing.

Preserve the established QYVORA mobile design direction.

The mobile navigation should prioritize the most important user actions.

Do not blindly copy the desktop navigation order.

Determine the correct order using actual routes, user flows, and the existing product structure.

Ensure that mobile navigation remains usable on narrow screens.

---

# 7. ICONS, LOGOS AND PRODUCT IDENTITY

Conduct an icon consistency audit across both public and authenticated navigation.

One known issue is that QYVORA AI is currently represented by a generic React icon rather than its actual product logo.

Investigate and correct this.

## 7.1 QYVORA AI icon

- Locate the official QYVORA AI logo or icon in the repository.
- Verify the correct asset.
- Replace the generic React icon with the actual product icon.
- Preserve the correct aspect ratio.
- Use the appropriate asset variant.
- Ensure the icon renders clearly at navigation size.
- Do not recreate the logo using CSS or an unrelated icon library.

If the correct asset cannot be found, report that instead of inventing a replacement.

## 7.2 General icon audit

Inspect icons across:

- Public navbar.
- Public dropdowns.
- Public flyouts.
- Student dashboard top bar.
- Student dashboard navigation.
- Mobile navigation.
- Product shortcuts.
- Account menus.

Identify:

- Incorrect icons.
- Generic placeholders.
- Duplicate icons with conflicting meanings.
- Inconsistent sizing.
- Incorrect alignment.
- Missing icons.
- Icons that do not match their associated labels.

Use existing official assets wherever available.

For generic interface actions, use the project's existing icon system.

Do not introduce another icon library if the current one is sufficient.

## 7.3 Icon presentation

Maintain:

- Consistent dimensions.
- Proper alignment.
- Appropriate spacing.
- Correct visual weight.
- Accessible contrast.
- Correct light/dark theme behavior.

Do not place unnecessary borders or decorative containers around product logos.

Do not distort logos to fit icon containers.

---

# 8. BUTTONS AND CALLS TO ACTION

Audit buttons throughout the public navigation and dashboard top bars.

For each button, establish:

1. What action does it perform?
2. Is it a navigation link or an action?
3. Does its label accurately describe the action?
4. Is the destination correct?
5. Is its visual style appropriate?
6. Does it work on mobile?
7. Does it have hover, focus, active, and disabled states where required?

## Requirements

- Do not use buttons for navigation when semantic links are more appropriate.
- Do not use links for actions that should be buttons.
- Do not leave decorative or nonfunctional controls looking interactive.
- Preserve existing authentication and registration flows.
- Preserve existing GitHub OAuth functionality.
- Do not introduce Google authentication.
- Do not invent new calls to action.
- Do not remove important actions without evidence that they are obsolete.

Ensure the public navbar and student dashboard use consistent interaction principles without forcing identical styling.

---

# 9. DESIGN SYSTEM AND VISUAL CONSISTENCY

The existing QYVORA design system must remain the source of truth.

Before making styling changes, inspect the existing:

- Design tokens.
- Typography.
- Color variables.
- Spacing scale.
- Border radii.
- Shadows.
- Component variants.
- Responsive breakpoints.
- Light/dark theme rules.
- Navigation styles.

Reuse existing components and tokens.

Do not create new design tokens for values that already exist.

Do not introduce:

- Unnecessary gradients.
- Decorative neon effects.
- Random shadows.
- Arbitrary border radii.
- Inconsistent typography.
- Excessive animations.
- Generic AI-generated dashboard styling.
- Unnecessary visual containers.
- Redundant component variants.

The result should feel like the existing QYVORA product, only more refined and consistent.

Preserve existing visual identity.

---

# 10. RESPONSIVENESS AND ACCESSIBILITY TESTING

Test the updated navigation at representative viewport sizes.

Include:

- Large desktop.
- Standard laptop.
- Tablet.
- Mobile.
- Narrow mobile.

Check:

- Menu positioning.
- Flyout collision handling.
- Overflow.
- Text wrapping.
- Touch targets.
- Scroll behavior.
- Focus visibility.
- Keyboard access.
- Menu dismissal.
- Navigation transitions.

Check both light and dark themes if supported by the application.

Do not assume that a component working on desktop means it works on mobile.

---

# 11. IMPLEMENTATION SAFETY RULES

This section is mandatory.

## 11.1 Preserve application functionality

Do not break:

- Authentication.
- GitHub OAuth.
- Student dashboard access.
- Role-based access.
- Existing routes.
- API integrations.
- Product links.
- Registration flows.
- Existing responsive layouts.
- Existing page functionality.

This task is focused on navigation and related UI consistency.

Do not modify unrelated backend logic.

## 11.2 Preserve the existing architecture

- Reuse existing components where practical.
- Follow the existing directory structure.
- Do not create duplicate navigation systems.
- Do not move files without a clear architectural reason.
- Do not introduce unnecessary dependencies.
- Do not replace working components simply because another implementation seems easier.
- Do not rewrite entire pages to fix small navigation issues.

## 11.3 Scope control

Do not use this task as an excuse to redesign unrelated public pages.

Do not change the content or layout of unrelated pages.

Do not modify the learning system, CP system, bootcamp functionality, or product business logic.

Only make changes necessary to achieve the objectives in this brief.

## 11.4 Documentation

Update relevant UI documentation after implementation.

Inspect the existing documentation structure first.

Keep documentation aligned with the actual implementation.

Document:

- Navigation component responsibilities.
- Menu hierarchy.
- Flyout behavior.
- Responsive behavior.
- Icon asset references.
- Navigation conventions.
- Accessibility behavior.

Do not create duplicate documentation when an existing source-of-truth document should be updated.

---

# 12. REQUIRED IMPLEMENTATION WORKFLOW

Follow these stages in order.

## Stage 1 — Repository discovery

Inspect the repository and identify all relevant files.

Do not modify anything.

## Stage 2 — UI architecture report

Produce an evidence-based report containing:

- Existing navigation architecture.
- Public navbar inventory.
- Dashboard navigation inventory.
- Top-bar inventory.
- Existing dropdown structure.
- Existing mobile implementation.
- Route and label inconsistencies.
- Icon and logo inconsistencies.
- Relevant documentation.
- Potential implementation risks.

Reference actual file paths and component names.

## Stage 3 — Implementation plan

Create a clear implementation plan.

For every planned change, identify:

- Problem.
- Existing implementation.
- Proposed correction.
- Files affected.
- Expected behavior.
- Potential regression risks.

Separate confirmed issues from optional improvements.

Do not implement optional improvements without a clear reason.

## Stage 4 — Controlled implementation

Implement the approved scope based on the findings.

Make small, logical changes.

Preserve existing functionality.

Avoid unnecessary refactoring.

## Stage 5 — Verification

Run the relevant checks available in the repository.

At minimum, verify:

- Frontend build.
- Existing lint checks.
- Type checks, if available.
- Existing tests, if available.
- Navigation route correctness.
- Dropdown interaction.
- Multi-level flyout interaction.
- Mobile navigation.
- Icon rendering.
- Keyboard accessibility.
- Responsive behavior.

Do not claim that something works unless it has been verified.

If browser-based testing is available, test the actual interface rather than relying only on source-code inspection.

## Stage 6 — Documentation updates

Update the appropriate documentation and implementation records.

Ensure documentation describes what was actually implemented.

## Stage 7 — Final report

Provide a detailed completion report.

Include:

1. Summary of the audit.
2. Confirmed problems discovered.
3. Changes implemented.
4. Files created.
5. Files modified.
6. Components reused.
7. Navigation hierarchy after implementation.
8. Flyout behavior implemented.
9. Mobile behavior implemented.
10. Icon corrections.
11. Accessibility improvements.
12. Tests and commands executed.
13. Build and lint results.
14. Known limitations.
15. Outstanding issues.

Clearly distinguish:

- Completed and verified.
- Implemented but not fully tested.
- Not implemented.
- Blocked by missing assets or information.

Do not report success for unverified work.

---

# 13. FINAL ACCEPTANCE CRITERIA

The task is complete only when the following conditions are satisfied:

- [ ] The existing QYVORA navigation architecture has been investigated.
- [ ] Public navbar labels and destinations have been audited.
- [ ] Both existing public dropdowns have been audited.
- [ ] The student dashboard navigation has been audited.
- [ ] Dashboard top-bar controls have been audited.
- [ ] Mobile navigation has been audited.
- [ ] Incorrect navigation labels have been corrected.
- [ ] Invalid or outdated destinations have been addressed.
- [ ] Cascading flyout menus work across multiple levels.
- [ ] Flyout panels are independently positioned.
- [ ] Menus do not close accidentally during pointer movement.
- [ ] Keyboard and touch interactions work.
- [ ] Mobile nested navigation is usable.
- [ ] QYVORA AI uses its actual official logo/icon.
- [ ] Other verified icon inconsistencies have been corrected.
- [ ] Existing design tokens and components have been reused.
- [ ] Existing authentication and routing behavior remain intact.
- [ ] Responsive behavior has been verified.
- [ ] Relevant documentation has been updated.
- [ ] Build and available quality checks have been executed.
- [ ] A complete implementation report has been produced.

---

# 14. FINAL INSTRUCTION

Think like a senior frontend engineer responsible for maintaining an existing production application.

Understand the system before changing it.

Use the actual code, actual assets, actual routes, and actual UI behavior as evidence.

Do not generate a new interface based on assumptions.

Do not redesign QYVORA.

Do not introduce unnecessary abstractions.

Do not sacrifice existing functionality for visual improvements.

The objective is to make QYVORA's existing navigation system more accurate, intelligent, consistent, accessible, and reliable.

**Audit first. Understand the architecture. Plan the changes. Implement carefully. Test the results. Document the work.**

At the end, leave the repository in a clean, verifiable state and provide a complete report of everything changed.
