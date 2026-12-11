import { Schema } from "effect"
import { Command, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Swipe } from "effect/ui/kit"
import { Button } from "#ui/button"
import { swipeActionVariants, swipeCollapseVariants, swipeTrackVariants, swipeUnderlayVariants, swipeVariants } from "#ui/swipe"

export const meta = { title: "One way only, with undo", about: "A `card` that only swipes right. Once it leaves, an Undo button brings it back. Pressing either button moves focus to the other, since the one pressed goes away." }

const Done = Html.ref("ExampleSwipeOneWayDone", "button").at("swipe-one-way-card")
const Undo = Html.ref("ExampleSwipeOneWayUndo", "button").at("swipe-one-way-card")

const Message = UiSchema.TaggedEnum({ Swiped: { event: Swipe.Event }, Pressed: {}, Undone: {} })

const Demo = Html.component({
  name: "ExampleSwipeOneWayCard",
  model: Schema.Struct({ done: Schema.Boolean, swiping: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ done: false, swiping: false }),
  update: {
    Swiped: (_, { event }) => ({ done: event._tag === "Dismissed", swiping: event._tag === "Started" }),
    Pressed: ($) => $.set({ done: true, swiping: false }).run(HtmlCommand.Focus.make({ ref: Undo }).pipe(Command.asNoop)),
    Undone: ($) => $.set({ done: false, swiping: false }).run(HtmlCommand.Focus.make({ ref: Done }).pipe(Command.asNoop))
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-sm gap-3").children(
      h.div.class(swipeCollapseVariants()).children(
        h.div.class(swipeTrackVariants()).children(
          h.div.class(swipeUnderlayVariants()).attr("aria-hidden", "true").children(
            h.span.class(swipeActionVariants({ tone: "success" })).children("Done")
          ),
          h.div
            .class(swipeVariants({ variant: "card" }))
            .attrs({ "data-swiping": model.swiping ? "" : undefined, "data-swipe-direction": model.done ? "right" : undefined })
            .onMount(Swipe.TrackSwipe({ directions: model.done ? [] : ["right"] }).pipe(Mount.map((event) => Message.Swiped({ event }))))
            .children(
              h.span.class("font-medium").children("Check the fridge temperature log"),
              h.span.class("text-muted-foreground").children("Ward 4B, due by 18:00"),
              Button(h, { variant: "outline", size: "sm", class: "mt-2 justify-self-start", onPress: Message.Pressed() }).ref(Done).children("Mark as done")
            )
        )
      ),
      model.done
        ? h.p.class("m-0 flex items-center gap-2 text-[13px] text-muted-foreground").attr("role", "status").children(
          "Task done.",
          Button(h, { variant: "link", size: "sm", onPress: Message.Undone() }).ref(Undo).children("Undo")
        )
        : ""
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "swipe-one-way-card" })
