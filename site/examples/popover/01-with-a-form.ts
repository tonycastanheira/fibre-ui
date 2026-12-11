import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover } from "effect/ui/kit"
import { Button, buttonVariants } from "#ui/button"
import { Input } from "#ui/input"
import { PopoverFooter, PopoverPopup, PopoverPositioner, PopoverTitle } from "#ui/popover"

export const meta = { title: "With a small form", about: "A quick edit that doesn't need a dialog. Focus moves into the popover as it opens, and Save closes it by setting `open` to false." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Typed: { value: Schema.String }, Saved: {} })

const Demo = Html.component({
  name: "ExamplePopoverForm",
  model: Schema.Struct({ open: Schema.Boolean, name: Schema.String, draft: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, name: "Quarterly report", draft: "Quarterly report" }),
  update: {
    Opened: ($, { open }) => $.evolve({ open, draft: $.model.name }),
    Typed: ($, { value }) => $.evolve({ draft: value }),
    Saved: ($) => $.evolve({ open: false, name: $.model.draft })
  },
  view: (h, model) =>
    Popover(h, {
      props: { open: model.open, align: "start", sideOffset: 6 },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.children(
          popover.trigger({ element: h.button.class(buttonVariants({ variant: "outline" })) }).children(`Rename “${model.name}”`),
          popover.portal(h.div)?.children(
            PopoverPositioner(h, popover).children(
              PopoverPopup(h, popover).children(
                PopoverTitle(h, popover).children("Rename file"),
                h.label.class("sr-only").attr("for", "popover-form-name").children("File name"),
                Input(h, { props: { value: model.draft }, onUpdate: ({ value }) => Message.Typed({ value }) }).attr("id", "popover-form-name"),
                PopoverFooter(h).children(
                  popover.close(h.button.class(buttonVariants({ variant: "ghost", size: "sm" }))).children("Cancel"),
                  Button(h, { size: "sm", onPress: Message.Saved() }).children("Save")
                )
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "popover-form" })
