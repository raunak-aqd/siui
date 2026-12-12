# Component verification

Run the suite from the repository root with pnpm and Google Chrome installed.

```sh
pnpm install
pnpm test:e2e
```

## Conductor preview and test ports

Keep `pnpm install` in the workspace setup. Use `./scripts/conductor-preview.sh` as the local Conductor preview action, or run `pnpm dev:preview` from the workspace terminal. The launcher runs in the foreground at `http://127.0.0.1:$CONDUCTOR_PORT` and exits with an error if the port is unavailable.

With `CONDUCTOR_PORT` set, Playwright starts its own Next.js server on the next assigned port (`CONDUCTOR_PORT + 1`). Outside Conductor, it defaults to `http://127.0.0.1:3197`. Set `PLAYWRIGHT_PORT` to choose a different server port.

Next.js allows one development server per checkout. If the preview is already running in this workspace, point Playwright at it with `PLAYWRIGHT_BASE_URL`. This takes precedence over `PLAYWRIGHT_PORT` and skips Playwright’s server startup.

```sh
PLAYWRIGHT_BASE_URL="http://127.0.0.1:$CONDUCTOR_PORT" pnpm test:e2e
```

```sh
pnpm test:e2e tests/catalog.spec.ts
pnpm test:e2e tests/brand.spec.ts
pnpm test:e2e tests/components/tabs.spec.ts
```

The brand suite checks the rendered primary Button and its link form in normal, hover, and pressed states in both modes. It also verifies logo bytes, aqd gold accent contrast, and the default focus colors. It checks focus perimeter contrast across the workspace, card, popover, gold wash, rail, and muted fill in dark mode and in light mode with more contrast requested. On the Focus demo, it checks resting field borders, a single focus perimeter, and steady control geometry in light, dark, higher-contrast light, and forced colors. On the Input demo, it checks the lighter resting borders and the dashed invalid border. It also covers the three supported Switch tones, neutral semantic states, and the shared Phosphor import boundary. The Input suite checks the persistent halo, reduced motion, and the forced-colors focus perimeter. [Brand sources](../Design/REFERENCES.md)

The shared suite opens the directory and every live catalog page in light desktop LTR and in dark RTL at 375 CSS pixels with reduced motion. It checks page rendering, inherited direction, horizontal overflow, and full-page axe results against WCAG A and AA tags through 2.2. It also checks for horizontal overflow at 320 CSS pixels with text doubled. The suite verifies that reduced motion disables the directory arrow transition, that the toolbar direction preference persists, and that the directory and adjacent links can be followed with the keyboard.

When vendored files still await a live specimen, the **Upstream source only** disclosure lists them on the directory. The shared suite checks keyboard operation, compares the GitHub links with the current `components/ui` inventory, and scans the directory with the disclosure open.

Component specs in `tests/components/<slug>.spec.ts` own the keyboard and state assertions for each interactive specimen. Locate preview controls inside the region named **Live preview** and query portaled controls from `page`. Test open overlays, focus restoration where applicable, and state changes under reduced motion. Playwright retains traces for failures in `test-results/`.

For manual review, repeat the interactions in light and dark appearance. Check focus visibility and announcements with a keyboard and screen reader, confirm popup placement and mixed-direction text in RTL, and exercise open, close, and other animated states with the system motion preference enabled. Axe scans cover the rendered state at the time of each scan.

Use the [component audit](component-audit.md) for revision-specific evidence, reproduction steps, and coverage limits.

## Motion foundation

Open `/design/motion` to compare the live wrappers with the normal and reduced browser settings. Use the tab-local emulation recipe and the keyboard, layout, and feedback cases in the [Motion guide](../Design/motion.md).

```sh
pnpm test:e2e tests/guide.spec.ts -g "motion foundation"
```

The guide checks exercise portalled surfaces and focus return, keyboard selection, switch state, stable validation feedback, and the disclosed checklist in both media modes. Repeat the review in RTL and at a narrow width. Check that overlays follow their trigger or invocation pointer after collision handling. Verify that focus and semantic state update immediately and that animated controls keep their layout and hit areas steady.

Use computed styles or the Animations panel to check the [timing and easing tiers](../Design/motion.md#timing-and-easing): 140 ms press scale, 220 ms control feedback, 180 ms entry / 140 ms exit for tooltips, menus, and popovers, and 240 ms entry / 180 ms exit for dialogs and drawers. For related groups revealed together, check that the entrance uses 220 ms with 20 ms steps and settles within 300 ms. Tab into a group while it enters and check that the focused content settles immediately. With reduced motion, check the same state, focus, layout, and announcements with no decorative travel.
