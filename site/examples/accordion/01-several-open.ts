import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Accordion, AccordionItem } from "effect/ui/kit"
import { AccordionContent, AccordionHeader, AccordionItemRoot, AccordionPanel, AccordionRoot, AccordionTrigger } from "#ui/accordion"

export const meta = { title: "Several open at once", about: "With `multiple: true`, opening one item leaves the others open, for sections people compare side by side." }

const sections = [
  { id: "admission", title: "On admission", body: "Check the wristband, allergies and next of kin." },
  { id: "handover", title: "At handover", body: "Read the care plan aloud and agree the next review time." },
  { id: "discharge", title: "Before discharge", body: "Book transport and send the summary to the family doctor." }
] as const

const Message = UiSchema.TaggedEnum({ Toggled: { open: Schema.Array(Schema.String) } })

const Demo = Html.component({
  name: "ExampleAccordionSeveralOpen",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: ["admission", "handover"] }),
  update: { Toggled: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Accordion(h, {
      key: "checklist",
      props: { value: model.open, multiple: true },
      onEmit: { Toggled: ({ value }) => Message.Toggled({ open: value }) },
      view: (accordion) =>
        AccordionRoot(h, accordion, { variant: "separated", class: "max-w-md" }).children(
          sections.map((section, index) =>
            AccordionItem(h, {
              key: section.id,
              props: { value: section.id, index },
              view: (item) =>
                AccordionItemRoot(h, item).children(
                  AccordionHeader(h, item, { level: 4 }).children(AccordionTrigger(h, item).children(section.title)),
                  AccordionPanel(h, item)?.children(AccordionContent(h).children(h.p.children(section.body)))
                )
            })
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "accordion-several-open" })
