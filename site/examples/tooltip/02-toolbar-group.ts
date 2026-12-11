import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tooltip, TooltipProvider } from "effect/ui/kit"
import { buttonVariants } from "#ui/button"
import { TooltipPopup, TooltipPositioner, TooltipShortcut } from "#ui/tooltip"

export const meta = { title: "A row of buttons", about: "Wrap a row of buttons in `TooltipProvider`: once one tooltip has shown, moving to the next button opens its tooltip at once instead of after the delay." }

const tools = [
  { value: "left", label: "Align left", keys: "⌘⇧L", d: "M2.5 4h11M2.5 8h7M2.5 12h9" },
  { value: "centre", label: "Align centre", keys: "⌘⇧E", d: "M2.5 4h11M4.5 8h7M3.5 12h9" },
  { value: "right", label: "Align right", keys: "⌘⇧R", d: "M2.5 4h11M6.5 8h7M4.5 12h9" }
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
                    h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
                      h.path.attrs({ d: tool.d, fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" })
                    )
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
