import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tooltip } from "effect/ui/kit"
import { Button } from "#ui/button"
import { TooltipArrow, TooltipPopup, TooltipPositioner } from "#ui/tooltip"

export const meta = { title: "Why a button is unavailable", about: "With `focusableWhenDisabled` the disabled button keeps focus and hover, so the tooltip can say why, as its description." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean } })

const Demo = Html.component({
  name: "ExampleTooltipDisabled",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  update: { Opened: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Tooltip(h, {
      props: { open: model.open, describesTrigger: true, closeOnClick: false, sideOffset: 8 },
      onEmit: {
        RequestedOpen: () => Message.Opened({ open: true }),
        RequestedClose: () => Message.Opened({ open: false })
      },
      view: (tooltip) =>
        h.div.children(
          Button(h, { element: tooltip.trigger(h.button), props: { disabled: true, focusableWhenDisabled: true } }).children("Submit rota"),
          TooltipPositioner(h, tooltip).children(
            TooltipPopup(h, tooltip).children(TooltipArrow(h, tooltip), "Fill the two empty night shifts first.")
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "tooltip-disabled" })
