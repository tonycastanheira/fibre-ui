import type { Html } from "effect/ui/html"
import { LogoCloud } from "#ui/logo-cloud"

export const meta = { title: "Linking to case studies", about: "With `href`, each logo is a link named by the company, such as to its case study." }

export default <Msg>(h: Html.H<Msg>) =>
  LogoCloud(h, {
    label: "Read how they use it",
    logos: [
      { name: "Elm Street Surgery", href: "#case-elm-street" },
      { name: "Bayview Hospice", href: "#case-bayview" },
      { name: "Meadow Lane Practice", href: "#case-meadow-lane" }
    ]
  })
