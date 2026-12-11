import { Field, Fieldset } from "effect/ui/kit"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetDescription, FieldsetLegend, FieldsetRoot, type FieldsetVariant } from "#ui/fieldset"
import { Input } from "#ui/input"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<FieldsetVariant> = ["default", "card"]

const addressField = (label: string) =>
  `Field(h, {
        key: "${label.toLowerCase()}",
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLabel(h, field).children("${label}"),
            Input(h, {
              element: field.control(h.input),
              props: { value: model.${label.toLowerCase()} },
              onUpdate: ({ value }) => Msg.${label}Typed({ value })
            })
          )
      })`

export default playground({
  name: "fieldset",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "card" },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "toggle", name: "description", label: "Description", initial: true },
    { kind: "text", name: "legend", label: "Legend", initial: "Delivery address" }
  ],
  render: (h, values) => {
    const field = (key: string, label: string, value: string) =>
      Field(h, {
        key: `playground-fieldset-${key}`,
        view: (parts) =>
          FieldRoot(h, parts).children(
            FieldLabel(h, parts).children(label),
            Input(h, { element: parts.control(h.input), props: { value } })
          )
      })
    return h.div.class("w-full max-w-80").children(
      Fieldset(h, {
        key: "playground-fieldset-preview",
        props: { disabled: values.on("disabled") },
        view: (fieldset) =>
          FieldsetRoot(h, fieldset, { variant: variants.find((each) => each === values.text("variant")) ?? "default" })
            .attr("aria-describedby", values.on("description") ? "playground-fieldset-about" : undefined)
            .children(
              h.div.children(
                FieldsetLegend(h, fieldset).children(values.text("legend")),
                values.on("description")
                  ? FieldsetDescription(h).attr("id", "playground-fieldset-about").children("Where the order is sent.")
                  : null
              ),
              field("street", "Street", "12 Harbour Road"),
              field("town", "Town", "Portsmouth")
            )
      })
    )
  },
  code: (values) => {
    const variant = options({ variant: values.text("variant") }, { variant: "default" })
    const described = values.on("description")
    return `Fieldset(h, {${values.on("disabled") ? "\n  props: { disabled: true }," : ""}
  view: (fieldset) =>
    FieldsetRoot(h, fieldset${variant === "" ? "" : `, ${variant}`})${described ? ".attr(\"aria-describedby\", \"address-about\")" : ""}.children(
      h.div.children(
        FieldsetLegend(h, fieldset).children(${JSON.stringify(values.text("legend"))})${
      described ? ",\n        FieldsetDescription(h).attr(\"id\", \"address-about\").children(\"Where the order is sent.\")" : ""
    }
      ),
      ${["Street", "Town"].map(addressField).join(",\n      ")}
    )
})`
  }
})
