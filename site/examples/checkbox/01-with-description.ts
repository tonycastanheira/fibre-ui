import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Checkbox } from "effect/ui/kit"
import { CheckboxIndicator, CheckboxLabel, CheckboxRoot } from "#ui/checkbox"

export const meta = { title: "With a description", about: "A hint under the label, tied to the box with `aria-describedby` so a screen reader reads it after the name." }

const Message = UiSchema.TaggedEnum({ Toggled: { checked: Schema.Boolean } })

const Demo = Html.component({ name: "ExampleCheckboxDescription", model: Schema.Struct({ checked: Schema.Boolean }), message: Message }).make({
  init: () => ({ checked: true }),
  update: { Toggled: (_, { checked }) => ({ checked }) },
  view: (h, model) =>
    h.div.class("grid gap-1").children(
      Checkbox(h, {
        props: { checked: model.checked, name: "handover-reminder" },
        onEmit: { Toggled: ({ checked }) => Message.Toggled({ checked }) },
        view: (checkbox) =>
          CheckboxLabel(h).children(
            CheckboxRoot(h, checkbox).attr("aria-describedby", "checkbox-description-hint").children(CheckboxIndicator(h, checkbox)),
            "Remind me before handover"
          )
      }),
      h.p.attr("id", "checkbox-description-hint").class("m-0 ps-6 text-xs text-muted-foreground").children("A notification 15 minutes before the shift ends.")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "checkbox-description" })
