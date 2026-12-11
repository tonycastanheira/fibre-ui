import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Two areas side by side whose widths people set themselves, such as a file list and an editor.",
    "A preview above or below its source, with `orientation: \"vertical\"`.",
    "A split whose size the app keeps, such as in the model or in storage, to restore it next time."
  ],
  whenNotToUse: [
    { text: "The app's frame: a sidebar, a top bar and the page.", instead: "app-shell" },
    { text: "Navigation that only collapses or expands.", instead: "sidebar" },
    { text: "A panel that slides in over the page and closes.", instead: "drawer" },
    { text: "Picking a number on a scale.", instead: "slider" }
  ],
  usage: `
import { ResizablePanels } from "#ui/resizable-panels"

// In the model: \`split: Schema.Number\`, the first panel's share in percent, such as 30.
// In the messages: \`Resized: { size: Schema.Number }\`.
// The panels fill their parent, so give it a height.
h.div.class("h-96").children(
  ResizablePanels(h, {
    key: "editor-split",
    label: "Resize the file list",
    size: model.split,
    onResize: (size) => Msg.Resized({ size }),
    first: FileList(h, model),
    second: Editor(h, model)
  })
)`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the bar between the panels, which is one Tab stop." },
    { keys: ["ArrowRight"], action: "Side by side: makes the first panel larger by `step`, 5% by default; with `dir: \"rtl\"`, smaller. In a vertical split it does nothing." },
    { keys: ["ArrowLeft"], action: "Side by side: makes the first panel smaller by `step`; with `dir: \"rtl\"`, larger. In a vertical split it does nothing." },
    { keys: ["ArrowDown"], action: "One above the other: makes the top panel larger by `step`. Side by side it does nothing." },
    { keys: ["ArrowUp"], action: "One above the other: makes the top panel smaller by `step`. Side by side it does nothing." },
    { keys: ["Home"], action: "Makes the first panel as small as `min` allows, 10% by default." },
    { keys: ["End"], action: "Makes the first panel as large as `max` allows, 90% by default." }
  ],
  accessibility: [
    "The bar is a focusable `separator` named by `label`, with `aria-valuenow` (the first panel's share, rounded), `aria-valuemin` and `aria-valuemax`, as in the WAI-ARIA window splitter pattern. A screen reader says \"Resize the file list, separator, 30\".",
    "`aria-controls` points at the first panel, the one whose size the value is.",
    "Its `aria-orientation` is the bar's own: `vertical` for panels side by side, `horizontal` for one above the other.",
    "When focused, the bar takes the ring colour and a 2px outline in the ring colour goes round it, 2px out. Hovered or dragged, the 1px bar takes the ring colour too.",
    "With `dir: \"rtl\"` side-by-side panels run right to left, the first on the right, and the arrow keys and a drag move the bar the way they point: `ArrowLeft` makes the first panel larger. It doesn't read the page's direction itself.",
    "There is no key to collapse a panel completely, and no Enter action. `min` and `max` keep both panels on screen.",
    "Each panel scrolls on its own. A panel whose content can't take focus can't be scrolled with the keyboard, so put focusable content in it, or make it a named, focusable region."
  ],
  motion: "Nothing animates. While dragging, the panels follow the pointer.",
  responsive: "The panels fill their parent; give the parent a height. The bar draws a 1px line but takes presses 12px either side, a 25px wide area, which covers the edge of each panel next to it. It handles touch and pen as well as a mouse, and stops the page scrolling while dragged. On a phone, stacking the two areas may suit better than a split.",
  aiNotes: [
    "`key`, `label`, `size`, `onResize`, `first` and `second` are all required. `key` must be unique on the page: the first panel's id is made from it.",
    "`size` is the first panel's share in percent, 0 to 100. It is controlled: store what `onResize` sends, or the bar won't move.",
    "Sizes from a drag are rounded to 0.1%. A `size` outside `min` and `max` is drawn at the nearest limit.",
    "Give the parent a height: the panels are `h-full`, and in a vertical split they share it.",
    "Write `label` as what the bar does, such as \"Resize the file list\", not \"Separator\".",
    "In a right-to-left page, pass `dir: \"rtl\"`, or the keys and a drag work left to right.",
    "For a split that isn't these two plain panels, use `ResizableSplit` and draw its `root`, `first`, `handle` and `second` parts yourself."
  ],
  related: ["app-shell", "sidebar", "drawer", "scroll-area", "slider"]
} satisfies Doc
