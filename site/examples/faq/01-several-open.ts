import type { Html } from "effect/ui/html"
import { Faq } from "#ui/faq"

export const meta = { title: "Several open at once", about: "Without `exclusive`, each question opens on its own. `headingLevel` fits the questions under your page's headings." }

export default <Msg>(h: Html.H<Msg>) =>
  Faq(h, {
    headingLevel: 4,
    class: "w-full max-w-lg",
    items: [
      { id: "faq-example-trial", question: "How long is the trial?", answer: "30 days, with every feature. No card needed." },
      { id: "faq-example-wards", question: "Is there a limit on wards?", answer: "No. You pay for the people who sign in, not for wards." },
      { id: "faq-example-export", question: "Can I export the rotas?", answer: "Yes, as CSV or PDF, from any rota's menu." }
    ]
  })
