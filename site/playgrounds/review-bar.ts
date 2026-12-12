import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ReviewBar, type ReviewBarAction, type ReviewBarState } from "#ui/review-bar"
import { playground } from "../playground.ts"

const states = ["draft", "in-review", "published", "published-with-changes"] as const satisfies ReadonlyArray<ReviewBarState>
const counts = ["0", "1", "3"] as const

const Message = UiSchema.TaggedEnum({ Acted: { id: Schema.String }, ShowedProblems: {} })

const actionsFor = (options: { readonly problems: number; readonly blocked: boolean }): ReadonlyArray<ReviewBarAction> => [
  { id: "save", label: "Save draft" },
  { id: "review", label: "Request review" },
  {
    id: "publish",
    label: "Publish",
    disabled: options.blocked && options.problems > 0,
    reason: "Fix the problems before you publish."
  }
]

// The preview's last press, shown under the editor's text so the actions do something.
const Demo = Html.component({
  name: "PlaygroundReviewBar",
  props: Schema.Struct({
    state: Schema.Literals(states),
    saving: Schema.Boolean,
    problems: Schema.Number,
    blocked: Schema.Boolean
  }),
  model: Schema.Struct({ pressed: Schema.String }),
  message: Message
}).make({
  init: () => ({ pressed: "" }),
  update: {
    Acted: (_, { id }) => ({ pressed: id }),
    ShowedProblems: () => ({ pressed: "problems" })
  },
  view: (h, model) =>
    h.div.class("h-56 w-full max-w-2xl overflow-auto rounded-lg border bg-card").children(
      h.div.class("grid gap-3 p-4 text-sm text-muted-foreground").children(
        h.p.class("m-0").children("The course's lessons scroll here. The bar stays at the bottom of this box."),
        h.p.class("m-0").children(model.pressed === "" ? "Press an action." : `Last pressed: ${model.pressed}`),
        h.div.class("h-40").attr("aria-hidden", "true")
      ),
      ReviewBar(h, {
        key: "playground",
        state: h.props.state,
        saving: h.props.saving,
        savedAt: new Date(Date.now() - 120_000),
        problems: h.props.problems,
        onShowProblems: () => Message.ShowedProblems(),
        actions: actionsFor(h.props),
        onAction: (id) => Message.Acted({ id }),
        labels: { region: "Course status, playground" }
      })
    )
})

export default playground({
  name: "review-bar",
  controls: [
    { kind: "choice", name: "state", label: "State", options: states, initial: "draft" },
    { kind: "toggle", name: "saving", label: "Saving", initial: false },
    { kind: "choice", name: "problems", label: "Problems", options: counts, initial: "3" },
    { kind: "toggle", name: "blocked", label: "Problems block Publish", initial: true }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "review-bar-playground",
      props: {
        state: states.find((each) => each === values.text("state")) ?? "draft",
        saving: values.on("saving"),
        problems: Number(values.text("problems")),
        blocked: values.on("blocked")
      }
    }),
  code: (values) => {
    const problems = Number(values.text("problems"))
    const blocked = values.on("blocked") && problems > 0
    const publish = blocked
      ? `{ id: "publish", label: "Publish", disabled: true, reason: "Fix the problems before you publish." }`
      : `{ id: "publish", label: "Publish" }`
    return `ReviewBar(h, {
  key: "course",
  state: ${JSON.stringify(values.text("state"))},
  savedAt: model.savedAt,${values.on("saving") ? `
  saving: true,` : ""}${problems > 0 ? `
  problems: ${problems},
  onShowProblems: () => Msg.ShowedProblems(),` : ""}
  actions: [
    { id: "save", label: "Save draft" },
    { id: "review", label: "Request review" },
    ${publish}
  ],
  onAction: (id) => Msg.Acted({ id })
})`
  }
})
