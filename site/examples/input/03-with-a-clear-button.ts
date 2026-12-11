import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Search as SearchIcon, X } from "lucide"
import { Icon } from "#ui/icon"
import { Input, InputAction, InputGroup, InputIcon } from "#ui/input"

export const meta = { title: "With an icon and a clear button", about: "`InputIcon` at the start, and an `InputAction` with an `aria-label` that shows only while there is text to clear. Clearing removes the button, so focus goes back to the input." }

const Query = Html.ref("ExampleInputClearQuery", "input").at("input-with-a-clear-button")

const Message = UiSchema.TaggedEnum({ Typed: { value: Schema.String }, Cleared: {} })

const Search = Html.component({ name: "ExampleInputClear", model: Schema.Struct({ query: Schema.String }), message: Message }).make({
  init: () => ({ query: "Quarterly report" }),
  update: {
    Typed: ($, { value }) => $.evolve({ query: value }),
    Cleared: ($) => $.evolve({ query: "" }).run(HtmlCommand.Focus.make({ ref: Query }).pipe(Command.asNoop))
  },
  view: (h, model) =>
    h.div.class("w-full max-w-72").children(
      InputGroup(h).children(
        InputIcon(h).children(
          Icon(h, { icon: SearchIcon })
        ),
        Input(h, { props: { value: model.query }, onUpdate: ({ value }) => Message.Typed({ value }) })
          .ref(Query)
          .attrs({ type: "text", "aria-label": "Search files" }),
        model.query === ""
          ? null
          : InputAction(h).attr("aria-label", "Clear the search").on("click", Message.Cleared()).children(
            Icon(h, { icon: X })
          )
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Search(h, { key: "input-with-a-clear-button" })
