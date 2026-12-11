import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DateField } from "effect/ui/kit"
import { DateFieldInput, type DateFieldSize } from "#ui/date-field"

export const meta = { title: "Sizes", about: "`sm`, `default` and `lg` set the height, width and text size together, to sit beside buttons and inputs of the same size." }

const Message = UiSchema.TaggedEnum({ Committed: { date: Schema.NullOr(Schema.DateTimeUtc) } })

const sizes: ReadonlyArray<DateFieldSize> = ["sm", "default", "lg"]

const Demo = Html.component({
  name: "ExampleDateFieldSizes",
  model: Schema.Struct({ date: Schema.NullOr(Schema.DateTimeUtc) }),
  message: Message
}).make({
  init: () => ({ date: null }),
  update: { Committed: ($, { date }) => $.evolve({ date }) },
  view: (h, model) =>
    h.div.class("flex flex-wrap items-center gap-3").children(
      ...sizes.map((size) =>
        DateField(h, {
          key: size,
          props: { value: model.date },
          onEmit: { Committed: ({ date }) => Message.Committed({ date }) },
          view: (dateField) => DateFieldInput(h, dateField, { size }).attr("aria-label", `Due date, ${size} size`)
        })
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "date-field-sizes" })
