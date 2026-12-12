# Adopt SIUI in another project

SIUI follows shadcn’s copy-source model. Pin a SIUI revision, copy primitives and the theme contract into your app, and review both upstream and local changes when you upgrade. The consuming app owns its routes, data, permissions, and application behavior.

## Bring one component into a Next.js app

1. Compare your [`components.json`](../components.json), TypeScript aliases, and Tailwind setup with SIUI. Match Radix Nova, CSS variables, and RTL for new shadcn components. Keep the consuming app’s valid aliases and adjust copied imports if they differ.
2. Copy [`styles/folio.css`](../styles/folio.css) and import it from the app’s Tailwind entry point. Use SIUI’s [`app/globals.css`](../app/globals.css) as a reference for the import order. Reconcile duplicate `@theme inline` mappings and base styles with your app’s existing definitions. Install Geist or supply your app’s sans, mono, and display families through the Folio font tokens. Use [Theming](theming.md) to check role coverage in light and dark mode.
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

## Take more of the system

- **Components** are in [`components/ui`](../components/ui). Copy siblings and project helpers referenced by imports. Larger primitives can have hooks, providers, animation rules, or peer components.
- **Specimens** are in [`components/specimens`](../components/specimens). Use them and the component pages for usage and state examples. Keep application-specific copy and behavior in the consuming app.
- **Shell** starts in [`components/guide`](../components/guide) and the [root layout](../app/layout.tsx). Use its navigation rail, theme and direction plumbing, and inset surface as a composition reference. Use the product’s route structure, locale, and permissions for production navigation.

## Upgrade a copied component

Review the source from your pinned SIUI revision, the new SIUI version, and your local copy. Carry forward accessibility and interaction fixes and retain the app’s intentional changes. Check updated dependency versions and token references. When adding primitives directly from shadcn, inspect the generated diff so existing SIUI enhancements and theme values remain intact. See the [factory guide](factory.md) for the shared baseline workflow.
