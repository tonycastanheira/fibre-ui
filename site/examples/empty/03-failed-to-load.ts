import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "#ui/empty"

export const meta = { title: "Couldn't load", about: "An error in the place of the content: what went wrong, in plain words, and a button to try again." }

const Message = UiSchema.TaggedEnum({ Retried: {} })

const Demo = Html.component({ name: "ExampleEmptyFailedToLoad", model: Schema.Struct({ tries: Schema.Number }), message: Message }).make({
  init: () => ({ tries: 0 }),
  update: { Retried: ($) => ({ tries: $.model.tries + 1 }) },
  view: (h, model) =>
    Empty(h, { variant: "outline", class: "max-w-lg" }).children(
      EmptyHeader(h).children(
        EmptyTitle(h).children("Couldn't load the files"),
        EmptyDescription(h).children("The server didn't answer. Your files are safe.")
      ),
      EmptyContent(h).children(
        Button(h, { variant: "outline", onPress: Message.Retried() }).children("Try again"),
        h.p.class("m-0 w-full text-xs text-muted-foreground").attr("role", "status").children(
          model.tries === 0 ? "" : `Tried ${model.tries} ${model.tries === 1 ? "time" : "times"}.`
        )
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "empty-failed-to-load" })
