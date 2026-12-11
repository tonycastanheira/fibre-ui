import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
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
          h.svg.attrs({ viewBox: "0 0 16 16" }).children(
            h.path.attrs({ d: "M7 12.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM14.5 14.5l-3.6-3.6", fill: "none", stroke: "currentColor", "stroke-width": "1.5" })
          )
        ),
        Input(h, { props: { value: model.query }, onUpdate: ({ value }) => Message.Typed({ value }) })
          .ref(Query)
          .attrs({ type: "text", "aria-label": "Search files" }),
        model.query === ""
          ? null
          : InputAction(h).attr("aria-label", "Clear the search").on("click", Message.Cleared()).children(
            h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
              h.path.attrs({ d: "M4 4l8 8M12 4l-8 8", fill: "none", stroke: "currentColor", "stroke-width": "1.5", "stroke-linecap": "round" })
            )
          )
      )
    )
})

export default <Msg>(h: Html.H<Msg>) => Search(h, { key: "input-with-a-clear-button" })
