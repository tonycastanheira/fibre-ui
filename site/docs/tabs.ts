import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Splitting related content into sections that people look at one at a time, such as a project's Overview, Activity and Settings.",
    "Sections of about the same weight, where people don't need to compare two side by side.",
    "Sub-pages of one page that each have their own address, using `TabsLink`."
  ],
  whenNotToUse: [
    { text: "Switching between views of the same content, such as list and board.", instead: "segmented-control" },
    { text: "Content people need to read in order, or all at once.", instead: "accordion" },
    { text: "Steps of a task that must be done in order.", instead: "stepper" },
    { text: "Moving between unrelated pages of the app.", instead: "navigation-links" },
    { text: "More tabs than fit on a phone's width." }
  ],
  usage: `
import { Tabs } from "effect/ui/kit"
import { TabsIndicator, TabsList, TabsPanel, TabsRoot, TabsTab } from "#ui/tabs"

// In the model: \`tab: Schema.String\`.
// In the messages: \`SelectedTab: { value: Schema.String }\`.
Tabs(h, {
  key: "project-tabs",
  props: { value: model.tab, tabs: [{ value: "overview" }, { value: "activity" }] },
  onEmit: { Selected: ({ value }) => Msg.SelectedTab({ value }) },
  view: (tabs) =>
    TabsRoot(h, tabs).children(
      TabsList(h, tabs).attr("aria-label", "Project").children(
        TabsTab(h, tabs, { value: "overview" }).children("Overview"),
        TabsTab(h, tabs, { value: "activity" }).children("Activity"),
        TabsIndicator(h, tabs)
      ),
      TabsPanel(h, tabs, { value: "overview" })?.children("Workspace stats"),
      TabsPanel(h, tabs, { value: "activity" })?.children("Recent changes")
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the active tab, then to the active panel. Only one tab is a Tab stop." },
    { keys: ["ArrowRight"], action: "In a horizontal list, moves focus to the next tab, wrapping to the first. It doesn't activate the tab unless `activateOnFocus` is set." },
    { keys: ["ArrowLeft"], action: "In a horizontal list, moves focus to the previous tab, wrapping to the last." },
    { keys: ["ArrowDown", "ArrowUp"], action: "In a vertical list, move focus to the next or previous tab, wrapping round." },
    { keys: ["Home", "End"], action: "Move focus to the first or the last tab." },
    { keys: ["Enter", "Space"], action: "Activate the focused tab. On a `TabsLink`, they also follow its `href`, unless `follow: false`." }
  ],
  accessibility: [
    "The list is a `tablist` and each tab a `tab` with `aria-selected`, so a screen reader says \"Activity, tab, 2 of 2\" and whether it's selected.",
    "Each panel is a `tabpanel` named by its tab with `aria-labelledby`, and the tab points at it with `aria-controls`. The active panel is a Tab stop, so keyboard users can reach content that has nothing focusable in it.",
    "Name the list with an `aria-label` when there's no heading that says what the tabs are for.",
    "Disabled tabs take focus with the arrow keys, so a screen reader can find them, but never activate.",
    "In a right-to-left layout, `ArrowLeft` and `ArrowRight` swap so they still follow the reading direction.",
    "The active tab is marked by stronger text and by the underline or the raised pill, not by colour alone. The focus ring is drawn by Fibre UI's stylesheet."
  ],
  motion: "The indicator slides and resizes to the active tab over 200ms. The new panel fades in over 200ms; the old one goes at once. Tab text colours change over 150ms. With `prefers-reduced-motion: reduce`, Fibre UI's stylesheet makes every change instant.",
  responsive: "The tabs never wrap and the list doesn't scroll, so on a narrow screen a long list runs past its container. Keep labels to a word or two and the count small, or use `fill` to share the width evenly. Underline tabs are 36px tall and segmented tabs 28px; on touch screens prefer `underline`. A vertical list is 11rem wide and sits beside the panels, so use it only where there's room.",
  aiNotes: [
    "`props.value` and `props.tabs` are required. `value` is controlled: update it from `Selected`.",
    "Every value in `props.tabs` must be drawn once with `TabsTab` or `TabsLink`.",
    "`TabsPanel` returns `undefined` while its panel is hidden: chain with `?.children(...)`.",
    "Put `TabsIndicator` inside `TabsList`, after the tabs. Without it, the underline variant shows no mark on the active tab.",
    "For a vertical list, set `props.orientation: \"vertical\"` on the kit's `Tabs`. The parts read it from there.",
    "Use `TabsLink` when each tab has its own URL, so the address stays shareable. Use `follow: false` only when every panel is on this page.",
    "Don't put tabs inside tabs."
  ],
  related: ["segmented-control", "accordion", "navigation-links", "stepper", "toggle-group"],
  options: {
    TabsList: {
      variant: "`\"underline\"` (the default) draws a line under the list and a brand-coloured mark under the active tab. `\"segmented\"` puts the tabs on a muted track with a raised pill behind the active one.",
      fill: "Stretches the list to its container's width and shares it evenly among the tabs."
    },
    TabsTab: {
      value: "The value of this tab's entry in the kit's `tabs` prop."
    },
    TabsLink: {
      value: "The value of this tab's entry in the kit's `tabs` prop.",
      href: "Where the link goes. A click, `Enter` or `Space` follow it, unless `follow` is `false`.",
      follow: "`false` stops the link from navigating, so the tab only activates and the address stays. `true` when left out."
    },
    TabsPanel: {
      value: "The value of the tab this panel belongs to."
    }
  }
} satisfies Doc
