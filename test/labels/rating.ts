import { RadioGroup } from "effect/ui/kit"
import { RatingDisplay, ratingItems, ratingLabels, RatingRoot, RatingStar } from "../../ui/rating.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "rating",
  english: ratingLabels,
  view: (h, labels) =>
    h.div.children(
      RadioGroup(h, {
        props: { value: "2", items: ratingItems() },
        onEmit: { Picked: () => noop },
        view: (group) =>
          RatingRoot(h, group).attr("aria-label", "Lorem").children(
            ...ratingItems().map(({ value }) => RatingStar(h, group, { value, rating: 2, labels }))
          )
      }),
      RatingDisplay(h, { value: 4.5, labels })
    )
} satisfies LabelFixture
