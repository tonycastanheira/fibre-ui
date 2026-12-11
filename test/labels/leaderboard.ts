import { Leaderboard, leaderboardLabels } from "../../ui/leaderboard.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "leaderboard",
  english: leaderboardLabels,
  view: (h, labels) =>
    Leaderboard(h, {
      label: "Melhores alunos",
      entries: [
        { id: "a", name: "Ana Lima", value: 12500, detail: "Turma B" },
        { id: "b", name: "Rui Costa", value: 9800 }
      ],
      locale: "pt-BR",
      labels
    })
} satisfies LabelFixture
