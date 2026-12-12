import { Clock, Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import { ReviewBar, type ReviewBarAction, type ReviewBarState } from "#ui/review-bar"

export const meta = {
  title: "Autosave and moving a course on",
  about:
    "Each change saves after a second: the bar shows \"Saving…\", then \"Saved now\", and a screen reader hears \"Saved now\" at most once a minute. The time keeps itself current. The actions change with the state, and the last is the main one."
}

const State = Schema.Literals(["draft", "in-review", "published", "published-with-changes"])

const Message = UiSchema.TaggedEnum({
  Changed: {},
  Saved: { at: Schema.Number },
  Acted: { id: Schema.String }
})

// Stands in for the server's save.
const Save = Command.make("example/ReviewBarSave", {}, () =>
  Effect.sleep("1 second").pipe(
    Effect.andThen(Clock.currentTimeMillis),
    Effect.map((at) => Message.Saved({ at }))
  ))

// What the app offers in each state.
const actionsFor = (state: ReviewBarState): ReadonlyArray<ReviewBarAction> =>
  state === "draft"
    ? [{ id: "save", label: "Save draft" }, { id: "review", label: "Request review" }]
    : state === "in-review"
    ? [{ id: "draft", label: "Back to draft", variant: "ghost" }, { id: "publish", label: "Approve and publish" }]
    : state === "published"
    ? [{ id: "publish", label: "Publish changes", disabled: true, reason: "Nothing has changed since it was published." }]
    : [{ id: "discard", label: "Discard changes", variant: "outline" }, { id: "publish", label: "Publish changes" }]

const nextState: Readonly<Record<string, ReviewBarState>> = { review: "in-review", draft: "draft", publish: "published", discard: "published" }

const Demo = Html.component({
  name: "ExampleReviewBarAutosave",
  model: Schema.Struct({ state: State, saving: Schema.Boolean, savedAt: Schema.Number }),
  message: Message
}).make({
  init: () => ({ state: "draft" as const, saving: false, savedAt: Date.now() - 180_000 }),
  update: {
    Changed: ($) =>
      $.set({ ...$.model, saving: true, state: $.model.state === "published" ? "published-with-changes" : $.model.state }).run(Save.make({})),
    Saved: ($, { at }) => ({ ...$.model, saving: false, savedAt: at }),
    Acted: ($, { id }) => ({ ...$.model, state: nextState[id] ?? $.model.state })
  },
  view: (h, model) =>
    h.div.class("h-64 w-full max-w-2xl overflow-auto rounded-lg border bg-card").children(
      h.div.class("grid justify-items-start gap-3 p-4 text-sm").children(
        h.h3.class("m-0 text-base font-semibold").children("Hand hygiene for new starters"),
        h.p.class("m-0 text-muted-foreground").children("Lesson 1: The five moments. Lesson 2: Washing and drying. Lesson 3: Gloves."),
        Button(h, { variant: "outline", size: "sm", onPress: Message.Changed() }).children("Edit a lesson"),
        h.div.class("h-40").attr("aria-hidden", "true")
      ),
      ReviewBar(h, {
        key: "example-autosave",
        state: model.state,
        saving: model.saving,
        savedAt: new Date(model.savedAt),
        actions: actionsFor(model.state),
        onAction: (id) => Message.Acted({ id })
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "review-bar-autosave" })
