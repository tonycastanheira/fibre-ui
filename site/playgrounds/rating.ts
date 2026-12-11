import { RadioGroup } from "effect/ui/kit"
import { RatingRoot, RatingStar, ratingItems, type RatingSize } from "#ui/rating"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<RatingSize> = ["sm", "default", "lg"]
const ratings = ["0", "1", "2", "3", "4", "5"] as const

export default playground({
  name: "rating",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "choice", name: "rating", label: "Rating", options: ratings, initial: "3" },
    { kind: "toggle", name: "readOnly", label: "Read-only", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false }
  ],
  render: (h, values) => {
    const rating = Number(values.text("rating"))
    return RadioGroup(h, {
      key: "rating-playground",
      props: {
        value: rating === 0 ? null : String(rating),
        items: ratingItems(),
        readOnly: values.on("readOnly"),
        disabled: values.on("disabled")
      },
      view: (group) =>
        RatingRoot(h, group, { size: sizes.find((each) => each === values.text("size")) ?? "default" })
          .attr("aria-label", "Rate this course")
          .children(...ratingItems().map(({ value }) => RatingStar(h, group, { value, rating: rating === 0 ? null : rating })))
    })
  },
  code: (values) => {
    const size = options({ size: values.text("size") }, { size: "default" })
    const flags = options({ readOnly: values.on("readOnly"), disabled: values.on("disabled") })
    return `RadioGroup(h, {
  props: { value: model.rating === null ? null : String(model.rating), items: ratingItems()${flags === "" ? "" : `, ${flags.slice(2, -2)}`} },
  onEmit: { Picked: ({ value }) => Msg.Rated({ value: Number(value) }) },
  view: (group) =>
    RatingRoot(h, group${size === "" ? "" : `, ${size}`}).attr("aria-label", "Rate this course").children(
      ...ratingItems().map(({ value }) => RatingStar(h, group, { value, rating: model.rating }))
    )
})`
  }
})
