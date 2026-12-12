# SIUI local component factory

Use one local Conductor worktree per component and one integration workspace for the shared Next.js guide. Each component should be reviewable at `/components/<slug>` with a live specimen and a focused interaction test.

## Start a component worktree

1. Keep the integration workspace and its component worktrees in the **SIUI** Conductor sidebar section. Name each worktree for its component, such as `siui/select`.
2. Start every component worktree from the agreed SIUI baseline revision. Use **New workspace → Branches** to select the baseline branch and check the revision when the workspace opens. The baseline should contain the vendor sources, theme, catalog routing, and browser harness needed to run the worktree. Uncommitted files from the integration workspace live only in that worktree.
3. Assign one component brief to each worktree. The component contributor works on its primitive, specimen, and test. The catalog owner handles shared route, metadata, and navigation changes. The shell owner handles shared theme, layout, and provider changes.

## Write the component brief

| Include | Example for `select` |
| --- | --- |
| User task and upstream source | Assign a jurisdiction in a matter form using `components/ui/select.tsx`. |
| Specimen and test paths | `components/specimens/select.tsx` and `tests/components/select.spec.ts`. |
| API and states | Keep the Radix API. Show placeholder, selection, disabled option, and long labels. |
| Acceptance behaviors | The label names the trigger. The keyboard can open the list, navigate, select, and dismiss it. Closing restores focus. The popup aligns in RTL and remains usable with reduced motion. |
| Layout across states | Reserve room for the longest expected selection and confirmation at the narrowest supported width. Keep the trigger and following controls steady. |
| Shared dependencies | Coordinate new packages, tokens, providers, or catalog changes with that owner. |

Begin with the vendored Radix Nova primitive. Preserve upstream props, structure, focus behavior, and controlled or uncontrolled use. Add interaction feedback with semantic tokens and CSS where that covers the need. Use the default neutral state tokens and import icons through `@/lib/icons`. Put usage examples and scenario state in the specimen. Use a default export with no required props so the guide can render it. In the Playwright test, find the **Live preview** region for inline controls and query the page for portalled controls. See [Verification](verification.md) and [Design rules](../Design/README.md).

## Run local checks

Run from the worktree root with the pnpm version in the [package manifest](../package.json) and Google Chrome installed.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
pnpm test:e2e tests/components/select.spec.ts
```

For manual review in a local Conductor worktree, use the default **Run** action (`preview`). It starts Next.js at `http://127.0.0.1:$CONDUCTOR_PORT`. Open `/components/select` there, or start the same server from the worktree terminal.

```sh
pnpm dev:preview
```

In a local Conductor worktree, Playwright starts its own dev server on `CONDUCTOR_PORT + 1` by default. Set `PLAYWRIGHT_BASE_URL` explicitly to test an existing Preview on the workspace port. Outside Conductor, `pnpm dev` serves the guide on the default Next.js port. See the [Playwright configuration](../playwright.config.ts).

```sh
PLAYWRIGHT_BASE_URL="http://127.0.0.1:$CONDUCTOR_PORT" pnpm test:e2e tests/components/select.spec.ts
```

## Review and merge

1. In the component worktree, inspect the diff against the agreed baseline. Open the specimen in light and dark, keyboard through its states, try RTL and reduced motion, and check the narrow layout. For overlays, open and dismiss them and check focus return and popup placement. Check accessible names, relevant announcements, and useful fallback states. Compare the geometry of adjacent controls before, during, and after the change. Follow [Layout stability](layout-stability.md) for state reservations, disclosure boundaries, and the focused local Playwright command.
2. Hand off the component branch or revision, changed paths, specimen URL path, commands run and their results, and any remaining limitation. Review the diff in Conductor and record local review feedback on the relevant lines.
3. In the integration workspace, merge the reviewed component branch locally and wire its slug into the catalog when needed. Bring in related shared changes with their owners. Run `pnpm typecheck`, `pnpm build`, and `pnpm test:e2e` against the combined tree. Open the catalog and the integrated specimen to verify the actual entry point. Resolve integration failures before moving to the next component.

## End-of-task cleanup

Each worker stops the preview and test processes it started before handing the worktree back for archive.

The coordinator must use Conductor `ArchiveWorkspaces` for completed, agent-created SIUI task worktrees once their sessions have settled, their Git working trees are clean, their task commits are on the target branch, and needed artifacts have been preserved. Keep the coordinator workspace, user-created workspaces, and unfinished workspaces. Preserve all branches.

See [Conductor workspaces and branches](https://www.conductor.build/docs/concepts/workspaces-and-branches) and the [Diff Viewer](https://www.conductor.build/docs/reference/diff-viewer) for app controls.
