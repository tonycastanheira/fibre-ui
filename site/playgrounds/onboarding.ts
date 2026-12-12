import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Onboarding } from "#ui/onboarding"
import { playground } from "../playground.ts"

const Message = UiSchema.TaggedEnum({ Went: { index: Schema.Number }, Skipped: {}, Finished: {} })

const titles = ["Name your workspace", "Choose a language", "Upload your first document", "Invite people"] as const

// The step lives here, so the preview can be walked through. Each step's
// content is a line of text: the controls decide whether it may continue.
const Preview = Html.component({
  name: "PlaygroundOnboardingPreview",
  props: Schema.Struct({ ready: Schema.Boolean, optional: Schema.Boolean, descriptions: Schema.Boolean }),
  model: Schema.Struct({ current: Schema.Number, finished: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ current: 0, finished: false }),
  update: {
    Went: (_, { index }) => ({ current: index, finished: false }),
    Skipped: ($) =>
      $.model.current === titles.length - 1 ? { ...$.model, finished: true } : { ...$.model, current: $.model.current + 1 },
    Finished: ($) => ({ ...$.model, finished: true })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-xl gap-3").children(
      Onboarding(h, {
        id: "onboarding-playground",
        current: model.current,
        onGo: (index) => Message.Went({ index }),
        onSkip: () => Message.Skipped(),
        onFinish: () => Message.Finished(),
        class: "rounded-lg border bg-card p-5",
        steps: titles.map((title, index) => ({
          id: `step-${index}`,
          title,
          ...(h.props.descriptions ? { description: "A sentence that says what this step is for." } : {}),
          optional: h.props.optional && index === titles.length - 1,
          content: h.p.class("m-0 rounded-md border border-dashed p-4 text-muted-foreground").children(`The fields for "${title}" go here.`),
          canContinue: h.props.ready
        }))
      }),
      h.p.class("m-0 text-[13px] text-muted-foreground").attr("role", "status").children(model.finished ? "Finished." : "")
    )
})

export default playground({
  name: "onboarding",
  controls: [
    { kind: "toggle", name: "ready", label: "Can continue", initial: true },
    { kind: "toggle", name: "optional", label: "Last step optional", initial: true },
    { kind: "toggle", name: "descriptions", label: "Descriptions", initial: true }
  ],
  render: (h, values) =>
    Preview(h, {
      key: "onboarding-playground-preview",
      props: { ready: values.on("ready"), optional: values.on("optional"), descriptions: values.on("descriptions") }
    }),
  code: (values) =>
    `Onboarding(h, {
  id: "setup",
  current: model.current,
  steps: [
    {
      id: "name",
      title: "Name your workspace",${values.on("descriptions") ? "\n      description: \"Use your organisation's name.\"," : ""}
      content: nameField,
      canContinue: ${values.on("ready") ? "model.name.trim() !== \"\"" : "false"}
    },
    // … Choose a language, Upload your first document
    {
      id: "invite",
      title: "Invite people",${values.on("optional") ? "\n      optional: true," : ""}
      content: invitesField,
      canContinue: ${values.on("ready") ? "model.invites.length > 0" : "false"}
    }
  ],
  onGo: (index) => Msg.Went({ index }),
  onSkip: () => Msg.Skipped(),
  onFinish: () => Msg.Finished()
})`
})
