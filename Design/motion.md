# Motion

Use motion to show what responded, where a surface opened from, and which state persists. Try the [Motion foundation](/design/motion) in the local guide. Its examples use the SIUI Button, Switch, Input, Tabs and portalled overlays.

## Timing and easing

These rules are locked. Apply them before the pattern-specific guidance below.

| Tier | Duration | Easing |
| --- | --- | --- |
| Press feedback | **140 ms** (`--siui-duration-press`) | `--siui-ease-out` |
| Tooltip, Dropdown Menu, Select, Popover, Hover Card | **180 ms in / 140 ms out** (`--siui-duration-fast`, `--siui-duration-exit-small`) | `--siui-ease-out` both ways |
| Controls, selection, text swaps, panel slides | **220 ms** (`--siui-duration-normal`) | `--siui-ease-in-out` for movement on screen, `--siui-ease-out` for fades and color |
| Dialog, Alert Dialog, Sheet, Drawer | **240 ms in / 180 ms out** (`--siui-duration-dialog`, `--siui-duration-exit`) | `--siui-ease-out` both ways |
| Settling after a lift or drag | **280 ms** (`--siui-duration-slow`) | `--siui-ease-spring` or `--siui-ease-out` |
| Staggers | 20 ms steps, **300 ms total** at most | Same as the entrance |

- **Curves.** `--siui-ease-out` is `cubic-bezier(0.23, 1, 0.32, 1)`. Use it to enter, exit, press, and hover. Never use ease-in for an exit: its first frames barely move, so a close feels sluggish. `--siui-ease-in-out` is `cubic-bezier(0.645, 0.045, 0.355, 1)`. Use it for an element already on screen that moves from A to B, such as the Switch thumb, Tabs underline, panel slides, reorder shifts, progress fill, and rolling digits. Releasing a drag continues the hand's motion, so it settles with ease-out or the spring. Use the tokens instead of hand-written curves. Copyable files may repeat a token value only as a `var()` fallback.
- **Keep it fast.** Exits run at about 75% of their entrance. Nothing finite runs longer than 300 ms.
- **Skip motion for things used constantly.** A Context Menu opens without an entrance and fades out over 140 ms. A tooltip that opens while another tooltip is showing, or within the provider's skip window (Radix `data-state="instant-open"`), appears and leaves without motion. Only the first tooltip (`delayed-open`) animates, after a 400 ms provider delay.
- **Start from a visible size.** Never animate from `scale(0)`. Surfaces enter from 0.96–0.98 with opacity, and small marks such as the Radio dot from at least 0.8.
- **Grow from the trigger.** Anchored overlays (menus, Select, Popover, Hover Card, Tooltip) scale from the Radix transform origin, which points at the trigger. Dialogs are not attached to their trigger and stay centered.
- **Press scale.** Buttons scale to 0.97 while pressed by a pointer, over 140 ms with ease-out, and release over the same curve. Keyboard activation keeps the press fill without scaling (`:active:not(:focus-visible)`). Selectable cards, list rows, tabs, and link Buttons keep the fill only. Reduced motion keeps the fill and drops the scale.
- **Hover only where hover exists.** Gate every hover style behind `@media (hover: hover)`. Tailwind `hover:` already does this; plain CSS `:hover` must do it explicitly. Put the hover on a parent that does not move, and move a child. The Avatar group listens on `.member` and lifts `.portrait`.
- **Tap targets.** Give every control whose visible box is smaller than 40 px an invisible hit area of at least 40 × 40 px, centered on the control. Turn it off where controls touch or sit close together, such as Button Group, Toggle Group, toolbars, Input Group, and calendar days, so a tap never lands on a neighbor. In closely spaced action clusters such as Attachment actions, extend only the block axis.
- **Icons swap with blur.** Crossfade the outgoing and incoming glyph with opacity, scale from 0.8, and up to 2 px blur, in a fixed slot. Use the shared [icon transition](../components/motion/icon-transition.module.css) for every two-state glyph.
- **Swap in place, stagger groups.** Replace text in its own slot with the [text state swap](#text-state-changes). Chain related entrances with the [stagger rules](#staggered-entrances).
- **Lifted elements.** An element lifted off the page scales up slightly (1.02 for rows, up to 1.05 for avatars) and gains `--siui-shadow-popover`. It returns to scale 1 and drops the shadow as it settles.
- **Arcs.** Move an element along an arc only when it travels between two distant points, such as a file flying into a tray. Short slides and panel swaps stay straight. No current component needs an arc.
- **Rolling numbers.** When a count changes because of something the user did, roll each digit like an odometer with the shared [number roll](../components/motion/number-roll.tsx) over 220 ms with ease-in-out. Use tabular digits and a fixed width so nothing shifts. Screen readers get only the final value. Do not roll money, dates, or values that change continuously. Words keep the text state swap.
- **Steady layers.** A browser promotes an animating element to its own compositor layer and drops it at the end, which redraws text and edges and causes a 1 px snap. Add `will-change: transform` (or `opacity`) to elements that actually scale or move: overlay surfaces, the dragged row, and avatar portraits. Do not add it to every Button; each layer costs GPU memory and makes scaled text softer.

## State choreography

| Pattern | Normal motion | Reduced motion |
| --- | --- | --- |
| Dialog | **240 ms in / 180 ms out.** Fade the scrim and slightly scale the panel as a single event. Reverse toward the resting state on dismissal. | Show or remove the scrim and panel at their final positions. |
| Dropdown Menu and anchored Select | **180 ms in / 140 ms out.** Fade, scale from the trigger, and travel along the resolved side. An item-aligned Select fades in place so its selected row stays aligned. | Show or remove the popup in place. Keep alignment, selected mark, and active option. |
| Context Menu | **No entrance / 140 ms out.** Appear at the pointer at once and fade out. | Show or remove the popup in place. |
| Tooltip | **180 ms in / 140 ms out** for the first tooltip only. Fade, scale from the trigger, and travel along the resolved side. A follow-on tooltip (`instant-open`) appears and leaves without motion. The provider waits 400 ms before the first one. | Show and dismiss in place. Keep the accessible description and the same hover and focus behavior. |
| Button | **140 ms press, 220 ms fill.** Scale to 0.97 under a pointer press and change the fill. Keep the label and layout box stable. Keyboard activation changes the fill only. | Show the pressed fill immediately without scaling. |
| Switch | **220 ms.** Ease the thumb toward inline end when checked and back toward inline start when unchecked. Ease thumb and track colors together over the same curve. | Show the checked state, colors, and thumb position immediately. |
| Selection and sorting | **220 ms.** Use color and opacity for Checkbox and Tabs feedback. Line Tabs can opt into a measured underline that eases in and out as it slides. Update the active tab, panel, checked state, and table sort order immediately. The sort glyph can rotate in place. | Apply the same selection and order with the glyphs in their final positions. |
| Ordered panel switching | **220 ms.** Slide the full incoming panel content in from inline end on forward navigation and from inline start on back navigation. Ease progress fill from inline start toward inline end within its fixed track. | Show the active panel and progress at their final positions immediately. |
| Avatar group hover | **220 ms in / 280 ms out.** Lift and slightly scale the hovered avatar. Give nearby avatars a smaller lift that falls off with distance. Ease the group back with a restrained spring. | Keep avatars at their resting positions and show focus immediately. |
| Manual list reorder | **220 ms to make space / 280 ms to settle.** Lift the row to 1.02 with a popover shadow, let it follow the pointer, and shift neighboring rows into the open slot. Commit the order on drop and ease the row into place. | Track the pointer and update the order immediately. Show the destination with a static marker. |
| Icon transitions | **220 ms.** Crossfade with scale from 0.8 and up to 2 px blur, or rotate, between the two icon states. Keep the icon slot fixed. | Show the current glyph immediately at full sharpness. |
| Field and feedback | **220 ms.** Keep the field perimeter, caret, and focus indicator stable. A soft gold halo fades in around the outline, stays visible while the field has focus, and fades out on blur. Show a label and glyph in the reserved feedback area when the result arrives. | Show the outline, halo, and feedback immediately. Forced colors uses the system focus outline. |
| Rejected input | **280 ms.** Shake a decorative red outline side to side as its glow rises and settles. Keep the field, caret, and focus perimeter fixed. | Show the persistent error color and message immediately. |
| Text reveal | **220 ms in / 180 ms out.** After an explicit action, bring in a heading and supporting line with a small rise and fade, 20 ms apart. A trace of blur can soften non-critical supporting copy. Fade out in place. | Show or hide both lines immediately in the same reserved slot. |
| Text state swap | **220 ms total.** In the same text slot, fade the outgoing copy upward while the new copy rises in from below. Use a trace of blur on the decorative copies and keep the slot fixed. | Replace the text instantly at full sharpness. |

Follow the [timing and easing tiers](#timing-and-easing). Default to the 220 ms `--siui-duration-normal` token for controls. Use `--siui-ease-in-out` (`cubic-bezier(0.645, 0.045, 0.355, 1)`) in both directions for the sliding Tabs underline, the Switch thumb and track, and icon crossfades and rotations, including the sort and disclosure carets. The curve starts and settles gently at either end, moves fastest in between, and stays within the endpoints. Reverse from the current frame and settle in the latest requested state.

Keep the immediate response of `--siui-ease-out` for press feedback, fades, and color so a short tap registers visually. Use the shared directional overlay presets to make an anchored entrance easy to follow and a dismissal brief. Give one-off reveals an easing that makes arriving content legible early. The Skeleton shimmer uses its own repeating sweep and rest.

Measure the budget from the start of the visual transition. Request time follows the operation and hover intent follows the provider delay. Give a continuous pending indicator an easing curve with matching speeds at the start and end of each cycle. The Spinner uses matching nonzero speeds to keep moving through each revolution. Choose a cycle length that keeps loading easy to recognize, keep the pending text available, and show a static indicator or label with reduced motion.

## Staggered entrances

- Stagger newly revealed or replaced lists by default, in reading order. Examples include a disclosed checklist and the result lists shown when applying or clearing [Matter filters](/components/popover). Keep the initial server-rendered list and unaffected rows steady.
- Use a 220 ms entrance with 20 ms steps in reading order. Cap the delay at 80 ms so the full sequence settles within 300 ms. Layer a brief fade or fill transition with a small travel distance while laying out the complete group immediately.
- For an inline group revealed together, apply `data-siui-stagger` to the parent and clear it when focus enters so the group settles immediately and stays steady after focus leaves. For a list update, stagger the incoming rows’ visual feedback while applying the new list and its announcement immediately. Keep result surfaces steady while staggered copy enters. Keep focused content in its final position. Reduced motion shows the full group at once. Use the overlay wrappers’ own group treatments inside overlays.
- When a disclosure expands a card, ease its height from the current size to the wrapped content height as the items enter. Keep the trigger fixed. Finish expanding immediately when focus enters, and remove the content from the accessibility tree as soon as closing starts. With reduced motion, resize immediately. [Checklist example](/design/motion#motion-checklist) · [Transitions.dev card resize](https://transitions.dev/detail.html?t=card-resize)
- For a text-only disclosure, use the actual wrapped copy to reserve space in both states. Keep the disclosure control and following content steady. Expose the text immediately on entry and remove it from the accessibility tree as soon as exit starts. Keep initial server-rendered content, errors, field values, and action labels legible throughout. [Text reveal source](../components/guide/motion-example.tsx)

## Composing feedback

- Apply the checked, selected, expanded, or sorted state, focus, and any live announcement as soon as the action occurs. When the state changes authored copy or result rows, give that content a brief visual transition inside its reserved area. Keep one current accessible state, even when outgoing visuals are still fading.
- Use the shared press fill consistently through pointer and keyboard activation. Buttons also scale to 0.97 under a pointer press; other controls keep their resting scale. Ease disclosure chevrons between their open and closed positions. With reduced motion, apply the fill, chevron, and content changes immediately.
- Try a quick click or tap and ordinary keyboard activation inside the actual demo. For example, toggle an option in [Matter filters](/components/popover) while the Popover stays open. Observe the changed count and results, confirm a perceptible intermediate frame with motion enabled, and compare the trigger, neighboring controls, and following content before, during, and after the change. Check the immediate final state with reduced motion. A held press and an overlay open or close exercise different states.
- Tie pending visuals to the operation and keep their space reserved. For the shared soft shimmer and its reduced-motion behavior, see [Skeletons](skeletons.md).

## Loading text shimmer

Use the shared [text shimmer](../components/motion/shimmer-text.css) on a readable loading label or a known title that is still processing. Sweep a restrained, theme-aware highlight across the real glyphs from inline start to inline end over 1.6 seconds. Keep the text, contrast, and layout steady throughout the sweep. Apply it only while work is pending. Publish the loading state and status text immediately. Reduced motion and forced colors show ordinary static text. [Skeleton loading label](/components/skeleton) · [Attachment processing title](/components/attachment) · [Transitions.dev shimmer text](https://transitions.dev/transitions/shimmer-text/)

## Ordered panel switching

Use the same directional motion for ordered Tabs and sequential forms such as the [Questionnaire](/components/questionnaire). In LTR, the next panel's full content slides in from the right as the outgoing content clears to the left. Going back reverses the slide. Mirror both directions in RTL. Keep the panel frame, navigation controls, and focus perimeter fixed. Use the shared ease-in-out curve and show the initial content in place. [Transitions.dev page slide](https://github.com/Jakubantalik/transitions.dev/blob/f76168ee34e4a12b9d88a099c22bfe15aec5c18c/skills/transitions-dev/08-page-side-by-side.md)

Anchor progress fill at the start of its track. Grow it from left to right in LTR and right to left in RTL, including Arabic. Shrink it back toward its anchor when stepping back. Keep the track and progress label in place.

Use Tabs semantics for selectable peer panels and the form primitive for validated steps. Expose the new panel, focus, and progress value as soon as the selection changes. Keep inactive panels out of the accessibility tree. Reduced motion shows the final panel and progress immediately. [Questionnaire specimen](../components/specimens/questionnaire.tsx)

## Avatar group hover

In an overlapping avatar group, lift the hovered avatar about 4 px and scale its visual by up to 5%. Scale only the hovered avatar. Reduce the lift on each successive neighbor to about 45% of the previous lift. Keep the group spacing, hit areas, and overflow count fixed. Start from the current frame when the pointer crosses into another avatar. Use `--siui-ease-spring` on return so the group settles within 280 ms. Keep `will-change: transform` on the portraits so the lift does not snap. [Matter team example](/components/avatar#matter-team) · [Transitions.dev avatar group hover](https://transitions.dev/transitions/avatar-group-hover/)

Apply the lift on devices that support hover. Keep avatar names and keyboard focus immediately available where avatars are interactive. With touch or reduced motion, keep avatars in place and expose the same available actions.

## Manual list reorder

Use this motion for lists where the user controls item order. Lift the dragged row above its siblings and let it follow the pointer directly. As it crosses a neighbor, move the affected rows into the vacated space using their actual sizes and gaps. Keep the destination gap visible. On drop, update the list order immediately and let the row settle into the destination. On cancellation, restore the original order and positions. Keep column-header sorting immediate. [Filing order example](/design/motion#motion-list-reorder) · [Transitions.dev to-do reorder](https://github.com/Jakubantalik/transitions.dev/blob/f76168ee34e4a12b9d88a099c22bfe15aec5c18c/skills/transitions-dev/37-to-do-reorder.md)

Provide keyboard and non-drag pointer actions such as **Move up** and **Move down**. Keep focus on the moved item and announce its new position after committing the move. Mirror horizontal movement in RTL and keep vertical movement consistent. With reduced motion, keep pointer tracking and the destination visible and apply each position directly.

## Focus and feedback

- On open, let the primitive place focus as soon as the surface is available. A dialog moves focus inside and contains it. A keyboard-opened menu or Select moves focus to the appropriate item. A tooltip leaves focus on the trigger.
- Let Radix handle presence and focus restoration. Escape dismisses the active layer. Restore focus to the opener on close, or to the next logical control if the opener was removed. Keep decorative exit frames out of the tab sequence and let the primitive complete its exit and cleanup. Avoid timers for focus, submission, and navigation.
- Show focus immediately at a fixed perimeter. Reserve the same border width in rest, focused, and invalid states. Associate field feedback with the field through `aria-describedby`, expose invalid state with `aria-invalid`, and preserve the entered value. Use a live region for results that need announcing. Use an alert for urgent errors and a polite status for routine updates.
- Keep the action label and its footprint stable while a request is pending. Reserve room for a pending label or indicator, prevent duplicate submissions, and keep failure and retry feedback near the action. Show a static pending label in reduced motion.
- Reserve space for the longest expected inline feedback at the supported width. A border color change, icon, or short fade fits inside that space. Keep the field and its hit area fixed when animating a decorative error outline. Keep adjacent controls and scroll position steady. Allow longer translated or zoomed text to wrap without clipping.

## Input error feedback

Show a red **Error** label with a warning glyph and a specific correction for a missing or malformed value. Show a green **Valid format** label with a check glyph once the format is verified. Use the danger and success Badge foreground and surface pairs. After the first check, update the visible result in its reserved space as the user edits. Clear it on Reset and announce changes through one status region. Associate errors with their field, preserve the value, and focus the field after an invalid submission. [Input specimen](/components/input) · [Validation feedback](/design/motion)

Match the border and halo to the current result. Use a dashed red border for errors and a solid green border for valid formats. Keep a subtle halo in the same tone after blur, and strengthen it with a thicker outline for keyboard focus. Unchecked fields use the default border and gold focus cue.

On each rejected submission, shake the decorative red perimeter side to side once over 280 ms. Bring up the red glow on the first movement and let it settle into the steady error halo. Keep the real field, focus outline, caret, and adjacent controls fixed. Apply the invalid state, message, and focus immediately. An edit cancels the shake while validation continues to update in place. Keep the error visible until correction or Reset. With reduced motion, apply the steady error state immediately. In forced colors, preserve the system focus outline, dashed error border, label, and glyph. Replay either error in the [Input specimen](/components/input). [Transitions.dev error state shake](https://transitions.dev/transitions/error-state-shake/)

## Text state changes

Use the text state swap by default whenever one authored status, result, or label replaces another in the same spot. A standalone numeric count rolls its digits instead; see [Timing and easing](#timing-and-easing). Within the reserved slot, fade the outgoing copy up by 4 px and fade the incoming copy in from 4 px below. Use the shared 220 ms duration and ease-in-out curve for both layers together. Keep the baseline and adjacent controls fixed by reserving room for the longest wrapped state. On interruption, keep only the latest change in flight. [Transitions.dev text states swap](https://transitions.dev/transitions/text-states-swap/) · [Progress specimen](/components/progress)

Render initial text in place. Update the accessible text and live announcement as soon as the state changes. Keep decorative copies out of the accessibility tree and show the final text immediately with reduced motion. Apply typing, caret movement, selection, and other direct editing feedback immediately. Keep critical validation messages legible as soon as they appear.

Review the full response to each action. When a radio selection updates a summary, confirmation, and related row, apply the text swap in all three slots while selection and focus update immediately. [Avatar owner reassignment](/components/avatar)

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
