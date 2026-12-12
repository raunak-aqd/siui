---
name: siui-motion
description: Implement or review interaction motion in the SIUI repo, including disclosure, selection, composed control feedback, overlays, and loading states. Use when choosing a motion pattern, refining an existing specimen, or checking its timing, interruption, accessibility, and layout stability.
---

# SIUI motion

1. Read the [Motion guide](../../../Design/motion.md) and the relevant live specimen. Consult the [Transitions.dev review](../../../Design/transitions-dev.md) to choose an interaction family and understand its limits. Consult [Skeletons](../../../Design/skeletons.md) for pending content and [Adoption](../../../docs/adoption.md#copy-motion-patterns) when copying a pattern.
2. Identify the immediate user-visible state, the decorative change, and the landmarks that must stay fixed. Preserve the primitive’s keyboard and focus behavior. Update state and announcements immediately. Keep initial server content correct and reserve enough space for wrapped copy at narrow widths and zoom. Expose one current accessible state while outgoing visuals finish.
3. Compose feedback for the full action. Apply the shared press fill at the resting scale, ease disclosure chevrons, and animate changed authored copy or result rows inside their reserved area. Keep labels, entered values, and errors legible. Use SIUI tokens and state-driven CSS where it covers the interaction. Measure geometry for decorative continuity after fonts and layout-affecting media settle.
4. Review the actual demo with a quick click or tap and ordinary keyboard activation, including changes inside an already open surface. Capture a perceptible intermediate frame and compare stable landmarks before, during, and after the change. Reverse the action while motion is running. Check immediate focus and semantics, desktop LTR and 320 px RTL, light and dark, and the immediate final state with reduced motion. See [Verification](../../../docs/verification.md).

For ordered Tabs and sequential forms, follow the [ordered panel switching rule](../../../Design/motion.md#ordered-panel-switching). Review forward and backward travel, progress reversal, and immediate focus in both directions.
