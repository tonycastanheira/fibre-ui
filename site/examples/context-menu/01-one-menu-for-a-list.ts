import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ContextMenu } from "effect/ui/kit"
import { ContextMenuItem, ContextMenuPopup, ContextMenuPositioner, ContextMenuSeparator, ContextMenuTrigger } from "#ui/context-menu"

export const meta = { title: "One menu for a list", about: "Each row is a trigger with its own `id`; `RequestedOpen` reports which row as `triggerId`." }

const files = [
  { id: "context-menu-list-budget", name: "budget-2027.xlsx" },
  { id: "context-menu-list-rota", name: "rota-week-12.pdf" },
  { id: "context-menu-list-handover", name: "handover-notes.docx" }
]

const Message = UiSchema.TaggedEnum({ Opened: { file: Schema.NullOr(Schema.String) }, Closed: {} })

const Demo = Html.component({
  name: "ExampleContextMenuList",
  model: Schema.Struct({ open: Schema.Boolean, file: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, file: null }),
  update: {
    Opened: (_, { file }) => ({ open: true, file }),
    Closed: ($) => ({ ...$.model, open: false })
  },
  view: (h, model) =>
    ContextMenu(h, {
      key: "example-context-menu-list",
      props: { open: model.open, items: [{ value: "open", label: "Open" }, { value: "rename", label: "Rename" }, { value: "delete", label: "Delete" }] },
      onEmit: {
        RequestedOpen: ({ triggerId }) => Message.Opened({ file: triggerId }),
        RequestedClose: () => Message.Closed(),
        Picked: () => undefined,
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (contextMenu) =>
        h.div.class("grid w-full max-w-sm gap-1").children(
          ...files.map((file) =>
            ContextMenuTrigger(h, contextMenu, { id: file.id, label: file.name, class: "rounded-md border px-3 py-2 text-[13px]" }).children(file.name)
          ),
          ContextMenuPositioner(h, contextMenu).children(
            ContextMenuPopup(h, contextMenu).children(
              ContextMenuItem(h, contextMenu, { value: "open" }).children(`Open ${files.find((file) => file.id === model.file)?.name ?? ""}`),
              ContextMenuItem(h, contextMenu, { value: "rename" }).children("Rename"),
              ContextMenuSeparator(h, contextMenu),
              ContextMenuItem(h, contextMenu, { value: "delete", variant: "destructive" }).children("Delete")
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "context-menu-list" })
