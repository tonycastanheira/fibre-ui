import { Accordion, AccordionItem } from "effect/ui/kit"
import {
  AccordionContent,
  AccordionHeader,
  AccordionItemRoot,
  AccordionPanel,
  AccordionRoot,
  AccordionTrigger
} from "../../ui/accordion.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The accordion has no text of its own: the questions and answers are the caller's.
export default {
  component: "accordion",
  english: {},
  view: (h) =>
    Accordion(h, {
      key: "fixture",
      props: { value: ["one"] },
      onEmit: { Toggled: () => noop },
      view: (accordion) =>
        AccordionRoot(h, accordion).children(
          AccordionItem(h, {
            key: "one",
            props: { value: "one", index: 0 },
            view: (item) =>
              AccordionItemRoot(h, item).children(
                AccordionHeader(h, item).children(AccordionTrigger(h, item).children("Pergunta")),
                AccordionPanel(h, item)?.children(AccordionContent(h).children("Resposta"))
              )
          })
        )
    })
} satisfies LabelFixture
