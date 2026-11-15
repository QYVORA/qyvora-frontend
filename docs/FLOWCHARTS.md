# QYVORA Flow Diagrams

Shared diagram foundation for learning/docs content: one interactive React Flow
renderer plus static flow/kill-chain compositions. Never hand-roll a new graph
layout — compose on the foundation.

## Components

### DiagramFrame

`src/shared/components/diagrams/DiagramFrame.tsx`

The single bordered container every diagram renders inside:

```tsx
<DiagramFrame className="...">…nodes/arrows…</DiagramFrame>
```

- Container: `rounded-xl border border-border/50 bg-bg-card p-4 md:p-5`
- Carries the `wc-diagram` width constraint class
- Content overflows horizontally (`overflow-x-auto`) instead of trapping page
  scroll — long flows scroll inside the frame

### Diagram (interactive)

`src/shared/components/diagrams/Diagram.tsx` owns interactive React Flow
diagrams (labs, walkthroughs, any diagram with `nodes` + `edges` data). Use it
instead of writing a new graph renderer.

```tsx
<Diagram definition={definition} showControls={false} showLegend={false} />
```

- **Activation**: the canvas starts inactive so wheel and touch gestures scroll
  the page. A click, tap, Enter or Space activates zoom/pan; Escape, an outside
  press or the “Interacting — Esc to exit” pill releases it. Inactive panes use
  `touch-action: pan-y`.
- **Canvas height**: `responsiveLayout` measures the container, stacks wide
  diagrams into a column on narrow viewports, and returns a declared height
  with a 260px floor. Tall stacks grow the page instead of clipping nodes.
  Keep `layout: 'manual'` only when authored positions must be exact.
- **Viewport**: `fitView` centers the graph with padding; resizes re-fit after
  they settle. Reduced-motion users get an instant fit.
- **React Flow attribution** stays as shipped. Do not hide, remove or restyle
  it.

`ReactFlowRenderer` is the React Flow adapter. Its chrome (grid, controls,
minimap) uses `--dot-color`, `--color-bg-card`, `--color-border` and the other
app tokens, so diagrams follow light and dark themes.

### FlowDiagram

`src/shared/components/diagrams/FlowDiagram.tsx`

Nodes + arrows, horizontal or vertical. Node/arrow data is plain objects:

```tsx
<FlowDiagram
  nodes={[
    { id: 'a', label: 'Discover', sublabel: 'recon', status: 'completed' },
    { id: 'b', label: 'Attack', status: 'active' },
    { id: 'c', label: 'Report', status: 'default' },
  ]}
  arrows={[{ from: 'a', to: 'b', label: 'auth', type: 'dashed' }]}
  direction="horizontal"
/>
```

**Status contract** (the only five visual states):

| status | token application |
|--------|-------------------|
| `default` | `border-border/40 bg-bg-elevated text-text-secondary` |
| `active` | `border-accent/60 bg-accent/10 text-accent` |
| `completed` | `border-success/60 bg-success/10 text-success` |
| `danger` | `border-danger/60 bg-danger/10 text-danger` |
| `warning` | `border-warning/60 bg-warning/10 text-warning` |
| `success` | `border-accent/60 bg-accent/10 text-accent` |

Never add new status hues — inconsistent flows (e.g. `bg-red-100` or
`from-indigo-400`) break the color contract. Arrows: `text-accent/40` line
with `text-accent/60` arrowhead; `type` may be `solid` | `dashed` | `dotted`.

### KillChainDiagram

`src/shared/components/diagrams/KillChainDiagram.tsx`

Sequential attack-chain visualization. Splits the kill chain into a phase
column (Recon, Weaponization, … ) with per-phase status coloring. Strictly for
security-education narrative; use `FlowDiagram` for generic process flows.

## Rules

- **One container**: static diagrams go in `DiagramFrame` (which sets
  `wc-diagram`); interactive diagrams render through `Diagram`. Don't wrap
  either in extra bordered boxes (no cards in cards).
- **Statuses over colors**: keep flow meaning in the status tokens, not
  hardcoded Tailwind color classes.
- **Accent only for the flow line**: the connecting line is
  `text-accent/40`/`text-accent/60` regardless of node status.
- **Scrolling**: long horizontal static flows scroll inside the frame; never
  let a diagram push page width. Interactive canvases start inactive and only
  capture wheel/touch once the reader activates them.

## Node silhouettes

Interactive nodes render a shape first, label second. `nodes/shapes.ts` maps
every `NodeType` to a silhouette (`file`, `database`, `router`, `switch`,
`firewall`, `cloud`, `user`, `target`, `warning`, …); `NodeShape.tsx` draws it
with the node's token color. The small lucide glyph inside the silhouette keeps
shared shape families distinguishable. Unknown authored types fall back to the
generic shape node instead of React Flow's unstyled default.

Never make a file, database or endpoint a plain rectangle when a silhouette
exists. Labels stay sentence case at 12–13px; subtitles are muted and small.

For purpose-built static glyph artwork, keep the flat monoline style: 64×64,
transparent background, 1.5–2px strokes, token colors only — the same
constraints as `docs/TROPHY-SPECS.md` global rules.