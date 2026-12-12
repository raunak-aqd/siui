# SIUI Design System

SIUI Design System is a source-owned Next.js guide and shadcn Radix Nova component library. Its default theme uses an inset workspace, ink-and-gold primary Buttons and checked default Switches, aqd gold accents and mode-aware focus, calm neutral surfaces, the original aqd circle, and Phosphor icons behind a swappable [icon module](lib/icons.ts).

## Run the local guide

Use the pnpm version declared in [`package.json`](package.json).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). Start with Foundations → Overview or open `/components` for the catalog. The Next.js guide hosts the live specimens and review notes. Toggle **Dark mode** or **Right-to-left layout** in the header. Use your browser or system settings to check reduced motion.

## Component catalog

The baseline is the upstream shadcn `radix-nova` component set in [`components/ui`](components/ui). Twenty enhanced components have live specimens at `/components/<slug>`.

`button`, `input`, `checkbox`, `switch`, `select`, `tabs`, `dialog`, `dropdown-menu`, `tooltip`, `table`, `badge`, `card`, `textarea`, `radio-group`, `popover`, `sheet`, `alert-dialog`, `accordion`, `combobox`, `sonner`.

The 43 source-only primitives are available to adopt from the catalog.

| Area | Slugs |
| --- | --- |
| Inputs and actions | `button-group`, `calendar`, `field`, `input-group`, `input-otp`, `label`, `native-select`, `slider`, `toggle`, `toggle-group` |
| Navigation, overlays, and direction | `breadcrumb`, `collapsible`, `command`, `context-menu`, `direction`, `drawer`, `hover-card`, `menubar`, `navigation-menu`, `pagination`, `scroll-area`, `sidebar` |
| Structure and display | `aspect-ratio`, `avatar`, `carousel`, `chart`, `code-block`, `item`, `kbd`, `marker`, `resizable`, `separator` |
| Feedback and messages | `alert`, `attachment`, `bubble`, `empty`, `message`, `message-scroller`, `progress`, `questionnaire`, `skeleton`, `spinner`, `trace` |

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
