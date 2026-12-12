export const foundations = [
  { slug: "overview", title: "Overview", description: "How navigation, work surfaces, and workflow states fit together." },
  { slug: "colors", title: "Colors", description: "Default blue and opt-in aqd gold, with shared color roles for actions and states." },
  { slug: "typography", title: "Typography", description: "A typographic hierarchy for reading, working, and referencing." },
  { slug: "radius", title: "Radius", description: "Corner treatments that distinguish controls, panels, and badges." },
  { slug: "shadows", title: "Shadows", description: "Elevation for the work surface, menus, and modal dialogs." },
  { slug: "spacing", title: "Spacing", description: "A common rhythm for dense records and generous reading layouts." },
  { slug: "motion", title: "Motion", description: "How overlays, feedback, and selection respond in normal and reduced motion." },
  { slug: "iconography", title: "Iconography", description: "A consistent vocabulary for actions and document states." },
  { slug: "focus", title: "Focus", description: "Visible keyboard focus for standalone controls and grouped fields." },
  { slug: "layers", title: "Layers", description: "Stacking order for work surfaces, navigation, and portalled UI." },
] as const

export const componentPages = [
  { slug: "button", title: "Button" },
  { slug: "input", title: "Input" },
  { slug: "checkbox", title: "Checkbox" },
  { slug: "switch", title: "Switch" },
  { slug: "select", title: "Select" },
  { slug: "tabs", title: "Tabs" },
  { slug: "dialog", title: "Dialog" },
  { slug: "dropdown-menu", title: "Dropdown Menu" },
  { slug: "tooltip", title: "Tooltip" },
  { slug: "table", title: "Table" },
] as const

export const guideGroups = [
  { title: "Foundations", items: foundations.map((item) => ({ ...item, href: `/design/${item.slug}` })) },
  { title: "Components", items: componentPages.map((item) => ({ ...item, href: `/components/${item.slug}` })) },
]

export const componentDirectory = { title: "Component directory", href: "/components" }
export const guideHome = { title: "Home", href: "/" }
export const modeCookie = "siui-mode"
export const directionCookie = "siui-direction"
