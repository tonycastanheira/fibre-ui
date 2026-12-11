import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { Input } from "#ui/input"
import { SettingsSection } from "#ui/settings-section"

export const meta = { title: "With fields and a Save button", about: "A section that is its own form: the fields on the right, and its Save and a note in the `footer`. The note is a `status`, so saving is said out loud." }

const Message = UiSchema.TaggedEnum({ Named: { value: Schema.String }, Extension: { value: Schema.String }, Saved: {} })

const Demo = Html.component({
  name: "ExampleSettingsSectionSave",
  model: Schema.Struct({ name: Schema.String, extension: Schema.String, saved: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ name: "Cardiology", extension: "2210", saved: false }),
  update: {
    Named: ($, { value }) => ({ ...$.model, name: value, saved: false }),
    Extension: ($, { value }) => ({ ...$.model, extension: value, saved: false }),
    Saved: ($) => ({ ...$.model, saved: true })
  },
  view: (h, model) =>
    // The form sends `Saved` instead of reloading the page.
    h.form.class("w-full").on("submit", () => Message.Saved()).children(
      SettingsSection(h, {
        id: "settings-section-ward",
        headingLevel: 3,
        title: "Ward details",
        description: "Shown on rotas and handover notes.",
        children: [
          h.div.class("grid gap-1.5").children(
            h.label.class("font-medium").attr("for", "settings-section-ward-name").children("Ward name"),
            Input(h, { props: { value: model.name }, onUpdate: ({ value }) => Message.Named({ value }) }).attrs({ id: "settings-section-ward-name", name: "name" })
          ),
          h.div.class("grid gap-1.5").children(
            h.label.class("font-medium").attr("for", "settings-section-ward-extension").children("Phone extension"),
            Input(h, { props: { value: model.extension }, onUpdate: ({ value }) => Message.Extension({ value }) })
              .attrs({ id: "settings-section-ward-extension", name: "extension", inputmode: "numeric" })
          )
        ],
        footer: [
          h.span.class("me-auto text-muted-foreground").attr("role", "status").children(model.saved ? "Saved." : "Last changed on Monday."),
          h.button.class(buttonVariants({ size: "sm" })).attr("type", "submit").children("Save")
        ]
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "settings-section-save" })
