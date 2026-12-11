import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"
import { RadioGroupIndicator, RadioGroupLabel, RadioGroupLegend, RadioGroupRadio, RadioGroupRoot } from "#ui/radio-group"

export const meta = { title: "With a description for each option", about: "A muted second line under each label, inside the same `<label>`, so a press anywhere on it picks the option." }

const backups = [
  { value: "daily", label: "Daily", note: "Kept for 30 days." },
  { value: "weekly", label: "Weekly", note: "Kept for 12 weeks." },
  { value: "monthly", label: "Monthly", note: "Kept for a year. Restores take longer." }
] as const

const Message = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

const Demo = Html.component({ name: "ExampleRadioGroupDescriptions", model: Schema.Struct({ backup: Schema.NullOr(Schema.String) }), message: Message }).make({
  init: () => ({ backup: "weekly" }),
  update: { Picked: (_, { value }) => ({ backup: value }) },
  view: (h, model) =>
    h.div.class("grid gap-3").children(
      RadioGroupLegend(h).attr("id", "radio-group-descriptions-legend").children("Back up the archive"),
      RadioGroup(h, {
        props: { value: model.backup, items: backups.map(({ value }) => ({ value })), name: "backup" },
        onEmit: { Picked: ({ value }) => Message.Picked({ value }) },
        view: (group) =>
          RadioGroupRoot(h, group, { class: "gap-3" }).attr("aria-labelledby", "radio-group-descriptions-legend").children(
            ...backups.map((backup) =>
              RadioGroupLabel(h).children(
                RadioGroupRadio(h, group, { value: backup.value }).children(RadioGroupIndicator(h, group, { value: backup.value })),
                h.span.class("grid").children(backup.label, h.span.class("text-xs text-muted-foreground").children(backup.note))
              )
            )
          )
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "radio-group-descriptions" })
