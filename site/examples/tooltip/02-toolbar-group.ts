import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tooltip, TooltipProvider } from "effect/ui/kit"
import { TextAlignCenter, TextAlignEnd, TextAlignStart } from "lucide"
import { buttonVariants } from "#ui/button"
import { Icon } from "#ui/icon"
import { TooltipPopup, TooltipPositioner, TooltipShortcut } from "#ui/tooltip"

export const meta = { title: "A row of buttons", about: "Wrap a row of buttons in `TooltipProvider`: once one tooltip has shown, moving to the next button opens its tooltip at once instead of after the delay." }

const tools = [
  { value: "left", label: "Align left", keys: "⌘⇧L", icon: TextAlignStart },
  { value: "centre", label: "Align centre", keys: "⌘⇧E", icon: TextAlignCenter },
  { value: "right", label: "Align right", keys: "⌘⇧R", icon: TextAlignEnd }
]

const Message = UiSchema.TaggedEnum({ Opened: { tool: Schema.String }, Closed: { tool: Schema.String } })

const Demo = Html.component({
  name: "ExampleTooltipToolbar",
  model: Schema.Struct({ open: Schema.NullOr(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: null }),
  update: {
    Opened: (_, { tool }) => ({ open: tool }),
    Closed: ($, { tool }) => ($.model.open === tool ? { open: null } : $.model)
  },
  view: (h, model) =>
    TooltipProvider(h, {
      props: {},
      view: () =>
        h.div.class("flex gap-1").attrs({ role: "group", "aria-label": "Text alignment" }).children(
          ...tools.map((tool) =>
            Tooltip(h, {
              key: tool.value,
              props: { open: model.open === tool.value, sideOffset: 4 },
              onEmit: {
                RequestedOpen: () => Message.Opened({ tool: tool.value }),
                RequestedClose: () => Message.Closed({ tool: tool.value })
              },
              view: (tooltip) =>
                h.div.children(
                  tooltip.trigger(h.button.class(buttonVariants({ variant: "ghost", size: "icon" })).attr("aria-label", tool.label)).children(
                    Icon(h, { icon: tool.icon })
                  ),
                  TooltipPositioner(h, tooltip).children(
                    TooltipPopup(h, tooltip).children(tool.label, TooltipShortcut(h).children(tool.keys))
                  )
                )
            })
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "tooltip-toolbar" })
