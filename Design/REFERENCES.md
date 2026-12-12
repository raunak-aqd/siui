# SIUI design references

These local references inform [SIUI’s design rules](README.md) and [legal workflow recipes](workflows.md). Paths are relative to the named source checkout.

## Visual and interaction references

| Reference | Where to look | What SIUI takes from it |
| --- | --- | --- |
| Supplied affectUI screenshot | The Typography screen in the project brief | A quiet nav rail, a rounded inset workspace, distinct current and focused navigation states, and a constrained reading column with a lightly bordered specimen. |
| affectUI | `ui-arc/affectui` · `components/button-clean.tsx`, `components/dialog-clean.tsx`, `components/switch-clean.tsx`, `skills/affectui/theming.md` | Keep borders, shadows, and transitions subtle. Put controls close to what they act on, and preserve the state when motion is reduced. |
| beUI | `ui-arc/ui-components` · `README.md`, `components/previews/micro-interactions/copy-button.preview.tsx`, `components/motion/copy-button.tsx` | Pair a live, repeatable specimen with source a consumer can own. Use motion to acknowledge an interaction and keep the feedback understandable in a static state. |
| Transitions.dev | [Pinned source at `f76168e`](https://github.com/Jakubantalik/transitions.dev/tree/f76168ee34e4a12b9d88a099c22bfe15aec5c18c) | Choose motion by interaction, use a decorative layer for selection continuity, and let newly revealed copy settle in reading order. The SIUI implementations use original code and local tokens. [SIUI review](transitions-dev.md) |
| aqd shell | `aqd-monorepo` · `app/app/[org]/(app)/layout.tsx`, `app/components/layout/app-sidebar.tsx`, `app/components/layout/sidebar-nav.ts` | Keep navigation persistent around an inset task surface. Reflect route access in nav visibility and give users a skip link. |
| aqd brand colors | `aqd-monorepo` · `app/public/branding.json`, corroborated by `app/app/globals.css` | The original `app/public/aqd-circle.png` is copied byte-for-byte into [SIUI](../public/aqd-circle.png). The dominant opaque gold in that PNG is `#FCD218` and supplies the primary Button foreground, the checked default Switch thumb, and the shared selected foreground. SIUI pairs it with ink for emphasis and uses a soft gold wash for interaction surfaces. Supporting surfaces and statuses stay neutral. |
| aqd design notes | `aqd-monorepo` · `docs/design/AQD-DESIGN.md`, `docs/design/aqd-app-mockup.html`, `docs/design/aqd-moodboard.html` | Follow the Phosphor regular and duotone guidance, typographic roles, and readable lifecycle labels. Use neutral status treatments in the default theme. |

## Product page references

| Workflow | Where to look in `aqd-monorepo` |
| --- | --- |
| Home and assigned work | `app/app/[org]/(app)/dashboard/page.tsx`, `app/app/[org]/(app)/tasks/page.tsx` |
| Matters and contracts | `app/app/[org]/(app)/matters/page.tsx`, `app/app/[org]/(app)/contracts/page.tsx`, `app/app/[org]/(app)/contracts/[id]/page.tsx` |
| AI session and evidence | `app/app/[org]/(aqd)/aqd/[sessionId]/page.tsx`, `app/components/detail/mastra-review/mastra-review-layout.tsx` |
| Approvals and playbooks | `app/app/[org]/(app)/approvals/page.tsx`, `app/app/[org]/(app)/knowledge-base/playbooks/page.tsx` |

The public affectUI and beUI checkouts are MIT-licensed. Retain the applicable license notice when reusing substantial public source, and check each dependency’s license. Use private aqd files as design references and use fictional records in public examples.
