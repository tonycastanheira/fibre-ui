import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { InviteForm, type InviteSubmission } from "#ui/invite-form"
import type { MultiSelectOption } from "#ui/multi-select"
import { playground } from "../playground.ts"

const groups: ReadonlyArray<MultiSelectOption> = [
  { value: "g-ward", label: "Ward 4B", description: "42 members" },
  { value: "g-night", label: "Night shift", description: "18 members" },
  { value: "g-new", label: "New starters", description: "9 members" }
]

const sample = {
  name: "ward-4b.csv",
  text: [
    "Name,Email,Team",
    "Ana Souza,ana.souza@example.com,Day",
    "Ben Okafor,ben.okafor@example.com,Night",
    "Cai Lin,,Day",
    "Dee Hart,dee.hart@example,Night",
    "\"Moss, Eli\",eli.moss@example.com,Day",
    "Fay Ruiz,fay.ruiz@example.com,Day",
    "Ana again,ANA.SOUZA@example.com,Night"
  ].join("\n")
}

const Message = UiSchema.TaggedEnum({
  Queried: { query: Schema.String },
  Submitted: { json: Schema.String }
})

// The preview searches groups as a server would, and shows what was sent.
const Demo = Html.component({
  name: "PlaygroundInviteForm",
  props: Schema.Struct({ tab: Schema.Literals(["emails", "csv"]), groups: Schema.Boolean, submitting: Schema.Boolean, error: Schema.Boolean }),
  model: Schema.Struct({ query: Schema.String, sent: Schema.String }),
  message: Message
}).make({
  init: () => ({ query: "", sent: "" }),
  update: {
    Queried: ($, { query }) => ({ ...$.model, query }),
    Submitted: ($, { json }) => ({ ...$.model, sent: json })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-2xl gap-3").children(
      InviteForm(h, {
        id: `playground-invite-form-${h.props.tab}`,
        initial: h.props.tab === "csv" ? { tab: "csv", file: sample } : { text: "ana.souza@example.com, ben.okafor@example.com\ncai.lin@" },
        onSubmit: (submission: InviteSubmission) => Message.Submitted({ json: JSON.stringify(submission) }),
        submitting: h.props.submitting,
        error: h.props.error ? "Those invites couldn't be sent. Try again." : undefined,
        ...(h.props.groups
          ? {
            onGroupQuery: (query: string) => Message.Queried({ query }),
            groupResults: groups.filter((group) => group.label.toLowerCase().includes(model.query.trim().toLowerCase()))
          }
          : {})
      }),
      model.sent === "" ? "" : h.p.class("m-0 font-mono text-xs break-all text-muted-foreground").children(`onSubmit got: ${model.sent}`)
    )
})

export default playground({
  name: "invite-form",
  controls: [
    { kind: "choice", name: "tab", label: "Start on", options: ["emails", "csv"], initial: "emails" },
    { kind: "toggle", name: "groups", label: "Groups", initial: true },
    { kind: "toggle", name: "submitting", label: "Submitting", initial: false },
    { kind: "toggle", name: "error", label: "Error", initial: false }
  ],
  render: (h, values) => {
    const tab = values.text("tab") === "csv" ? "csv" : "emails"
    return Demo(h, {
      // A new key when the starting tab changes starts the preview again.
      key: `invite-form-playground-${tab}`,
      props: { tab, groups: values.on("groups"), submitting: values.on("submitting"), error: values.on("error") }
    })
  },
  code: (values) =>
    `InviteForm(h, {
  id: "invite",${values.text("tab") === "csv" ? `
  initial: { tab: "csv" },` : ""}
  onSubmit: (submission) => Msg.Invited({ submission }),${values.on("groups") ? `
  onGroupQuery: (query) => Msg.SearchedGroups({ query }),
  groupResults: model.groupResults,` : ""}${values.on("submitting") ? `
  submitting: true,` : ""}${values.on("error") ? `
  error: "Those invites couldn't be sent. Try again.",` : ""}
})`
})
