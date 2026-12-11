import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Several fields that belong together under one name, such as a company and a VAT number under \"Billing details\".",
    "Turning a whole group of fields off at once, such as while a section is locked or saving.",
    "Splitting a long form into named parts that a screen reader announces as you enter each one."
  ],
  whenNotToUse: [
    { text: "One value picked from a set of radios.", instead: "radio-group" },
    { text: "Several checkboxes for one question.", instead: "checkbox-group" },
    { text: "A single field with its label, hint and error.", instead: "field" },
    { text: "A settings page split into sections, each with its own heading and Save.", instead: "settings-section" }
  ],
  usage: `
import { Field, Fieldset } from "effect/ui/kit"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetLegend, FieldsetRoot } from "#ui/fieldset"
import { Input } from "#ui/input"

// In the model: \`locked: Schema.Boolean\` and \`company: Schema.String\`.
// In the messages: \`TypedCompany: { value: Schema.String }\`.
Fieldset(h, {
  props: { disabled: model.locked },
  view: (fieldset) =>
    FieldsetRoot(h, fieldset, { variant: "card" }).children(
      FieldsetLegend(h, fieldset).children("Billing details"),
      Field(h, {
        key: "company",
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLabel(h, field).children("Company"),
            Input(h, {
              element: field.control(h.input),
              props: { value: model.company },
              onUpdate: ({ value }) => Msg.TypedCompany({ value })
            })
          )
      })
      // …more fields
    )
})`,
  keyboard: [],
  accessibility: [
    "It's a native `<fieldset>`, named by its legend through `aria-labelledby`. A screen reader says \"Billing details, group\" as focus enters the first field inside.",
    "It takes no keys of its own. Each field inside keeps its own keyboard, and Tab moves through them in order.",
    "The legend is a `<div>`, not a `<legend>`, so it can sit anywhere in the layout. Always draw `FieldsetLegend`: the root points at its id, and without it the group has no name.",
    "With `disabled`, the browser disables every control inside, so none takes focus or is submitted, and each `Field` inside is disabled too. The legend fades to half strength, so say why the group is locked in nearby text.",
    "A `FieldsetDescription` isn't linked for you. Give it an `id` and chain the same id as `aria-describedby` on `FieldsetRoot`, so it is read with the group's name.",
    "`card` draws a border around the group as well as a background, so its edge doesn't depend on colour."
  ],
  motion: "Nothing moves.",
  responsive: "It's a single column with 16px between fields, as wide as its container. `card` adds 20px of padding all round, which is a lot on a narrow phone: use the default variant there. The fields inside set their own sizes for touch.",
  aiNotes: [
    "`FieldsetRoot` and `FieldsetLegend` take the kit's `fieldset` parts second, from the `view` closure of the kit's `Fieldset`. `FieldsetDescription` doesn't.",
    "Disable the group with the kit's `disabled` prop, not by disabling each field.",
    "Use `Field` for each control inside, so it reads the fieldset's disabled state. A control drawn with no `Field` needs `disabled: fieldset.disabled` passed to it.",
    "Don't use a fieldset for one radio group or checkbox group: draw that as a single `Field` with `field.group` and `field.legend`.",
    "Keep the legend to plain text. It is the group's name, read as focus enters the group."
  ],
  related: ["field", "form", "settings-section", "radio-group"],
  options: {
    FieldsetRoot: {
      variant: "`default` has no border or padding; `card` draws a rounded border and the card background, with 20px of padding. `default` when left out."
    }
  }
} satisfies Doc
