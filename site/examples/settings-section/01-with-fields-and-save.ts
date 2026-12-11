import type { Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { inputVariants } from "#ui/input"
import { SettingsSection } from "#ui/settings-section"

export const meta = { title: "With fields and a Save button", about: "A section that is its own form: the fields on the right, and its Save and a note in the `footer`." }

export default <Msg>(h: Html.H<Msg>) =>
  h.form.class("w-full").children(
    SettingsSection(h, {
      id: "settings-section-ward",
      headingLevel: 3,
      title: "Ward details",
      description: "Shown on rotas and handover notes.",
      children: [
        h.label.class("grid gap-1.5 font-medium").children("Ward name", h.input.class(inputVariants({})).attrs({ name: "name", value: "Cardiology" })),
        h.label.class("grid gap-1.5 font-medium").children("Phone extension", h.input.class(inputVariants({})).attrs({ name: "extension", value: "2210", inputmode: "numeric" }))
      ],
      footer: [
        h.span.class("me-auto text-muted-foreground").children("Last changed on Monday."),
        h.button.class(buttonVariants({ size: "sm" })).attr("type", "submit").children("Save")
      ]
    })
  )
