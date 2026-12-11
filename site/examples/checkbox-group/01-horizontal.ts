import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox, CheckboxGroup } from "effect/ui/kit"
import { CheckboxIndicator, CheckboxRoot } from "#ui/checkbox"
import { CheckboxGroupItem, CheckboxGroupLegend, CheckboxGroupRoot } from "#ui/checkbox-group"

export const meta = { title: "In a row", about: "`orientation: \"horizontal\"` lays short options side by side and wraps them on a narrow screen." }

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

const Message = UiSchema.TaggedEnum({ Updated: { value: Schema.Array(Schema.String) } })

const Demo = Html.component({ name: "ExampleCheckboxGroupRow", model: Schema.Struct({ days: Schema.Array(Schema.String) }), message: Message }).make({
  init: () => ({ days: ["Mon", "Wed", "Fri"] }),
  update: { Updated: (_, { value }) => ({ days: value }) },
  view: (h, model) =>
    h.div.class("grid gap-2.5").children(
      CheckboxGroupLegend(h).attr("id", "checkbox-group-row-legend").children("Clinic days"),
      CheckboxGroup(h, {
        props: { value: model.days, name: "clinic-days" },
        onEmit: { Updated: ({ value }) => Message.Updated({ value }) },
        view: (group) =>
          CheckboxGroupRoot(h, group, { orientation: "horizontal" }).attr("aria-labelledby", "checkbox-group-row-legend").children(
            ...days.map((day) =>
              CheckboxGroupItem(h).children(
                Checkbox(h, { key: `checkbox-group-row-${day}`, props: { value: day }, view: (checkbox) => CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)) }),
                day
              )
            )
          )
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "checkbox-group-row" })
