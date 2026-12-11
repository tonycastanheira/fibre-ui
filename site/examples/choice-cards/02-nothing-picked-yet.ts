import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ChoiceCards } from "#ui/choice-cards"

export const meta = { title: "Nothing picked yet", about: "`value: null` leaves every card unpicked, so the person has to choose. `name` submits the pick with a form." }

const Message = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

const Demo = Html.component({ name: "ExampleChoiceCardsUnpicked", model: Schema.Struct({ size: Schema.NullOr(Schema.String) }), message: Message }).make({
  init: () => ({ size: null }),
  update: { Picked: (_, { value }) => ({ size: value }) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-lg gap-3 text-[13px]").children(
      ChoiceCards(h, {
        key: "choice-cards-size",
        label: "Team size",
        name: "size",
        value: model.size,
        items: [
          { value: "small", title: "Up to 10 people", description: "One team or a single clinic." },
          { value: "large", title: "More than 10", description: "Several teams, with roles and an audit log." }
        ],
        onPick: (value) => Message.Picked({ value })
      }),
      h.p.class("m-0 text-muted-foreground").children(model.size === null ? "Pick one to continue." : `Picked: ${model.size}.`)
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "choice-cards-unpicked" })
