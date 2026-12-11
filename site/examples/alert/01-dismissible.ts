import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Alert, AlertClose, AlertDescription, AlertTitle } from "#ui/alert"

export const meta = { title: "Dismissible", about: "`AlertClose` does nothing by itself: handle its click and take the alert out of the model." }

const Message = UiSchema.TaggedEnum({ Dismissed: {} })

const Demo = Html.component({ name: "ExampleAlertDismissible", model: Schema.Struct({ shown: Schema.Boolean }), message: Message }).make({
  init: () => ({ shown: true }),
  update: { Dismissed: () => ({ shown: false }) },
  view: (h, model) =>
    h.div.class("w-full max-w-md").children(
      model.shown
        ? Alert(h, { variant: "info" }).children(
          AlertTitle(h).children("Rotas now publish on Fridays"),
          AlertDescription(h).children("Staff get next week's shifts two days earlier than before."),
          AlertClose(h, { label: "Dismiss the rota notice" }).on("click", Message.Dismissed())
        )
        : h.p.class("m-0 text-[13px] text-muted-foreground").children("Notice dismissed.")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "alert-dismissible" })
