// Fibre's styled parts over the kit's text and form controls: input, textarea,
// field, fieldset, form, number field, one-time code and file drop.
import { Effect, Redacted, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Field, Fieldset, FileDrop, Form, NumberField, OTPField } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "../ui/field.ts"
import { FieldsetDescription, FieldsetLegend, FieldsetRoot } from "../ui/fieldset.ts"
import { FileDropButton, FileDropHint, FileDropTitle, FileDropTrigger, FileDropZone } from "../ui/file-drop.ts"
import { FormActions, FormRoot, FormStatus } from "../ui/form.ts"
import { Input, InputAction, InputAddon, InputGroup, InputIcon } from "../ui/input.ts"
import {
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldLabel,
  NumberFieldRoot
} from "../ui/number-field.ts"
import { OTPFieldGroup, OTPFieldInput, OTPFieldRoot, OTPFieldSeparator } from "../ui/otp-field.ts"
import { Switch } from "../ui/switch.ts"
import { Textarea } from "../ui/textarea.ts"

const Msg = UiSchema.TaggedEnum({
  Name: { value: Schema.String },
  Site: { value: Schema.String },
  Bio: { value: Schema.String },
  Email: { value: Schema.String },
  Submitted: {},
  Lock: {},
  Count: { value: Schema.NullOr(Schema.Number) },
  Code: { value: Schema.Redacted(Schema.String) },
  Files: { count: Schema.Number },
  Refused: { reason: Schema.String },
  Cleared: {}
})

const Page = Html.component({
  name: "KitFieldsPage",
  model: Schema.Struct({
    name: Schema.String,
    site: Schema.String,
    bio: Schema.String,
    email: Schema.String,
    tried: Schema.Boolean,
    locked: Schema.Boolean,
    count: Schema.NullOr(Schema.Number),
    code: Schema.Redacted(Schema.String),
    files: Schema.Number,
    refused: Schema.String
  }),
  message: Msg
}).make({
  init: () => ({
    name: "",
    site: "fibre-ui.dev",
    bio: "",
    email: "",
    tried: false,
    locked: false,
    count: 2,
    code: Redacted.make(""),
    files: 0,
    refused: ""
  }),
  update: {
    Name: ($, { value }) => ({ ...$.model, name: value }),
    Site: ($, { value }) => ({ ...$.model, site: value }),
    Bio: ($, { value }) => ({ ...$.model, bio: value }),
    Email: ($, { value }) => ({ ...$.model, email: value }),
    Submitted: ($) => ({ ...$.model, tried: true }),
    Lock: ($) => ({ ...$.model, locked: !$.model.locked }),
    Count: ($, { value }) => ({ ...$.model, count: value }),
    Code: ($, { value }) => ({ ...$.model, code: value }),
    Files: ($, { count }) => ({ ...$.model, files: $.model.files + count }),
    Refused: ($, { reason }) => ({ ...$.model, refused: reason }),
    Cleared: ($) => ({ ...$.model, site: "" })
  },
  view: (h, model) => {
    const emailInvalid = model.tried && !model.email.includes("@")
    return h.main.children(
      h.label.attr("for", "name").children("Name"),
      Input(h, { size: "lg", props: { value: model.name }, onUpdate: ({ value }) => Msg.Name({ value }) }).attr("id", "name"),
      h.label.attr("for", "site").children("Website"),
      InputGroup(h).children(
        InputIcon(h).children(h.svg.attr("viewBox", "0 0 16 16")),
        InputAddon(h).children("https://"),
        Input(h, { props: { value: model.site }, onUpdate: ({ value }) => Msg.Site({ value }) }).attr("id", "site"),
        InputAction(h).attr("aria-label", "Clear the website").on("click", Msg.Cleared())
      ),
      h.label.attr("for", "workspace").children("Workspace"),
      Input(h, { props: { value: "ws_1", disabled: true } }).attr("id", "workspace"),
      h.label.attr("for", "bio").children("Bio"),
      Textarea(h, { autoResize: true }).attr("id", "bio").value(model.bio).on("input", ({ value }) => Msg.Bio({ value })),
      h.button.attr("type", "button").on("click", Msg.Lock()).children("Lock"),
      Fieldset(h, {
        props: { disabled: model.locked },
        view: (fieldset) =>
          FieldsetRoot(h, fieldset, { variant: "card" }).children(
            FieldsetLegend(h, fieldset).children("Billing details"),
            FieldsetDescription(h).children("Printed on every invoice."),
            Field(h, {
              key: "company",
              props: { described: true },
              view: (field) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Company"),
                  Input(h, { element: field.control(h.input), props: { value: "" } }).attr("name", "company"),
                  FieldDescription(h, field).children("As registered.")
                )
            })
          )
      }),
      Field(h, {
        key: "alerts",
        props: { described: true },
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLabel(h, field).children("Email alerts"),
            Switch(h, { element: field.control(h.button), props: { checked: false } }),
            FieldDescription(h, field).children("A message when a report is ready.")
          )
      }),
      Form(h, {
        onEmit: () => Msg.Submitted(),
        view: (form) =>
          FormRoot(h, form).attr("aria-label", "Subscribe").children(
            Field(h, {
              key: "email",
              props: { invalid: emailInvalid },
              view: (field) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Work email"),
                  Input(h, {
                    element: field.control(h.input),
                    props: { value: model.email },
                    onUpdate: ({ value }) => Msg.Email({ value })
                  }).attr("type", "email"),
                  FieldError(h, field)?.children("Enter an email like name@example.com.")
                )
            }),
            FormActions(h).children(
              h.button.attr("type", "submit").children("Subscribe"),
              FormStatus(h).children(model.tried && !emailInvalid ? "Subscribed." : "")
            )
          )
      }),
      NumberField(h, {
        key: "count",
        props: { value: model.count, min: 0, max: 3 },
        onEmit: { Updated: ({ value }) => Msg.Count({ value }), Committed: () => undefined },
        view: (numberField) =>
          NumberFieldRoot(h, numberField).children(
            NumberFieldLabel(h, numberField).attr("for", "count").children("Nurses"),
            NumberFieldGroup(h, numberField).children(
              NumberFieldDecrement(h, numberField),
              NumberFieldInput(h, numberField, { element: h.input.attr("id", "count") }),
              NumberFieldIncrement(h, numberField)
            )
          )
      }),
      OTPField(h, {
        key: "code",
        props: { value: model.code, length: 4 },
        onEmit: { Updated: ({ value }) => Msg.Code({ value }), Completed: () => undefined, Rejected: () => undefined },
        view: (otpField) =>
          OTPFieldRoot(h, otpField).attr("aria-label", "Verification code").children(
            OTPFieldGroup(h).children(...[0, 1].map((index) => OTPFieldInput(h, otpField, { index }))),
            OTPFieldSeparator(h),
            OTPFieldGroup(h).children(...[2, 3].map((index) => OTPFieldInput(h, otpField, { index, size: "lg" })))
          )
      }),
      FileDrop(h, {
        key: "files",
        props: { multiple: true },
        onEmit: { Picked: ({ files }) => Msg.Files({ count: files.length }), Rejected: ({ reason }) => Msg.Refused({ reason }) },
        view: (fileDrop) =>
          FileDropZone(h, fileDrop).attr("data-testid", "zone").children(
            FileDropTitle(h).children("Drop files here, or ", FileDropTrigger(h, fileDrop).children("choose files")),
            FileDropHint(h).children("Any file.")
          )
      }),
      FileDrop(h, {
        key: "upload",
        props: { disabled: true },
        onEmit: { Picked: ({ files }) => Msg.Files({ count: files.length }), Rejected: ({ reason }) => Msg.Refused({ reason }) },
        view: (fileDrop) => FileDropButton(h, fileDrop).children("Upload")
      }),
      h.output.attrs({
        "data-name": model.name,
        "data-site": model.site,
        "data-bio": model.bio,
        "data-count": model.count === null ? "" : String(model.count),
        "data-code": Redacted.value(model.code),
        "data-files": String(model.files)
      })
    )
  }
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const output = Locator.tag("output")
const formStatus = Locator.and(HtmlLocator.role("status"), Locator.tag("p"))
const textbox = (name: string) => HtmlLocator.role("textbox", { name })

describe("Input", () => {
  test("is a labelled text box that reports each edit, and a disabled one is disabled", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(textbox("Name"), "Ada")
        yield* p.expect(output).toHaveAttribute("data-name", "Ada")
        yield* p.expect(textbox("Name")).toHaveValue("Ada")
        yield* p.expect(textbox("Workspace")).toBeDisabled()
        yield* p.expect(textbox("Workspace")).toHaveAttribute("data-disabled", "")
      })
    ))

  test("InputGroup holds an input, a hidden icon, an addon and a named action", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(textbox("Website")).toHaveValue("fibre-ui.dev")
        // The group's icon and addon, and the alerts switch's thumb.
        yield* p.expect(Locator.and(Locator.tag("span"), Locator.attr("aria-hidden", "true"))).toHaveCount(3)
        const clear = HtmlLocator.role("button", { name: "Clear the website" })
        yield* p.expect(clear).toHaveAttribute("type", "button")
        yield* p.click(clear)
        yield* p.expect(output).toHaveAttribute("data-site", "")
      })
    ))
})

describe("Textarea", () => {
  test("is a labelled multi-line text box", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(textbox("Bio"), "Line one")
        yield* p.expect(output).toHaveAttribute("data-bio", "Line one")
        yield* p.expect(Locator.tag("textarea")).toHaveCount(1)
      })
    ))
})

describe("Field and Fieldset", () => {
  test("a switch drawn through the field's control takes the field's label", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("switch", { name: "Email alerts" })).toHaveCount(1)
      })
    ))

  test("the label and description reach the control, and the fieldset is a named group", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("group", { name: "Billing details" })).toHaveCount(1)
        const company = textbox("Company")
        yield* p.expect(company).toHaveCount(1)
        yield* p.expect(company).toBeDisabled(false)
      })
    ))

  test("disabling the fieldset disables the field inside", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("button", { name: "Lock" }))
        yield* p.expect(Locator.tag("fieldset")).toHaveAttribute("data-disabled", "")
        yield* p.expect(textbox("Company")).toBeDisabled()
      })
    ))
})

describe("Form", () => {
  test("a failed submit marks the field invalid and shows the error", () =>
    play((p) =>
      Effect.gen(function*() {
        const email = textbox("Work email")
        yield* p.expect(HtmlLocator.role("alert")).toHaveCount(0)
        yield* p.expect(formStatus).toHaveText("")
        yield* p.submit(HtmlLocator.role("form", { name: "Subscribe" }))
        yield* p.expect(email).toHaveAttribute("aria-invalid", "true")
        yield* p.expect(HtmlLocator.role("alert")).toHaveText("Enter an email like name@example.com.")
        yield* p.type(email, "ada@example.com")
        yield* p.submit(HtmlLocator.role("form", { name: "Subscribe" }))
        yield* p.expect(HtmlLocator.role("alert")).toHaveCount(0)
        yield* p.expect(formStatus).toHaveText("Subscribed.")
      })
    ))
})

describe("NumberField", () => {
  test("steps with the arrow keys and the named buttons, within its bounds", () =>
    play((p) =>
      Effect.gen(function*() {
        const input = textbox("Nurses")
        yield* p.expect(input).toHaveValue("2")
        yield* p.expect(HtmlLocator.role("group", {})).toHaveCount(3)
        yield* p.keydown(input, "ArrowUp")
        yield* p.expect(output).toHaveAttribute("data-count", "3")
        const increase = HtmlLocator.role("button", { name: "Increase" })
        yield* p.expect(increase).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(increase).toHaveAttribute("tabindex", "-1")
        yield* p.keydown(input, "ArrowDown")
        yield* p.expect(output).toHaveAttribute("data-count", "2")
        yield* p.expect(HtmlLocator.role("button", { name: "Decrease" })).toHaveAttribute("aria-controls", "count")
      })
    ))
})

describe("OTPField", () => {
  test("is a named group of slots, each named by its place", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("group", { name: "Verification code" })).toHaveCount(1)
        const first = textbox("Verification code 1 of 4")
        yield* p.expect(first).toHaveAttribute("autocomplete", "one-time-code")
        yield* p.type(first, "7")
        yield* p.expect(output).toHaveAttribute("data-code", "7")
      })
    ))
})

describe("FileDrop", () => {
  test("the trigger is a button, a drop is reported, and a disabled upload button is disabled", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("button", { name: "choose files" })).toHaveAttribute("type", "button")
        yield* p.drop(Locator.attr("data-testid", "zone"), { files: [new File(["a"], "a.txt"), new File(["b"], "b.txt")] })
        yield* p.expect(output).toHaveAttribute("data-files", "2")
        yield* p.expect(HtmlLocator.role("button", { name: "Upload" })).toBeDisabled()
      })
    ))
})
