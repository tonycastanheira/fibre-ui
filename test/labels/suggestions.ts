import { Suggestions } from "../../ui/suggestions.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// Every word it shows is the caller's: the list's name and the prompts.
export default {
  component: "suggestions",
  english: {},
  view: (h) =>
    Suggestions(h, {
      label: "Ideias",
      items: [{ value: "Resuma a aula" }, { value: "Faça um teste", label: "Teste" }],
      onPick: () => noop
    })
} satisfies LabelFixture
