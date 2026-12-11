import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Accordion, AccordionItem } from "effect/ui/kit"
import { AccordionContent, AccordionHeader, AccordionItemRoot, AccordionPanel, AccordionRoot, AccordionTrigger } from "#ui/accordion"

export const meta = { title: "A disabled item", about: "`disabled` on one `AccordionItem` dims it and takes it out of the Tab order. Say why in its title." }

const plans = [
  { id: "starter", title: "Starter", body: "Up to 5 projects and 2 GB of storage.", disabled: false },
  { id: "team", title: "Team", body: "Unlimited projects, shared themes and 50 GB.", disabled: false },
  { id: "enterprise", title: "Enterprise (ask your admin)", body: "Single sign-on and audit logs.", disabled: true }
] as const

const Message = UiSchema.TaggedEnum({ Toggled: { open: Schema.Array(Schema.String) } })

const Demo = Html.component({
  name: "ExampleAccordionDisabledItem",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: [] }),
  update: { Toggled: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Accordion(h, {
      key: "plans",
      props: { value: model.open },
      onEmit: { Toggled: ({ value }) => Message.Toggled({ open: value }) },
      view: (accordion) =>
        AccordionRoot(h, accordion, { class: "max-w-md" }).children(
          plans.map((plan, index) =>
            AccordionItem(h, {
              key: plan.id,
              props: { value: plan.id, index, disabled: plan.disabled },
              view: (item) =>
                AccordionItemRoot(h, item).children(
                  AccordionHeader(h, item, { level: 4 }).children(AccordionTrigger(h, item).children(plan.title)),
                  AccordionPanel(h, item)?.children(AccordionContent(h).children(h.p.children(plan.body)))
                )
            })
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "accordion-disabled-item" })
