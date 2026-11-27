ARCHIVED. See docs/LEARNING_V2_STATUS.md, docs/LEARNING_SYSTEM.md.

# LEARNING OVERHAUL SPEC (working notes — do not commit)

Naming rule: the code-explanation feature is called **BREAKDOWN** (block type `breakdown`,
component `CodeBreakdownBlock`, fence `breakdown`). Do NOT touch `src/shared/components/walkthrough/`
(that is the lab step layout).

## CONFIRMED PROBLEMS STILL OPEN

- **D1.** The chunker never emits a `diagram` block, so the diagram system is unused by lessons/rooms.
  12 content labs (88 lessons) have 0 diagrams. OSI (networking-101 net-2), TCP handshake (net-3),
  HTTP (net-5) are text only.
- **D2.** Only 8 hand-built lab pages use `<Diagram>` (Methodology, AccessControl, ApiSecurity,
  Automation, Password, AdEnum, Osint, Wlan). All pass `showControls={false} showLegend={false}`;
  none defines animation. 4 are a single horizontal row (Methodology spans x=0..900).
- **D3.** diagram.css `.diagram-canvas` is fixed height 400px (320px mobile). ReactFlowRenderer uses
  fitView with minZoom 0.25, so wide diagrams shrink to unreadable on phones. panOnScroll/zoomOnScroll
  default TRUE, so the mouse wheel pans the canvas and traps page scroll.
- **D4.** `svg` and `mermaid` renderers in Diagram.tsx are "coming soon" stubs.
- **T1.** (done in Phase 1 if you switched prose to font-sans; verify only)
- **T2.** MAX_PROSE_PER_CARD = 320 slices explanations into thin cards. markdownChunker.test.ts lines
  31 and 43 use MAX_PROSE_PER_CARD * 1.5.
- **T3.** Chunker maps EVERY ordered list to a `do` block ("Try It", ~line 286 of markdownChunker.ts).
  The OSI 7-layer list (items like `**Physical (Layer 1)**: ...`) becomes an action card. Wrong for
  concept lists.
- **T4.** Content assumes prior knowledge: terms used before defined, no analogies, code dumped
  without explanation.

## PHASE 3 — Code Breakdown block (fixes C4)

Goal: show the WHOLE script with one Copy button AND break it into pieces, each explaining what it
does and WHY.

1. New block type `breakdown` in `src/shared/learning/types/blocks.ts`:
   `{ type:'breakdown', id, title?, language, filename?, code, intro?, parts: {id, lines:[start,end], title, what, why?, watch?}[] }`.
   Add to registry (`blocks/index.ts`) and `blockMeta.ts`. Component `CodeBreakdownBlock.tsx`: code on
   top using `CodeSurface` with one Copy button (copies all code); below, numbered part cards.
   Clicking/focusing a part highlights its line range in the code (use the `highlights` prop) and
   scrolls it into view. Mobile = parts stacked under code; desktop >= lg = parts as a right-side
   column next to the code (use `wc-code`). Each part shows title, "What it does", "Why" (the reason
   for the choice, e.g. why timeout 1s, why port 443), optional "Watch for". First part open, others
   collapsible.
2. Authoring syntax in lesson markdown: a normal code fence IMMEDIATELY followed by a fence tagged
   `breakdown` whose lines are pipe-separated:
   `1-2 | Import the toolbox | what: Loads Python's socket library | why: sockets are how Python opens network connections`
   Parse in the chunker: when a `breakdown` fence follows a code fence, merge both into ONE
   `breakdown` block. Invalid ranges: drop the part and `console.warn` in dev. A code fence with no
   breakdown stays a normal code block.
3. Ports: if a part's `what` lists multiple items separated by `;`, render them as a small definition
   list (port -> service -> why a scanner checks it). Use this for the common_ports list in py-6.
4. Author breakdowns NOW for: **py-6** in python-for-hackers-101 (all 3 snippets: `scan_port`; the
   multi-port loop with per-port reasons: 21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 80 HTTP,
   110 POP3, 143 IMAP, 443 HTTPS, 445 SMB, 993/995 secure mail, 1433 MSSQL, 1521 Oracle, 3306 MySQL,
   3389 RDP, 5432 PostgreSQL, 8080/8443 alt web; the threading snippet explaining
   `ThreadPoolExecutor`, `max_workers=50`, `executor.map`). Then the other python snippets in that
   file (grep the python fences, ~46; do those over 6 lines first, leave 1-3 line snippets plain). For
   other courses only add breakdowns where a snippet is over 8 lines AND non-shell. Do not touch short
   shell one-liners (they already get CommandExplanation).
5. Tests for the chunker merge and for invalid ranges.

## PHASE 4 — Diagram engine fixes (D3, D4)

1. `ReactFlowRenderer.tsx`: set `preventScrolling={false}`, `zoomOnScroll={false}`,
   `panOnScroll={false}` by default. Zoom only with Ctrl/Cmd+wheel or on-canvas Controls. `panOnDrag`
   only when the diagram does not fully fit.
2. Responsive auto-layout: add `layout?: 'auto'|'manual'` (default `'auto'`) to `DiagramDefinition`
   (`diagrams/types/index.ts`) and a pure helper `diagrams/utils/responsiveLayout.ts`. If container
   width < 640px (ResizeObserver on the canvas wrapper) OR the diagram's bounding box is wider than
   the container, remap node positions to a VERTICAL stack (top-to-bottom, preserve order by original
   x then y; for two-column diagrams such as sender/receiver, stack the columns in sequence).
   Recompute and call `fitView` on resize. Unit test the helper.
3. Height: replace fixed 400px/320px in `diagram.css` with content-derived height: min-height 260px,
   height `clamp(260px, <computed from node count and layout>, 70dvh)`, passed as inline style from
   the renderer. No horizontal scrolling at any width >= 320px. Set minZoom 0.5; if it cannot fit at
   0.5, the vertical remap is mandatory.
4. The 8 existing lab diagrams get `layout:'auto'` automatically (no per-file edits). In those files
   change `showControls={false}` to `showControls` ONLY if the diagram defines animation.
5. Respect `prefers-reduced-motion` in `useAnimationEngine` (no autoplay, step-only).
6. For renderer `svg`/`mermaid`: silently fall back to react-flow, dev `console.warn`, remove the
   "coming soon" UI.
7. Lazy-load: `DiagramBlock` imports `Diagram` via `React.lazy` + `Suspense` with a small
   `role="status"` indicator at the computed height.

## PHASE 5 — Diagram markers in content + diagram library (D1)

1. New `src/shared/learning/diagrams/library.ts` exporting
   `DIAGRAM_LIBRARY: Record<string, DiagramDefinition>`; one file per diagram in
   `src/shared/learning/diagrams/defs/`. Use existing node types only (`client`, `laptop`, `router`,
   `switch`, `firewall`, `web-server`, `database`, `dns-server`, `attacker`, `target`, `browser`,
   `process`, `plaintext`, `ciphertext`, `key`, `certificate`...). Use
   `createPacketFlowAnimation`, `createRequestResponseAnimation`, `createStateTransitionAnimation`,
   `createEncryptionAnimation`, `createAttackPathAnimation` from
   `diagrams/animations/animationHelpers.ts` (read signatures with `grep -n -A12`). Every diagram
   sets `accessibility.ariaLabel` + `ariaDescription`, `layout:'auto'`, node labels <= 18 chars.
2. Marker syntax: a fence tagged `diagram` containing `id: osi-model` (optional `title:` and
   `caption:` lines). The chunker emits a `diagram` block using `DIAGRAM_LIBRARY[id]`. Unknown id:
   emit nothing and `console.warn` in dev; never crash. Add chunker tests.
3. Interactivity: static for pure structure (OSI stack, topology); STEP-THROUGH (play/pause/next +
   caption per step) for processes; CLICKABLE nodes with a short explanation panel under the diagram
   (`onNodeClick`) where each part needs explaining. `DiagramBlock` renders title, diagram, one-line
   "what to look at" caption, step captions, node-detail panel.
4. Build in this order. **TIER 1**: `osi-model` (7-layer stack, sender column and receiver column;
   packet animates down, across, and up; each step caption names the header added: L7 data, L6
   encrypt/encode, L5 session, L4 TCP header with ports, L3 IP header, L2 frame + MAC, L1 bits; click
   a layer to see protocols/devices/attacks), `tcp-three-way-handshake`, `http-request-response`,
   `dns-resolution`, `encapsulation`, `network-topology-basic`. **TIER 2** (if budget remains):
   `nmap-scan-types`, `tls-handshake`, `sql-injection-flow`, `arp-spoofing`, `wifi-4way-handshake`,
   `proxy-intercept`, `linux-permissions`, `web-recon-flow`.
5. Insert markers (find anchors with grep, ~3 lines each): networking-101: net-2 (`osi-model` +
   `encapsulation` after the layer list), net-3 (`tcp-three-way-handshake`), net-5
   (`http-request-response`), the DNS lesson (`dns-resolution`), the topology lesson
   (`network-topology-basic`). nmap-101 (`nmap-scan-types`), web-technologies-101
   (`http-request-response`), sql-injection-101 (`sql-injection-flow`), wifi-fundamentals-101
   (`wifi-4way-handshake`), burp-suite-101 (`proxy-intercept`), web-recon-101 (`web-recon-flow`),
   wireshark-101 (`encapsulation`), linux-terminal-101 (`linux-permissions`). Bootcamp: in
   `bootcampConfig.ts` (NEVER read whole; grep -n -i "OSI\|handshake\|HTTP request\|DNS\|subnet\|proxy")
   add the matching diagram fence to 3-4 networking/web rooms max and list them in the final report.

## PHASE 6 — Beginner-first structure (T2, T3, T4)

1. MAX_PROSE_PER_CARD 320 -> 700. Never split in the middle of an intro paragraph that ends with ':'
   (keep it with the next list/code block). Update markdownChunker.test.ts bounds. Check
   CardDeckSurface.tsx (card body min-h ~line 283) so tall cards scroll cleanly on mobile with no
   clipped text.
2. Ordered-list mapping: emit `do` ONLY if (a) the section title or preceding paragraph matches
   `/step|try|run|do |task|exercise|follow|practice|lab/i`, or (b) most items start with an
   imperative verb or contain inline-code commands. Otherwise emit a `recall` block with
   `ordered: true` (add `ordered?: boolean` to RecallBlock, render `<ol>`). When items start with
   `**Term**` + ':' or '-' or '.', render as a definition list (bold term on its own line,
   description under it, generous spacing). This fixes the OSI list.
3. Write `docs/LEARNING_CONTENT_STANDARD.md` (max 40 lines): define every term at first use; one
   analogy per new concept; every code snippet over 3 lines gets a breakdown; every protocol/model
   gets a diagram; every port/flag/option gets a one-line why; each lesson ends with an "In one
   sentence" recap. Do not rewrite untouched lessons.
4. "In plain English": when a blockquote starts with `> **In plain English**`, render it via
   ConceptBlock with title 'In plain English'. Author these for the 6 tier-1 diagram lessons only.

## DONE CRITERIA (report pass/fail per line)

1. Python fence has coloured keywords/strings and GREEN comments; a bash terminal snippet shows a
   prompt + coloured command + muted output; prompt not copied.
2. py-6 shows the full script with one Copy button and numbered parts with what/why incl. per-port
   reasons.
3. net-2 shows an OSI diagram that animates down and up with a caption per layer; at 360px wide it is
   vertical, no horizontal scroll, readable; page scroll works with the pointer over a diagram.
4. The 8 old lab diagrams are no longer a horizontal strip on mobile.
5. Body prose and code use different font families and sizes.
6. The OSI list renders as a definition list, not "Try It".
7. `npx vitest run src/shared` passes, `npx tsc --noEmit` clean, eslint on changed files clean, one
   final `npm run build` succeeds.
8. No new npm dependencies; no raw hexes outside CSS tokens and diagram palette files.

## FINAL REPORT (under 40 lines)

Per phase, files changed (paths only) + 1 line; then lessons/rooms that received diagrams or
breakdowns (ids), anything skipped and why, any check you could not run.

Commit after each phase: `feat(learning): <summary>`.
