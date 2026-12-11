import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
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

const Message = UiSchema.TaggedEnum({ Typed: { name: Schema.Literals(["street", "town"]), value: Schema.String } })

// The preview keeps its own address, so typing in it works as the code says.
const Demo = Html.component({
  name: "PlaygroundFieldset",
  props: Schema.Struct({
    variant: Schema.Literals(["default", "card"]),
    disabled: Schema.Boolean,
    description: Schema.Boolean,
    legend: Schema.String
  }),
  model: Schema.Struct({ street: Schema.String, town: Schema.String }),
  message: Message
}).make({
  init: () => ({ street: "12 Harbour Road", town: "Portsmouth" }),
  update: { Typed: ($, { name, value }) => $.evolve({ [name]: value }) },
  view: (h, model) => {
    const field = (name: "street" | "town", label: string) =>
      Field(h, {
        key: `playground-fieldset-${name}`,
        view: (parts) =>
          FieldRoot(h, parts).children(
            FieldLabel(h, parts).children(label),
            Input(h, { element: parts.control(h.input), props: { value: model[name] }, onUpdate: ({ value }) => Message.Typed({ name, value }) })
          )
      })
    return h.div.class("w-full max-w-80").children(
      Fieldset(h, {
        props: { disabled: h.props.disabled },
        view: (fieldset) =>
          FieldsetRoot(h, fieldset, { variant: h.props.variant })
            .attr("aria-describedby", h.props.description ? "playground-fieldset-about" : undefined)
            .children(
              h.div.children(
                FieldsetLegend(h, fieldset).children(h.props.legend),
                h.props.description
                  ? FieldsetDescription(h).attr("id", "playground-fieldset-about").children("Where the order is sent.")
                  : null
              ),
              field("street", "Street"),
              field("town", "Town")
            )
      })
    )
  }
})

export default playground({
  name: "fieldset",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "card" },
    { kind: "toggle", name: "disabled", label: "Disabled", initial: false },
    { kind: "toggle", name: "description", label: "Description", initial: true },
    { kind: "text", name: "legend", label: "Legend", initial: "Delivery address" }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "playground-fieldset-preview",
      props: {
        variant: variants.find((each) => each === values.text("variant")) ?? "default",
        disabled: values.on("disabled"),
        description: values.on("description"),
        legend: values.text("legend")
      }
    }),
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
