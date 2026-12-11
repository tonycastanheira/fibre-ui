import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing nested items people open, close and pick from, such as files and folders.",
    "A hierarchy too deep or long to show all at once, where people open only the branches they need.",
    "Picking one node, such as the folder to show, with the selected one kept in your model."
  ],
  whenNotToUse: [
    { text: "Two levels of links in a sidebar.", instead: "navigation-links" },
    { text: "Sections of content that open and close.", instead: "accordion" },
    { text: "Showing a JSON value.", instead: "json-viewer" },
    { text: "A flat list to reorder.", instead: "sortable-list" }
  ],
  usage: `
import { TreeView } from "#ui/tree-view"

// In the model: \`expanded: Schema.Array(Schema.String)\`, \`selected: Schema.optionalKey(Schema.String)\`.
// In the messages: \`Toggled: { id: Schema.String, expanded: Schema.Boolean }\`, \`Selected: { id: Schema.String }\`.
const files = [
  { id: "src", label: "src" },
  { id: "ui", label: "ui", parent: "src" },
  { id: "button", label: "button.ts", parent: "ui" },
  { id: "readme", label: "README.md" }
]

TreeView(h, {
  key: "files",
  props: {
    id: "files",
    label: "Files",
    nodes: files,
    expanded: model.expanded,
    ...(model.selected === undefined ? {} : { selected: model.selected })
  },
  onEmit: {
    Toggled: ({ id, expanded }) => Msg.Toggled({ id, expanded }),
    Selected: ({ id }) => Msg.Selected({ id })
  }
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus into the tree, to the node that last had focus, else the selected one, else the first, then out of the tree. The tree is one Tab stop." },
    { keys: ["ArrowDown"], action: "Moves to the next visible node. It stops at the last; it doesn't wrap." },
    { keys: ["ArrowUp"], action: "Moves to the previous visible node. It stops at the first." },
    { keys: ["ArrowRight"], action: "On a closed node with children, opens it. On an open one, moves to its first child. On a node with no children, does nothing. With `dir: \"rtl\"`, `ArrowLeft` does this instead." },
    { keys: ["ArrowLeft"], action: "On an open node, closes it. Otherwise, moves to its parent, if it has one. With `dir: \"rtl\"`, `ArrowRight` does this instead." },
    { keys: ["Home"], action: "Moves to the first node. `End` moves to the last visible node." },
    { keys: ["Enter"], action: "Selects the focused node. `Space` does the same." }
  ],
  accessibility: [
    "It follows the WAI-ARIA tree pattern: a `tree` named by `label`, each node a `treeitem` and each open branch a `group`. A screen reader says \"ui, level 2, expanded, 1 of 1\".",
    "Each node has `aria-level`, `aria-setsize`, `aria-posinset`, `aria-selected`, and `aria-expanded` if it has children. It is named by its own label only: an open node's `group` sits beside its row in the markup and the row takes it with `aria-owns`, so the row's text and its name agree.",
    "Focus moves with the arrow keys: only one node at a time is a Tab stop, and the browser's focus is on it, so a screen reader follows.",
    "The selected node has a tinted background and bolder text, so it's not marked by colour alone. The focused node's row has a 2px outline in the ring colour, drawn just inside it.",
    "The arrow before a node with children points right when closed and down when open. It's hidden from screen readers, which hear `aria-expanded` instead.",
    "With `dir: \"rtl\"` the tree is laid out right to left: nodes indent from the right, the closed arrow points left, and `ArrowLeft` and `ArrowRight` swap, so the key that points into the tree opens a node. The tree doesn't read the page's direction itself.",
    "There's no typing to jump to a node by its first letter.",
    "`label` is required and not shown. Use the same words as any visible heading."
  ],
  motion: "The arrow before a node turns a quarter over 150ms as it opens or closes. With `prefers-reduced-motion: reduce`, it turns at once. Children appear and disappear without animation.",
  responsive: "Rows are 28px tall and indent 16px per level. Long labels are cut off with an ellipsis rather than wrapping, so deep trees need width. On touch screens, tap a row to select it and tap its arrow to open or close it: the arrow is 20px but takes presses across 28px, the row's full height.",
  aiNotes: [
    "`props.id`, `props.label`, `props.nodes` and `props.expanded` are required. `id` must be unique on the page.",
    "You own which nodes are open and which is selected: apply `Toggled` and `Selected`. The tree keeps only which node has focus.",
    "Nodes are a flat list with `parent` ids; children keep the order they're listed in. Every `parent` must be the `id` of another node, or the node won't appear.",
    "Selecting doesn't open a node, and opening doesn't select it. Do both in `update` if that's what you want.",
    "Mount it with a `key`. With `exactOptionalPropertyTypes`, leave `selected` out rather than passing `undefined`.",
    "In a right-to-left page, pass `dir: \"rtl\"`: the tree doesn't detect it, and without it the arrow keys work left to right."
  ],
  related: ["navigation-links", "accordion", "json-viewer", "sortable-list", "sidebar"]
} satisfies Doc
