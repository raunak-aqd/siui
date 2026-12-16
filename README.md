# SIUI Design System

SIUI Design System is a source-owned Next.js guide and shadcn Radix Nova component library. Its default theme uses an inset workspace, ink-and-gold primary Buttons and checked default Switches, aqd gold accents and mode-aware focus, calm neutral surfaces, the original aqd circle, and Phosphor icons behind a swappable [icon module](lib/icons.ts).

## Run the local guide

Use the pnpm version declared in [`package.json`](package.json).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). Start with Foundations → Overview or open `/components` for the catalog. The Next.js guide hosts the live specimens and review notes. Toggle **Dark mode** or **Right-to-left layout** in the header. Use your browser or system settings to check reduced motion.

## Checks (local only)

**GitHub CI is off on purpose for now** (the owner's call, 2026-12-17: SIUI is an experiment, and it has no GitHub Actions workflow). Run the checks on your machine before every merge:

```sh
pnpm typecheck
pnpm build
pnpm test:e2e
```

To turn GitHub CI on later, add a workflow under `.github/workflows/` that runs the same three commands.

## Component catalog

The baseline is the upstream shadcn `radix-nova` component set in [`components/ui`](components/ui). The catalog at `/components` lists every live specimen and its usage, keyboard, reduced-motion, and RTL guidance. Each specimen has a route at `/components/<slug>` and a matching example in [`components/specimens`](components/specimens).

The catalog covers 63 vendored primitives, the Data Table and Date Picker compositions, and the Typeset reading specimen. Typeset follows the upstream Typography entry. [Data Table](https://ui.shadcn.com/docs/components/radix/data-table), [Date Picker](https://ui.shadcn.com/docs/components/radix/date-picker), [Typeset](https://ui.shadcn.com/docs/typeset).

For toast notifications, the catalog follows shadcn’s guidance to use Sonner. [Upstream Toast guidance](https://ui.shadcn.com/docs/components/radix/toast)

The Radix Nova registry lists 64 UI entries. The 63 entries with source are vendored. The registry’s [`form` entry](https://ui.shadcn.com/r/styles/radix-nova/form.json) contains metadata only. Use `field` with your application’s form handling.

## Guides

| Guide | Use it for |
| --- | --- |
| [Design guide](Design/README.md) | Design rules, interaction states, accessibility, RTL, and motion |
| [Legal workflows](Design/workflows.md) | Legal workspace and page priorities |
| [References](Design/REFERENCES.md) | Screenshot and local design sources |
| [Theming](docs/theming.md) | Default theme tokens and adding a theme |
| [Adoption](docs/adoption.md) | Copy components into another project |
| [Factory](docs/factory.md) | Local component work and integration |
| [Verification](docs/verification.md) | Browser checks for the Next.js guide |

Run `pnpm typecheck` and `pnpm build` for local integration checks. See [Verification](docs/verification.md) for the Playwright setup and test commands.
