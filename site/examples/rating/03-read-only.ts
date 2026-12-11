import type { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"
import { RatingLabel, RatingRoot, RatingStar, ratingItems } from "#ui/rating"

export const meta = { title: "Read-only", about: "Someone's own earlier rating, shown back to them: `readOnly` keeps it focusable and readable but ignores presses and hover." }

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex items-center").children(
    RadioGroup(h, {
      props: { value: "4", items: ratingItems(), readOnly: true },
      view: (group) =>
        RatingRoot(h, group, { size: "sm" }).attr("aria-label", "Your rating").children(
          ...ratingItems().map(({ value }) => RatingStar(h, group, { value, rating: 4 }))
        )
    }),
    RatingLabel(h).children("You rated this on 3 March")
  )
