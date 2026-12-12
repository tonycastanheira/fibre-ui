import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { CourseOutline, type OutlineSection } from "#ui/course-outline"

export const meta = {
  title: "On a course's overview page",
  about: "With `href`, each lesson is a link. The section with the current lesson starts open; the app owns `open` and adds or removes a section on `onToggle`."
}

const sections: ReadonlyArray<OutlineSection> = [
  {
    id: "foundations",
    title: "Foundations of clinical leadership",
    lessons: [
      { id: "role", title: "Your role on the ward", kind: "video", state: "done", minutes: 6 },
      { id: "styles", title: "Leadership styles", kind: "lesson", state: "done", minutes: 14 },
      { id: "foundations-quiz", title: "Foundations quiz", kind: "quiz", state: "done", minutes: 5 }
    ]
  },
  {
    id: "conversations",
    title: "Difficult conversations",
    lessons: [
      { id: "listening", title: "Listening first", kind: "lesson", state: "done", minutes: 10 },
      { id: "feedback", title: "Giving feedback that lands", kind: "video", state: "in-progress", minutes: 18 },
      { id: "conversations-quiz", title: "Conversations quiz", kind: "quiz", state: "not-started", minutes: 5 }
    ]
  },
  {
    id: "teams",
    title: "Building a team",
    lessons: [
      { id: "rota", title: "A fair rota", kind: "lesson", state: "locked", minutes: 12, lockedReason: "Pass the conversations quiz first" },
      { id: "teams-quiz", title: "Teams quiz", kind: "quiz", state: "locked", minutes: 5, lockedReason: "Pass the conversations quiz first" }
    ]
  }
]

const Message = UiSchema.TaggedEnum({ Toggled: { id: Schema.String } })

const Demo = Html.component({
  name: "ExampleCourseOutlineOverview",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: ["conversations"] }),
  update: {
    Toggled: ($, { id }) => ({ open: $.model.open.includes(id) ? $.model.open.filter((each) => each !== id) : [...$.model.open, id] })
  },
  view: (h, model) =>
    h.div.class("w-full max-w-sm rounded-lg border bg-card p-4").children(
      CourseOutline(h, {
        id: "example-outline-overview",
        title: "Leading a ward team",
        sections,
        current: "feedback",
        open: model.open,
        onToggle: (id) => Message.Toggled({ id }),
        href: (id) => `#lesson-${id}`
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "course-outline-overview" })
