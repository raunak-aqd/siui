# Theming SIUI

The SIUI Design System default theme takes its colors from `aqd-monorepo/app/public/branding.json`, corroborated by the production globals at `aqd-monorepo/app/app/globals.css`. The [design references](../Design/REFERENCES.md) point to both files and to the Phosphor design notes.

| Brand token | Value | Role |
| --- | --- | --- |
| `--siui-brand-yellow` | `#FEEE00` | Sole chromatic accent, used sparingly for a brand mark or primary action |
| `--siui-brand-ink` | `#1A1600` | Light-mode text and the dark-mode base |
| `--siui-brand-cream` | `#FAFAF7` | Light-mode base and dark-mode text |

Start in [`styles/default.css`](../styles/default.css) for the token definitions and base focus and reduced-motion rules. [`app/globals.css`](../app/globals.css) imports the theme and holds the shell styles. [`app/layout.tsx`](../app/layout.tsx) applies the font variables, direction, and color mode at the document root and points to the [SIUI mark](../public/siui-mark.svg). Set theme variables at that boundary so body-level portals inherit the same values.

## Use roles in component code

| Family | Rule |
| --- | --- |
| Surfaces and text | Use `background` and `foreground` for the workspace, `card` and `popover` for their own surfaces, and the matching foreground token for each. Derive supporting surfaces, borders, muted text, and elevation from ink and cream with mixes or alpha. |
| Action and focus | Use the `primary` pair for the main action. Keep other actions and selected navigation rows readable in neutral tones. Use the `ring` token for focus and check its contrast against the actual surface in each mode. |
| Status | Keep success, warning, destructive, and lifecycle treatments neutral. Use a clear label and a recognizable glyph. Preserve distinct semantic roles so consumers can adapt the visual treatment without changing behavior. |
| Charts and code | Use labels, line styles, markers, or fill patterns in charts. Use typography and neutral contrast for code highlighting. Derive illustration surfaces and shadows from the base palette. |
| Typography | Use Geist for UI and reading, Geist Mono for identifiers and references, and Libre Baskerville regular for display where installed. Check fallbacks, wrapping, and zoom with the target scripts. |
| Iconography | Import static named exports from [`@/lib/icons`](../lib/icons.ts). The default module maps them to Phosphor’s SSR glyphs. Use regular for navigation and controls, duotone for prominent status or emphasis, and regular for dense status rows. Mirror directional icons in RTL. |
| Shape, layers, and motion | Use the shared radius, spacing, shadows, and layer roles. Keep transitions brief and preserve focus and the final state with reduced motion. |

Tailwind maps semantic variables to utilities such as `bg-background`, `text-muted-foreground`, and `ring-ring` through `@theme inline`. Keep those mappings shared across themes. [shadcn theming](https://ui.shadcn.com/docs/theming)

## Add a theme

1. Inventory the token contract in `styles/default.css`, including the roles used by upstream primitives and portalled content. Start with the rendered Colors, Focus, and Iconography foundations.
2. For a second palette in the same app, add a named selector such as `:root[data-theme="brief"]` and a paired `:root[data-theme="brief"].dark` override after the default rules. In a consuming app with one palette, define its values directly under the root and dark selectors.
3. Define each surface with its foreground, then check input boundaries, focus, states, and elevation in both modes. An aqd-based palette uses the same three brand anchors. The example below changes the neutral card surface within those anchors.
4. Apply `data-theme` on `<html>` before first paint when the app offers a palette switch. Keep it independent from mode and direction.
5. Check the foundations and enhanced specimens in light and dark, with keyboard, RTL, and reduced motion. Open a menu, select, tooltip, and dialog to verify portal inheritance.

```css
:root[data-theme="brief"] {
  --card: color-mix(in srgb, var(--siui-brand-cream) 97%, var(--siui-brand-ink));
}

:root[data-theme="brief"].dark {
  --card: color-mix(in srgb, var(--siui-brand-ink) 92%, var(--siui-brand-cream));
}
```

## Swap icons

Keep component imports and export names stable. Change the mappings in `lib/icons.ts` to named exports from the replacement library’s server-compatible entry point. Preserve the props that call sites use, especially size, class name, accessibility props, and status weight. Use a small adapter in that module if the replacement needs different props. Set the consuming project’s `iconLibrary` to match when generating new shadcn source, then point generated icon imports through its shared module.
