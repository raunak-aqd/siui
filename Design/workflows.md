# Legal workflows

Use these page recipes for the AI-native legal OS. The order is the recommended rollout from the aqd shell, navigation, and detail layouts. The recipes describe product composition and can be applied in an app that consumes SIUI.

## Workspace anatomy

Use a persistent navigation rail and a rounded inset work surface. At the top of the surface, show location and title at inline start and contextual actions at inline end. Below that, lead with the current task, then provide supporting context. Use neutral surfaces to organize the workspace. The primary Button pairs an ink fill with aqd logo gold text and icons. A checked default Switch uses an ink track and a gold thumb. Use a blended gold-and-ink focus perimeter in light mode and logo gold in dark mode, with a soft gold halo. Use a reading measure for prose and full available width for work queues, paired documents, and audit tables.

At narrow widths, make workspace navigation dismissible and put evidence after the main task in reading order. Keep sticky actions from obscuring focus or validation. Preserve record identity, active filter, and draft content when switching between related views.

## Page priorities

| Order | Page | What to build and verify |
| --- | --- | --- |
| 1 | Workspace home and My Work | Lead with assigned work, due dates, and blocked items. Group by what needs action and provide direct links to records. Show explicit state labels and a useful empty view. |
| 2 | Contracts and matters | Give the list a stable heading, clear filter state, sortable headers, and row links. Show matter or contract name, stage, owner, and next date. Keep row menus reachable by keyboard and announce selection count for bulk operations. |
| 3 | Contract detail and review | Keep record identity, document version, and lifecycle visible. Put review findings beside the document when space allows, with location links that open the cited clause. Preserve original text and clearly label proposed changes. Expose accept and reject as separate actions with feedback. |
| 4 | AI workspace | Show the task, documents in scope, and run state. Keep citations near claims and link them to the source record and version. Distinguish AI suggestions from human decisions in labels and history. Show failure and retry in place, with the prompt and selection preserved. |
| 5 | Approvals and signatures | Place the action, exact document version, scope, recipient, and effect together. Make progress, completion, and audit details readable. Keep confirmation cancellable and guard against repeat submissions. |
| 6 | Playbooks, workflows, and audit | Make rule order, versions, ownership, and publication state visible. Show what changed and who acted. Match the navigation visible to a role with the corresponding route access. Use explicit status labels and regular-weight glyphs in dense timelines. |

## Compose with the first ten

| Component | Use in a legal workflow | Review in the guide |
| --- | --- | --- |
| `button` | Submit a review, retry a run, or open a record action. | Primary and secondary hierarchy, keyboard activation, and stable feedback during pending work. |
| `input` | Search records or edit a reference. | Visible label, help or error association, and retained text after failure. |
| `checkbox` | Select records for batch review. | Row label, mixed header state, and predictable Space behavior. |
| `switch` | Apply an immediate reversible preference. | On and off states, stable label, and thumb travel in RTL. |
| `select` | Pick an owner or a short list of stages. | Keyboard options, long labels, popup alignment, and empty selection. |
| `tabs` | Switch between overview, review history, and activity. | Selected state, direction-aware arrows, and focus behavior when data loads. |
| `dialog` | Confirm an impactful action or edit a short form. | Title, initial focus, Escape, focus return, and errors inside the dialog. |
| `dropdown-menu` | Expose secondary actions on a record. | Keyboard traversal, Escape, submenu direction, and restrained treatment of destructive actions. |
| `tooltip` | Explain an unfamiliar icon or shortcut. | Named trigger, focus and hover support, Escape, and useful behavior on touch. |
| `table` | Scan matters, obligations, and audit events. | Real headers and cells, sortable state on the header, and focusable actions within cells. Use labels for checkboxes and keep long values readable. |

For a feature review, walk the page from entry to completion with realistic long names and mixed Arabic and English text. Include a slow request, an empty result, and a recoverable error. In a review or approval flow, verify that the user can identify the exact record, version, and evidence before acting.
