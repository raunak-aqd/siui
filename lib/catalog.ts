export const catalogGroups = [
  "Actions and inputs",
  "Navigation and overlays",
  "Data display",
  "Feedback",
] as const;

type CatalogEntry = {
  slug: string;
  name: string;
  group: (typeof catalogGroups)[number];
  summary: string;
  guidance: {
    usage: string;
    keyboard: string;
    motion: string;
    rtl: string;
  };
};

export const catalog = [
  {
    slug: "button",
    name: "Button",
    group: "Actions and inputs",
    summary: "Commit an action, submit a form, or dismiss a surface.",
    guidance: {
      usage: "Give the primary action a verb-led label. Use a link when the destination is another page.",
      keyboard: "Tab focuses the button. Enter and Space activate it.",
      motion: "Keep pressed and loading states legible with color or text when motion is reduced.",
      rtl: "Place leading icons at inline start. Mirror icons that indicate direction.",
    },
  },
  {
    slug: "input",
    name: "Input",
    group: "Actions and inputs",
    summary: "Collect a short, single-line value.",
    guidance: {
      usage: "Keep the label visible and associate help or error text with the field.",
      keyboard: "Tab moves focus to the field. Standard editing and caret shortcuts remain available.",
      motion: "Show validation and focus changes immediately so their meaning is available without animation.",
      rtl: "Align labels and help text to inline start. Set an explicit direction for values like URLs when needed.",
    },
  },
  {
    slug: "checkbox",
    name: "Checkbox",
    group: "Actions and inputs",
    summary: "Choose independent options or select items as a group.",
    guidance: {
      usage: "Group related choices. Use the mixed state on a parent checkbox when some child items are selected.",
      keyboard: "Tab reaches a checkbox. Space toggles the focused option.",
      motion: "Use a distinct check or dash to communicate the state as soon as it changes.",
      rtl: "Place the indicator at inline start and keep the checkmark shape the same.",
    },
  },
  {
    slug: "switch",
    name: "Switch",
    group: "Actions and inputs",
    summary: "Turn a setting on or off with immediate effect.",
    guidance: {
      usage: "Use a stable label for the setting and apply the change as soon as the switch is toggled.",
      keyboard: "Tab reaches the switch. Space toggles it.",
      motion: "When motion is reduced, snap the thumb to its new position and keep the on and off states distinct.",
      rtl: "Move the thumb toward inline end when on. Keep the label aligned with surrounding controls.",
    },
  },
  {
    slug: "select",
    name: "Select",
    group: "Actions and inputs",
    summary: "Pick one value from a fixed list.",
    guidance: {
      usage: "Use a visible label and keep option names short enough to scan in the popup.",
      keyboard: "Enter, Space, or an arrow key opens the list. Arrow keys move through options, Enter selects, and Escape closes.",
      motion: "Keep popup transitions brief and make the options available immediately with reduced motion.",
      rtl: "Align popup content to inline start and put the trigger chevron at inline end.",
    },
  },
  {
    slug: "tabs",
    name: "Tabs",
    group: "Navigation and overlays",
    summary: "Switch among related views in the same context.",
    guidance: {
      usage: "Give each panel a short, distinct label. Use tabs for peer views that readers can visit in any order.",
      keyboard: "Tab enters the tab list. Use horizontal arrow keys to move between tabs, then Tab to enter the panel.",
      motion: "Keep the selected tab visible through its indicator and let panels change instantly with reduced motion.",
      rtl: "Put the first tab at inline start and follow the visual direction for horizontal arrow navigation.",
    },
  },
  {
    slug: "dialog",
    name: "Dialog",
    group: "Navigation and overlays",
    summary: "Focus attention on a decision or a short task.",
    guidance: {
      usage: "Give the dialog a title, a clear way to close it, and only the controls needed for the task.",
      keyboard: "Focus moves into the dialog when it opens. Tab stays inside, and Escape closes it and returns focus to the trigger.",
      motion: "Remove entrance and exit travel for reduced motion and move focus as soon as the dialog opens.",
      rtl: "Use logical alignment for content and the close control. Keep the reading and tab orders predictable.",
    },
  },
  {
    slug: "dropdown-menu",
    name: "Dropdown Menu",
    group: "Navigation and overlays",
    summary: "Gather contextual actions behind one trigger.",
    guidance: {
      usage: "Group related commands and give icon-only triggers an accessible name.",
      keyboard: "Enter, Space, or Down Arrow opens the menu. Use Up and Down to move, Enter to invoke, and Escape to return to the trigger.",
      motion: "Remove popup travel and scaling with reduced motion so commands can be read and used immediately.",
      rtl: "Align item labels to inline start and mirror submenu arrows when nested commands are present.",
    },
  },
  {
    slug: "tooltip",
    name: "Tooltip",
    group: "Navigation and overlays",
    summary: "Provide a short hint when a control is hovered or focused.",
    guidance: {
      usage: "Reserve tooltips for supplemental text. Give the trigger its own accessible name.",
      keyboard: "Tab to the trigger to show its hint and press Escape to dismiss it while retaining focus.",
      motion: "Keep the hover delay separate from animation so the tooltip can appear without sliding or scaling.",
      rtl: "Use logical positioning for side placement and let the hint inherit the surrounding text direction.",
    },
  },
  {
    slug: "table",
    name: "Table",
    group: "Data display",
    summary: "Compare values across rows and columns.",
    guidance: {
      usage: "Use a caption and clear column headers. Keep values with the same unit aligned for comparison.",
      keyboard: "Tab reaches interactive controls inside the table. Screen readers provide commands to navigate rows, columns, and headers.",
      motion: "Show updated row order and sort state directly. Keep reordering instantaneous with reduced motion.",
      rtl: "Start the first column at inline start. Keep number alignment and mixed-direction values consistent within each column.",
    },
  },
  {
    slug: "badge",
    name: "Badge",
    group: "Data display",
    summary: "Show a short status or category beside a record.",
    guidance: {
      usage: "Use a short, explicit label and a recognizable glyph for status. Keep lifecycle and severity treatments neutral.",
      keyboard: "Static badges stay out of the tab order. When a badge links to a destination, give the link visible focus and use Enter to follow it.",
      motion: "Update the label and glyph immediately when status changes. Keep the badge steady with reduced motion.",
      rtl: "Place a leading glyph at inline start and preserve its shape. Isolate mixed-direction identifiers where needed.",
    },
  },
  {
    slug: "card",
    name: "Card",
    group: "Data display",
    summary: "Group a record summary and its related actions on one surface.",
    guidance: {
      usage: "Give each card a clear heading and keep its actions close to the content they affect.",
      keyboard: "Tab visits links and buttons in reading order. Keep the card surface out of the tab order and give each control visible focus.",
      motion: "Use brief, local feedback on actions and keep the card footprint steady. Show the final state immediately with reduced motion.",
      rtl: "Use logical spacing for headings, metadata, and actions. Isolate case IDs and other mixed-direction values.",
    },
  },
  {
    slug: "textarea",
    name: "Textarea",
    group: "Actions and inputs",
    summary: "Collect notes and other multiline text.",
    guidance: {
      usage: "Use a persistent label, connect help and errors to the field, and preserve the entered text after validation fails.",
      keyboard: "Tab reaches and leaves the field. Enter inserts a line break, and native editing and selection shortcuts remain available.",
      motion: "Keep the caret and focus perimeter steady as the gold halo fades in and out. Reserve room for feedback and show it immediately with reduced motion.",
      rtl: "Align labels and feedback at inline start. Set the text direction for a value explicitly when its content requires it.",
    },
  },
  {
    slug: "radio-group",
    name: "Radio Group",
    group: "Actions and inputs",
    summary: "Choose one option from a set of visible alternatives.",
    guidance: {
      usage: "Name the group and label every choice. Use the checked mark and accessible state to reinforce the selection.",
      keyboard: "Tab enters on the checked option or the first enabled option. Arrow keys move and select within the group, and Space selects the focused option.",
      motion: "Update the checked state and focus immediately. Keep the selected mark visible without animation.",
      rtl: "Put the indicator at inline start and follow the visual direction for horizontal arrows. Up and Down keep their meaning.",
    },
  },
  {
    slug: "popover",
    name: "Popover",
    group: "Navigation and overlays",
    summary: "Reveal a small set of contextual controls beside a trigger.",
    guidance: {
      usage: "Anchor the popup to the control that opens it and give its content a clear accessible name.",
      keyboard: "Enter or Space opens the popover and moves focus inside. Escape dismisses it and returns focus to the trigger.",
      motion: "Use brief popup travel along the resolved side. Stagger newly revealed or replaced result rows in reading order with a 220 ms transition, 20 ms steps, and an 80 ms delay cap. Update results and announcements immediately. Keep initial and unaffected rows steady, and show focused content and reduced-motion states in place immediately.",
      rtl: "Use logical start and end alignment and check the resolved placement after collision handling.",
    },
  },
  {
    slug: "sheet",
    name: "Sheet",
    group: "Navigation and overlays",
    summary: "Open a modal panel from an edge for related details or a short task.",
    guidance: {
      usage: "Give the panel a title and a clear close control. Keep the content usable within the available viewport.",
      keyboard: "Focus moves inside when the sheet opens. Tab stays within the panel, and Escape closes it and restores focus to the trigger.",
      motion: "Let the panel travel from its opening edge with the scrim. With reduced motion, show or remove both at their final positions.",
      rtl: "Use logical alignment for content and close controls. Mirror the opening edge when it represents inline start or end.",
    },
  },
  {
    slug: "alert-dialog",
    name: "Alert Dialog",
    group: "Navigation and overlays",
    summary: "Ask for an explicit decision before a consequential action.",
    guidance: {
      usage: "Identify the affected record and consequence in the title and description. Label both the cancel and commit actions clearly.",
      keyboard: "Initial focus lands on Cancel. Tab stays inside, and Escape dismisses the dialog and returns focus to the opener.",
      motion: "Show the decision and its controls as soon as the dialog opens. With reduced motion, show or remove the panel and scrim in place.",
      rtl: "Use logical alignment and let the action row wrap. Keep reading and keyboard order consistent.",
    },
  },
  {
    slug: "accordion",
    name: "Accordion",
    group: "Navigation and overlays",
    summary: "Expand and collapse related sections under descriptive headings.",
    guidance: {
      usage: "Use descriptive headings and reserve disclosure for content that readers can choose to reveal.",
      keyboard: "Tab visits headers and controls in open sections. Enter or Space toggles a header, and the orientation’s arrow keys move between headers.",
      motion: "Update the expanded state immediately and keep the focused header steady. With reduced motion, show the final panel and indicator state at once.",
      rtl: "Align headings at inline start and disclosure indicators at inline end. Keep vertical arrow behavior in both directions.",
    },
  },
  {
    slug: "combobox",
    name: "Combobox",
    group: "Actions and inputs",
    summary: "Filter a list and choose a matching option.",
    guidance: {
      usage: "Give the field a visible label, show the selected value, and explain how to recover when there are no matches.",
      keyboard: "Type to filter, use Up and Down to navigate matches, Enter to select, and Escape to close the list.",
      motion: "Update results and the active option immediately. With reduced motion, show the anchored list in place and keep the field steady.",
      rtl: "Align the input and list at inline start, place trailing controls at inline end, and isolate mixed-direction values where needed.",
    },
  },
  {
    slug: "sonner",
    name: "Sonner",
    group: "Feedback",
    summary: "Announce brief results and offer an action such as Undo.",
    guidance: {
      usage: "Keep routine feedback brief and pair a clear message with a neutral status glyph. Keep essential recovery controls, such as Retry, in the task itself.",
      keyboard: "Keep focus on the invoking control when a toast appears. Press Alt+T to focus notifications, then Tab to available actions or the dismiss button.",
      motion: "Announce the result immediately. Show and dismiss notifications in place with reduced motion.",
      rtl: "Align messages at inline start, keep actions reachable, and mirror inline placement when the stack is corner-aligned.",
    },
  },
  {
    slug: "aspect-ratio",
    name: "Aspect Ratio",
    group: "Data display",
    summary: "Reserve a fixed-proportion frame for media and document previews.",
    guidance: {
      usage: "Choose the ratio from the source format and describe the content beside the frame.",
      keyboard: "The frame stays out of the tab order. Tab reaches the labeled preview and page controls in their visual order.",
      motion: "Swap loading, fallback, and loaded content in place. Show the final state immediately with reduced motion.",
      rtl: "Let captions and controls follow the page direction and keep the source document in its own reading direction.",
    },
  },
  {
    slug: "breadcrumb",
    name: "Breadcrumb",
    group: "Navigation and overlays",
    summary: "Show the current location in a hierarchy and link to its parent levels.",
    guidance: {
      usage: "Name the breadcrumb navigation and mark the current page. If intermediate levels are collapsed, keep them available in a labeled menu.",
      keyboard: "Tab reaches parent links and the overflow trigger. Enter follows a link. Inside the menu, use arrow keys to browse and Escape to return focus.",
      motion: "Keep the links and current page steady. Show the anchored overflow menu in place with reduced motion.",
      rtl: "Start at the root on inline start, mirror directional separators, and let long labels wrap.",
    },
  },
  {
    slug: "attachment",
    name: "Attachment",
    group: "Data display",
    summary: "Show an attached file with its name, metadata, status, and actions.",
    guidance: {
      usage: "Give every icon action a name that identifies its file. Keep retry and undo available beside the affected file.",
      keyboard: "Tab reaches preview, download, and removal actions. After removal, move focus to Undo. Escape closes the preview and returns focus to its opener.",
      motion: "Expose status and focus immediately. Keep pending indicators static and show feedback in place with reduced motion.",
      rtl: "Put actions at inline end and isolate each file name and matter ID to preserve its reading order.",
    },
  },
  {
    slug: "avatar",
    name: "Avatar",
    group: "Data display",
    summary: "Identify a matter owner or teammate with a photo and a text fallback.",
    guidance: {
      usage: "Show the person’s name beside the avatar, or give a standalone avatar an accessible name. Provide initials or a meaningful fallback.",
      keyboard: "A static avatar stays out of the tab order. Keep focus on the surrounding link or selection control.",
      motion: "Give the photo and fallback the same footprint. Show the photo immediately when reduced motion is enabled.",
      rtl: "Put badges at inline end and keep grouped avatars in logical order. Isolate mixed-direction names.",
    },
  },
  {
    slug: "alert",
    name: "Alert",
    group: "Feedback",
    summary: "Call attention to a deadline, risk, or change with a clear next step.",
    guidance: {
      usage: "Use a visible title and concise action. Use a polite status for routine updates and an alert for urgent changes that arrive after load.",
      keyboard: "Static text stays out of the tab order. Tab reaches the named action, and Enter or Space activates it.",
      motion: "Keep the new text fully readable as the alert enters. With reduced motion, show it immediately in its reserved space.",
      rtl: "Put the status glyph at inline start and let the action wrap below the message in narrow alerts.",
    },
  },
  {
    slug: "bubble",
    name: "Bubble",
    group: "Feedback",
    summary: "Frame short messages, handoff notes, and reactions within a conversation.",
    guidance: {
      usage: "Name each author and group consecutive turns from the same person. Attach reactions to the message they acknowledge.",
      keyboard: "Tab reaches the reaction and note. Enter or Space activates them. Escape closes the note and returns focus to its trigger.",
      motion: "Ease the reaction fill and icon in place. Show the anchored note and the final reaction state immediately with reduced motion.",
      rtl: "Place incoming turns at inline start and outgoing turns at inline end. Preserve chronological order and isolate mixed-direction references.",
    },
  },
  {
    slug: "button-group",
    name: "Button Group",
    group: "Actions and inputs",
    summary: "Group independently reachable actions for a selected item.",
    guidance: {
      usage: "Name each group and put frequent actions beside a labeled menu trigger for related commands.",
      keyboard: "Tab between buttons and activate with Enter or Space. Inside the menu, use arrows to move and Escape to return focus.",
      motion: "Use local press feedback and reserve space for changing results. Show the result in place with reduced motion.",
      rtl: "Use logical corners and seams, mirror navigation arrows, and anchor the menu at the trigger’s inline end.",
    },
  },
  {
    slug: "calendar",
    name: "Calendar",
    group: "Actions and inputs",
    summary: "Browse months and choose an available day from a calendar grid.",
    guidance: {
      usage: "Give the calendar a name, explain unavailable dates, and show the selected date in text as well as on the day button.",
      keyboard: "Tab into the grid. Use arrows to move by day or week, Page Up and Page Down to change months, and Enter or Space to choose.",
      motion: "Apply focus and selection immediately. Reveal the date readout in its reserved space and show it in place with reduced motion.",
      rtl: "Mirror the month controls and horizontal day navigation while keeping each date label readable.",
    },
  },
  {
    slug: "carousel",
    name: "Carousel",
    group: "Data display",
    summary: "Browse an ordered set of evidence pages one at a time.",
    guidance: {
      usage: "Label Previous and Next, show the current position, and let the reviewer control when pages advance.",
      keyboard: "Tab to either paging control. Enter and Space activate it. Use the horizontal arrow keys to page while focus stays in place.",
      motion: "Reveal each page in its reserved space with a brief eased entrance. Show the new page immediately with reduced motion.",
      rtl: "Mirror the controls and horizontal arrow keys. Preserve the reading order of exhibit references and source text.",
    },
  },
  {
    slug: "chart",
    name: "Chart",
    group: "Data display",
    summary: "Compare changes across a series while keeping the exact values available.",
    guidance: {
      usage: "Label the axes and series. Pair color with distinct line styles and provide the exact values in a text or table view.",
      keyboard: "Tab to the plot, use the horizontal arrow keys to inspect weeks, and press Escape to dismiss the tooltip. The exact values are also in the named table.",
      motion: "Keep data marks in place as the tooltip changes. Show tooltip details immediately with reduced motion.",
      rtl: "Place the first time period and value axis at inline start, and isolate date abbreviations and numerals.",
    },
  },
  {
    slug: "code-block",
    name: "Code Block",
    group: "Data display",
    summary: "Display copyable code, case exports, and structured output.",
    guidance: {
      usage: "Name the payload. Offer wrapping or internal scrolling for long lines and give clear copy feedback.",
      keyboard: "Tab reaches Copy, the code viewport, and Wrap lines. Use Enter or Space to copy, arrow keys to scroll, and Space to toggle wrapping.",
      motion: "Keep the label and scroll area steady during copy feedback. With reduced motion, show its final state immediately.",
      rtl: "Mirror the header and footer. Keep code left to right and isolate mixed-direction values.",
    },
  },
  {
    slug: "collapsible",
    name: "Collapsible",
    group: "Navigation and overlays",
    summary: "Keep the review finding visible and reveal supporting evidence on demand.",
    guidance: {
      usage: "Give the disclosure a stable label and place optional details directly below the trigger.",
      keyboard: "Tab to the trigger. Enter or Space toggles the details and keeps focus on the trigger.",
      motion: "Ease the evidence panel within its own layout area. Show or hide it immediately with reduced motion.",
      rtl: "Align the label at inline start and the chevron at inline end. Isolate mixed-direction evidence references.",
    },
  },
  {
    slug: "command",
    name: "Command",
    group: "Navigation and overlays",
    summary: "Search matter actions and set the next task.",
    guidance: {
      usage: "Name the search, explain unavailable actions, and keep the chosen task visible as the query changes.",
      keyboard: "Type to filter, use Up and Down to move, and press Enter to set the task. Escape closes the palette and returns focus to its opener.",
      motion: "Keep the list and result panel steady. Ease in new feedback and show the result immediately with reduced motion.",
      rtl: "Use logical spacing and icon placement. Isolate mixed-direction matter IDs so they remain readable.",
    },
  },
  {
    slug: "context-menu",
    name: "Context Menu",
    group: "Navigation and overlays",
    summary: "Act on an evidence record directly from its row.",
    guidance: {
      usage: "Group related actions and explain why unavailable commands are disabled.",
      keyboard: "Focus the row and press Shift+F10 or the Context Menu key. Use arrows to move, Enter or Space to select, and Escape to return focus.",
      motion: "Enter from the invocation point along the resolved side in 240 ms and exit in 200 ms. Show and dismiss in place with reduced motion.",
      rtl: "Align labels at inline start and checked indicators at inline end. Keep the pointer invocation point as the anchor.",
    },
  },
  {
    slug: "data-table",
    name: "Data Table",
    group: "Data display",
    summary: "Filter, sort, select, and page through a worklist.",
    guidance: {
      usage: "Keep filters and selection counts visible. Name the header checkbox so users know it selects the rows on the current page.",
      keyboard: "Tab reaches the filter, scroll region, selection, sort, and paging controls. Use Space to select rows and Escape to clear the focused filter.",
      motion: "Apply filter, sort, and selection immediately. Reserve space for the result count and table states when rows change.",
      rtl: "Keep the first column at inline start and page arrows logical. Let a narrow table scroll within its own viewport.",
    },
  },
  {
    slug: "date-picker",
    name: "Date Picker",
    group: "Actions and inputs",
    summary: "Choose and clear a review date from a calendar popup.",
    guidance: {
      usage: "Give the field a persistent label, explain unavailable dates, and keep the chosen date visible on the trigger.",
      keyboard: "Enter or Space opens the calendar. Use arrows to move between days and Enter or Space to choose. Tab reaches Clear date, and Escape dismisses and returns focus.",
      motion: "Keep focus and selection synchronous. Show the anchored calendar and visual feedback immediately with reduced motion.",
      rtl: "Align the popup to inline start and mirror horizontal navigation. Keep the date text readable in either direction.",
    },
  },
  {
    slug: "direction",
    name: "Direction",
    group: "Navigation and overlays",
    summary: "Set the direction of a local area and keep its composite controls in sync.",
    guidance: {
      usage: "Wrap the area in DirectionProvider. Set the matching language and direction on its DOM boundary.",
      keyboard: "Use the composite control’s native keyboard pattern. Horizontal arrows follow the local visual order.",
      motion: "Apply direction immediately and keep focus and the selected item steady while local spacing mirrors.",
      rtl: "Set direction and language independently. Isolate mixed-script references and apply the chosen direction to portalled content.",
    },
  },
  {
    slug: "drawer",
    name: "Drawer",
    group: "Navigation and overlays",
    summary: "Review a record in a modal panel that opens from the viewport edge.",
    guidance: {
      usage: "Give the panel a title and visible Close action. Keep actions in view while the body scrolls.",
      keyboard: "Enter or Space opens the panel. Tab and Shift+Tab stay inside it. Escape closes it and restores focus to the opener.",
      motion: "The panel and scrim ease in over 240 ms and out over 200 ms. With reduced motion, the panel opens, closes, and releases in place.",
      rtl: "Align content and controls logically. A bottom drawer keeps its edge and vertical swipe direction in either reading direction.",
    },
  },
  {
    slug: "empty",
    name: "Empty",
    group: "Feedback",
    summary: "Explain why a work area is empty and offer a next action.",
    guidance: {
      usage: "Offer import or creation when there are no records. When a query hides existing records, offer to clear the search.",
      keyboard: "Tab reaches the recovery action. Enter or Space activates it. Move focus to search when results replace the action.",
      motion: "Reserve both layouts and announce results immediately. Ease incoming content into place and show it in place with reduced motion.",
      rtl: "Keep icons at inline start, allow copy to wrap, and isolate record references.",
    },
  },
  {
    slug: "field",
    name: "Field",
    group: "Actions and inputs",
    summary: "Compose labeled controls, help, and validation for related form fields.",
    guidance: {
      usage: "Name related fields with a legend. Connect each control to its help and error text and preserve values after validation fails.",
      keyboard: "Use Tab and Shift+Tab between fields. Submit with Enter or the submit button. Move focus to the first field that needs a correction.",
      motion: "Reserve room for wrapped help and errors. Apply focus and validation immediately and show feedback in place with reduced motion.",
      rtl: "Align labels and feedback at inline start. Give identifiers such as matter references their own reading direction.",
    },
  },
  {
    slug: "hover-card",
    name: "Hover Card",
    group: "Navigation and overlays",
    summary: "Preview reviewer details beside the link to their profile.",
    guidance: {
      usage: "Use the preview for supplemental context. Keep the full details at the link destination and essential actions available on the page.",
      keyboard: "Tab to the link to preview. Escape dismisses the card while focus stays on the link. Enter opens the full profile.",
      motion: "Ease in and out from the resolved side. With reduced motion, show and dismiss the card in place.",
      rtl: "Align to inline start and let the card shift or flip to fit the viewport.",
    },
  },
  {
    slug: "input-group",
    name: "Input Group",
    group: "Actions and inputs",
    summary: "Combine a labeled field, contextual addons, and a related action within one perimeter.",
    guidance: {
      usage: "Use an addon for a fixed prefix such as MAT-. Label the editable value and associate the validation feedback with it.",
      keyboard: "Tab between the field and action. Enter submits from the field. Enter or Space activates the button.",
      motion: "Reserve space for wrapped feedback and keep the field and action steady. Show feedback in place with reduced motion.",
      rtl: "Place the prefix at inline start and the action at inline end. Keep the reference left to right.",
    },
  },
  {
    slug: "input-otp",
    name: "Input OTP",
    group: "Actions and inputs",
    summary: "Enter a short verification code in one field with grouped visual slots.",
    guidance: {
      usage: "Label the field, describe the expected format, allow paste, and show validation beside the field.",
      keyboard: "Tab reaches the field once. Use standard editing, selection, and paste shortcuts. Enter submits the form.",
      motion: "Update digits, focus, and validation immediately. With reduced motion, show feedback in its final position.",
      rtl: "Align the form at inline start and keep the code and its slots left to right.",
    },
  },
  {
    slug: "item",
    name: "Item",
    group: "Data display",
    summary: "Display a record with its title, source details, and related actions.",
    guidance: {
      usage: "Group related records in a semantic list. Let long titles wrap and place each action beside its record.",
      keyboard: "Tab reaches named actions in row order. Enter or Space activates them. Escape closes an excerpt and returns focus to its trigger.",
      motion: "Update membership and counts immediately. Animate the copy and glyph in their reserved space and show the final state with reduced motion.",
      rtl: "Place media at inline start and actions at inline end. Isolate evidence references and align excerpts to their triggers.",
    },
  },
  {
    slug: "kbd",
    name: "Kbd",
    group: "Data display",
    summary: "Show the keys that perform an action or shortcut.",
    guidance: {
      usage: "Use Kbd for a single key and KbdGroup for a combination. Explain which control or panel accepts the shortcut.",
      keyboard: "Keep shortcuts local to the relevant panel. Preserve standard editing keys and restore focus after dismissal.",
      motion: "Keep the key combination steady as the action responds. Apply the action and status immediately with reduced motion.",
      rtl: "Let the hint align to the surrounding content. Keep the order of keys and modifiers intact.",
    },
  },
] as const satisfies readonly CatalogEntry[];

export type ComponentSlug = (typeof catalog)[number]["slug"];

export function componentHref(slug: ComponentSlug) {
  return `/components/${slug}` as const;
}
