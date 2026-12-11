import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { SearchInput, searchInputRef } from "#ui/search-input"

export const meta = { title: "Filter a list", about: "The query narrows the list as it's typed, and a `status` line says how many are left. On `onClear`, empty it and focus the field with `searchInputRef`." }

const wards = ["Cardiology", "Maternity", "Oncology", "Orthopaedics", "Paediatrics", "Radiology"]

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Cleared: {} })

const Demo = Html.component({ name: "ExampleSearchInputFilter", model: Schema.Struct({ query: Schema.String }), message: Message }).make({
  init: () => ({ query: "" }),
  update: {
    Typed: (_, { value }) => ({ query: value }),
    Cleared: ($) => $.set({ query: "" }).run(HtmlCommand.Focus.make({ ref: searchInputRef("search-input-wards") }).pipe(Command.asNoop))
  },
  view: (h, model) => {
    const shown = wards.filter((ward) => ward.toLowerCase().includes(model.query.trim().toLowerCase()))
    return h.div.class("grid w-full max-w-72 gap-2 text-[13px]").children(
      SearchInput(h, {
        key: "search-input-wards",
        label: "Filter the wards",
        placeholder: "Filter wards…",
        value: model.query,
        onUpdate: (value) => Message.Typed({ value }),
        onClear: () => Message.Cleared()
      }),
      // Said politely as the list narrows, so a screen reader hears how many are left.
      h.p.class("m-0 text-xs text-muted-foreground").attr("role", "status").children(
        shown.length === 0 ? "No ward matches." : shown.length === wards.length ? "" : `${shown.length} of ${wards.length} wards`
      ),
      shown.length === 0
        ? ""
        : h.ul.class("m-0 grid list-none gap-0.5 p-0").attr("aria-label", "Wards").children(...shown.map((ward) => h.li.class("rounded-sm px-2 py-1 hover:bg-accent").children(ward)))
    )
  }
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "search-input-filter" })
