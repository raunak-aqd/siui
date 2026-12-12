# Layout stability

Give authored feedback and newly revealed content a deliberate visual entrance. Reserve its footprint from the first render for every expected state, including wrapped text at narrow widths, zoom, and translated copy. Keep nearby controls, hit targets, and scroll position steady. A short opacity transition or small local transform can identify the change without moving siblings.

Keep focus, keyboard behavior, ARIA state and announcements, requests, and permission checks immediate. Render the correct content on the initial server paint. Apply direct changes such as typing, checking, selecting, and sorting as soon as the user acts. Show the final visual state immediately with reduced motion. When an operation completes, expose the result and any recovery action as soon as they are available.

Size the feedback region using the longest expected message in its real font, width, and icon spacing. For finite sets of messages or panels, overlaid grid items can reserve the largest wrapped size. Keep inactive copies out of the accessibility tree and tab order. For dynamic content, give loading, empty, error, and loaded states a shared region that fits the expected range. Keep persistent actions outside that region or in a stable footer.

A deliberate disclosure can expand and collapse its own region. Accordion items can move together inside their group and following document content can flow around that group. A Sheet or other portalled overlay should leave the underlying layout steady. Keep unrelated actions out of the region that changes size.

## Local regression check

```sh
pnpm test:e2e tests/stability.spec.ts
```

The spec checks the live Button, Input, and Sonner specimens at 375 CSS px in light LTR with motion and dark RTL with reduced motion. It compares document-relative positions and sizes before the change, with the new feedback present, and after finite feedback motion settles. It measures the field, actions, or following content instead of the moving feedback itself. The one-pixel tolerance allows fractional rounding. When measuring controls inside a moving overlay, wait for the surface to reach its resting position before taking the baseline. A layout shift caused by a deliberate disclosure should be reviewed against its intended boundary.

## Audit at `2d91331`

The audit exercised all 20 live component routes in local Chrome. It measured the adjacent component navigation and relevant nearby controls before activation, after the new state appeared, and after the entrance settled. The Button save uses a simulated timer. Card state selectors and Sonner delivery outcomes simulate request results. Measurements are limited to the exercised widths, text, and simulated outcomes.

### Findings to hand off

- **Select changes width and pushes following content down.** At 375 px RTL or 320 px LTR, open Jurisdiction, type `du`, then select **Dubai International Financial Centre**. The trigger widens by about 27 px at 375 px and 82 px at 320 px. The confirmation wraps to a second line and moves the adjacent navigation down 20 px at both widths. The 375 px RTL trigger also moves about 27 px left. Keep the trigger within its available width and reserve the wrapped confirmation height before selection.
- **Alert Dialog removal reflows the card.** At 375 px RTL or 320 px LTR, choose **Remove draft note**, then confirm **Remove draft**. Replacing the two-line draft with **No draft note** moves the adjacent navigation up 20 px. **Reset example** reverses the shift. Keep the note and its empty state in a shared body with a stable action row.
- **Dialog save can reflow the page when saved content is longer.** On the 375 px specimen, replace Summary with 30 repetitions of “Additional review. ” and save. The adjacent navigation moves down about 296 px. Empty required fields and saving the original values were stable. Keep the updated record immediate and give long summaries a bounded region or explicit expansion if this preview is expected to keep its surrounding layout steady.
- **Dialog and Alert Dialog tie completion announcements to the overlay exit.** With motion enabled, the live-region text was inserted about 208 ms after **Save changes** and 234 ms after **Remove draft** in a 375 px RTL check. Both specimens set the message in the close auto-focus callback. Keep focus restoration with the primitive and publish completion in a live region available when the result changes.
- **Button editing can move the action independently of save feedback.** At 375 px, replace the initial review text with “Updated closing recommendation.” The content-sized Textarea shrinks and the Save review button moves up 4 px. Pending and saved states with unchanged review text held their geometry. Keep a stable editor footprint if the action should stay fixed while users edit.

### Coverage by route

Chrome ran the interactions at 1440 px in light LTR with motion, 375 px in dark RTL with reduced motion, and 320 px in light LTR with motion. “Steady” refers to the measured anchors, with a tolerance of 1 CSS px.

| Live specimen | State exercised and observed layout |
| --- | --- |
| [Button](/components/button) | Save review in idle, pending, and saved states. Save action and navigation steady. Editing finding above. |
| [Input](/components/input) | Empty submit, malformed value, and valid value. The format action and navigation stayed steady through the reserved feedback. |
| [Checkbox](/components/checkbox) | Mixed selection to all to none. Selection row and navigation stayed steady while the count changed. |
| [Switch](/components/switch) | Toggle Matter updates. Track and navigation stayed steady. The thumb travels inside the track. |
| [Select](/components/select) | Placeholder to long jurisdiction. Trigger and following content shifted at narrow widths as described above. |
| [Tabs](/components/tabs) | Open Review, mark reviewed, then open Activity. Tab trigger and navigation stayed steady through the panel swap and status change. |
| [Dialog](/components/dialog) | Submit both required fields empty, then compare unchanged and long-summary saves. Measured the Summary field and Save button after the overlay entrance. Validation and unchanged save stayed steady. Long-summary save shifted as described above. |
| [Dropdown Menu](/components/dropdown-menu) | Pin and mark reviewed. Trigger stayed steady. Pin added 1 px to the status row’s footprint. |
| [Tooltip](/components/tooltip) | Focus the bookmark trigger and use Shift+B. Trigger and navigation stayed steady as the tooltip and bookmark status changed. |
| [Table](/components/table) | Sort by Last updated and follow a row. Navigation stayed steady as status changed. At 375 px RTL, focusing the offscreen sort control scrolled the table horizontally. With focus already on the control, sorting held the scroll offset and header geometry. The filter interaction is on Popover. |
| [Badge](/components/badge) | Static lifecycle labels and the Review details anchor. No asynchronous state in this specimen. Geometry held during anchor navigation. |
| [Card](/components/card) | Loaded to loading to empty to loaded. The Pin matter footer action and navigation stayed steady. |
| [Textarea](/components/textarea) | Reach the 300-character limit, then delete a character. The submitted field below the status and the navigation stayed steady. |
| [Radio Group](/components/radio-group) | Change approval routing with the arrow key. Option and navigation stayed steady. |
| [Popover](/components/popover) | Filter to open matters, then clear the filter. The filter trigger and navigation stayed steady as the count and list changed. |
| [Sheet](/components/sheet) | Open and dismiss the evidence Sheet. Underlying trigger and navigation stayed steady. |
| [Alert Dialog](/components/alert-dialog) | Confirm removal and reset. Following content moved 20 px at both narrow widths as described above. |
| [Accordion](/components/accordion) | Collapse the first item and open the second. The first trigger stayed steady. Following content moved with the disclosed region’s height, as expected for this layout. |
| [Combobox](/components/combobox) | Enter a no-match query and then select an owner. The popup changed. The input and navigation stayed steady. |
| [Sonner](/components/sonner) | Simulated send failure and retry success. Both inline actions and navigation stayed steady while the toast appeared and was replaced. |

## Remediation after `2d91331`

The findings above record the original behavior. The revisions below have dedicated regression checks.

- **Select, `dedb730`.** The trigger fills its field and truncates long labels visually while exposing the full selection. The confirmation reserves space for the longest wrapped result. At 320 px LTR and 375 px RTL, the Select check holds trigger, hint, status, and navigation bounds through selection and after feedback settles.
- **Dialog, `142c31e` including `ef6ca7a`.** The saved summary scrolls inside a six-line region. The regression checks keep the action row and adjacent navigation within 0.5 CSS px when saving long text at 1280 px LTR and 320 px RTL. Keyboard scrolling can reach the last line.
- **Alert Dialog, `8585b21` including `3a5e05e`.** The full note sizes the shared row while the empty state is visible. Remove and Reset preserve adjacent navigation bounds at 320 and 375 px RTL. The removed note leaves the accessibility tree.
- **Native completion timing, `142c31e` and `8585b21`.** Save and Remove write to explicit polite live regions as the actions complete. The tests check that the status is exposed during the retained exit, that background controls stay inert, and that focus returns when the exit finishes. These assertions check when the browser exposes the message. Speech timing depends on assistive technology. For decorative glyphs, see [Icon transitions](https://github.com/raunak-aqd/siui/blob/6109113/Design/icon-transitions.md).
- **Button, `6a5c3ac`.** The editor holds its size as text changes and retains internal scrolling and manual resizing. The 320 px dark RTL regression checks equal editor and Save review bounds during short and multiline edits, through pending and saved, and on editing again.
- **Tabs skeletons, `cebc7d5`.** Selection and `aria-busy` update immediately, and the selected panel reserves its content and action footprint while loading. The 1440 px and 320 px RTL checks hold the panel and header geometry, match the placeholder to the final action, and preserve focus when the latest selection finishes loading. See [Skeletons](https://github.com/raunak-aqd/siui/blob/cebc7d5/Design/skeletons.md).
