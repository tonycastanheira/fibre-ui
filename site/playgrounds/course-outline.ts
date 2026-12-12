import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { CourseOutline, type OutlineSection } from "#ui/course-outline"
import { playground } from "../playground.ts"

const sectionsFor = (options: { readonly locked: boolean; readonly minutes: boolean }): ReadonlyArray<OutlineSection> => {
  const length = (minutes: number) => (options.minutes ? minutes : undefined)
  return [
    {
      id: "basics",
      title: "Triage basics",
      lessons: [
        { id: "welcome", title: "Welcome to the course", kind: "video", state: "done", minutes: length(4) },
        { id: "scales", title: "Acuity scales", kind: "lesson", state: "done", minutes: length(12) },
        { id: "check", title: "Check your understanding", kind: "quiz", state: "in-progress", minutes: length(6) }
      ]
    },
    {
      id: "practice",
      title: "Triage in practice",
      lessons: [
        {
          id: "handover",
          title: "A safe handover",
          kind: "lesson",
          state: options.locked ? "locked" : "not-started",
          minutes: length(9),
          lockedReason: "Pass the quiz in section 1 first"
        },
        {
          id: "busy",
          title: "On a busy shift",
          kind: "video",
          state: options.locked ? "locked" : "not-started",
          minutes: length(15),
          lockedReason: "Pass the quiz in section 1 first"
        }
      ]
    }
  ]
}

const Message = UiSchema.TaggedEnum({ Toggled: { id: Schema.String }, Selected: { id: Schema.String } })

// The preview folds sections and moves the current lesson as the code says.
const Demo = Html.component({
  name: "PlaygroundCourseOutline",
  props: Schema.Struct({ locked: Schema.Boolean, minutes: Schema.Boolean, links: Schema.Boolean }),
  model: Schema.Struct({ open: Schema.Array(Schema.String), current: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: ["basics", "practice"], current: "check" }),
  update: {
    Toggled: ($, { id }) => ({
      ...$.model,
      open: $.model.open.includes(id) ? $.model.open.filter((each) => each !== id) : [...$.model.open, id]
    }),
    Selected: ($, { id }) => ({ ...$.model, current: id })
  },
  view: (h, model) =>
    h.div.class("w-full max-w-xs").children(
      CourseOutline(h, {
        id: "course-outline-playground",
        title: "Emergency department triage",
        sections: sectionsFor(h.props),
        current: model.current,
        open: model.open,
        onToggle: (id) => Message.Toggled({ id }),
        // The links go nowhere on this page, so a click also selects.
        href: h.props.links ? (id) => `#lesson-${id}` : undefined,
        onSelect: (id) => Message.Selected({ id })
      })
    )
})

export default playground({
  name: "course-outline",
  controls: [
    { kind: "toggle", name: "locked", label: "Locked section", initial: true },
    { kind: "toggle", name: "minutes", label: "Minutes", initial: true },
    { kind: "toggle", name: "links", label: "Lessons as links", initial: false }
  ],
  render: (h, values) =>
    Demo(h, {
      key: "course-outline-playground",
      props: { locked: values.on("locked"), minutes: values.on("minutes"), links: values.on("links") }
    }),
  code: (values) =>
    `CourseOutline(h, {
  id: "triage-outline",
  title: "Emergency department triage",
  sections: model.sections,${values.on("locked") ? "\n  // Locked lessons carry a lockedReason, shown in a tooltip." : ""}${
      values.on("minutes") ? "" : "\n  // No lesson has minutes."
    }
  current: model.current,
  open: model.open,
  onToggle: (id) => Msg.Toggled({ id }),
  ${values.on("links") ? "href: (id) => `/lessons/${id}`,\n  " : ""}onSelect: (id) => Msg.Selected({ id })
})`
})
