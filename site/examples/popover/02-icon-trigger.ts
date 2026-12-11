import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Popover } from "effect/ui/kit"
import { Info } from "lucide"
import { buttonVariants } from "#ui/button"
import { Icon } from "#ui/icon"
import { PopoverArrow, PopoverDescription, PopoverPopup, PopoverPositioner, PopoverTitle } from "#ui/popover"

export const meta = { title: "From an icon button", about: "An info button beside a figure explains it on demand. The button has an `aria-label`; the popover's title names the dialog." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Demo = Html.component({
  name: "ExamplePopoverIconTrigger",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Popover(h, {
      props: { open: model.open, side: "top", sideOffset: 12 },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false }),
        Settled: () => undefined
      },
      view: (popover) =>
        h.div.class("flex items-center gap-1 text-[13px]").children(
          h.span.children("Bed occupancy: ", h.strong.children("92%")),
          popover.trigger({ element: h.button.class(buttonVariants({ variant: "ghost", size: "icon-sm" })) }).attr("aria-label", "About bed occupancy").children(
            Icon(h, { icon: Info })
          ),
          popover.portal(h.div)?.children(
            PopoverPositioner(h, popover).children(
              PopoverPopup(h, popover, { size: "sm" }).children(
                PopoverArrow(h, popover),
                PopoverTitle(h, popover).children("Bed occupancy"),
                PopoverDescription(h, popover).children("Beds in use at midnight, out of the beds open that day. Above 85% wards struggle to admit.")
              )
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "popover-icon-trigger" })
