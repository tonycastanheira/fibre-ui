import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { DateRangePicker } from "#ui/date-range-picker"
import { playground } from "../playground.ts"

const locales = ["en-GB", "en-US", "pt-BR"] as const

const Message = UiSchema.TaggedEnum({ Changed: { start: Schema.Date, end: Schema.Date } })

// The applied range lives here, as it would in an app.
const Preview = Html.component({
  name: "PlaygroundDateRangePicker",
  props: Schema.Struct({ label: Schema.String, locale: Schema.String, presets: Schema.Boolean, pastOnly: Schema.Boolean }),
  model: Schema.Struct({ range: Schema.NullOr(Schema.Struct({ start: Schema.Date, end: Schema.Date })) }),
  message: Message
}).make({
  init: () => ({ range: null }),
  update: { Changed: (_, { end, start }) => ({ range: { start, end } }) },
  view: (h, model) =>
    DateRangePicker(h, {
      id: "playground-date-range-picker",
      label: h.props.label,
      ...(model.range === null ? {} : { value: model.range }),
      onChange: ({ end, start }) => Message.Changed({ start, end }),
      locale: h.props.locale,
      ...(h.props.presets ? {} : { presets: [] }),
      ...(h.props.pastOnly ? { max: new Date() } : {})
    })
})

export default playground({
  name: "date-range-picker",
  controls: [
    { kind: "text", name: "label", label: "Label", initial: "Assigned between" },
    { kind: "choice", name: "locale", label: "Locale", options: locales, initial: "en-GB" },
    { kind: "toggle", name: "presets", label: "Presets", initial: true },
    { kind: "toggle", name: "pastOnly", label: "Up to today", initial: false }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-date-range-picker-preview",
      props: {
        label: values.text("label"),
        locale: values.text("locale"),
        presets: values.on("presets"),
        pastOnly: values.on("pastOnly")
      }
    }),
  code: (values) => {
    const extra = [
      `  locale: ${JSON.stringify(values.text("locale"))}`,
      ...(values.on("presets") ? [] : ["  presets: []"]),
      ...(values.on("pastOnly") ? ["  max: new Date()"] : [])
    ]
    return `DateRangePicker(h, {
  id: "assigned",
  label: ${JSON.stringify(values.text("label"))},
  ...(model.range === null ? {} : { value: model.range }),
  onChange: ({ start, end }) => Msg.Changed({ start, end }),
${extra.join(",\n")}
})`
  }
})
