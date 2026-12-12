# Skeletons

Use skeletons when a selected view is waiting for content and its layout is predictable. In a tab set, update the selected trigger and its associated panel immediately. Keep the tab list, header, and surrounding actions steady. Give only the selected panel a skeleton while its request is pending.

## Layout and motion

- Use the shared [Skeleton primitive](../components/ui/skeleton.tsx) and copy its [colocated stylesheet](../components/ui/skeleton.module.css) when adopting it. Match the expected content structure and reserve its footprint, including action rows and space for wrapped text. Use logical spacing and verify the geometry at 320 CSS pixels in RTL and at desktop widths in both themes.
- Render related shapes together so one soft, neutral highlight runs from inline start to inline end. The sweep is aligned to the viewport and follows the theme. Its eased pass is followed by a brief rest. Reduced motion and forced colors show a static fill. The shared sweep takes inspiration from [affectUI Shimmer Loader](https://www.affectui.com/motion/shimmer-loader).
- When the loading state includes readable text, use the [loading text shimmer rule](motion.md#loading-text-shimmer) on the status label. Keep it outside the busy region so its announcement is available while the skeleton is displayed.
- Reveal the result in place as soon as it arrives with [`SkeletonReveal`](../components/ui/skeleton.tsx). Fade the loaded content in from a 2 px blur as the placeholder fades out and blurs. Use 220 ms with `--siui-ease-in-out` for both layers. [Transitions.dev skeleton loader and reveal](https://transitions.dev/transitions/skeleton-loader-and-reveal/)
- Render the content in flow and layer the outgoing placeholder in the same box. Keep the placeholder inert and continue its shared sweep through the fade. Keep the panel, adjacent actions, and scroll position steady. Clear `aria-busy` and expose the loaded content immediately. Content that receives focus settles in place.
- A new request during the reveal restores the placeholder immediately. Reduced motion switches directly to the loaded content at full sharpness.

## Selection and loading

- Preserve the tab primitive’s keyboard handling, selected state, and trigger-to-panel relationship. Set `aria-busy` on the active panel as soon as its data is pending. Hide the placeholder shapes from assistive technology and omit interactive controls whose content is still loading. A polite status outside the busy panel can name the loading destination.
- Keep keyboard focus on the selected trigger after switching. Tab can enter the pending or settled panel. Preserve the panel element across completion so focus stays put and the next Tab can reach its controls.
- Tie pending state to the real request and clear it on completion or failure. Display cached or synchronous content immediately. Cancel superseded work where possible and guard against late responses, including when a user returns to the same tab. Keep shared workflow state, such as review status, above the panels. Hover can signal an affordance without starting a visible load.
- Use a brief simulated delay only in interactive demos so the pending state can be inspected. See the [Tabs specimen](/components/tabs), [matter preview](/), and [Motion foundation](/design/motion).

## Review

Compare panel, header, and action geometry before selection, during loading, mid-crossfade, and after the reveal. Freeze a mid-crossfade frame and check that both layers are partially transparent and blurred, and that the loaded action sits exactly on its placeholder. Start a new load mid-reveal and check that the placeholder returns at once. Check that the highlight crosses neighboring shapes together and mirrors in RTL. Switch rapidly in both directions and check that only the final destination appears. Verify pointer and arrow-key selection, focus during completion, and the loading announcement with a screen reader. Repeat in light and dark, narrow RTL, reduced motion, and forced colors.
