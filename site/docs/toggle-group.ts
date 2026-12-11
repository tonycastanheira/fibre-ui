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
        ToggleGroupItem(h, group, { variant: "outline", value: style.value })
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
    "A pressed item is never marked by colour alone: besides its soft brand background, in the `default` variant it gains a brand border it doesn't have at rest, and in the `outline` variant its border turns brand and doubles to 2px.",
    "Disabled items dim to 50% and are skipped by the arrow keys. Say why one is disabled in nearby text.",
    "In a right-to-left layout, `ArrowLeft` and `ArrowRight` swap, so they follow the reading direction."
  ],
  motion: "An item's background, border and text colour change over 150ms when it is hovered or pressed. With `prefers-reduced-motion: reduce`, the change is instant.",
  responsive: "The items sit in one row and don't wrap, so keep the group short. Each item is 34px tall and at least 34px wide by default, 28px at `size: \"sm\"` and 40px at `\"lg\"`; on touch screens, prefer the default or `lg`. A vertical group stacks the items in a column.",
  aiNotes: [
    "`value` and `items` are both required. `value` is an array, even when only one item can be pressed; store the array from `Toggled` and pass it back.",
    "`onEmit` is a function here, not an object: `onEmit: ({ value }) => …`.",
    "Draw one `ToggleGroupItem` for every entry in `items`, with the same `value`. A value that isn't in `items` fails the render.",
    "Set `multiple: true` to let several items be pressed. Without it, pressing one releases the others, and pressing the pressed one releases it, so `value` can be empty: to keep one always pressed, ignore an empty array in `update`.",
    "Give `ToggleGroupRoot` and every `ToggleGroupItem` the same `variant` and `size`: the root lays the row out, and each item draws itself. Spread one `look` object into both.",
    "Inside a `Toolbar`, stack each item in a toolbar button with the same value, so the toolbar owns the Tab stop and the arrow keys."
  ],
  related: ["toggle", "segmented-control", "toolbar", "button-group"]
} satisfies Doc
