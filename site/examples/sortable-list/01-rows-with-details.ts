import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { SortableList } from "#ui/sortable-list"

export const meta = { title: "Rows with details", about: "`row` draws each row's content; `label` still names its handle and is what a screen reader hears as it moves." }

const Step = Schema.Struct({ id: Schema.String, label: Schema.String, minutes: Schema.Number })

const Message = UiSchema.TaggedEnum({ Reordered: { from: Schema.Number, to: Schema.Number } })

const Demo = Html.component({ name: "ExampleSortableListDetails", model: Schema.Struct({ steps: Schema.Array(Step) }), message: Message }).make({
  init: () => ({
    steps: [
      { id: "triage", label: "Triage", minutes: 5 },
      { id: "bloods", label: "Blood tests", minutes: 20 },
      { id: "scan", label: "Scan", minutes: 45 },
      { id: "review", label: "Consultant review", minutes: 15 }
    ]
  }),
  update: {
    Reordered: ($, { from, to }) => {
      const steps = [...$.model.steps]
      steps.splice(to, 0, ...steps.splice(from, 1))
      return { steps }
    }
  },
  view: (h, model) =>
    SortableList(h, {
      key: "sortable-list-details",
      label: "Pathway steps",
      class: "w-full max-w-sm",
      rows: model.steps,
      row: (id) => {
        const step = model.steps.find((each) => each.id === id)
        return h.span.class("flex justify-between gap-3").children(
          h.span.children(step?.label ?? id),
          h.span.class("text-muted-foreground tabular-nums").children(`${step?.minutes ?? 0} min`)
        )
      },
      onReorder: (move) => Message.Reordered(move)
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "sortable-list-details" })
