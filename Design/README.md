# SIUI design guide

SIUI Design System is a source-owned UI kit for an AI-native legal OS and other operational SaaS. Start with the shadcn Radix Nova primitive, preserve its semantics, and use SIUI tokens and interaction rules to make it feel at home. Use [Legal workflows](workflows.md) for page composition and [Theming](../docs/theming.md) for implementation.

## What to take from the references

The supplied affectUI Typography screenshot shows a pale navigation rail beside a rounded, inset workspace. The selected item reads as a row with a fill. A separate visible outline shows where keyboard focus can land. The content column groups two font specimens on one lightly bordered surface, with restrained typography and ample space around it. Apply that hierarchy to SIUI. Keep the shell familiar across routes, use a narrower measure for reading, and give dense worklists the width they need.

The local affectUI clean controls are a reference for subtle feedback and bounded surfaces. beUI's previews and motion examples are a reference for making a state change legible and repeatable. The aqd shell and navigation are the reference for keeping the workspace persistent while a task changes, and for presenting only navigation the current role can use. See [References](REFERENCES.md) for the local source map.

## Default brand rules

- Use aqd logo gold `#FCD218` as the shared accent. Pair it with ink `#171717` for primary Buttons and checked or selected controls. The primary Button fill moves to charcoal on hover and darkens on press. A checked default Switch pairs an ink track with a gold thumb in both modes. Use a soft gold wash for interaction backgrounds and ink for text or marks that need contrast on light surfaces. Give keyboard focus one crisp perimeter, pale yellow in light mode and logo gold in dark mode, with a soft gold halo. Use the higher-contrast gold and ink blend in light mode when the system requests more contrast, and system Highlight in forced colors. Use logo gold for inset focus on ink-filled options and menu items. Keep supporting surfaces and status treatments neutral. [Brand sources](REFERENCES.md)
- Communicate status through a label and glyph. Keep shared semantic status tokens, lifecycle treatments, illustrations, and code neutral, with aqd gold as the shared brand accent. Text-labeled status Badges may use the Badge-specific tones, with aqd gold for warning. Inline format validation may use the danger and success pairs for persistent labels and matching field borders and halos. Distinguish chart series by labels, markers, and line or fill patterns. [Status badge palette](../docs/theming.md#status-badge-palette)
- Use Phosphor regular for sidebar, toolbar, and inline controls. Use duotone for prominent status or emphasis and regular for dense rows. Import named icons through `@/lib/icons`. [Theming](../docs/theming.md)

## Design laws as review rules

| Principle | Rule to apply | What to check |
| --- | --- | --- |
| Hick’s law | Give each view one clear next action. Keep frequent secondary actions visible and group infrequent actions under a labeled menu. | A reviewer can identify the next step and locate an uncommon action without guessing. |
| Fitts’s law | Give controls usable hit areas and put row actions near their row. Aim for 44 × 44 CSS px for touch-first controls. | At high density, check target spacing and the WCAG 2.2 AA 24 × 24 CSS px target-size rule and its exceptions. |
| Jakob’s law | Keep naming, position, and keyboard behavior familiar across routes. Use native links for navigation, buttons for actions, and Radix for composite widgets. | A first-time user can use a menu or dialog with its expected keys. |
| Proximity and common region | Put labels, values, errors, and actions near the object they describe. Use spacing first, then a border when a shared surface needs definition. | Each field error and each row action clearly belongs to its target. |
| Recognition over recall | Keep filters, selection count, document version, source links, and the scope of an action visible when decisions depend on them. | A user returning to a task can tell what is selected and what will be affected. |
| Doherty threshold | Acknowledge activation immediately. Keep the layout stable, show pending work, and provide a distinct completion or recovery state. | On a slow request, one activation starts one operation and the user knows whether it is pending, complete, or failed. |
| Error prevention and recovery | Offer undo for reversible actions. For consequential actions, identify the record, recipient or scope, and effect before commitment. Keep input on failure. | Retrying after a failure preserves work and avoids duplicate effects. |

## Interaction states

| State | Design rule |
| --- | --- |
| Rest, hover, press | Make the affordance readable at rest. Use subtle hover emphasis for pointer users and brief press feedback on activation. Keep geometry stable. |
| Keyboard focus | Keep a visible `focus-visible` indicator on every control, including selected, invalid, and menu items. Give grouped fields one outside outline and preserve focus on any separate action. Check clipping inside scroll areas and sticky headers. |
| Selected, checked, mixed, open | Keep persistent state visible and programmatically exposed through the primitive. Use text, a mark, or shape alongside color. |
| Disabled, read-only | Use disabled for unavailable actions, and explain the prerequisite in nearby text if it matters. Keep read-only text selectable where copying is useful. |
| Loading, success, error | Preserve the action label and field values. Announce important async changes through a suitable live region. Show field errors beside the field and connect them with `aria-describedby`. |
| Empty, no results, forbidden | Explain the current state and give a task-specific recovery action. Clear filters for no results, offer creation or import for empty data, and show an access path for forbidden views when available. |

## Accessibility, direction, and motion

- Give each field a persistent label. Name icon-only controls and give dialogs a title. Use tooltips for supplementary text. Preserve visible focus, sensible tab order, Escape dismissal where expected, and focus return to the opener or the next logical control.
- Check WCAG 2.2 AA contrast in both modes. Normal text needs 4.5:1, large text 3:1, and required visual information for controls and states 3:1 against adjacent colors. Check focus on the actual surface and ensure author-created overlays and sticky regions leave it visible. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Set language and direction at the document or preview boundary. Keep Radix direction and portal content in sync. Use logical spacing and positioning. Mirror arrows that indicate navigation direction while preserving semantic icons. Isolate mixed-direction case IDs, emails, and clause references with `bdi` or an explicit direction where appropriate.
- Use local, interruptible motion for feedback, disclosure, and continuity. Use the locked [timing and easing tiers](motion.md#timing-and-easing): fast press feedback, short overlays, slightly longer dialogs and panels, and quicker exits. Ease out to enter and exit, ease in and out for movement on screen, and skip the entrance for things used many times a session. Anchor overlays to their trigger or pointer invocation. Stagger related content only when the sequence clarifies the reveal, with the whole group settled within 300 ms. [Motion](motion.md)
- Keep controls, hit targets, and surrounding layout steady during feedback. Reserve space for messages that wrap at narrow widths and zoom. Apply focus, semantic state, and live announcements immediately. Honor `prefers-reduced-motion` with final positions and static pending labels.
- Use content-shaped skeletons in pending panels when the layout is predictable. Reserve the content footprint and expose the busy state on the active panel. [Skeletons](skeletons.md)
- Review with keyboard, pointer, and touch. Run the same scenario in light and dark, LTR and RTL, and with reduced motion. Check accessible names and announcements with a screen reader, then repeat at narrow widths and zoom.

Use the local Next.js guide to try the actual components and their states. Follow the [factory workflow](../docs/factory.md) when changing the shared baseline.
