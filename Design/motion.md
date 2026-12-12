# Motion

Use motion to show what responded, where a surface opened from, and which state persists. Try the [Motion foundation](/design/motion) in the local guide. Its examples use the SIUI Button, Switch, Input, Tabs and portalled overlays.

## State choreography

| Pattern | Normal motion | Reduced motion |
| --- | --- | --- |
| Dialog | **240 ms in / 200 ms out.** Fade the scrim and slightly scale the panel as a single event. Reverse toward the resting state on dismissal. | Show or remove the scrim and panel at their final positions. |
| Dropdown Menu, Context Menu, and anchored Select | **240 ms in / 200 ms out.** Fade and travel along the resolved side. An item-aligned Select fades in place so its selected row stays aligned. | Show or remove the popup in place. Keep alignment, selected mark, and active option. |
| Tooltip | **240 ms in / 200 ms out.** Fade and travel along the resolved side. Start the entry duration once the tooltip opens. Hover intent delay belongs to the Tooltip provider. | Show and dismiss in place. Keep the accessible description and the same hover and focus behavior. |
| Button | **220 ms.** Change fill promptly on press while keeping the label and geometry stable. | Show the pressed fill immediately. |
| Switch | **220 ms.** Ease the thumb toward inline end when checked and back toward inline start when unchecked. Ease thumb and track colors together over the same curve. | Show the checked state, colors, and thumb position immediately. |
| Selection and sorting | **220 ms.** Use color and opacity for Checkbox and Tabs feedback. Line Tabs can opt into a measured underline that eases in and out as it slides. Update the active tab, panel, checked state, and table sort order immediately. The sort glyph can rotate in place. | Apply the same selection and order with the glyphs in their final positions. |
| Ordered panel switching | **220 ms.** Slide the full incoming panel content in from inline end on forward navigation and from inline start on back navigation. Ease progress fill from inline start toward inline end within its fixed track. | Show the active panel and progress at their final positions immediately. |
| Icon transitions | **220 ms.** Ease a crossfade or rotation between the two icon states. Keep the icon slot fixed. | Show the current glyph immediately at full sharpness. |
| Field and feedback | **220 ms.** Keep the field perimeter, caret, and focus indicator stable. A soft gold halo fades in around the outline, stays visible while the field has focus, and fades out on blur. Show a label and glyph in the reserved feedback area when the result arrives. | Show the outline, halo, and feedback immediately. Forced colors uses the system focus outline. |
| Text reveal | **220 ms in / 200 ms out.** After an explicit action, bring in a heading and supporting line with a small rise and fade, 20 ms apart. A trace of blur can soften non-critical supporting copy. Fade out in place. | Show or hide both lines immediately in the same reserved slot. |

Use 200–300 ms for finite entrances, exits, and state feedback. Default to the 220 ms `--siui-duration-normal` token for controls, with 200–220 ms for local feedback. Use `--siui-ease-in-out` (`cubic-bezier(0.4, 0, 0.2, 1)`) in both directions for the sliding Tabs underline, the Switch thumb and track, and icon crossfades and rotations, including the sort and disclosure carets. The curve starts and settles gently at either end, moves fastest in between, and stays within the endpoints. Reverse from the current frame and settle in the latest requested state.

Keep the quicker initial response of `--siui-ease` for local press feedback so a short tap registers visually. Use the shared directional overlay presets to make an anchored entrance easy to follow and a dismissal brief. Give one-off reveals an easing that makes arriving content legible early. The Skeleton shimmer uses its own repeating sweep and rest.

Measure the budget from the start of the visual transition. Request time follows the operation and hover intent follows the provider delay. Give a continuous pending indicator an easing curve with matching speeds at the start and end of each cycle. The Spinner uses matching nonzero speeds to keep moving through each revolution. Choose a cycle length that keeps loading easy to recognize, keep the pending text available, and show a static indicator or label with reduced motion.

## Staggered entrances

- Stagger newly revealed or replaced lists by default, in reading order. Examples include a disclosed checklist and the result lists shown when applying or clearing [Matter filters](/components/popover). Keep the initial server-rendered list and unaffected rows steady.
- Use a 220 ms entrance with 20 ms steps in reading order. Cap the delay at 80 ms so the full sequence settles within 300 ms. Layer a brief fade or fill transition with a small travel distance while laying out the complete group immediately.
- For an inline group revealed together, apply `data-siui-stagger` to the parent and clear it when focus enters so the group settles immediately and stays steady after focus leaves. For a list update, stagger the incoming rows’ visual feedback while applying the new list and its announcement immediately. Keep result surfaces steady while staggered copy enters. Keep focused content in its final position. Reduced motion shows the full group at once. Use the overlay wrappers’ own group treatments inside overlays.
- For a text-only disclosure, use the actual wrapped copy to reserve space in both states. Keep the disclosure control and following content steady. Expose the text immediately on entry and remove it from the accessibility tree as soon as exit starts. Keep initial server-rendered content, errors, field values, and action labels legible throughout. [Text reveal source](../components/guide/motion-example.tsx)

## Composing feedback

- Apply the checked, selected, expanded, or sorted state, focus, and any live announcement as soon as the action occurs. When the state changes authored copy or result rows, give that content a brief visual transition inside its reserved area. Keep one current accessible state, even when outgoing visuals are still fading.
- Use the shared press fill consistently through pointer and keyboard activation and keep the control at its resting scale. Ease disclosure chevrons between their open and closed positions. With reduced motion, apply the fill, chevron, and content changes immediately.
- Try a quick click or tap and ordinary keyboard activation inside the actual demo. For example, toggle an option in [Matter filters](/components/popover) while the Popover stays open. Observe the changed count and results, confirm a perceptible intermediate frame with motion enabled, and compare the trigger, neighboring controls, and following content before, during, and after the change. Check the immediate final state with reduced motion. A held press and an overlay open or close exercise different states.
- Tie pending visuals to the operation and keep their space reserved. For the shared soft shimmer and its reduced-motion behavior, see [Skeletons](skeletons.md).

## Ordered panel switching

Use the same directional motion for ordered Tabs and sequential forms such as the [Questionnaire](/components/questionnaire). In LTR, the next panel's full content slides in from the right as the outgoing content clears to the left. Going back reverses the slide. Mirror both directions in RTL. Keep the panel frame, navigation controls, and focus perimeter fixed. Use the shared ease-in-out curve and show the initial content in place. [Transitions.dev page slide](https://github.com/Jakubantalik/transitions.dev/blob/f76168ee34e4a12b9d88a099c22bfe15aec5c18c/skills/transitions-dev/08-page-side-by-side.md)

Anchor progress fill at the start of its track. Grow it from left to right in LTR and right to left in RTL, including Arabic. Shrink it back toward its anchor when stepping back. Keep the track and progress label in place.

Use Tabs semantics for selectable peer panels and the form primitive for validated steps. Expose the new panel, focus, and progress value as soon as the selection changes. Keep inactive panels out of the accessibility tree. Reduced motion shows the final panel and progress immediately. [Questionnaire specimen](../components/specimens/questionnaire.tsx)

## Focus and feedback

- On open, let the primitive place focus as soon as the surface is available. A dialog moves focus inside and contains it. A keyboard-opened menu or Select moves focus to the appropriate item. A tooltip leaves focus on the trigger.
- Let Radix handle presence and focus restoration. Escape dismisses the active layer. Restore focus to the opener on close, or to the next logical control if the opener was removed. Keep decorative exit frames out of the tab sequence and let the primitive complete its exit and cleanup. Avoid timers for focus, submission, and navigation.
- Show focus immediately at a fixed perimeter. Reserve the same border width in rest, focused, and invalid states. Associate field feedback with the field through `aria-describedby`, expose invalid state with `aria-invalid`, and preserve the entered value. Use a live region for results that need announcing. Use an alert for urgent errors and a polite status for routine updates.
- Keep the action label and its footprint stable while a request is pending. Reserve room for a pending label or indicator, prevent duplicate submissions, and keep failure and retry feedback near the action. Show a static pending label in reduced motion.
- Reserve space for the longest expected inline feedback at the supported width. A border color change, icon, or short fade fits inside that space. Avoid shaking fields and animating height, width, padding, or margins around active controls. Keep hit targets, adjacent content, and scroll position steady. Allow longer translated or zoomed text to wrap without clipping.

## Input error feedback

Show a red **Error** label with a warning glyph and a specific correction for a missing or malformed value. Show a green **Valid format** label with a check glyph once the format is verified. Use the danger and success Badge foreground and surface pairs. After the first check, update the visible result in its reserved space as the user edits. Clear it on Reset and announce changes through one status region. Associate errors with their field, preserve the value, and focus the field after an invalid submission. [Input specimen](/components/input) · [Validation feedback](/design/motion)

Match the border and halo to the current result. Use a dashed red border for errors and a solid green border for valid formats. Keep a subtle halo in the same tone after blur, and strengthen it with a thicker outline for keyboard focus. Unchecked fields use the default border and gold focus cue. In the Input specimen, replay either error to see a brief red pulse over the current halo. With reduced motion, apply the final treatment immediately. In forced colors, preserve the system focus outline, dashed error border, label, and glyph.

## Text state changes

Use a text swap when authored UI text changes in place, such as a status, result, count, or state label. Within the reserved text area, fade the outgoing text upward with a slight blur as the next text rises from below and comes into focus. Use the shared 220 ms duration and easing for the whole swap. Leave room for the longest wrapped state and let rapid changes settle on the latest text. [Text states swap reference](https://transitions.dev/detail.html?t=text-states-swap)

Update the accessible text and live announcement as soon as the state changes. Hide any decorative outgoing copy from assistive technology and show the new text in place immediately with reduced motion. Apply typing, caret movement, and selection immediately.

## Direction and implementation

Use logical insets and spacing, and mirror inline travel. The checked Switch thumb ends on the right in LTR and on the left in RTL. Anchor menus to the actual trigger or the invocation pointer for a pointer-opened Context Menu. Let the primitive resolve the physical side after collision detection and use that side for the motion axis and direction. Verify RTL arrow keys, visible focus, and alignment in portalled content. Vertical movement keeps its meaning in either direction.

Use CSS for state-driven feedback on a single control or surface. Style native states and Radix `data-state` and `data-side` attributes. Prefer opacity, color, and brief transforms that leave surrounding layout alone. Use `motion-safe:` (or `@media (prefers-reduced-motion: no-preference)`) to opt into movement. Keep final styles outside the media query so state remains visible with motion reduced. Use the shared overlay presets in `styles/motion.css`. When copying a wrapper, follow the [adoption steps](../docs/adoption.md) to include the stylesheet.

Consider the Motion library only when the interaction needs measured layout continuity between elements, interruptible gesture tracking, or coordinated presence that CSS and the primitive cannot provide. Agree the dependency with the shared owner first. Keep Radix in charge of keyboard behavior and focus. Apply the reduced-motion preference to library-driven movement and verify the immediate final state.

## Local review

1. Start the guide with `pnpm dev` and open `/design/motion`. In Chrome DevTools, run **Show Rendering** from the Command Menu. Set **Emulate CSS media feature prefers-reduced-motion** to `no-preference`, then repeat with `reduce`. The override is local to the inspected tab and covers body-level portals. Select **No emulation** when finished. [Chrome DevTools rendering reference](https://developer.chrome.com/docs/devtools/rendering/emulate-css#emulate-css-media-feature-prefers-reduced-motion)
2. Keyboard-open the dialog, press Tab and Shift+Tab inside, then dismiss with Escape. Reopen and use Done. Focus should return to Review details each time. Open the sort menu and jurisdiction Select, select by arrow keys and Enter, and check focus and the new value. Focus and hover the tooltip, then dismiss it without moving focus.
3. Hold and release Pin matter. Check that the fill responds while the label and geometry stay steady. Toggle Matter updates quickly, then change tabs by arrow key. Verify the current state remains clear after rapid reversals. Toggle **Right-to-left layout** and check switch travel, tab arrows, and popup alignment.
4. Submit the empty matter reference, correct it, and resubmit. Check that the input retains focus when submitting from the field, the feedback is announced, and the action stays in place. Repeat at a narrow width and in dark mode. For the full validation flow, use the [Input specimen](/components/input) to check empty and malformed values, error focus, success, reset, and announcements.
5. Reveal the review checklist, then Tab into it. Check reading order, immediate focus, and the same settled layout in both media modes. Verify that the list stays steady after focus leaves and only replays when revealed again.
6. Open and close **Review note** with a quick click or tap and the keyboard. Reverse it mid-entrance and mid-exit. Verify focus stays on the trigger, the heading and supporting text wrap in the reserved slot, and the following section holds its position.
7. Run the focused browser checks with `pnpm test:e2e tests/guide.spec.ts -g "motion foundation"` and `pnpm test:e2e tests/guide/text-reveal.spec.ts`. Use the DevTools Animations panel or computed styles to review the timings and capture an intermediate frame on the actual demo. [Verification](../docs/verification.md)

See the [Transitions.dev review](transitions-dev.md) for interaction families and the [SIUI motion skill](../.agents/skills/siui-motion/SKILL.md) for the implementation and review workflow.
