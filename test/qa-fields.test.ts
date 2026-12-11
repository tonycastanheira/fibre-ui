// Regression tests for the field components' browser QA: input, textarea,
// field, fieldset, form, number field, one-time code and file drop. Every
// playground preview is now a working control, as its code says; the clear
// button example gives focus back; the single-image drop keeps its trigger.
// Layout-only fixes (the eight-slot code fitting a 320px screen, the form
// card's 6px radius) were checked in Chromium; here their classes are held.
import { readFileSync } from "node:fs"
import { Effect, Schema } from "effect"
import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import ClearButton from "../site/examples/input/03-with-a-clear-button.ts"
import SingleImage from "../site/examples/file-drop/02-single-image.ts"
import FieldPlayground from "../site/playgrounds/field.ts"
import FieldsetPlayground from "../site/playgrounds/fieldset.ts"
import FileDropPlayground from "../site/playgrounds/file-drop.ts"
import FormPlayground from "../site/playgrounds/form.ts"
import InputPlayground from "../site/playgrounds/input.ts"
import NumberFieldPlayground from "../site/playgrounds/number-field.ts"
import OtpFieldPlayground from "../site/playgrounds/otp-field.ts"
import TextareaPlayground from "../site/playgrounds/textarea.ts"

const run = <A, R>(mount: Effect.Effect<A, unknown, R>, steps: (p: A) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>
  )

const textbox = (name: string) => HtmlLocator.role("textbox", { name })
const toggle = (name: string) => HtmlLocator.role("switch", { name })

const pageOf = (name: string, view: <Msg>(h: Html.H<Msg>) => View.Child<Msg>) =>
  Html.component({ name, model: Schema.Struct({}), message: UiSchema.TaggedEnum({ Noop: {} }) }).make({
    init: () => ({}),
    update: { Noop: ($) => $.model },
    view: (h) => h.main.children(view(h))
  })

describe("input", () => {
  test("the clear button example gives focus back to the input once the button is gone", () =>
    run(HtmlPlay.make(pageOf("QaFieldsClear", ClearButton), {}), (p) =>
      Effect.gen(function*() {
        const clear = HtmlLocator.role("button", { name: "Clear the search" })
        yield* p.click(clear)
        yield* p.expect(clear).toHaveCount(0)
        yield* p.expect(textbox("Search files")).toHaveValue("")
        yield* p.expect(textbox("Search files")).toBeFocused()
      })
    ))

  test("the playground preview takes typing, and its invalid state says why", () =>
    run(HtmlPlay.make(InputPlayground, {}), (p) =>
      Effect.gen(function*() {
        const email = textbox("Email")
        yield* p.type(email, "sam@example.com")
        yield* p.expect(email).toHaveValue("sam@example.com")
        yield* p.click(toggle("Invalid"))
        yield* p.expect(email).toHaveAttribute("aria-invalid", "true")
        yield* p.expect(email).toHaveAttribute("aria-describedby", "playground-input-error")
        yield* p.expect(Locator.attr("id", "playground-input-error")).toHaveText("Enter an email like name@example.com.")
        yield* p.expect(Locator.text("aria-describedby\": \"email-error\"")).toHaveCount(1)
      })
    ))
})

describe("textarea", () => {
  test("the playground preview takes typing, and its invalid state says why", () =>
    run(HtmlPlay.make(TextareaPlayground, {}), (p) =>
      Effect.gen(function*() {
        const note = textbox("Handover note")
        yield* p.type(note, "Use the west door.")
        yield* p.expect(note).toHaveValue("Use the west door.")
        yield* p.click(toggle("Invalid"))
        yield* p.expect(note).toHaveAttribute("aria-describedby", "playground-textarea-error")
        yield* p.expect(Locator.attr("id", "playground-textarea-error")).toHaveText("Say which entrance to use instead.")
      })
    ))
})

describe("field", () => {
  test("the playground preview is invalid while empty, as its code says, and typing fixes it", () =>
    run(HtmlPlay.make(FieldPlayground, {}), (p) =>
      Effect.gen(function*() {
        const ward = textbox("Ward name")
        yield* p.type(ward, "Cedar ward")
        yield* p.expect(ward).toHaveValue("Cedar ward")
        yield* p.click(toggle("Invalid"))
        yield* p.expect(ward).toHaveValue("")
        yield* p.expect(ward).toHaveAttribute("aria-invalid", "true")
        yield* p.expect(HtmlLocator.role("alert")).toHaveText("Enter a ward name.")
        yield* p.type(ward, "Oak")
        yield* p.expect(HtmlLocator.role("alert")).toHaveCount(0)
      })
    ))

  test("the disabled example says the hint keeps full contrast, as the docs do", () => {
    const source = readFileSync("site/examples/field/03-disabled.ts", "utf8")
    expect(source).toContain("The hint keeps full contrast")
    expect(source).not.toContain("dims the label and hint")
  })
})

describe("fieldset", () => {
  test("the playground preview takes typing, and disabling it disables the fields", () =>
    run(HtmlPlay.make(FieldsetPlayground, {}), (p) =>
      Effect.gen(function*() {
        yield* p.type(textbox("Street"), "4 Quay Lane")
        yield* p.expect(textbox("Street")).toHaveValue("4 Quay Lane")
        yield* p.click(toggle("Disabled"))
        yield* p.expect(textbox("Town")).toBeDisabled()
        yield* p.expect(HtmlLocator.role("group", { name: "Delivery address" })).toHaveCount(1)
      })
    ))
})

describe("form", () => {
  test("the playground preview is a working form: a bad submit shows the error, a good one the status", () =>
    run(HtmlPlay.make(FormPlayground, {}), (p) =>
      Effect.gen(function*() {
        const email = textbox("Email")
        const status = Locator.and(HtmlLocator.role("status"), Locator.tag("p"))
        yield* p.expect(status).toHaveText("Invite sent.")
        yield* p.type(email, "sam@")
        yield* p.expect(status).toHaveText("")
        yield* p.submit(email)
        yield* p.expect(email).toHaveAttribute("aria-invalid", "true")
        yield* p.expect(HtmlLocator.role("alert")).toHaveText("Enter an email like name@example.com.")
        yield* p.type(email, "sam@example.com")
        yield* p.submit(email)
        yield* p.expect(HtmlLocator.role("alert")).toHaveCount(0)
        yield* p.expect(status).toHaveText("Invite sent.")
      })
    ))

  test("the card example uses Fibre's 6px radius", () => {
    expect(readFileSync("site/examples/form/02-in-a-card-with-cancel.ts", "utf8")).toContain("rounded-md border bg-card")
  })
})

describe("number field", () => {
  test("the playground preview steps with the arrow keys", () =>
    run(HtmlPlay.make(NumberFieldPlayground, {}), (p) =>
      Effect.gen(function*() {
        const beds = textbox("Beds available")
        yield* p.expect(beds).toHaveValue("12")
        yield* p.keydown(beds, "ArrowUp")
        yield* p.expect(beds).toHaveValue("13")
        yield* p.keydown(beds, "ArrowDown")
        yield* p.keydown(beds, "ArrowDown", { shift: true })
        yield* p.expect(beds).toHaveValue("2")
      })
    ))
})

describe("otp field", () => {
  test("the playground preview takes a typed character", () =>
    run(HtmlPlay.make(OtpFieldPlayground, {}), (p) =>
      Effect.gen(function*() {
        // The test host runs no mounts, so the slots aren't named by the label here.
        const fourth = Locator.attr("id", "otp-field-playground-code-4")
        yield* p.type(fourth, "5")
        yield* p.expect(fourth).toHaveValue("5")
      })
    ))

  test("the eight-slot example narrows its slots below 640px, and docs say Delete closes the gap", () => {
    const source = readFileSync("site/examples/otp-field/02-letters-and-digits.ts", "utf8")
    expect(source).toContain("max-sm:w-6")
    expect(source).toContain("OTPFieldSeparator(h, { class: \"max-sm:hidden\" })")
    expect(readFileSync("site/docs/otp-field.ts", "utf8")).toContain("stays in the slot. Later characters move back")
  })
})

describe("file drop", () => {
  test("the playground preview lists dropped files", () =>
    run(HtmlPlay.make(FileDropPlayground, {}), (p) =>
      Effect.gen(function*() {
        yield* p.drop(HtmlLocator.role("button", { name: "choose files" }), {
          files: [new File(["a"], "ward.png", { type: "image/png" })]
        })
        yield* p.expect(Locator.text("Added: ward.png")).toHaveCount(1)
      })
    ))

  test("the single-image example keeps a trigger after an image is chosen", () =>
    run(HtmlPlay.make(pageOf("QaFieldsSingleImage", SingleImage), {}), (p) =>
      Effect.gen(function*() {
        yield* p.drop(HtmlLocator.role("button", { name: "choose an image" }), {
          files: [new File(["a"], "ward.png", { type: "image/png" })]
        })
        yield* p.expect(Locator.text("ward.png", { exact: true })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("button", { name: "choose another image" })).toHaveAttribute("type", "button")
      })
    ))
})
