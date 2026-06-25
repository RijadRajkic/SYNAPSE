# SYNAPSE — Greek Noir Design System (MASTER)

> Single source of truth for the SYNAPSE webview UI. Driven by the `ui-ux-pro-max`
> skill rules. Direction chosen by Rijad: *evolve the UI, make it roomier, modern,
> and themed as "Greek Noir" (not gruvbox)*.

## Concept

**Greek Noir** — obsidian, marble, Aegean blue, antique gold.
A dark, cinematic, classical aesthetic: deep cool-charcoal "noir" surfaces, alabaster
"marble" text, a single **Aegean blue** primary accent (the Mediterranean sea), and a
restrained **antique gold** secondary accent (laurel/gilding) for premium emphasis.
High contrast, tasteful depth, generous whitespace, calm modern motion. The architecture
graph is the hero; the chrome recedes.

This is a **branded palette** applied with real values — it is intentionally NOT a pure
VS Code theme mirror. The webview always presents the Greek Noir "dark room" for viewing
architecture, regardless of the editor's light/dark theme.

## Color tokens

### Surfaces (noir — cool charcoal, layered depth)
- `--gn-bg-0  #0C0E13`  deepest — app + canvas backdrop (obsidian)
- `--gn-bg-1  #12151C`  base surface — toolbar, status bar
- `--gn-bg-2  #171B24`  panels, right rail
- `--gn-bg-3  #1E232E`  elevated — menus, cards, inputs
- `--gn-bg-4  #272D3A`  hover / active surface lift

### Lines
- `--gn-line   #232936`  subtle divider
- `--gn-line-2 #353D4D`  stronger border / focus-adjacent

### Text (alabaster marble → stone)
- `--gn-fg-0 #ECEAE3`  primary marble  (≈16:1 on bg-0)
- `--gn-fg-1 #AEB4C0`  secondary stone
- `--gn-fg-2 #767D8C`  tertiary / muted
- `--gn-fg-3 #4D5563`  disabled

### Accents
- `--gn-aegean      #5AA9DE`  primary — Aegean blue (actions, active, focus, selection)
- `--gn-aegean-deep #2E7BB0`  pressed / deep
- `--gn-aegean-soft rgba(90,169,222,.14)`  tint (selection bg, active chip)
- `--gn-gold        #CBA96A`  antique gold — premium emphasis (AI features, accents)
- `--gn-gold-soft   rgba(203,169,106,.14)`

### Semantic (noir-muted, never neon)
- `--gn-danger  #DD5E54`   · `--gn-warning #D6A24A`   · `--gn-success #74B58C`   · `--gn-info #5AA9DE`

## Scales

- **Spacing (4/8 rhythm, roomy):** 4 · 8 · 12 · 16 · 24 · 32  (`--space-1..6`)
- **Radius:** 5 / 8 / 12 (`--radius-sm/md/lg`)
- **Type scale:** 11 · 12 · 13 · 14 · 16 · 20  (`--text-xs..xl`); body 13, line-height 1.5
- **Weight hierarchy:** 600 headings · 500 labels · 400 body
- **Elevation:** `--elev-1/2/3` (noir shadows, soft)
- **Motion:** `--dur 160ms`, `--ease cubic-bezier(.2,0,.2,1)`; respect `prefers-reduced-motion`

## Components

- **Icons:** ONE consistent SVG line-icon family (Lucide), 16px, `stroke-width:1.75`,
  `currentColor` so they inherit text/accent color. **No emoji as structural icons.**
- **Buttons:** consistent height/padding, `--radius-sm`, distinct rest/hover/active/
  focus/disabled states; one primary CTA per region; destructive uses `--gn-danger`.
- **Wordmark:** "SYNAPSE" in tracked uppercase marble (engraved-frieze feel).
- **Menus/panels:** `--gn-bg-3`, `--elev-2`, hairline `--gn-line`, roomy `--space-4` padding.
- **Focus:** visible 2px `--gn-aegean` ring on all interactive elements.

## Anti-patterns to avoid (from skill)
emoji icons · raw hex in components · gray-on-gray · removing focus rings ·
0ms state changes · competing bright colors with no hierarchy · cramped spacing.
