import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Input, InputAddon, InputGroup } from "#ui/input"

export const meta = { title: "Text at both ends", about: "`InputAddon` before and after the input, such as a currency and a period. Say both in the label too: addons aren't read with the input." }

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String } })

const Rate = Html.component({ name: "ExampleInputAddons", model: Schema.Struct({ rate: Schema.String }), message: Message }).make({
  init: () => ({ rate: "42.50" }),
  update: { Typed: ($, { value }) => $.evolve({ rate: value }) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-72 gap-1.5 text-[13px]").children(
      h.label.attr("for", "input-addons-rate").class("font-medium").children("Hourly rate, in pounds"),
      InputGroup(h).children(
        InputAddon(h).children("£"),
        Input(h, { props: { value: model.rate }, onUpdate: ({ value }) => Message.Typed({ value }) })
          .attrs({ id: "input-addons-rate", inputmode: "decimal" }),
        InputAddon(h).children("per hour")
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Rate(h, { key: "input-with-addons" })
