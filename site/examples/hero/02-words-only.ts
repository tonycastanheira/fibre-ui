import type { Html } from "effect/ui/html"
import { Hero } from "#ui/hero"

export const meta = { title: "Words only", about: "Only `title` is needed. For a page that explains itself, a heading and a sentence are enough." }

export default <Msg>(h: Html.H<Msg>) =>
  Hero(h, {
    level: 2,
    class: "py-8 sm:py-10",
    title: "Pricing that grows with your team",
    description: "Pay for the people who use it, not for the wards they work on."
  })
