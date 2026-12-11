import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Form } from "effect/ui/kit"
import { Button } from "#ui/button"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormActions, FormRoot, FormStatus } from "#ui/form"
import { Input } from "#ui/input"

export const meta = { title: "Several errors at once", about: "Submit with both fields empty: each shows its error, and focus moves to the first, so the reader starts at the top." }

const Message = UiSchema.TaggedEnum({ Typed: { name: Schema.Literals(["project", "code"]), value: Schema.String }, Submitted: {} })

const NewProject = Html.component({
  name: "ExampleFormTwoFields",
  model: Schema.Struct({ project: Schema.String, code: Schema.String, tried: Schema.Boolean, sent: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ project: "", code: "", tried: false, sent: false }),
  update: {
    Typed: ($, { name, value }) => $.evolve({ [name]: value, sent: false }),
    Submitted: ($) => $.evolve({ tried: true, sent: $.model.project !== "" && /^[A-Z]{3}$/.test($.model.code) })
  },
  view: (h, model) => {
    const field = (name: "project" | "code", label: string, error: string | undefined) =>
      Field(h, {
        key: `form-two-fields-${name}`,
        props: { invalid: model.tried && error !== undefined },
        view: (parts) =>
          FieldRoot(h, parts).children(
            FieldLabel(h, parts).children(label),
            Input(h, { element: parts.control(h.input), props: { value: model[name] }, onUpdate: ({ value }) => Message.Typed({ name, value }) }).attr("name", name),
            FieldError(h, parts)?.children(error ?? "")
          )
      })
    return Form(h, {
      onEmit: () => Message.Submitted(),
      view: (form) =>
        FormRoot(h, form).children(
          field("project", "Project name", model.project === "" ? "Enter a project name." : undefined),
          field("code", "Three-letter code", /^[A-Z]{3}$/.test(model.code) ? undefined : "Use three capital letters, such as WRD."),
          FormActions(h).children(
            Button(h, { props: { type: "submit" } }).children("Create project"),
            FormStatus(h).children(model.sent ? `Created ${model.project}.` : "")
          )
        )
    })
  }
})

export default <Msg>(h: Html.H<Msg>) => NewProject(h, { key: "form-two-fields" })
