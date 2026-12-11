import { Textarea } from "../../ui/textarea.ts"
import type { LabelFixture } from "./fixture.ts"

// A plain `<textarea>`: its name and hint are the caller's.
export default {
  component: "textarea",
  english: {},
  view: (h) => Textarea(h).attrs({ "aria-label": "Resumo", placeholder: "Escreva aqui" })
} satisfies LabelFixture
