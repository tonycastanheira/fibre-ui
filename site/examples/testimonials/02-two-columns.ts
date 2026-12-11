import type { Html } from "effect/ui/html"
import { Testimonials } from "#ui/testimonials"

export const meta = { title: "Two columns", about: "Quotes of different lengths settle into columns. Set the count with `class`." }

export default <Msg>(h: Html.H<Msg>) =>
  Testimonials(h, {
    label: "What practice teams say",
    class: "w-full lg:columns-2",
    items: [
      { quote: "Invoices go out the day the appointment ends.", name: "Sam", role: "Practice manager" },
      { quote: "We used to chase payments by phone every Friday. The reminders do that now, politely, and most people pay within the week.", name: "Joana", role: "Finance lead" },
      { quote: "Setting it up took an afternoon.", name: "Theo", role: "Office manager" }
    ]
  })
