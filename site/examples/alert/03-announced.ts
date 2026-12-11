import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Alert, AlertActions, AlertDescription, AlertTitle } from "#ui/alert"
import { Button } from "#ui/button"

export const meta = { title: "After something happens", about: "An alert that appears in response to an action gets `role=\"alert\"`, so a screen reader announces it." }

const Message = UiSchema.TaggedEnum({ Imported: {}, Reset: {} })

// Dismiss leaves with the alert: focus goes back to the button that started it.
const ImportButton = Html.ref("ExampleAlertImportButton", "button")

const Demo = Html.component({ name: "ExampleAlertAnnounced", model: Schema.Struct({ failed: Schema.Boolean }), message: Message }).make({
  init: () => ({ failed: false }),
  update: { Imported: () => ({ failed: true }), Reset: ($) => $.set({ failed: false }).run(HtmlCommand.Focus.make({ ref: ImportButton }).pipe(Command.asNoop)) },
  view: (h, model) =>
    h.div.class("grid w-full max-w-md justify-items-start gap-3").children(
      Button(h, { variant: "outline", onPress: Message.Imported() }).ref(ImportButton).children("Import staff list"),
      model.failed
        ? Alert(h, { variant: "destructive" }).attr("role", "alert").children(
          AlertTitle(h).children("The import failed"),
          AlertDescription(h).children("Row 12 has no email address. Fix it and import again."),
          AlertActions(h).children(Button(h, { size: "sm", variant: "outline", onPress: Message.Reset() }).children("Dismiss"))
        )
        : ""
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "alert-announced" })
