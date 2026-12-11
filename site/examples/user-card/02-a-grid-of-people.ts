import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { UserCard } from "#ui/user-card"

export const meta = { title: "A grid of people", about: "Cards side by side, each headed by the name at `headingLevel`, so a screen reader can move from person to person." }

const people = [
  { name: "Ana", role: "Ward manager", ext: "2210" },
  { name: "Rui", role: "Staff nurse", ext: "2214" },
  { name: "Lea", role: "Physiotherapist", ext: "2251" }
]

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-2xl gap-3 sm:grid-cols-3").children(
    ...people.map((person) =>
      UserCard(h, {
        headingLevel: 4,
        name: person.name,
        role: person.role,
        facts: [{ label: "Extension", value: person.ext }],
        actions: h.a.class(buttonVariants({ variant: "outline", size: "sm" })).attrs({ href: `#${person.name.toLowerCase()}`, "aria-label": `Message ${person.name}` }).children("Message")
      })
    )
  )
