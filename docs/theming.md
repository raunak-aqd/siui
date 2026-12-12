# Theming SIUI

The default Button uses near-black `#171717` with aqd logo gold `#FCD218` text and icons. Its fill moves to charcoal on hover and darker ink on press. The checked default Switch uses the same base colors for its track and thumb. Aqd logo gold is the shared accent. Light mode uses a white workspace, a near-white rail, and ink text. Dark mode uses neutral surfaces and light text. The original aqd circle is served as the guide mark and favicon. The gold is sampled from the mark’s dominant opaque pixels. [Aqd circle](../public/aqd-circle.png) · [Brand sources](../Design/REFERENCES.md)

The default light-mode keyboard focus perimeter mixes 64% logo gold with 36% white in sRGB (approximately `#FDE26B`). The pale yellow has less than 3:1 contrast on the light workspace. With `prefers-contrast: more`, light mode uses the existing 61% logo gold and 39% ink blend (approximately `#A38918`), which provides at least 3.1:1 on the workspace, card, popover, gold wash, rail, and muted fill. Dark mode and inset focus on ink-filled options and menu items use logo gold. Fields draw a single perimeter with a soft gold halo. Forced colors uses the system Highlight outline.

| Token | Default role |
| --- | --- |
| `--siui-action-background`, `--siui-action-foreground` | Primary Button fill `#171717` and text or icon color `#FCD218`. Also the checked default Switch track and thumb. |
| `--siui-action-hover`, `--siui-action-pressed` | Primary Button fill `#292929` on hover and `#101010` on press |
| `--primary`, `--primary-foreground` | Ink fill and aqd gold text or marks for checked and selected controls |
| `--accent`, `--accent-foreground` | Soft gold wash and readable foreground for hover and highlighted surfaces |
| `--ring`, `--siui-field-focus`, `--siui-focus-halo` | Crisp mode-aware outline and soft gold halo |
| `--siui-state-indicator` | Ink on light surfaces and gold on dark surfaces for selection marks and fills that need contrast |
| `--background` and `--foreground` | Workspace surface and text. Light uses `#FFFFFF` and `#171717`. |
| `--siui-switch-blue`, `--siui-switch-ink` | Optional checked tracks. Ink lightens in dark mode for visibility. |
| `--muted`, `--border`, `--input` | Supporting surfaces, quiet separators, and identifiable control boundaries |
| `--siui-field-border` | Resting Input, Textarea, and InputGroup border. Uses 57% of `--input` in light mode (approximately `#B0B0B0` on white), 80% in dark mode, and full strength in light mode with `prefers-contrast: more`. |

Start in [`styles/default.css`](../styles/default.css) for exact token values. [`app/globals.css`](../app/globals.css) imports it and holds the shell styles. [`app/layout.tsx`](../app/layout.tsx) applies the font variables, direction, and color mode at the document root. Use that boundary for an app-wide theme so body-level portals inherit the same values.

## Use roles in component code

| Family | Rule |
| --- | --- |
| Surfaces and text | Use `background` and `foreground` for the workspace, `card` and `popover` for their own surfaces, and the matching foreground token for each. Use neutral supporting surfaces, borders, muted text, and elevation. Check contrast against the surface in each mode. |
| Action and focus | Use the default Button for the main action. An `asChild` link uses the same normal, hover, and pressed colors. Keep icon color inherited from the Button. Use the shared primary pair for checked and selected controls. On light surfaces, use ink for text or marks that need contrast, and use the gold wash with readable text for subtle feedback. Check 4.5:1 for normal text and 3:1 for required control boundaries, indicators, and focus perimeters. |
| Status | Keep success, warning, destructive, and lifecycle treatments neutral. Use a clear label and a recognizable glyph. Preserve distinct semantic roles so consumers can adapt the visual treatment without changing behavior. |
| Charts and code | Use smooth monotone curves for line and area charts. Use `monotoneX` for Recharts series ordered on the horizontal axis so curves pass through the samples without overshooting. Distinguish series with labels, line styles, markers, or fill patterns, and expose exact values. Use typography and neutral contrast for code highlighting. Derive illustration surfaces and shadows from the base palette. |
| Typography | Use Geist for UI and reading, Geist Mono for identifiers and references, and Libre Baskerville regular for display where installed. Check fallbacks, wrapping, and zoom with the target scripts. |
| Iconography | Import static named exports from [`@/lib/icons`](../lib/icons.ts). The default module maps them to Phosphor’s SSR glyphs. Use regular for navigation and controls, duotone for prominent status or emphasis, and regular for dense status rows. Mirror directional icons in RTL. |
| Shape, layers, and motion | Use the shared radius and spacing scale. Standalone inputs and input groups use `rounded-sm`. Switches use a softly rounded track and a circular thumb. Keep transitions brief and preserve focus and the final state with reduced motion. |

Tailwind maps semantic variables to utilities such as `bg-background`, `text-muted-foreground`, and `ring-ring` through `@theme inline`. Keep those mappings shared across themes. [shadcn theming](https://ui.shadcn.com/docs/theming)

## Switch and field examples

The default Switch takes its checked colors from the primary action tokens and falls back to ink and gold when those tokens are absent. An inset border uses `--input` to keep the checked track visible in dark mode. The off state uses a gray track and white thumb. Use `tone="blue"` or `tone="ink"` to opt into an alternate checked track with a white thumb. Keep the label stable across states.

```tsx
<Label htmlFor="matter-updates">Matter updates</Label>
<Switch id="matter-updates" defaultChecked />

<Label htmlFor="digest">Weekly digest</Label>
<Switch id="digest" tone="ink" defaultChecked />
```

The switch keeps a stable track size. The thumb travels toward inline end when checked and the track color changes over the same 220 ms. With reduced motion, both snap to their end states. Use a standalone `Input` or `Textarea` for a plain field. For a field with an addon, use `InputGroup` with `InputGroupInput` or `InputGroupTextarea`. The group draws one focus perimeter while its field keeps the caret and accessible name. The gold halo stays visible while the field matches `:focus-visible` and eases in and out over 220 ms. Reduced motion shows the halo immediately. Forced colors uses the system focus outline. Check focus in both modes, including an independently focusable action when a group has one.

## Status badge palette

Use the opt-in `neutral`, `info`, `success`, `warning`, and `danger` Badge variants for statuses that benefit from a color cue. Each uses its own light- and dark-mode foreground and background pair. Keep the status label visible and use an optional decorative Phosphor glyph or current-color dot. The default Badge and shared status tokens retain the base theme palette.

| Variant | Example | Background and foreground tokens |
| --- | --- | --- |
| `neutral` | Queued | `--siui-badge-neutral-background`, `--siui-badge-neutral-foreground` |
| `info` | Assigned | `--siui-badge-info-background`, `--siui-badge-info-foreground` |
| `success` | Verified | `--siui-badge-success-background`, `--siui-badge-success-foreground` |
| `warning` | Needs review | `--siui-badge-warning-background`, `--siui-badge-warning-foreground` |
| `danger` | Rejected | `--siui-badge-danger-background`, `--siui-badge-danger-foreground` |

Warning blends aqd logo gold into both members of the pair. If you override a pair, check the text against its fill for at least 4.5:1 contrast in each mode. Preview the pairs in the guide’s [Colors foundation](/design/colors).

Use `shape="clean"` for compact corners or `shape="classic"` for the default pill. Both shapes wrap long labels and support Radix `asChild` for linked badges. SIUI keeps the vendored shadcn Radix Nova Badge and takes the compact shape, pill comparison, and tonal status treatment from Affect UI. [Clean registry source](https://www.affectui.com/r/badge-clean.json) · [Classic registry source](https://www.affectui.com/r/badge.json)

## Add a theme

1. Inventory the token contract in `styles/default.css`, including the roles used by upstream primitives and portalled content. Start with the rendered Colors, Focus, and Iconography foundations.
2. For a second palette in the same app, add a named selector such as `:root[data-theme="brief"]` and a paired `:root[data-theme="brief"].dark` override after the default rules. In a consuming app with one palette, define its values directly under the root and dark selectors.
3. Define each surface with its foreground, then check input boundaries, focus, states, and elevation in both modes. The example below keeps the Button action and contrast roles and changes the card surface using the existing neutrals.
4. Apply `data-theme` on `<html>` before first paint when the app offers a palette switch. Keep it independent from mode and direction.
5. Check the foundations and enhanced specimens in light and dark, with keyboard, RTL, and reduced motion. Open a menu, select, tooltip, and dialog to verify portal inheritance.

```css
:root[data-theme="brief"] {
  --card: color-mix(in srgb, var(--background) 97%, var(--foreground));
}

:root[data-theme="brief"].dark {
  --card: color-mix(in srgb, var(--background) 92%, var(--foreground));
}
```

## Swap icons

Keep component imports and export names stable. Change the mappings in `lib/icons.ts` to named exports from the replacement library’s server-compatible entry point. Preserve the props that call sites use, especially size, class name, accessibility props, and status weight. Use a small adapter in that module if the replacement needs different props. Set the consuming project’s `iconLibrary` to match when generating new shadcn source, then point generated icon imports through its shared module.
