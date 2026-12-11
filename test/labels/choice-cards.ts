import { ChoiceCards } from "../../ui/choice-cards.ts"
import { type LabelFixture, noop } from "./fixture.ts"

/** No text of its own: every card's words are the caller's. */
export default {
  component: "choice-cards",
  english: {},
  view: (h) =>
    ChoiceCards(h, {
      label: "Plano",
      value: "a",
      items: [{ value: "a", title: "Básico", description: "Para uma pessoa" }, { value: "b", title: "Equipa", meta: "€8" }],
      onPick: () => noop
    })
} satisfies LabelFixture
