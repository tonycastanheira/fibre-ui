import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { CommandPalette } from "#ui/command-palette"

export const meta = { title: "Close after running", about: "Ungrouped commands with their own words. The palette stays open after `onRun`, so close it there when the command is done." }

const Message = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Queried: { query: Schema.String }, Ran: { value: Schema.String } })

const Demo = Html.component({
  name: "ExampleCommandPaletteClose",
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String, ran: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, query: "", ran: "" }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    Queried: ($, { query }) => ({ ...$.model, query }),
    Ran: ($, { value }) => ({ ...$.model, ran: value, open: false })
  },
  view: (h, model) =>
    h.div.class("flex items-center gap-3 text-[13px]").children(
      h.button.class(buttonVariants({ variant: "outline" })).attr("type", "button").on("click", Message.Opened({ open: true })).children("Jump to a ward"),
      h.span.class("text-muted-foreground").attr("role", "status").children(model.ran === "" ? "" : `Opened ${model.ran}`),
      CommandPalette(h, {
        key: "command-palette-wards",
        title: "Jump to a ward",
        placeholder: "Type a ward's name",
        emptyLabel: "No ward has that name.",
        open: model.open,
        query: model.query,
        commands: ["Cardiology", "Maternity", "Oncology", "Radiology"].map((ward) => ({ value: ward, label: ward })),
        onOpenChange: (open) => Message.Opened({ open }),
        onQuery: (query) => Message.Queried({ query }),
        onRun: (value) => Message.Ran({ value })
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "command-palette-close" })
