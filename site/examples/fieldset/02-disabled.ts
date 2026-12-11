import type { Html } from "effect/ui/html"
import { Field, Fieldset } from "effect/ui/kit"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetDescription, FieldsetLegend, FieldsetRoot } from "#ui/fieldset"
import { Input } from "#ui/input"

export const meta = { title: "Disabled", about: "`disabled: true` on the fieldset disables every field inside it at once, and fades the legend." }

export default <Msg>(h: Html.H<Msg>) =>
  Fieldset(h, {
    key: "fieldset-disabled",
    props: { disabled: true },
    view: (fieldset) =>
      FieldsetRoot(h, fieldset, { variant: "card", class: "max-w-sm" }).attr("aria-describedby", "fieldset-disabled-about").children(
        h.div.children(
          FieldsetLegend(h, fieldset).children("Payment details"),
          FieldsetDescription(h).attr("id", "fieldset-disabled-about").children("Locked while the invoice is being paid.")
        ),
        ["Account name", "Reference"].map((label, index) =>
          Field(h, {
            key: `fieldset-disabled-${index}`,
            view: (field) =>
              FieldRoot(h, field).children(
                FieldLabel(h, field).children(label),
                Input(h, { element: field.control(h.input), props: { value: index === 0 ? "North Clinic Ltd" : "INV-0042" } })
              )
          })
        )
      )
  })
