# Adopt SIUI in another project

SIUI follows shadcn’s copy-source model. Pin a SIUI revision, copy primitives and the theme contract into your app, and review both upstream and local changes when you upgrade. The consuming app owns its routes, data, permissions, and application behavior.

## Bring one component into a Next.js app

1. Compare your [`components.json`](../components.json), TypeScript aliases, and Tailwind setup with SIUI. Match Radix Nova, CSS variables, and RTL for new shadcn components. Keep the consuming app’s valid aliases and adjust copied imports if they differ.
2. Copy [`styles/default.css`](../styles/default.css) and import it from the app’s Tailwind entry point. Use SIUI’s [`app/globals.css`](../app/globals.css) as a reference for the import order. Reconcile duplicate `@theme inline` mappings and base styles with your app’s existing definitions. Install Geist or supply your app’s sans, mono, and display families through the `--siui-font-*` tokens. Use [Theming](theming.md) to check role coverage in light and dark mode.

   When copying Dialog, Dropdown Menu, Context Menu, Select, Tooltip, Hover Card, or Menubar, also copy `styles/motion.css` from the same SIUI revision. Import it in the same global CSS entry point immediately after `styles/default.css` so the shared overlay presets and reduced-motion behavior apply to portalled content. [Motion guide](../Design/motion.md)

3. Copy [`components/ui/button.tsx`](../components/ui/button.tsx). The example uses React plus the packages below. Check versions against SIUI’s [`package.json`](../package.json) and [lockfile](../pnpm-lock.yaml). For other primitives, follow their imports to any local helpers and retain their client directives.

   ```sh
   pnpm add class-variance-authority cn radix-ui
   ```
4. Import it in a real route. Start with a form whose submit behavior and response your application owns.

   ```tsx
   import { Button } from "@/components/ui/button"

   export function SaveReview() {
     return <Button type="submit">Save review</Button>
   }
   ```

5. Apply light or dark mode and document direction at the app root. For composite widgets, keep Radix direction in sync with `<html dir>`, using the shared [`DirectionProvider`](../components/ui/direction.tsx) or the same Radix provider as the [guide shell](../components/guide/guide-shell.tsx). Carry over any component providers used by the specimen, such as `TooltipProvider`, and test body-level overlays in RTL. [shadcn RTL](https://ui.shadcn.com/docs/rtl)
6. Run the consuming app’s build and exercise the component in context. Compare its semantics and states with the SIUI specimen. For buttons that submit changes, exercise keyboard activation, pending, failure, and successful submission.

## Copy motion patterns

- For Tabs, copy `components/ui/tabs.tsx` and its imported sibling `components/ui/tabs.module.css` from the same revision. Use `<TabsList variant="line" indicator="slide">` to opt into the decorative sliding underline. Keep the stylesheet beside the primitive and retain the SIUI motion tokens. [Motion guide](../Design/motion.md)
- For a text-only reveal, follow `TextRevealExample` in [the Motion specimen](../components/guide/motion-example.tsx) and copy its [CSS module](../components/guide/text-reveal.module.css). Use your app’s content and a disclosure button with `aria-expanded` and `aria-controls`. Keep the real, wrapped copy in the slot in both states and preserve the immediate accessibility and reduced-motion behavior.
- For text that replaces another state in place, copy the [text state swap styles](../components/motion/text-state-swap.module.css). Follow the [Progress specimen](../components/specimens/progress.tsx) to reserve the wrapped slot and mark the current and outgoing copies. Update the accessible status immediately. [Text state swap rule](../Design/motion.md#text-state-changes)
- For a count that changes because of something the user did, copy [number-roll.tsx](../components/motion/number-roll.tsx) and its sibling [number-roll.module.css](../components/motion/number-roll.module.css) from the same revision. Render `<NumberRoll value={count} maxValue={largestExpected} />` in place of the number, and pass `locales` and `format` for `Intl.NumberFormat` when needed. `maxValue` reserves the widest formatted value, so a new digit column never moves neighbouring text. The element’s text is the formatted value alone, so keep announcements in your existing status region. Each ASCII digit rolls up when the value increases and down when it decreases, with separators and symbols held still. A value formatted with non-ASCII digits, such as Arabic-Indic digits, or with bidi marks swaps in place without rolling. Do not roll money, dates, or values that change continuously, and keep words on the text state swap. [Rolling numbers rule](../Design/motion.md#timing-and-easing) · [Progress specimen](../components/specimens/progress.tsx)
- For a loading panel, copy `components/ui/skeleton.tsx` and its imported sibling `components/ui/skeleton.module.css` from the same revision. Keep the stylesheet beside the primitive. Use `SkeletonReveal` with `pending` and a `placeholder` that matches the content. [Skeleton guide](../Design/skeletons.md)
- For a readable pending label, import [shimmer-text.css](../components/motion/shimmer-text.css) and render `data-siui-shimmer-text` on its text wrapper only during loading. Attachment and Trace use the same stylesheet for their pending titles. [Loading text shimmer rule](../Design/motion.md#loading-text-shimmer)

## Adopt or replace the icon library

When copied sources import `@/lib/icons`, also copy [`lib/icons.ts`](../lib/icons.ts) and install `@phosphor-icons/react`. The module uses static named exports from Phosphor’s SSR entry point so both server and client components can import it. Keep the alias or remap it to the equivalent module in your app.

To use another icon library, change the shared module’s implementation and preserve its exported names and the props used by consumers. Use a server-compatible entry point. When adding shadcn components, set your project’s `iconLibrary` to the chosen library and route generated icon imports through the shared module. Review keyboard affordances, accessible names, RTL direction, and the distinction between regular controls and prominent status icons.

## Take more of the system

- **Components** are in [`components/ui`](../components/ui). Copy siblings and project helpers referenced by imports. Larger primitives can have hooks, providers, animation rules, or peer components.
- **Typeset** styles semantic HTML with [`components/ui/typeset.css`](../components/ui/typeset.css) and the SIUI theme tokens. Copy both stylesheets, import the Typeset stylesheet, and add `className="typeset"` to your reading surface. Use `not-typeset` to opt nested content out of the prose styles.
- **Specimens** are in [`components/specimens`](../components/specimens). Use them and the component pages for usage and state examples. Keep application-specific copy and behavior in the consuming app.
- **Shell** starts in [`components/guide`](../components/guide) and the [root layout](../app/layout.tsx). Use its navigation rail, theme and direction plumbing, and inset surface as a composition reference. Use the product’s route structure, locale, and permissions for production navigation.

## Upgrade a copied component

Review the source from your pinned SIUI revision, the new SIUI version, and your local copy. Carry forward accessibility and interaction fixes and retain the app’s intentional changes. Check updated dependency versions and token references. When adding primitives directly from shadcn, inspect the generated diff so existing SIUI enhancements and theme values remain intact. See the [factory guide](factory.md) for the shared baseline workflow.
