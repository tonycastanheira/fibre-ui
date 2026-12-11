import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox, CheckboxGroup } from "effect/ui/kit"
import { CheckboxGroupChip, CheckboxGroupRoot } from "#ui/checkbox-group"

export const meta = { title: "Filter chips", about: "`CheckboxGroupChip` draws each option as a pill, for filters above a list. A ticked chip shows a tick as well as colour." }

const statuses = ["Open", "In review", "Blocked", "Done"]

const Message = UiSchema.TaggedEnum({ Updated: { value: Schema.Array(Schema.String) } })

const Demo = Html.component({ name: "ExampleCheckboxGroupChips", model: Schema.Struct({ statuses: Schema.Array(Schema.String) }), message: Message }).make({
  init: () => ({ statuses: ["Open", "In review"] }),
  update: { Updated: (_, { value }) => ({ statuses: value }) },
  view: (h, model) =>
    CheckboxGroup(h, {
      props: { value: model.statuses },
      onEmit: { Updated: ({ value }) => Message.Updated({ value }) },
      view: (group) =>
        CheckboxGroupRoot(h, group, { orientation: "horizontal", class: "gap-x-2" }).attr("aria-label", "Filter by status").children(
          ...statuses.map((status) =>
            Checkbox(h, { key: `checkbox-group-chips-${status}`, props: { value: status }, view: (checkbox) => CheckboxGroupChip(h, checkbox).children(status) })
          )
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "checkbox-group-chips" })
