import { Faq } from "../../ui/faq.ts"
import type { LabelFixture } from "./fixture.ts"

// No text of its own: every word comes from the caller.
export default {
  component: "faq",
  english: {},
  view: (h) =>
    Faq(h, {
      items: [
        { id: "faq-a", question: "Posso cancelar?", answer: "Sim, a qualquer momento." },
        { id: "faq-b", question: "Há um teste grátis?", answer: "Catorze dias." }
      ],
      open: "faq-a",
      exclusive: true
    })
} satisfies LabelFixture
