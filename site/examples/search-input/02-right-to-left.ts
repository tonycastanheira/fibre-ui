import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { SearchInput, searchInputRef } from "#ui/search-input"

export const meta = { title: "Right to left", about: "Inside `dir=\"rtl\"` the magnifier, the text and the clear button swap sides on their own." }

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Cleared: {} })

const Demo = Html.component({ name: "ExampleSearchInputRtl", model: Schema.Struct({ query: Schema.String }), message: Message }).make({
  init: () => ({ query: "تقارير" }),
  update: {
    Typed: (_, { value }) => ({ query: value }),
    Cleared: ($) => $.set({ query: "" }).run(HtmlCommand.Focus.make({ ref: searchInputRef("search-input-rtl") }).pipe(Command.asNoop))
  },
  view: (h, model) =>
    h.div.attrs({ dir: "rtl", lang: "ar" }).class("w-full max-w-72").children(
      SearchInput(h, {
        key: "search-input-rtl",
        label: "ابحث في الملفات",
        clearLabel: "امسح البحث",
        placeholder: "ابحث…",
        value: model.query,
        onUpdate: (value) => Message.Typed({ value }),
        onClear: () => Message.Cleared()
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "search-input-rtl" })
