import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Accordion, AccordionItem } from "effect/ui/kit"
import {
  AccordionContent,
  AccordionHeader,
  AccordionItemRoot,
  AccordionPanel,
  AccordionRoot,
  AccordionTrigger,
  type AccordionVariant
} from "#ui/accordion"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<AccordionVariant> = ["default", "card", "separated"]

const entries = [
  { id: "visiting", title: "Visiting hours", body: "Every day from 10:00 to 20:00. Two visitors at a bed at a time." },
  { id: "parking", title: "Parking", body: "The multi-storey car park is next to the main entrance. The first 30 minutes are free." },
  { id: "belongings", title: "What to bring", body: "Your medicines in their boxes, nightwear, and a charger for your phone." }
] as const

const Message = UiSchema.TaggedEnum({ Toggled: { open: Schema.Array(Schema.String) } })

const Preview = Html.component({
  name: "PlaygroundAccordionPreview",
  props: Schema.Struct({
    variant: Schema.Literals(["default", "card", "separated"]),
    multiple: Schema.Boolean,
    disabled: Schema.Boolean
  }),
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: ["visiting"] }),
  update: { Toggled: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Accordion(h, {
      key: "playground-accordion",
      props: { value: model.open, multiple: h.props.multiple, disabled: h.props.disabled },
      onEmit: { Toggled: ({ value }) => Message.Toggled({ open: value }) },
      view: (accordion) =>
        AccordionRoot(h, accordion, { variant: h.props.variant, class: "w-sm max-w-full" }).children(
          entries.map((entry, index) =>
            AccordionItem(h, {
              key: `playground-accordion-${entry.id}`,
              props: { value: entry.id, index },
              view: (item) =>
                AccordionItemRoot(h, item).children(
                  AccordionHeader(h, item, { level: 3 }).children(AccordionTrigger(h, item).children(entry.title)),
                  AccordionPanel(h, item)?.children(AccordionContent(h).children(h.p.children(entry.body)))
                )
            })
          )
        )
    })
})

export default playground({
  name: "accordion",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "card" },
    { kind: "toggle", name: "multiple", label: "Several open", initial: false },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-accordion-preview",
      props: {
        variant: variants.find((each) => each === values.text("variant")) ?? "default",
        multiple: values.on("multiple"),
        disabled: values.on("disabled")
      }
    }),
  code: (values) => {
    const props = options({ value: "__open__", multiple: values.on("multiple"), disabled: values.on("disabled") })
      .replace(`"__open__"`, "model.open")
    const root = options({ variant: values.text("variant") }, { variant: "default" })
    return `Accordion(h, {
  key: "visitor-info",
  props: ${props},
  onEmit: { Toggled: ({ value }) => Msg.Toggled({ open: value }) },
  view: (accordion) =>
    AccordionRoot(h, accordion${root === "" ? "" : `, ${root}`}).children(
      entries.map((entry, index) =>
        AccordionItem(h, {
          key: entry.id,
          props: { value: entry.id, index },
          view: (item) =>
            AccordionItemRoot(h, item).children(
              AccordionHeader(h, item).children(AccordionTrigger(h, item).children(entry.title)),
              AccordionPanel(h, item)?.children(AccordionContent(h).children(h.p.children(entry.body)))
            )
        })
      )
    )
})`
  }
})
