# Upstream shadcn/ui source

The original UI modules in this directory, `hooks/use-highlighted-code.ts`,
`hooks/use-mobile.ts`, `lib/highlighter.tsx`, and `lib/utils.ts` were
generated from the official shadcn/ui Radix Nova registry on 2026-12-12 using
shadcn CLI 4.24.1 with RTL enabled and Lucide as the baseline icon library.
The vendored source is covered by the [upstream MIT notice](./LICENSE.shadcn).

SIUI Design System configures the CLI for Phosphor. The maintained primitives
import icons through [the shared adapter](../../lib/icons.ts), which uses
Phosphor's SSR exports. SIUI also applies local accessibility, direction,
motion, and semantic color changes. The AQD branding manifest at
`aqd-monorepo/app/public/branding.json` specifies the palette used by
[the default theme](../../styles/default.css). The design notes at
`aqd-monorepo/docs/design/AQD-DESIGN.md` specify regular weight for controls
and duotone for status and emphasis.

The commands below record how the original baseline was generated with its
historical configuration.

```sh
pnpm dlx shadcn@4.24.1 add --all --yes
pnpm dlx shadcn@4.24.1 add utils --yes
```

The [registry index](https://ui.shadcn.com/r/styles/radix-nova/registry.json)
had SHA-256
`c41b81c2a0a1de3f46ff3e4a8d57b2e67c9cc0497ced39ac7e4c239ce13d3ff9`.
Of its 64 UI entries, 63 had source files. The
[`form` entry](https://ui.shadcn.com/r/styles/radix-nova/form.json)
contained no files, so the CLI generated no corresponding module.

The [registry's `index` item](https://ui.shadcn.com/r/styles/radix-nova/index.json)
declares shared dependencies and stylesheet setup. The project lockfile records
the current dependencies, including Phosphor. The app owns its stylesheet.
