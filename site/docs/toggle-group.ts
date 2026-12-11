import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A set of on-off buttons that belong together in a toolbar, such as bold, italic and underline, where any number can be on.",
    "A small set of exclusive options shown as icon buttons, such as text alignment.",
    "Formatting or filter controls that take effect at once, with no Save."
  ],
  whenNotToUse: [
    { text: "Switching between views of the same content, with labelled segments.", instead: "segmented-control" },
    { text: "Turning one thing on or off on its own.", instead: "toggle" },
    { text: "A choice in a form that is submitted later.", instead: "radio-group" },
    { text: "Several options in a form, any number of which can be picked.", instead: "checkbox-group" },
    { text: "A row of mixed buttons, toggles and menus with one Tab stop.", instead: "toolbar" }
  ],
  usage: `
import { ToggleGroup } from "effect/ui/kit"
import { ToggleGroupItem, ToggleGroupRoot } from "#ui/toggle-group"

// \`styles\` is \`[{ value: "bold", label: "Bold", icon }, …]\`.
// In the model: \`styles: Schema.Array(Schema.String)\`, the pressed values.
// In the messages: \`ToggledStyles: { value: Schema.Array(Schema.String) }\`.
ToggleGroup(h, {
  key: "text-style",
  props: { value: model.styles, items: styles.map(({ value }) => ({ value })), multiple: true },
  onEmit: ({ value }) => Msg.ToggledStyles({ value }),
  view: (group) =>
    ToggleGroupRoot(h, group, { variant: "outline" }).attr("aria-label", "Text style").children(
      styles.map((style) =>
        ToggleGroupItem(h, group, { value: style.value })
          .attr("aria-label", style.label)
          .children(style.icon)
      )
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the group's one Tab stop: the item focused last, or the first enabled one. The next `Tab` leaves the group." },
    { keys: ["ArrowRight"], action: "Moves focus to the next item, wrapping to the first. `ArrowLeft` moves to the previous one. Moving doesn't press anything. In a vertical group, use `ArrowDown` and `ArrowUp` instead." },
    { keys: ["Home"], action: "Moves focus to the first enabled item. `End` moves to the last." },
    { keys: ["Space"], action: "Presses or releases the focused item. `Enter` does the same." }
  ],
  accessibility: [
    "The root has `role=\"group\"` and each item is a native `button` with `aria-pressed`. A screen reader says \"Text style, group, Bold, toggle button, pressed\".",
    "Name the group with `aria-label`, as in the example, and each item with its text or an `aria-label`. An icon-only item has no name otherwise.",
    "Arrow keys move focus without pressing, so people can look along the group before choosing, unlike a radio group.",
    "In the `default` variant, a pressed item is marked only by its soft brand background. Prefer the `outline` variant, or icons and labels that make the state clear, when the difference must be seen at a glance.",
    "Disabled items dim to 50% and are skipped by the arrow keys. Say why one is disabled in nearby text.",
    "In a right-to-left layout, `ArrowLeft` and `ArrowRight` swap, so they follow the reading direction."
  ],
  motion: "An item's background and text colour change over 150ms when it is hovered or pressed. With `prefers-reduced-motion: reduce`, Fibre UI's base styles cut the change to near zero.",
  responsive: "The items sit in one row and don't wrap, so keep the group short. Each item is 34px tall and at least 34px wide by default, 28px at `size: \"sm\"` and 40px at `\"lg\"`; on touch screens, prefer the default or `lg`. A vertical group stacks the items in a column.",
  aiNotes: [
    "`value` and `items` are both required. `value` is an array, even when only one item can be pressed; store the array from `Toggled` and pass it back.",
    "`onEmit` is a function here, not an object: `onEmit: ({ value }) => …`.",
    "Draw one `ToggleGroupItem` for every entry in `items`, with the same `value`. A value that isn't in `items` fails the render.",
    "Set `multiple: true` to let several items be pressed. Without it, pressing one releases the others.",
    "Set `variant` and `size` on `ToggleGroupRoot` only; the items follow them.",
    "Inside a `Toolbar`, stack each item in a toolbar button with the same value, so the toolbar owns the Tab stop and the arrow keys."
  ],
  related: ["toggle", "segmented-control", "toolbar", "button-group"],
  options: {
    ToggleGroupRoot: {
      variant: "How the items look: `default` keeps them separate with no border, `outline` joins them into one bordered control. `default` when left out.",
      size: "The size of every item: `default` (34px), `sm` (28px) or `lg` (40px). `default` when left out."
    },
    ToggleGroupItem: {
      value: "Which entry of the group's `items` this item is drawn for. It must be one of them."
    }
  }
} satisfies Doc
