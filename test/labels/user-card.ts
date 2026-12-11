import { UserCard } from "../../ui/user-card.ts"
import type { LabelFixture } from "./fixture.ts"

// Every word it shows is the caller's.
export default {
  component: "user-card",
  english: {},
  view: (h) =>
    UserCard(h, {
      name: "Rui Costa",
      role: "Tutor",
      facts: [{ label: "Equipa", value: "Física" }],
      actions: h.button.attr("type", "button").children("Mensagem")
    })
} satisfies LabelFixture
