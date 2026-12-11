import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Input, InputGroup } from "#ui/input"
import { Spinner } from "#ui/spinner"

export const meta = { title: "In an input", about: "A small spinner at the end of an `InputGroup` while results load for what was typed." }

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String } })

const Search = Html.component({ name: "ExampleSpinnerInInput", model: Schema.Struct({ query: Schema.String }), message: Message }).make({
  init: () => ({ query: "cardio" }),
  update: { Typed: ($, { value }) => $.evolve({ query: value }) },
  view: (h, model) =>
    h.div.class("w-full max-w-72").children(
      InputGroup(h).children(
        Input(h, { props: { value: model.query }, onUpdate: ({ value }) => Message.Typed({ value }) })
          .attrs({ type: "search", "aria-label": "Search wards" }),
        model.query === "" ? null : Spinner(h, { size: "sm", variant: "muted", label: "Searching" })
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Search(h, { key: "spinner-in-an-input" })
