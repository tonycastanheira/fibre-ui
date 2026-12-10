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

const Item = Html.ref("TreeViewItem", "li")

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
 * and Enter or Space to select.
 *
 * It keeps which node has focus, and moves the browser's focus with it. You
 * keep which nodes are open and which is selected: apply its `Toggled` and
 * `Selected` events. `id` must be unique on the page.
 */
export const TreeView = Html.component({
  name: "TreeView",
  props: Schema.Struct({
    id: Schema.String,
    label: Schema.String,
    nodes: Schema.Array(TreeNode),
    expanded: Schema.Array(Schema.String),
    selected: Schema.optionalKey(Schema.String),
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
        : key === "ArrowRight"
        ? !hasChildren ? $.model : open ? move(childrenOf(nodes, id)[0]) : $.emit(TreeViewEvents.Toggled({ id, expanded: true }))
        : key === "ArrowLeft"
        ? open ? $.emit(TreeViewEvents.Toggled({ id, expanded: false })) : move(nodes.find((each) => each.id === node.parent))
        : key === "Enter" || key === " "
        ? $.emit(TreeViewEvents.Selected({ id }))
        : $.model
    }
  },
  view: (h, model) => {
    const { expanded, id: treeId, nodes, selected } = h.props
    const visible = visibleNodes(nodes, expanded)
    // One stop in the tab order: the focused node, else the selected one, else the first.
    const stop = [model.focused, selected, visible[0]?.id].find((each) => visible.some((node) => node.id === each))
    const branch = (parent: string | undefined, level: number): ReadonlyArray<View.Content<typeof Message.Type>> =>
      childrenOf(nodes, parent).map((node) => {
        const kids = childrenOf(nodes, node.id).length > 0
        const open = expanded.includes(node.id)
        return h.li
          .ref(Item.at(`${treeId}:${node.id}`))
          .class("outline-none [&:focus-visible>div]:ring-2 [&:focus-visible>div]:ring-ring/50")
          .attrs({
            role: "treeitem",
            "aria-level": String(level),
            "aria-selected": node.id === selected ? "true" : "false",
            ...(kids ? { "aria-expanded": open ? "true" : "false" } : {}),
            tabindex: node.id === stop ? "0" : "-1",
            // Named by its own label, not by its children's text too.
            "aria-labelledby": `${treeId}-${node.id}-label`,
            "data-node": node.id
          })
          .on("focus", () => Message.Focused({ id: node.id }))
          .on("keydown", ({ key }) =>
            ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End", "Enter", " "].includes(key)
              ? Message.Pressed({ id: node.id, key })
              : undefined, { preventDefault: true })
          .children(
            h.div
              .class(cn(
                "flex h-7 cursor-default items-center gap-1 rounded-sm pr-2 select-none hover:bg-accent",
                node.id === selected && "bg-accent font-medium text-accent-foreground"
              ))
              .style({ paddingLeft: `${(level - 1) * 16 + 4}px` })
              .on("click", Message.Clicked({ id: node.id }))
              .children(
                kids
                  ? h.span
                    .class("grid size-5 place-items-center rounded-xs text-muted-foreground hover:text-foreground")
                    .attr("aria-hidden", "true")
                    .on("click", Message.ClickedToggle({ id: node.id }))
                    .children(
                      h.svg.class(cn("size-3 transition-transform", open && "rotate-90")).attrs({ viewBox: "0 0 16 16" }).children(
                        h.path.attrs({ d: "M6 4l4 4-4 4", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
                      )
                    )
                  : h.span.class("size-5"),
                h.span.class("truncate").attr("id", `${treeId}-${node.id}-label`).children(node.label)
              ),
            kids && open ? h.ul.class("m-0 list-none p-0").attr("role", "group").children(...branch(node.id, level + 1)) : ""
          )
      })
    return h.ul
      .class(cn("m-0 list-none p-0 text-[13px]", h.props.class))
      .attrs({ role: "tree", "aria-label": h.props.label })
      .children(...branch(undefined, 1))
  }
})
