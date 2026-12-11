import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tooltip } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import { TooltipArrow, TooltipPopup, TooltipPositioner } from "#ui/tooltip"

export const meta = { title: "A sentence that adds to the label", about: "The `rich` variant holds a sentence or two. With `describesTrigger`, it becomes the button's description, read after its name." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Demo = Html.component({
  name: "ExampleTooltipRich",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Tooltip(h, {
      props: { open: model.open, describesTrigger: true, sideOffset: 8 },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false })
      },
      view: (tooltip) =>
        h.div.children(
          tooltip.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Archive project"),
          TooltipPositioner(h, tooltip).children(
            TooltipPopup(h, tooltip, { variant: "rich" }).children(
              TooltipArrow(h, tooltip),
              "Hides it from the project list. Nothing is deleted, and you can restore it from Settings."
            )
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "tooltip-rich" })
