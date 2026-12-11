import type { Html } from "effect/ui/html"
import { RatingDisplay, RatingLabel } from "#ui/rating"

export const meta = { title: "Average scores", about: "`RatingDisplay` shows a score nobody can change, filling stars to a fraction. One image, named \"4.3 out of 5\"." }

const scores = [
  { size: "sm", value: 4.3, reviews: 212 },
  { size: "default", value: 3.7, reviews: 48 },
  { size: "lg", value: 2.5, reviews: 9 }
] as const

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid gap-3").children(
    ...scores.map((score) =>
      h.div.key(score.size).class("flex items-center").children(
        RatingDisplay(h, { value: score.value, size: score.size }),
        RatingLabel(h).children(`${score.value} from ${score.reviews} reviews`)
      )
    )
  )
