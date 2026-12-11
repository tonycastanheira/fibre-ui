import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ContextMenu } from "effect/ui/kit"
import {
  ContextMenuCheckboxItem,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuPopup,
  ContextMenuPositioner,
  ContextMenuTrigger
} from "#ui/context-menu"

export const meta = { title: "Settings on a canvas", about: "`ContextMenuCheckboxItem` toggles a setting where the user is working, and keeps the menu open." }

const options = [{ value: "grid", label: "Show grid" }, { value: "snap", label: "Snap to grid" }, { value: "rulers", label: "Show rulers" }]

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Toggled: { value: Schema.String, on: Schema.Boolean } })

const Demo = Html.component({
  name: "ExampleContextMenuCheckbox",
  model: Schema.Struct({ open: Schema.Boolean, on: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: false, on: ["grid"] }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    Toggled: ($, { on, value }) => ({ ...$.model, on: on ? [...$.model.on, value] : $.model.on.filter((each) => each !== value) })
  },
  view: (h, model) =>
    ContextMenu(h, {
      key: "example-context-menu-checkbox",
      props: { open: model.open, items: options.map((option) => ({ ...option, checked: model.on.includes(option.value) })) },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Picked: ({ checked, value }) => Message.Toggled({ value, on: checked === true }),
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (contextMenu) =>
        h.div.class("w-full max-w-sm").children(
          ContextMenuTrigger(h, contextMenu, {
            label: "Floor plan",
            class: "grid h-36 place-items-center rounded-lg border bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[12px_12px] text-[13px]"
          }).children("Floor plan"),
          ContextMenuPositioner(h, contextMenu).children(
            ContextMenuPopup(h, contextMenu).children(
              ContextMenuGroup(h, contextMenu, { group: "view" }).children(
                ContextMenuLabel(h, contextMenu, { group: "view" }).children("View"),
                ...options.map((option) => ContextMenuCheckboxItem(h, contextMenu, { value: option.value }).children(option.label))
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "context-menu-checkbox" })
