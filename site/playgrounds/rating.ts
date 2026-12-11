import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"
import { RatingRoot, RatingStar, ratingItems, type RatingSize } from "#ui/rating"
import { options, playground } from "../playground.ts"

const sizes = ["sm", "default", "lg"] as const satisfies ReadonlyArray<RatingSize>
const ratings = ["0", "1", "2", "3", "4", "5"] as const

const Message = UiSchema.TaggedEnum({ Rated: { value: Schema.String } })

// The rating lives here, so a press or an arrow key picks a star; the Rating
// control starts it again from the value picked there (the preview's key changes).
const Preview = Html.component({
  name: "PlaygroundRatingPreview",
  props: Schema.Struct({ size: Schema.Literals(sizes), rating: Schema.Number, readOnly: Schema.Boolean, disabled: Schema.Boolean }),
  model: Schema.Struct({ rating: Schema.NullOr(Schema.Number) }),
  message: Message
}).make({
  init: ({ props }) => ({ rating: props.rating === 0 ? null : props.rating }),
  update: { Rated: (_, { value }) => ({ rating: Number(value) }) },
  view: (h, model) =>
    RadioGroup(h, {
      key: "rating-playground",
      props: {
        value: model.rating === null ? null : String(model.rating),
        items: ratingItems(),
        readOnly: h.props.readOnly,
        disabled: h.props.disabled
      },
      onEmit: { Picked: ({ value }) => Message.Rated({ value }) },
      view: (group) =>
        RatingRoot(h, group, { size: h.props.size })
          .attr("aria-label", "Rate this course")
          .children(...ratingItems().map(({ value }) => RatingStar(h, group, { value, rating: model.rating })))
    })
})

export default playground({
  name: "rating",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "choice", name: "rating", label: "Rating", options: ratings, initial: "3" },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false }
  ],
  render: (h, values) =>
    Preview(h, {
      key: `rating-playground-preview-${values.text("rating")}`,
      props: {
        size: sizes.find((each) => each === values.text("size")) ?? "default",
        rating: Number(values.text("rating")),
        readOnly: values.on("readOnly"),
        disabled: values.on("disabled")
      }
    }),
  code: (values) => {
    const size = options({ size: values.text("size") }, { size: "default" })
    const flags = options({ readOnly: values.on("readOnly"), disabled: values.on("disabled") })
    return `// In the model: \`rating: Schema.NullOr(Schema.Number)\`, ${values.text("rating") === "0" ? "null" : values.text("rating")} to start.
RadioGroup(h, {
  props: { value: model.rating === null ? null : String(model.rating), items: ratingItems()${flags === "" ? "" : `, ${flags.slice(2, -2)}`} },
  onEmit: { Picked: ({ value }) => Msg.Rated({ value: Number(value) }) },
  view: (group) =>
    RatingRoot(h, group${size === "" ? "" : `, ${size}`}).attr("aria-label", "Rate this course").children(
      ...ratingItems().map(({ value }) => RatingStar(h, group, { value, rating: model.rating }))
    )
})`
  }
})
