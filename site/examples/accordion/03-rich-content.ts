import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Accordion, AccordionItem } from "effect/ui/kit"
import { AccordionContent, AccordionHeader, AccordionItemRoot, AccordionPanel, AccordionRoot, AccordionTrigger } from "#ui/accordion"
import { buttonVariants } from "#ui/button"

export const meta = { title: "Lists and actions in a panel", about: "`AccordionContent` holds any content: here a list and a link. Keep controls in the panel, never in the trigger." }

const Message = UiSchema.TaggedEnum({ Toggled: { open: Schema.Array(Schema.String) } })

const Demo = Html.component({
  name: "ExampleAccordionRichContent",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: ["export"] }),
  update: { Toggled: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Accordion(h, {
      key: "help",
      props: { value: model.open },
      onEmit: { Toggled: ({ value }) => Message.Toggled({ open: value }) },
      view: (accordion) =>
        AccordionRoot(h, accordion, { variant: "card", class: "max-w-md" }).children(
          AccordionItem(h, {
            key: "export",
            props: { value: "export", index: 0 },
            view: (item) =>
              AccordionItemRoot(h, item).children(
                AccordionHeader(h, item, { level: 4 }).children(AccordionTrigger(h, item).children("How do I export my data?")),
                AccordionPanel(h, item)?.children(
                  AccordionContent(h).children(
                    h.ol.class("m-0 grid gap-1 ps-4").children(
                      h.li.children("Open Settings, then Data."),
                      h.li.children("Pick the projects to include."),
                      h.li.children("We email you a link when the file is ready.")
                    ),
                    h.a.attr("href", "#settings-data").class(buttonVariants({ variant: "outline", size: "sm", class: "justify-self-start" }))
                      .children("Go to data settings")
                  )
                )
              )
          })
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "accordion-rich-content" })
