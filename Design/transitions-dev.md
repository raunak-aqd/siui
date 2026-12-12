# Transitions.dev in SIUI

The SIUI text reveal and sliding tab indicator are original implementations informed by Jakub Antalik’s interaction examples. SIUI uses its own theme, motion tokens, and shadcn/Radix primitives. [Showcase](https://transitions.dev/) · [Pinned source at `f76168e`](https://github.com/Jakubantalik/transitions.dev/tree/f76168ee34e4a12b9d88a099c22bfe15aec5c18c) · [Upstream license](https://github.com/Jakubantalik/transitions.dev/blob/f76168ee34e4a12b9d88a099c22bfe15aec5c18c/LICENSE)

## Lessons to reuse

| Reference | SIUI practice |
| --- | --- |
| [Recipe skill](https://github.com/Jakubantalik/transitions.dev/blob/f76168ee34e4a12b9d88a099c22bfe15aec5c18c/skills/transitions-dev/SKILL.md) | Start with the interaction and its resting pose. Use a decorative layer where overlap or movement explains what was selected. Review interruption and the reduced-motion destination. |
| [Polish skill](https://github.com/Jakubantalik/transitions.dev/blob/f76168ee34e4a12b9d88a099c22bfe15aec5c18c/skills/transitions-polish/SKILL.md) | Choose duration, easing, travel, scale, and blur by purpose. Keep equivalent selections reversible with the same motion in either direction. Let an entrance carry more movement than dismissal. Stagger related text when there is a reading order. |
| [UI generation skill](https://github.com/Jakubantalik/transitions.dev/blob/f76168ee34e4a12b9d88a099c22bfe15aec5c18c/skills/transitions-ui-generation/SKILL.md) | Measure the real layout once fonts and layout-affecting images settle. Reserve drawn outlines, glyph tracing, and scan effects for a deliberate generation experience. For ordinary pending work, use the actual request state and the shared [Skeleton](skeletons.md). |
| [Motion Agent](https://github.com/Jakubantalik/transitions.dev/tree/f76168ee34e4a12b9d88a099c22bfe15aec5c18c/agent) and [Refine](https://github.com/Jakubantalik/transitions.dev/tree/f76168ee34e4a12b9d88a099c22bfe15aec5c18c/refine) | Inspect source and the running interaction, make a narrow adjustment, then remeasure the same states with SIUI’s preview and browser checks. |

## Implemented patterns

- **Line Tabs.** The sliding underline follows the measured active trigger. Radix updates selection, keyboard focus, and the active panel independently. Place the indicator immediately on first render and when measurements or the motion preference change. Inactive content stays out of the accessible panel state. [Upstream sliding Tabs recipe](https://github.com/Jakubantalik/transitions.dev/blob/f76168ee34e4a12b9d88a099c22bfe15aec5c18c/skills/transitions-dev/16-tabs-sliding.md)
- **Text reveal.** The Motion specimen opens a heading and supporting line in a permanent wrapped slot. Reading order shapes the entrance, with a quieter fade on exit. Keep each line intact and make the disclosure state and announcement immediate. Use the effect on optional authored text after activation. Keep critical feedback, values, and action labels immediately legible. [Upstream text reveal recipe](https://github.com/Jakubantalik/transitions.dev/blob/f76168ee34e4a12b9d88a099c22bfe15aec5c18c/skills/transitions-dev/18-texts-reveal.md) · [Upstream text swap recipe](https://github.com/Jakubantalik/transitions.dev/blob/f76168ee34e4a12b9d88a099c22bfe15aec5c18c/skills/transitions-dev/04-text-states-swap.md)

- **Skeleton loader and reveal.** `SkeletonReveal` crossfades the arriving content in from a 2px blur while the same placeholder element fades and blurs out over it. Both layers share one box, so the swap never changes layout. SIUI keeps its shared sweep, uses 220 ms `--siui-ease-in-out`, applies busy state and focus immediately, and swaps without a fade with reduced motion. See [Skeletons](skeletons.md). [Skeleton loader and reveal](https://transitions.dev/transitions/skeleton-loader-and-reveal/)

## Review by interaction family

| Family | Scope of the effect |
| --- | --- |
| Menus, dialogs, sheets, and tooltips | Anchor to the trigger, pointer, or resolved collision side. Review the backdrop and retained exit frames. Leave keyboard navigation, dismissal, and focus restoration with the primitive. |
| Accordion, panel, and navigation | Measure motion when it explains continuity. Keep unrelated controls and scroll steady, and limit layout changes to the space the disclosure is intended to use. |
| Icon, label, and number changes | Reserve the shared slot. Crossfade an icon or morph shapes with a meaningful relationship. For a completion check, a restrained glyph trace can settle within 220–280 ms in a fixed icon slot. Expose the new state and keep the accessible name available immediately. Use tabular numerals where digits would shift surrounding content. [Success check](https://transitions.dev/transitions/success-check/) |
| Skeleton, progress, and streaming | Reserve the expected footprint, reflect real pending state, and announce updates at a useful cadence. Use the loaded panel treatment in the [Skeleton guide](skeletons.md). |
| Field feedback, switches, and other controls | Keep the caret, label, target, focus perimeter, and feedback space stable. Expose the new state immediately and use the [Motion guide’s composed feedback rules](motion.md#composing-feedback) for visible changes within the slot. |
| Hover, celebration, and generation | Use effects when they clarify an affordance, completion, or progress. Keep essential controls and evidence readable throughout the interaction. |

Use [Motion](motion.md) for SIUI’s timing and browser review, [Adoption](../docs/adoption.md#copy-motion-patterns) for source-copy steps, and [the repo-local skill](../.agents/skills/siui-motion/SKILL.md) when implementing or reviewing a pattern.
