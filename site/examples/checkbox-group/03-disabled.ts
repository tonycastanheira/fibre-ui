import type { Html } from "effect/ui/html"
import { Checkbox, CheckboxGroup } from "effect/ui/kit"
import { CheckboxIndicator, CheckboxRoot } from "#ui/checkbox"
import { CheckboxGroupItem, CheckboxGroupLegend, CheckboxGroupRoot } from "#ui/checkbox-group"

export const meta = { title: "Disabled", about: "`disabled` on the group turns off every checkbox in it, and the form leaves its values out." }

const exports = ["PDF", "Spreadsheet", "Calendar file"]

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid gap-2.5").children(
    CheckboxGroupLegend(h).attr("id", "checkbox-group-disabled-legend").children("Export formats (on paid plans)"),
    CheckboxGroup(h, {
      props: { value: ["PDF"], disabled: true },
      view: (group) =>
        CheckboxGroupRoot(h, group).attr("aria-labelledby", "checkbox-group-disabled-legend").children(
          ...exports.map((format) =>
            CheckboxGroupItem(h).children(
              Checkbox(h, { key: `checkbox-group-disabled-${format}`, props: { value: format }, view: (checkbox) => CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)) }),
              format
            )
          )
        )
    })
  )
