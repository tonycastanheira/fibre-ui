import { Schema } from "effect"
import { Command, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Swipe } from "effect/ui/kit"
import { Button } from "#ui/button"
import { swipeActionVariants, swipeCollapseVariants, swipeTrackVariants, swipeUnderlayVariants, swipeVariants } from "#ui/swipe"

export const meta = { title: "Two actions in a list", about: "Right marks a message read and left snoozes it, each with its own `tone`. The same actions are buttons in the row; pressing one moves focus to the next message still in the list, or to \"Show all again\"." }

const messages = [
  { id: "rota", title: "Next week's rota is out" },
  { id: "audit", title: "Hand hygiene audit results" },
  { id: "training", title: "Fire safety training booked" }
] as const

const ReadButton = Html.ref("ExampleSwipeTwoActionsRead", "button")
const ShowAll = Html.ref("ExampleSwipeTwoActionsShowAll", "button").at("swipe-two-actions")

// A button that sends its row away goes with it, so focus moves to the next row
// still in the list below it, or else to the "Show all again" button.
const focusAfter = (id: string, leaving: Readonly<Record<string, unknown>>) => {
  const index = messages.findIndex((message) => message.id === id)
  const next = messages.find((message, at) => at > index && leaving[message.id] === undefined)
  return HtmlCommand.Focus.make({ ref: next === undefined ? ShowAll : ReadButton.at(next.id) }).pipe(Command.asNoop)
}

const Message = UiSchema.TaggedEnum({ Swiped: { id: Schema.String, event: Swipe.Event }, Left: { id: Schema.String, direction: Swipe.Direction }, Reset: {} })

const Demo = Html.component({
  name: "ExampleSwipeTwoActions",
  model: Schema.Struct({ leaving: Schema.Record(Schema.String, Swipe.Direction) }),
  message: Message
}).make({
  init: () => ({ leaving: {} }),
  update: {
    Swiped: ($, { id, event }) => event._tag === "Dismissed" ? { leaving: { ...$.model.leaving, [id]: event.direction } } : $.model,
    Left: ($, { id, direction }) => {
      const leaving = { ...$.model.leaving, [id]: direction }
      return $.set({ leaving }).run(focusAfter(id, leaving))
    },
    Reset: ($) => $.set({ leaving: {} }).run(HtmlCommand.Focus.make({ ref: ReadButton.at(messages[0].id) }).pipe(Command.asNoop))
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-md gap-3").children(
      h.ul.class("m-0 list-none p-0").attr("aria-label", "Messages").children(
        messages.map((message) =>
          h.li.key(message.id).class(swipeCollapseVariants({ class: "pb-2" })).children(
            h.div.class(swipeTrackVariants()).children(
              h.div.class(swipeUnderlayVariants()).attr("aria-hidden", "true").children(
                h.span.class(swipeActionVariants({ tone: "brand" })).children("Read"),
                h.span.class(swipeActionVariants({ tone: "warning" })).children("Snooze")
              ),
              h.div
                .class(swipeVariants({ variant: "row", class: "rounded-md border" }))
                .attr("data-swipe-direction", model.leaving[message.id])
                .onMount(Swipe.TrackSwipe({ directions: model.leaving[message.id] === undefined ? ["left", "right"] : [] }).pipe(
                  Mount.map((event) => Message.Swiped({ id: message.id, event }))
                ))
                .children(
                  h.span.class("min-w-0 flex-1 truncate").children(message.title),
                  Button(h, { variant: "ghost", size: "sm", onPress: Message.Left({ id: message.id, direction: "right" }) })
                    .ref(ReadButton.at(message.id)).attr("aria-label", `Mark as read: ${message.title}`).children("Read"),
                  Button(h, { variant: "ghost", size: "sm", onPress: Message.Left({ id: message.id, direction: "left" }) })
                    .attr("aria-label", `Snooze: ${message.title}`).children("Snooze")
                )
            )
          )
        )
      ),
      Object.keys(model.leaving).length === 0 ? "" : Button(h, { variant: "ghost", size: "sm", class: "justify-self-start", onPress: Message.Reset() }).ref(ShowAll).children("Show all again")
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "swipe-two-actions" })
