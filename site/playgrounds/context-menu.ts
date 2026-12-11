import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ContextMenu } from "effect/ui/kit"
import {
  ContextMenuItem,
  ContextMenuPopup,
  ContextMenuPositioner,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger
} from "#ui/context-menu"
import { options, playground } from "../playground.ts"

const items = [
  { value: "open", label: "Open" },
  { value: "rename", label: "Rename" },
  { value: "share", label: "Share" },
  { value: "delete", label: "Delete" }
] as const

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Preview = Html.component({
  name: "PlaygroundContextMenuPreview",
  props: Schema.Struct({ disabled: Schema.Boolean, shortcuts: Schema.Boolean, destructive: Schema.Boolean, label: Schema.String }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) => {
    const shortcut = (key: string) => h.props.shortcuts ? ContextMenuShortcut(h).children(key) : null
    return ContextMenu(h, {
      key: "playground-context-menu",
      props: { open: model.open && !h.props.disabled, items, disabled: h.props.disabled },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Picked: () => undefined,
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (contextMenu) =>
        h.div.class("w-72 max-w-full").children(
          ContextMenuTrigger(h, contextMenu, {
            label: h.props.label,
            class: "grid h-32 place-items-center rounded-lg border border-dashed bg-card px-4 text-center text-[13px] text-muted-foreground"
          }).children(h.props.label, h.span.class("block text-xs").children("Right-click, or focus and press Shift+F10")),
          ContextMenuPositioner(h, contextMenu).children(
            ContextMenuPopup(h, contextMenu).children(
              ContextMenuItem(h, contextMenu, { value: "open" }).children("Open", shortcut("Enter")),
              ContextMenuItem(h, contextMenu, { value: "rename" }).children("Rename", shortcut("F2")),
              ContextMenuItem(h, contextMenu, { value: "share" }).children("Share"),
              ContextMenuSeparator(h, contextMenu),
              ContextMenuItem(h, contextMenu, { value: "delete", variant: h.props.destructive ? "destructive" : "default" })
                .children("Delete", shortcut("Delete"))
            )
          )
        )
    })
  }
})

export default playground({
  name: "context-menu",
  controls: [
    { kind: "toggle", name: "shortcuts", label: "Shortcuts", initial: true },
    { kind: "toggle", name: "destructive", label: "Destructive delete", initial: true },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "text", name: "label", label: "Area name", initial: "Quarterly report.pdf" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-context-menu-preview",
      props: {
        disabled: values.on("disabled"),
        shortcuts: values.on("shortcuts"),
        destructive: values.on("destructive"),
        label: values.text("label")
      }
    }),
  code: (values) => {
    const key = (name: string) => values.on("shortcuts") ? `, ContextMenuShortcut(h).children(${JSON.stringify(name)})` : ""
    const props = options({ open: "__open__", items: "__items__", disabled: values.on("disabled") })
      .replace(`"__open__"`, "model.open")
      .replace(`"__items__"`, "items")
    const remove = values.on("destructive") ? `{ value: "delete", variant: "destructive" }` : `{ value: "delete" }`
    return `ContextMenu(h, {
  props: ${props},
  onEmit: {
    RequestedOpen: () => Msg.Opened({ open: true }),
    RequestedClose: () => Msg.Opened({ open: false }),
    Picked: ({ value }) => Msg.Picked({ value }),
    Highlighted: () => undefined,
    Settled: () => undefined
  },
  view: (contextMenu) =>
    h.div.children(
      ContextMenuTrigger(h, contextMenu, { label: ${JSON.stringify(values.text("label"))} }).children(${JSON.stringify(values.text("label"))}),
      ContextMenuPositioner(h, contextMenu).children(
        ContextMenuPopup(h, contextMenu).children(
          ContextMenuItem(h, contextMenu, { value: "open" }).children("Open"${key("Enter")}),
          ContextMenuItem(h, contextMenu, { value: "rename" }).children("Rename"${key("F2")}),
          ContextMenuItem(h, contextMenu, { value: "share" }).children("Share"),
          ContextMenuSeparator(h, contextMenu),
          ContextMenuItem(h, contextMenu, ${remove}).children("Delete"${key("Delete")})
        )
      )
    )
})`
  }
})
