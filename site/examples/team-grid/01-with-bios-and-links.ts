import type { Html } from "effect/ui/html"
import { TeamGrid } from "#ui/team-grid"

export const meta = { title: "With bios and links", about: "`bio` adds a line about each person; each link is named for whose it is, such as \"Priya on LinkedIn\"." }

export default <Msg>(h: Html.H<Msg>) =>
  TeamGrid(h, {
    label: "Clinical advisers",
    headingLevel: 4,
    class: "w-full lg:grid-cols-3",
    people: [
      { name: "Priya", role: "Ward manager", bio: "Twelve years running surgical wards.", links: [{ label: "LinkedIn", href: "#priya" }] },
      { name: "Daniel", role: "Nurse educator", bio: "Teaches new starters how the rota works.", links: [{ label: "LinkedIn", href: "#daniel" }, { label: "Blog", href: "#daniel-blog" }] },
      { name: "Mei", role: "Pharmacist", bio: "Checks every medication change we ship." }
    ]
  })
