import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Alert, AlertClose, AlertDescription, AlertTitle } from "#ui/alert"

export const meta = { title: "Dismissible", about: "`AlertClose` does nothing by itself: handle its click and take the alert out of the model. The button goes with the alert, so focus moves to what replaces it." }

const Message = UiSchema.TaggedEnum({ Dismissed: {} })

// The close button leaves with the alert: focus goes to the note in its place.
const Note = Html.ref("ExampleAlertDismissedNote", "p")

const Demo = Html.component({ name: "ExampleAlertDismissible", model: Schema.Struct({ shown: Schema.Boolean }), message: Message }).make({
  init: () => ({ shown: true }),
  update: { Dismissed: ($) => $.set({ shown: false }).run(HtmlCommand.Focus.make({ ref: Note }).pipe(Command.asNoop)) },
  view: (h, model) =>
    h.div.class("w-full max-w-md").children(
      model.shown
        ? Alert(h, { variant: "info" }).children(
          AlertTitle(h).children("Rotas now publish on Fridays"),
          AlertDescription(h).children("Staff get next week's shifts two days earlier than before."),
          AlertClose(h, { label: "Dismiss the rota notice" }).on("click", Message.Dismissed())
        )
        : h.p.ref(Note).attr("tabindex", "-1").class("m-0 text-[13px] text-muted-foreground").children("Notice dismissed.")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "alert-dismissible" })
