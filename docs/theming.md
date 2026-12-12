# Theming SIUI

Folio is the first SIUI theme. It gives the reference layout a warm paper work surface, a quiet rail, and forest green actions. Geist Sans serves the interface, Geist Mono serves tokens and identifiers, and Georgia is the display face.

Start in [`styles/folio.css`](../styles/folio.css) for token values and the base focus and reduced-motion rules. [`app/globals.css`](../app/globals.css) imports the theme alongside Tailwind, shadcn and its animation utilities, and holds the guide shell styles. [`app/layout.tsx`](../app/layout.tsx) applies the font variables, direction, and light or dark mode at the document root. Keep theme variables available there so a dialog, menu, select, or tooltip rendered in a body-level portal gets the same values as its trigger.

## Use roles in component code

| Token family | What to preserve |
| --- | --- |
| Colors | Use `background` and `foreground` for the work surface, `card` and `popover` for their own surfaces, and the matching foreground token for each. Keep `primary`, `secondary`, `muted`, `accent`, and `destructive` tied to their semantic roles. |
| Shell and state | Keep sidebar colors within the `--sidebar-*` family. Folio pairs `--success` with `--success-surface`, and `--warning` with `--warning-surface`. Pair workflow status color with text and keep lifecycle meaning stable across modes. |
| Focus and borders | Keep `ring`, `input`, and `border` distinct. Decorative boundaries can be quiet. A boundary needed to identify a field, or a ring needed to see focus, needs sufficient contrast against its actual adjacent colors. |
| Typography | Use the UI sans for controls and reading and the mono face for references and tokens. Test the chosen font and fallbacks with the target scripts. Keep wrapping and line heights usable during zoom and text enlargement. |
| Radius and spacing | Folio sets `--radius` to `0.625rem` and derives the control and panel radii from it. Use Tailwind’s spacing scale for layout. Keep nested corners related and preserve target spacing when tuning density. Use logical padding and alignment. |
| Shadows and layers | Use `--folio-shadow-surface`, `--folio-shadow-popover`, and `--folio-shadow-dialog` for elevation. Preserve layer relationships for sticky UI, overlays, dialogs, and transient feedback. Check that focus and dismiss controls remain visible when surfaces overlap. |
| Motion and icons | Folio defines fast, normal, and slow durations at 120, 200, and 280 ms. Keep press feedback short and reserve longer transitions for disclosure. Preserve the CSS reduced-motion rule and provide a static end state. Folio uses Lucide in the shell and mirrors directional icons in RTL. |

Tailwind maps semantic CSS variables to utilities such as `bg-background`, `text-muted-foreground`, and `ring-ring` through `@theme inline`. Keep the mappings shared across themes. Custom colors should have a named role, a foreground partner where needed, and values for both modes. [shadcn theming](https://ui.shadcn.com/docs/theming)

## Add a theme

1. Inventory the existing Folio variable declarations and Tailwind aliases. Keep that contract for the new theme, including the tokens used by upstream components and portalled content. Begin with the rendered foundations pages to identify where each role appears.
2. Start with Folio’s light and dark rules in `styles/folio.css`. For a second palette in the same app, add a named root selector such as `:root[data-theme="brief"]` and its paired `:root[data-theme="brief"].dark` override after the Folio rules. Keep `.dark` as the mode selector. For one palette in a consuming project, you can set the values directly in its root and dark rules.
3. Define and check background and foreground pairs together. Cover the sidebar, primary action, selected accent, muted copy, input boundary, focus ring, and error states. Tune font families and fallback scripts, radius, spacing, elevation, and motion last so they stay consistent across every primitive.
4. Set `data-theme` on `<html>` from the consuming layout or theme provider if the app offers multiple palettes. If users can switch palettes, apply the saved preference on first paint and keep it independent from light or dark mode and `dir`.
5. Open the foundations and all ten enhanced specimens in both modes. Check keyboard focus, disabled and invalid examples, RTL placement, and reduced motion. Open a portalled select, menu, tooltip, and dialog in each mode to confirm their text, surfaces, focus, and layer order.

For example, a new theme can begin with a primary action pair. Remaining values inherit from Folio while you work through the token inventory.

```css
:root[data-theme="brief"] {
  --primary: #23375e;
  --primary-foreground: #ffffff;
}

:root[data-theme="brief"].dark {
  --primary: #c6d5fa;
  --primary-foreground: #15213a;
}
```
