<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## SIUI workspace cleanup

- Each worker stops the preview and test processes it started before handing the worktree back for archive.
- At the end of each task, the coordinator must use Conductor `ArchiveWorkspaces` for completed, agent-created SIUI task worktrees once their sessions have settled, their Git working trees are clean, their task commits are on the target branch, and needed artifacts have been preserved. Keep the coordinator workspace, user-created workspaces, and unfinished workspaces. Preserve all branches.

## SIUI component work

- Before source edits, use one isolated Conductor worktree per delegated component or interaction under the `siui` section. The coordinator integrates the changes.
- Read the [design guide](Design/README.md) for interaction rules and the [local factory runbook](docs/factory.md) for component ownership, review, and integration.
- Apply the [design](Design/README.md) and [motion](Design/motion.md) rules before landing components. Verify stable layout, accessibility, keyboard, RTL, and reduced motion. Anchor overlays to their trigger or invocation pointer. Follow the locked [timing and easing tiers](Design/motion.md#timing-and-easing): 120–150 ms press feedback, 150–200 ms for tooltips, menus, and popovers, 200–250 ms for dialogs, drawers, and panel slides, exits about 75% of their entrance, and purposeful staggers capped at 300 ms total. Use ease-out to enter, exit, and press, and ease-in-out for elements moving on screen.
- Use the repo-local [SIUI motion skill](.agents/skills/siui-motion/SKILL.md) when implementing or reviewing interaction motion, including feedback from ordinary activation inside an open surface.
- Start with the vendored public shadcn Radix Nova source in `components/ui`. If a primitive is missing, use the matching public upstream shadcn registry entry. Preserve its API, semantics, keyboard behavior, and focus handling while adding SIUI styles and feedback. [shadcn component source](https://ui.shadcn.com/docs/components)
- Use [the default theme contract](docs/theming.md) for aqd gold accents, ink-and-gold primary Buttons and checked default Switches, mode-aware focus, and neutral supporting surfaces and statuses. Import named icons through `@/lib/icons` in app and primitive code. Keep provenance notes accurate when adapting upstream source.
- Follow [Theming](docs/theming.md) for semantic tokens, [Adoption](docs/adoption.md) for copyable source, and [Verification](docs/verification.md) for testing the live Next.js specimen with keyboard, RTL, and reduced motion.

## SIUI layout stability

- Give authored feedback and newly revealed content a deliberate visual entrance. Reserve space for every expected state, including wrapped text at narrow widths and zoom. Keep adjacent controls, hit targets, and scroll position steady.
- Apply focus, keyboard behavior, ARIA state and announcements, requests, and permission checks immediately. Render correct initial server content and apply direct user changes such as typing, selection, and sorting immediately. With reduced motion, show feedback and content in their final positions immediately.
- Let an intentional disclosure make room within its expected layout. Keep unrelated controls outside that changing footprint. Check stable neighbors while feedback enters and after it settles. See [Layout stability](docs/layout-stability.md) for the local check and audit.
