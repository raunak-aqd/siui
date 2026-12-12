# Icon transitions

Use a blur crossfade as the default when a control swaps between two distinct glyphs, such as the pinned and unpinned states of a matter. Keep both icons mounted in the same square. Fade the outgoing glyph toward a 2.5 px blur while the incoming glyph fades to full opacity and sharpness. Use the shared 220 ms non-linear control timing. CSS transitions reverse from the current frame when the user changes direction before they settle.

On successful submission, swap the pending glyph for a check in the same square. Use `IconTransition` with `scaleOnSwap` to shrink the outgoing glyph and bring the check to full size as they crossfade. Keep the action label, control bounds, and focus steady. Announce the result as soon as it arrives. [Save review specimen](/components/button) · [Icon swap reference](https://transitions.dev/detail.html?t=icon-swap)

For a disclosure, rotate one downward caret 180 degrees around its center. The same glyph becomes the upward caret in both LTR and RTL. This transform preserves the glyph’s geometry. True SVG path morphing interpolates the path data and is optional for individual uses. Verify compatible topology and correspondence between subpaths and points throughout the interpolation before using it. Use the crossfade when that correspondence is uncertain. Mirror glyphs that indicate inline direction using the consuming control’s existing RTL rules.

Copy [the component](../components/motion/icon-transition.tsx) and [its CSS module](../components/motion/icon-transition.module.css) together. Pass matched decorative SVG glyphs to `IconTransition`, or pass one centered glyph to `IconRotation`. The square defaults to 1 rem and accepts an inherited `--siui-icon-transition-size` for other sizes. Import conventional icons from `@/lib/icons` so consumers can swap the icon library. Keep the glyphs non-focusable and use inherited color.

Give the actual control a stable accessible name and update its state, such as `aria-pressed` or `aria-expanded`, with the same interaction that changes the glyph. The icon wrapper hides its contents from assistive technology. With reduced motion, the final icon appears immediately at full sharpness in the same square.

Try both transitions in the [Iconography foundation](/design/iconography) and the regular-to-filled Bookmark in the [Tooltip specimen](/components/tooltip). Toggle from the keyboard, reverse rapidly, and repeat in light and dark mode, LTR and RTL, and with reduced motion.
