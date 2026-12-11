import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"
import { RatingLabel, RatingRoot, RatingStar, ratingItems } from "#ui/rating"

export const meta = { title: "A word for each star", about: "Each star's `label` names it for a screen reader, and the same word shows beside the row." }

const words = ["Poor", "Fair", "Good", "Very good", "Excellent"]

const Message = UiSchema.TaggedEnum({ Rated: { value: Schema.String } })

const Demo = Html.component({ name: "ExampleRatingWords", model: Schema.Struct({ rating: Schema.NullOr(Schema.Number) }), message: Message }).make({
  init: () => ({ rating: null }),
  update: { Rated: (_, { value }) => ({ rating: Number(value) }) },
  view: (h, model) =>
    h.div.class("flex items-center").children(
      RadioGroup(h, {
        props: { value: model.rating === null ? null : String(model.rating), items: ratingItems(), name: "session-rating" },
        onEmit: { Picked: ({ value }) => Message.Rated({ value }) },
        view: (group) =>
          RatingRoot(h, group, { size: "lg" }).attr("aria-label", "How useful was the session?").children(
            ...ratingItems().map(({ value }, index) => RatingStar(h, group, { value, rating: model.rating, label: words[index] }))
          )
      }),
      RatingLabel(h).attr("aria-hidden", "true").children(model.rating === null ? "Not rated yet" : words[model.rating - 1] ?? "")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "rating-words" })
