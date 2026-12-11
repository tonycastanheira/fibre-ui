import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { CommandPalette } from "#ui/command-palette"

export const meta = { title: "Disabled commands", about: "A command with `disabled: true` still shows, faded. The arrow keys can highlight it, so a screen reader hears it is unavailable, but it can't run." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Queried: { query: Schema.String }, Ran: { value: Schema.String } })

const Demo = Html.component({
  name: "ExampleCommandPaletteDisabled",
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, query: "" }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    Queried: ($, { query }) => ({ ...$.model, query }),
    Ran: ($) => ({ ...$.model, open: false })
  },
  view: (h, model) =>
    h.div.children(
      h.button.class(buttonVariants({ variant: "outline" })).attr("type", "button").on("click", Message.Opened({ open: true })).children("Invoice actions"),
      CommandPalette(h, {
        key: "command-palette-disabled",
        title: "Invoice actions",
        open: model.open,
        query: model.query,
        commands: [
          { value: "download", label: "Download as PDF", group: "Invoice", keys: ["⌘", "D"] },
          { value: "duplicate", label: "Duplicate", group: "Invoice" },
          { value: "send", label: "Send a reminder", group: "Payment", disabled: true },
          { value: "refund", label: "Refund", group: "Payment", disabled: true }
        ],
        onOpenChange: (open) => Message.Opened({ open }),
        onQuery: (query) => Message.Queried({ query }),
        onRun: (value) => Message.Ran({ value })
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "command-palette-disabled" })
