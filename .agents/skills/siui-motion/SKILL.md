---
name: siui-motion
description: Implement or review interaction motion in the SIUI repo, including disclosure, selection, composed control feedback, overlays, and loading states. Use when choosing a motion pattern, refining an existing specimen, or checking its timing, interruption, accessibility, and layout stability.
---

# SIUI motion

1. Start with the locked [timing and easing rules](../../../Design/motion.md#timing-and-easing): duration tiers, ease-out to enter, exit, and press, ease-in-out for movement on screen, no entrance for constantly used surfaces and follow-on tooltips, overlays growing from their trigger, a 0.97 pointer press on Buttons, hover gated to hover-capable devices on a parent that stays still, 40 px hit areas for small controls, blurred icon swaps, lifted elements with scale and shadow, rolling digits for user-driven counts, and `will-change` only on elements that move. Read the rest of the [Motion guide](../../../Design/motion.md) and the relevant live specimen. Consult the [Transitions.dev review](../../../Design/transitions-dev.md) to choose an interaction family and understand its limits. Consult [Skeletons](../../../Design/skeletons.md) for pending content and [Adoption](../../../docs/adoption.md#copy-motion-patterns) when copying a pattern.
2. Identify the immediate user-visible state, the decorative change, and the landmarks that must stay fixed. Preserve the primitive’s keyboard and focus behavior. Update state and announcements immediately. Keep initial server content correct and reserve enough space for wrapped copy at narrow widths and zoom. Expose one current accessible state while outgoing visuals finish.
3. Compose feedback for the full action. Apply the shared press fill at the resting scale, ease disclosure chevrons, and animate changed authored copy or result rows inside their reserved area. Keep labels, entered values, and errors legible. Use SIUI tokens and state-driven CSS where it covers the interaction. Measure geometry for decorative continuity after fonts and layout-affecting media settle.
4. Review the actual demo with a quick click or tap and ordinary keyboard activation, including changes inside an already open surface. Capture a perceptible intermediate frame and compare stable landmarks before, during, and after the change. Reverse the action while motion is running. Check immediate focus and semantics, desktop LTR and 320 px RTL, light and dark, and the immediate final state with reduced motion. See [Verification](../../../docs/verification.md).

For ordered Tabs and sequential forms, follow the [ordered panel switching rule](../../../Design/motion.md#ordered-panel-switching). Review forward and backward travel, progress reversal, and immediate focus in both directions.

When authored text replaces text in the same spot, use the [text state swap rule](../../../Design/motion.md#text-state-changes). Follow each action through every dependent text slot, including summaries, confirmations, and related rows. Check both layers mid-swap, stable geometry, immediate announcements, and the result after rapid updates.

For rejected validation, use the [error shake and glow rule](../../../Design/motion.md#input-error-feedback). Check replay on a fresh rejection, cancellation on editing, the fixed focus perimeter, and the steady error state with reduced motion.

For readable pending labels, use the [loading text shimmer rule](../../../Design/motion.md#loading-text-shimmer). Check the inline sweep direction, steady text geometry, and readable static fallback in reduced motion and forced colors.

For stacked avatars, follow the [avatar group hover rule](../../../Design/motion.md#avatar-group-hover). Check neighboring lift, quick pointer changes, and fixed hit targets.

For user-ordered lists, follow the [manual list reorder rule](../../../Design/motion.md#manual-list-reorder). Check the destination gap, drop and cancellation, accessible move actions, and focus on the reordered item.
