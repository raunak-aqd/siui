# Upstream shadcn/ui source

The UI modules in this directory, `hooks/use-highlighted-code.ts`,
`hooks/use-mobile.ts`, `lib/highlighter.tsx`, and `lib/utils.ts` were
generated from the official shadcn/ui Radix Nova registry on 2026-12-12 using
shadcn CLI 4.24.1 and this project's RTL and Lucide configuration.
The vendored source is covered by the [upstream MIT notice](./LICENSE.shadcn).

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
declares shared dependencies and stylesheet setup. Its dependencies are in the
project lockfile. The app owns its stylesheet separately.
