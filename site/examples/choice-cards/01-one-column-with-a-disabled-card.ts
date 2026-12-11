import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ChoiceCards } from "#ui/choice-cards"

export const meta = { title: "One column, with a disabled card", about: "`columns: 1` stacks the cards for longer text. A card with `disabled: true` explains why it can't be picked." }

const Message = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

const Demo = Html.component({ name: "ExampleChoiceCardsPlans", model: Schema.Struct({ plan: Schema.String }), message: Message }).make({
  init: () => ({ plan: "team" }),
  update: { Picked: (_, { value }) => ({ plan: value }) },
  view: (h, model) =>
    ChoiceCards(h, {
      key: "choice-cards-plans",
      label: "Plan",
      columns: 1,
      class: "w-full max-w-md",
      value: model.plan,
      items: [
        { value: "starter", title: "Starter", description: "For one ward trying it out.", meta: "Free" },
        { value: "team", title: "Team", description: "For a department, with shared reports.", meta: "€8 a person a month" },
        { value: "trust", title: "Organisation", description: "Needs an annual contract. Talk to us to set it up.", meta: "Custom", disabled: true }
      ],
      onPick: (value) => Message.Picked({ value })
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "choice-cards-plans" })
