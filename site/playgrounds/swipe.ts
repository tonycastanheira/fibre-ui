import { Schema } from "effect"
import { Command, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Swipe } from "effect/ui/kit"
import { Button } from "#ui/button"
import { swipeActionVariants, swipeCollapseVariants, swipeTrackVariants, swipeUnderlayVariants, type SwipeVariant, swipeVariants } from "#ui/swipe"
import { options, playground } from "../playground.ts"

const variants: ReadonlyArray<SwipeVariant> = ["default", "row", "card"]
const ways = ["both", "right", "left"] as const

const surfaces: Record<SwipeVariant, string> = {
  default: "flex items-center gap-3 rounded-md border bg-popover p-3 text-[13px] shadow-sm",
  row: "rounded-md border",
  card: ""
}

// The button pressed leaves with the item, so focus moves to "Bring it back", and back again.
const Restore = Html.ref("PlaygroundSwipeRestore", "button").at("playground-swipe")
const Action = Html.ref("PlaygroundSwipeAction", "button").at("playground-swipe")
const Second = Html.ref("PlaygroundSwipeSecond", "button").at("playground-swipe")

const Message = UiSchema.TaggedEnum({
  Swiped: { event: Swipe.Event },
  Pressed: { direction: Swipe.Direction },
  Restored: {}
})

const Preview = Html.component({
  name: "PlaygroundSwipePreview",
  props: Schema.Struct({ variant: Schema.Literals(["default", "row", "card"]), ways: Schema.Literals(ways), title: Schema.String }),
  model: Schema.Struct({ leaving: Schema.NullOr(Swipe.Direction), swiping: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ leaving: null, swiping: false }),
  update: {
    Swiped: ($, { event }) =>
      event._tag === "Started"
        ? $.evolve({ swiping: true })
        : event._tag === "Cancelled"
        ? $.evolve({ swiping: false })
        : { swiping: false, leaving: event.direction },
    Pressed: ($, { direction }) => $.evolve({ leaving: direction }).run(HtmlCommand.Focus.make({ ref: Restore }).pipe(Command.asNoop)),
    Restored: ($) => $.set({ leaving: null, swiping: false }).run(HtmlCommand.Focus.make({ ref: Action }).pipe(Command.asNoop))
  },
  view: (h, model) => {
    const directions: ReadonlyArray<Swipe.Direction> = h.props.ways === "both" ? ["left", "right"] : [h.props.ways]
    return h.div.class("grid w-sm max-w-full gap-3").children(
      h.div.class(swipeCollapseVariants()).children(
        h.div.class(swipeTrackVariants()).children(
          h.div.class(swipeUnderlayVariants()).attr("aria-hidden", "true").children(
            h.span.class(swipeActionVariants({ tone: "success" })).children(directions.includes("right") ? "Archive" : ""),
            h.span.class(swipeActionVariants({ tone: "destructive" })).children(directions.includes("left") ? "Delete" : "")
          ),
          h.div
            .class(swipeVariants({ variant: h.props.variant, class: surfaces[h.props.variant] }))
            .attrs({ "data-swiping": model.swiping ? "" : undefined, "data-swipe-direction": model.leaving ?? undefined })
            .onMount(Swipe.TrackSwipe({ directions: model.leaving === null ? directions : [] }).pipe(Mount.map((event) => Message.Swiped({ event }))))
            .children(
              h.span.class("min-w-0 flex-1 truncate font-medium").children(h.props.title),
              h.div.class("flex gap-1").children(
                directions.includes("right")
                  ? Button(h, { variant: "ghost", size: "sm", onPress: Message.Pressed({ direction: "right" }) })
                    .ref(Action).attr("aria-label", `Archive: ${h.props.title}`).children("Archive")
                  : "",
                directions.includes("left")
                  ? Button(h, { variant: "ghost", size: "sm", onPress: Message.Pressed({ direction: "left" }) })
                    .ref(directions.includes("right") ? Second : Action).attr("aria-label", `Delete: ${h.props.title}`).children("Delete")
                  : ""
              )
            )
        )
      ),
      model.leaving === null ? "" : Button(h, { variant: "outline", size: "sm", class: "justify-self-center", onPress: Message.Restored() }).ref(Restore).children("Bring it back")
    )
  }
})

export default playground({
  name: "swipe",
  controls: [
    { kind: "choice", name: "variant", label: "Variant", options: variants, initial: "row" },
    { kind: "choice", name: "ways", label: "Directions", options: ways, initial: "both" },
    { kind: "text", name: "title", label: "Title", initial: "Invoice #2041 was paid" }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "playground-swipe-preview",
      props: {
        variant: variants.find((each) => each === values.text("variant")) ?? "default",
        ways: ways.find((each) => each === values.text("ways")) ?? "both",
        title: values.text("title")
      }
    }),
  code: (values) => {
    const ways = values.text("ways") === "both" ? `["left", "right"]` : `[${JSON.stringify(values.text("ways"))}]`
    const variant = options({ variant: values.text("variant") }, { variant: "default" })
    return `h.div.class(swipeTrackVariants()).children(
  h.div
    .class(swipeVariants(${variant}))
    .attrs({ "data-swiping": model.swiping ? "" : undefined, "data-swipe-direction": model.leaving ?? undefined })
    .onMount(
      Swipe.TrackSwipe({ directions: model.leaving === null ? ${ways} : [] }).pipe(
        Mount.map((event) => Msg.Swiped({ event }))
      )
    )
    .children(${JSON.stringify(values.text("title"))})
)`
  }
})
