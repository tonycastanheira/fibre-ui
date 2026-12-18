// The groups the components site files every component under, and a few of
// each group's components for the home page to name. Plain data, so the home
// page can show the whole catalogue without loading every demo.

/** Registry items that are helpers for other components, not components to show. */
export const helpers: ReadonlySet<string> = new Set(["utils", "positioning", "direction-provider"])

/** The groups, in the order the overview, the sidebar and the home page list them. */
export const groups = [
  { id: "editing", title: "Forms and editing", about: "Fields, choices and pickers, and changing things in place." },
  { id: "data", title: "Data display", about: "Numbers, records and people, readable at a glance and checkable in a table." },
  { id: "charts", title: "Charts", about: "Figures with a title and a summary in words, shapes as well as colours, and their numbers as a table." },
  { id: "navigation", title: "Navigation", about: "Moving around an app: by keyboard, by search, and down the side." },
  { id: "overlays", title: "Overlays and menus", about: "Dialogs, popovers, menus and tooltips: focus goes in, Escape comes out." },
  { id: "layout", title: "Layout and feedback", about: "The frame of an app, and telling people what happened." },
  { id: "blocks", title: "Page blocks", about: "Whole sections of a landing page: the hero, proof, prices, questions and the close." },
  { id: "app", title: "App blocks", about: "The screens every app has: signing in, settings, the team." },
  { id: "agent", title: "Agent apps", about: "Blocks that draw an agent's run: messages, tool calls, approvals and plans." }
] as const

export type GroupId = (typeof groups)[number]["id"]

/**
 * Six components from each group, as registry names, for the home page.
 * `test/groups.test.ts` checks each is in the registry.
 */
export const highlights: Readonly<Record<GroupId, ReadonlyArray<string>>> = {
  editing: ["input", "select", "date-range-picker", "multi-select", "rich-text-editor", "block-editor"],
  data: ["data-table", "pdf-viewer", "video-player", "diff-viewer", "json-viewer", "timeline"],
  charts: ["chart", "area-chart", "donut-chart", "funnel-chart", "heatmap", "gauge"],
  navigation: ["command-palette", "sidebar", "tree-view", "tabs", "course-outline", "table-of-contents"],
  overlays: ["dialog", "drawer", "menu", "popover", "context-menu", "tooltip"],
  layout: ["app-shell", "resizable-panels", "toast", "course-player", "carousel", "empty"],
  blocks: ["hero", "pricing-table", "testimonials", "faq", "changelog", "cta-band"],
  app: ["sign-in-form", "billing", "onboarding", "invite-form", "members-list", "quiz"],
  agent: ["message-list", "chat-composer", "tool-call", "approval-request", "plan", "tutor-panel"]
}
