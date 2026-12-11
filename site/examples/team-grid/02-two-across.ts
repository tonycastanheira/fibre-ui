import type { Html } from "effect/ui/html"
import { TeamGrid } from "#ui/team-grid"

export const meta = { title: "A small team", about: "Two people read better two across: set the columns with `class`." }

export default <Msg>(h: Html.H<Msg>) =>
  TeamGrid(h, {
    label: "Founders",
    headingLevel: 4,
    class: "w-full max-w-lg lg:grid-cols-2",
    people: [
      { name: "Amara", role: "Product" },
      { name: "Luis", role: "Engineering" }
    ]
  })
