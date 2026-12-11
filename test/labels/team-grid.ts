import { TeamGrid, teamGridLabels } from "../../ui/team-grid.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "team-grid",
  english: teamGridLabels,
  view: (h, labels) =>
    TeamGrid(h, {
      label: "Equipa",
      people: [{ name: "Rui Costa", role: "Tutor", bio: "Ensina física.", links: [{ label: "GitHub", href: "#" }] }],
      labels
    })
} satisfies LabelFixture
