import { Schema } from "effect"
import { Command, UiSchema, type View } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { cn } from "#lib/cn"

/** One node. Nodes list their `parent`; roots have none. Children keep the order they're listed in. */
export const TreeNode = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  parent: Schema.optionalKey(Schema.String)
})

export type TreeNode = typeof TreeNode.Type

const Message = UiSchema.TaggedEnum({
  Focused: { id: Schema.String },
  Pressed: { id: Schema.String, key: Schema.String },
  Clicked: { id: Schema.String },
  ClickedToggle: { id: Schema.String }
})

/** What the tree asks of you: open or close a node, or select one. */
export const TreeViewEvents = UiSchema.TaggedEnum({
  Toggled: { id: Schema.String, expanded: Schema.Boolean },
  Selected: { id: Schema.String }
})

const Item = Html.ref("TreeViewItem", "div")

const childrenOf = (nodes: ReadonlyArray<TreeNode>, parent: string | undefined) =>
  nodes.filter((node) => node.parent === parent)

/** The nodes a person can reach, top to bottom: every root, and the children of each open node. */
export const visibleNodes = (
  nodes: ReadonlyArray<TreeNode>,
  expanded: ReadonlyArray<string>,
  parent?: string
): ReadonlyArray<TreeNode> =>
  childrenOf(nodes, parent).flatMap((node) =>
    expanded.includes(node.id) ? [node, ...visibleNodes(nodes, expanded, node.id)] : [node]
  )

/**
 * A tree of nodes, such as files and folders, as the WAI-ARIA tree pattern
 * describes: one stop in the tab order, the arrow keys to move, Right to open
 * a node or go into it, Left to close it or go to its parent, Home and End,
 * and Enter or Space to select. With `dir: "rtl"` Left and Right swap, and
 * the tree is laid out right to left.
 *
 * It keeps which node has focus, and moves the browser's focus with it. You
 * keep which nodes are open and which is selected: apply its `Toggled` and
 * `Selected` events. `id` must be unique on the page.
 */
export const TreeView = Html.component({
  name: "TreeView",
  props: Schema.Struct({
    /** Unique on the page: it prefixes each node's id and focus ref. */
    id: Schema.String,
    /** Names the tree for a screen reader, such as "Files". Not shown. */
    label: Schema.String,
    /** Every node, open or not. A node's children are the nodes whose `parent` is its `id`. */
    nodes: Schema.Array(TreeNode),
    /** The ids of the open nodes. Update it from `Toggled`. */
    expanded: Schema.Array(Schema.String),
    /** The id of the selected node, if any. Update it from `Selected`. */
    selected: Schema.optionalKey(Schema.String),
    /** `"rtl"` for a right-to-left layout: Left opens and Right closes, and the arrows point the other way. `"ltr"` by default. */
    dir: Schema.optionalKey(Schema.Literals(["ltr", "rtl"])),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ focused: Schema.optionalKey(Schema.String) }),
  message: Message,
  events: TreeViewEvents
}).make({
  init: () => ({}),
  update: {
    Focused: ($, { id }) => (id === $.model.focused ? $.model : { focused: id }),
    Clicked: ($, { id }) => $.set({ focused: id }).emit(TreeViewEvents.Selected({ id })),
    ClickedToggle: ($, { id }) =>
      $.set({ focused: id }).emit(TreeViewEvents.Toggled({ id, expanded: !$.props.expanded.includes(id) })),
    Pressed: ($, { id, key }) => {
      const { expanded, nodes } = $.props
      const visible = visibleNodes(nodes, expanded)
      const at = visible.findIndex((node) => node.id === id)
      const node = visible[at]
      if (node === undefined) return $.model
      const hasChildren = childrenOf(nodes, id).length > 0
      const open = expanded.includes(id)
      // Right to left, the key that points into the tree is ArrowLeft.
      const rtl = $.props.dir === "rtl"
      const inward = rtl ? "ArrowLeft" : "ArrowRight"
      const outward = rtl ? "ArrowRight" : "ArrowLeft"
      const move = (target: TreeNode | undefined) =>
        target === undefined
          ? $.model
          : $.set({ focused: target.id })
            .run(HtmlCommand.Focus.make({ ref: Item.at(`${$.props.id}:${target.id}`) }).pipe(Command.asNoop))
      return key === "ArrowDown"
        ? move(visible[at + 1])
        : key === "ArrowUp"
        ? move(at === 0 ? undefined : visible[at - 1])
        : key === "Home"
        ? move(visible[0])
        : key === "End"
        ? move(visible.at(-1))
        : key === inward
        ? !hasChildren ? $.model : open ? move(childrenOf(nodes, id)[0]) : $.emit(TreeViewEvents.Toggled({ id, expanded: true }))
        : key === outward
        ? open ? $.emit(TreeViewEvents.Toggled({ id, expanded: false })) : move(nodes.find((each) => each.id === node.parent))
        : key === "Enter" || key === " "
        ? $.emit(TreeViewEvents.Selected({ id }))
        : $.model
    }
  },
  view: (h, model) => {
    const { expanded, id: treeId, nodes, selected } = h.props
    const rtl = h.props.dir === "rtl"
    const visible = visibleNodes(nodes, expanded)
    // One stop in the tab order: the focused node, else the selected one, else the first.
    const stop = [model.focused, selected, visible[0]?.id].find((each) => visible.some((node) => node.id === each))
    // Each node is an `li` with no role holding its row, the `treeitem`, and,
    // when open, its children's `group` beside the row rather than inside it,
    // which the row takes with `aria-owns`. The treeitem's own content is then
    // only its label, so its name and its visible text agree (WCAG 2.5.3);
    // `aria-level`, `aria-setsize` and `aria-posinset` state the structure
    // for a browser that doesn't follow `aria-owns`.
    const branch = (parent: string | undefined, level: number): ReadonlyArray<View.Content<typeof Message.Type>> => {
      const siblings = childrenOf(nodes, parent)
      return siblings.map((node, position) => {
        const kids = childrenOf(nodes, node.id).length > 0
        const open = expanded.includes(node.id)
        return h.li.attr("role", "none").children(
          h.div
            .ref(Item.at(`${treeId}:${node.id}`))
            .class(cn(
              "flex h-7 cursor-default items-center gap-1 rounded-sm pe-2 select-none hover:bg-accent",
              // The outline is drawn just inside the row.
              "focus-visible:-outline-offset-2",
              node.id === selected && "bg-accent font-medium text-accent-foreground"
            ))
            .style({ paddingInlineStart: `${(level - 1) * 16 + 4}px` })
            .attrs({
              role: "treeitem",
              "aria-level": String(level),
              "aria-setsize": String(siblings.length),
              "aria-posinset": String(position + 1),
              "aria-selected": node.id === selected ? "true" : "false",
              ...(kids ? { "aria-expanded": open ? "true" : "false" } : {}),
              ...(kids && open ? { "aria-owns": `${treeId}-${node.id}-group` } : {}),
              tabindex: node.id === stop ? "0" : "-1",
              // Named by its own label: the group it owns isn't part of its name.
              "aria-labelledby": `${treeId}-${node.id}-label`,
              "data-node": node.id
            })
            .on("focus", () => Message.Focused({ id: node.id }))
            .on("keydown", ({ key }) =>
              ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End", "Enter", " "].includes(key)
                ? Message.Pressed({ id: node.id, key })
                : undefined, { preventDefault: true })
            .on("click", Message.Clicked({ id: node.id }))
            .children(
              kids
                ? h.span
                  // 20px to look at, with a 28px area to hit (WCAG 2.5.8).
                  .class(
                    "relative grid size-5 place-items-center rounded-xs text-muted-foreground after:absolute after:-inset-1 " +
                      "hover:text-foreground"
                  )
                  .attr("aria-hidden", "true")
                  .on("click", Message.ClickedToggle({ id: node.id }))
                  .children(
                    h.svg.class(cn(
                      "size-3 transition-transform motion-reduce:transition-none",
                      rtl && "-scale-x-100",
                      open && (rtl ? "-rotate-90" : "rotate-90")
                    )).attrs({ viewBox: "0 0 16 16" }).children(
                      h.path.attrs({ d: "M6 4l4 4-4 4", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                    )
                  )
                : h.span.class("size-5"),
              h.span.class("truncate").attr("id", `${treeId}-${node.id}-label`).children(node.label)
            ),
          kids && open
            ? h.ul.class("m-0 list-none p-0").attrs({ role: "group", id: `${treeId}-${node.id}-group` }).children(...branch(node.id, level + 1))
            : ""
        )
      })
    }
    return h.ul
      .class(cn("m-0 list-none p-0 text-[13px]", h.props.class))
      .attrs({ role: "tree", "aria-label": h.props.label, ...(rtl ? { dir: "rtl" } : {}) })
      .children(...branch(undefined, 1))
  }
})
