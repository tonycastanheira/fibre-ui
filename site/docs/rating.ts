import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Asking people to score something on a short scale, such as rating an article from one to five stars.",
    "Showing an average score, including halves and other fractions, such as 4.5 out of 5 from 128 reviews.",
    "Feedback forms where stars are the familiar way to answer."
  ],
  whenNotToUse: [
    { text: "Choices that aren't a scale, or whose labels matter more than their order.", instead: "radio-group" },
    { text: "A score on a long or continuous range, such as 0 to 100.", instead: "slider" },
    { text: "Showing how far a value is through a known range, such as storage used.", instead: "meter" },
    { text: "A simple yes or no, such as \"Was this helpful?\".", instead: "toggle-group" }
  ],
  usage: `
import { RadioGroup } from "effect/ui/kit"
import { RatingDisplay, RatingLabel, RatingRoot, RatingStar, ratingItems } from "#ui/rating"

// In the model: \`rating: Schema.NullOr(Schema.Number)\`.
// In the messages: \`Rated: { value: Schema.String }\`; store \`Number(value)\`.
h.div.children(
  h.div.attr("id", "rate-label").children("Rate this article"),
  RadioGroup(h, {
    key: "article-rating",
    props: { value: model.rating === null ? null : String(model.rating), items: ratingItems(), name: "rating" },
    onEmit: { Picked: ({ value }) => Msg.Rated({ value }) },
    view: (group) =>
      RatingRoot(h, group).attr("aria-labelledby", "rate-label").children(
        ratingItems().map(({ value }) => RatingStar(h, group, { value, rating: model.rating }))
      )
  })
)

// Read-only, with a fractional value:
h.div.children(RatingDisplay(h, { value: 4.5 }), RatingLabel(h).children("4.5 from 128 reviews"))`,
  keyboard: [
    { keys: ["Tab"], action: "Moves focus to the group's one Tab stop, the picked star when there is one, then out of the group. The other stars are not Tab stops." },
    { keys: ["ArrowRight"], action: "Moves to the next star and picks it, wrapping to the first. `ArrowDown` does the same." },
    { keys: ["ArrowLeft"], action: "Moves to the previous star and picks it, wrapping to the last. `ArrowUp` does the same." },
    { keys: ["Space"], action: "Picks the focused star. `Enter` does nothing." }
  ],
  accessibility: [
    "The stars are the kit's radio group: the root has `role=\"radiogroup\"` and each star is a `radio` button named \"1 star\", \"2 stars\" and so on. A screen reader says \"Rate this article, radio group, 4 stars, radio button, checked, 4 of 5\".",
    "Name the group with `aria-labelledby` pointing at visible text, as in the example, or an `aria-label`. `RatingRoot` doesn't name it.",
    "Pass `label` to `RatingStar` for other words, such as \"Excellent\". The star icons are `aria-hidden`.",
    "The rating is shown by filled stars in the brand colour against faint grey ones. Add a `RatingLabel` with the score or a word for it, so the value doesn't rely on colour alone. If it repeats what a screen reader already hears, give it `aria-hidden`.",
    "`RatingDisplay` is an image named \"4.5 out of 5\", so a screen reader hears one phrase instead of five stars. It isn't focusable.",
    "Read-only and disabled groups don't preview on hover. A read-only group still moves focus with the arrow keys but picks nothing.",
    "In a right-to-left layout, `ArrowLeft` and `ArrowRight` swap, so they follow the reading direction."
  ],
  motion: "Stars change colour over 150ms as the pointer moves over them, previewing the rating, and a star shrinks to 90% while pressed. With `prefers-reduced-motion: reduce`, Fibre UI's base styles cut both to near zero.",
  responsive: "The stars sit in one row and don't wrap. Each star's target is 24px square by default, 20px at `size: \"sm\"` and 32px at `\"lg\"`; on touch screens, use `lg`. Hover previews don't happen on touch, so the stars change only when tapped.",
  aiNotes: [
    "Use the kit's `RadioGroup` with `items: ratingItems(max)`, and draw one `RatingStar` for each item, with the same `max`.",
    "Values are strings, `\"1\"` to `\"5\"`. Pass `value` as a string or `null`, and convert the picked `value` with `Number(value)` before storing it.",
    "Pass the stored number as each star's `rating` so the stars up to it are filled. Forgetting it leaves every star empty.",
    "Name the group with `aria-labelledby` or `aria-label`.",
    "Use `RatingDisplay` for a score people can't change, never a disabled radio group."
  ],
  related: ["radio-group", "slider", "meter", "toggle-group"],
  options: {
    RatingRoot: {
      size: "The size of every star in the group: `sm` (16px), `default` (20px) or `lg` (28px). `default` when left out."
    },
    RatingStar: {
      value: "The star's value, from `ratingItems`: `\"1\"` up to the maximum.",
      rating: "The group's current rating as a number, or `null` for none. Stars up to it are filled.",
      label: "The star's accessible name. \"1 star\", \"2 stars\" and so on when left out."
    },
    RatingDisplay: {
      value: "The score to show. It can be fractional: each star fills to its share.",
      max: "How many stars to draw. 5 when left out.",
      size: "The size of the stars: `sm` (16px), `default` (20px) or `lg` (28px). `default` when left out."
    }
  }
} satisfies Doc
