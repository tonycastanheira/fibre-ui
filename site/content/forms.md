---
description: Build forms from fields, validate them in update, and show errors that a screen reader hears and the keyboard lands on.
---

# Building forms

A form in Fibre UI is three things working together. The Effect UI kit's `Field` and `Form` tie each label, hint and error to its control and move focus to the first error. `Validation` from `effect/ui` works out each field's errors from what the person did. Fibre's parts give it the look. This page builds a form to add a learner, then looks at the sign-in and settings blocks.

```bash
bunx shadcn@latest add @fibre/field @fibre/form @fibre/input @fibre/button
```

## How the parts fit

Fibre doesn't wrap the kit's `Field` and `Form`. You call the kit's component, which keeps the state and writes the ids and ARIA, and draw each part it hands your `view` with Fibre's function of the same name:

| Fibre part | What it draws |
| --- | --- |
| `FieldRoot` | The box around a field. `orientation: "horizontal"` puts the text at the start and a small control at the end, for a settings row |
| `FieldLabel` | The visible name, a `<label>` pointing at the control. It turns the destructive colour while the field is invalid |
| `FieldDescription` | A hint under the control, read after its name. Pass `described: true` in the field's props whenever you draw it |
| `FieldError` | Why the field is invalid, with `role="alert"`, so it is read as it appears. `undefined` while the field is valid |
| `FormRoot` | A `<form>` with `novalidate`: one column of fields, up to 360px wide |
| `FormActions` | The row under the fields for the submit button and a status |
| `FormStatus` | The outcome of a submit, such as "Saved", in a polite live region |

The same pattern holds for the other controls: `Checkbox` from the kit, drawn with `CheckboxRoot` and `CheckboxIndicator`, and so on.

## One field

A field with a label and a text input:

```ts
import { Field } from "effect/ui/kit"
import { FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"

Field(h, {
  view: (field) =>
    FieldRoot(h, field).children(
      FieldLabel(h, field).children("Ward name"),
      Input(h, { element: field.control(h.input), props: { value: model.name }, onUpdate: ({ value }) => Msg.Typed({ value }) })
    )
})
```

`field.control(h.input)` makes the input the field's control, so the label names it and the hint and error are tied to it with no ids to write. `Input` takes it as its `element`, so both share one element. A `Textarea` goes in the same place: `field.control(Textarea(h))`.

Give each field a `key` when a view draws more than one.

## Validation

`Validation.make` takes each field's rules and a message for an empty value. The model keeps the form's `State`: the values as typed, which fields were edited or left, and whether a submit was tried. Errors are never stored; `validate` works them out each time, in `update` and in `view`.

```ts
import { Option, Schema } from "effect"
import { UiSchema, Validation } from "effect/ui"

const AddLearner = Validation.make({
  name: { required: "Enter the learner's name." },
  email: {
    required: "Enter an email address.",
    rules: [Validation.Rule.email("Use an address such as sam@example.com.")]
  }
})

const Name = Schema.Literals(["name", "email"])

const Msg = UiSchema.TaggedEnum({
  Changed: { name: Name, value: Schema.String },
  Submitted: {}
})

const Model = Schema.Struct({ form: AddLearner.State, status: Schema.String })
```

`change` records a value and `submit` records a tried submit. `validate(state).value` is `Some` only when every field passes, so it gates the submit:

```ts
init: () => ({ form: AddLearner.init({ name: "", email: "" }), status: "" }),
update: {
  Changed: ($, { name, value }) => ({ ...$.model, form: AddLearner.change($.model.form, name, value), status: "" }),
  Submitted: ($) => {
    const form = AddLearner.submit($.model.form)
    return Option.match(AddLearner.validate(form).value, {
      onNone: () => ({ ...$.model, form }),
      // A real app runs a Command that saves it here.
      onSome: ({ name }) => ({ ...$.model, form, status: `Added ${name}.` })
    })
  }
}
```

By default a field shows its error after the first submit. Pass `{ mode: "onChange" }` or `{ mode: "onBlur" }` to `Validation.make` to show it sooner; for `onBlur`, send a message from the input's `blur` and call `blur(state, name)`.

## Showing errors

`fieldValidationProps` turns a validated field into the `invalid` and `filled` props `Field` takes. While the field is invalid, the control gets `aria-invalid="true"` and points at the error, and `FieldError` draws it:

```ts
import { Field, fieldValidationProps, Form } from "effect/ui/kit"
import { Button } from "#ui/button"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormActions, FormRoot, FormStatus } from "#ui/form"
import { Input } from "#ui/input"

view: (h, model) => {
  const { fields } = AddLearner.validate(model.form)
  const field = (name: typeof Name.Type, label: string, type: string) => {
    const state = fields[name]
    return Field(h, {
      key: `add-learner-${name}`,
      props: fieldValidationProps(state),
      view: (parts) =>
        FieldRoot(h, parts).children(
          FieldLabel(h, parts).children(label),
          Input(h, { element: parts.control(h.input), props: { value: state.value }, onUpdate: ({ value }) => Msg.Changed({ name, value }) })
            .attrs({ name, type }),
          FieldError(h, parts)?.children(state._tag === "Invalid" ? state.errors[0] : "")
        )
    })
  }
  return Form(h, {
    onEmit: () => Msg.Submitted(),
    view: (form) =>
      FormRoot(h, form).children(
        field("name", "Name", "text"),
        field("email", "Email", "email"),
        FormActions(h).children(
          Button(h, { props: { type: "submit" } }).children("Add learner"),
          FormStatus(h).children(model.status)
        )
      )
  })
}
```

Submit it empty, and each field shows its error, read out as it appears, and focus moves to the first invalid control, with its text selected. Keyboard and screen reader users start at the top of what needs fixing. `FormStatus` stays in the view at all times, empty until there is something to say, so the outcome is read without moving focus.

A second button in `FormActions`, such as Cancel, is `type="button"`, so only the submit button submits.

> **Note.** The kit's message log records `Submitted` with every named control's value. Leave `name` off a password, and keep its value as `Schema.Redacted` in your own messages.

## Labels and hints

Every control needs a visible label. A hint goes under the control with `FieldDescription`, and the field must say it drew one:

```ts
Field(h, {
  props: { ...fieldValidationProps(state), described: true },
  view: (field) =>
    FieldRoot(h, field).children(
      FieldLabel(h, field).children("Release summary"),
      field.control(Textarea(h)).value(model.summary).on("input", ({ value }) => Msg.Typed({ value })),
      FieldDescription(h, field).children(`${model.summary.length} of 140 characters.`),
      FieldError(h, field)?.children("Shorten it to 140 characters or fewer.")
    )
})
```

Several fields under one heading go in a `Fieldset` from the kit, drawn with `FieldsetRoot` and `FieldsetLegend`. The legend names the group for a screen reader; always draw it. `props: { disabled: true }` disables every field in it, and `variant: "card"` on `FieldsetRoot` draws it as a bordered card.

## Other controls

| Component | Use it for |
| --- | --- |
| `checkbox` | A box that is ticked or not |
| `checkbox-group` | A named set of checkboxes, with a parent box that ticks them all |
| `radio-group` | One choice from a short list: one Tab stop, the arrow keys move and pick |
| `choice-cards` | Radio buttons as cards, for a choice that needs a sentence each, such as a plan |
| `switch` | A setting that is on or off and takes effect at once |
| `select` | A button that opens a list of options |
| `combobox` | A text input that filters a list as you type |
| `number-field` | A number with minus and plus buttons, kept within its range |
| `date-field` | A typed date in the locale's order |
| `date-picker` | A date field with a calendar |
| `password-input` | A password with a show button and the right `autocomplete` |
| `otp-field` | A one-time code split into slots |
| `slider` | A number, or a range, by dragging or with the arrow keys |
| `tag-input` | A field that collects tags |

Each has its own page in the [gallery](../components.html), with examples.

## Worked example: sign in

`SignInForm` is a whole sign-in card. It takes a `SignInModel` from your model, `email`, `password`, `passwordVisible`, `sending` and an optional `error`, and sends a message for each change:

```ts
import { SignInForm } from "#ui/sign-in-form"

SignInForm(h, {
  id: "sign-in",
  model,
  forgotHref: "/forgot",
  onEmail: (value) => Msg.Email({ value }),
  onPassword: (value) => Msg.Password({ value }),
  onTogglePassword: () => Msg.Toggled(),
  onSubmit: () => Msg.Submitted()
})
```

The fields carry the `autocomplete` values password managers look for, and `mode: "sign-up"` asks for a new password instead. A failure is one `error` for the whole form: it shows as an alert above the fields and marks both invalid. Never say which of the two was wrong. Clear `error` when you start sending, so the alert is read again if the server refuses a second time. The password is a `PasswordInput`, whose show button is a toggle a screen reader hears as pressed or not.

## Worked example: a settings page

`SettingsSection` is one part of a settings page: a heading and a sentence on the left, the fields on the right, stacked on a phone, and a `footer` for its own Save button and a note. Each section saves by itself, so wrap it in its own form:

```ts
import { buttonVariants } from "#ui/button"
import { SettingsSection } from "#ui/settings-section"

h.form.on("submit", () => Msg.Saved()).children(
  SettingsSection(h, {
    id: "ward",
    title: "Ward details",
    description: "Shown on rotas and handover notes.",
    children: [/* the fields */],
    footer: [
      h.span.class("me-auto text-muted-foreground").attr("role", "status").children(model.saved ? "Saved." : ""),
      h.button.class(buttonVariants({ size: "sm" })).attr("type", "submit").children("Save")
    ]
  })
)
```

The note is a `status`, so "Saved." is read out. Pass `danger: true` for the section that deletes things: it gets a red border and heading. For a list of on and off settings, use horizontal fields with a `switch` at the end of each row.

[Accessibility](accessibility.html) says more about labels, errors and focus across the components.
