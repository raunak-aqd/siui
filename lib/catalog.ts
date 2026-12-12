export const catalogGroups = [
  "Actions and inputs",
  "Navigation and overlays",
  "Data display",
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
] as const satisfies readonly CatalogEntry[];

export type ComponentSlug = (typeof catalog)[number]["slug"];

export function componentHref(slug: ComponentSlug) {
  return `/components/${slug}` as const;
}
