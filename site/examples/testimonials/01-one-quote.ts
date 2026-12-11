import type { Html } from "effect/ui/html"
import { Testimonials } from "#ui/testimonials"

export const meta = { title: "One quote", about: "A single quote, in one column with `class`, beside a feature it speaks for." }

export default <Msg>(h: Html.H<Msg>) =>
  Testimonials(h, {
    label: "What a ward manager says",
    class: "w-full max-w-md md:columns-1 lg:columns-1",
    items: [{ quote: "Our weekend gaps are filled by Thursday now, not on Saturday morning.", name: "Priya", role: "Ward manager, Riverside Clinic" }]
  })
