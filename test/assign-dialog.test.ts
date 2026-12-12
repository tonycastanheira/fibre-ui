import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { AssignDialog, type AssignDialogLabels } from "../ui/assign-dialog.ts"
import type { MultiSelectOption } from "../ui/multi-select.ts"

const everyone: ReadonlyArray<MultiSelectOption> = [
  { value: "ana", label: "Ana Souza", group: "People", description: "ana@example.com" },
  { value: "ward", label: "Ward 4B", group: "Groups", description: "42 members" }
]

// How many people each choice reaches, as the app would count them.
const reach: Readonly<Record<string, number>> = { ana: 1, ward: 42 }

const portuguese: Partial<AssignDialogLabels> = {
  title: ({ course }) => `Atribuir ${course}`,
  summary: ({ due, people, plural }) => {
    const who = plural === "one" ? `${people} pessoa` : `${people} pessoas`
    return due === undefined ? `${who}, sem prazo` : `${who}, prazo ${due}`
  }
}

const Option = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  group: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  avatar: Schema.optional(Schema.String)
})

const Msg = UiSchema.TaggedEnum({
  Opened: {},
  Closed: {},
  Queried: { query: Schema.String },
  Changed: { selected: Schema.Array(Option) },
  Dated: { due: Schema.optional(Schema.Date) },
  Reminded: { reminders: Schema.Boolean },
  Submitted: {}
})

const Page = Html.component({
  name: "AssignDialogPage",
  props: Schema.Struct({
    open: Schema.Boolean,
    start: Schema.Array(Schema.String),
    due: Schema.optional(Schema.Date),
    error: Schema.optional(Schema.String),
    portuguese: Schema.optional(Schema.Boolean)
  }),
  model: Schema.Struct({
    open: Schema.Boolean,
    selected: Schema.Array(Option),
    query: Schema.String,
    due: Schema.optional(Schema.Date),
    reminders: Schema.Boolean,
    submitted: Schema.Number
  }),
  message: Msg
}).make({
  init: ($) => ({
    open: $.props.open,
    selected: everyone.filter((option) => $.props.start.includes(option.value)),
    query: "",
    ...($.props.due === undefined ? {} : { due: $.props.due }),
    reminders: true,
    submitted: 0
  }),
  update: {
    Opened: ($) => ({ ...$.model, open: true }),
    Closed: ($) => ({ ...$.model, open: false }),
    Queried: ($, { query }) => ({ ...$.model, query }),
    Changed: ($, { selected }) => ({ ...$.model, selected }),
    Dated: ($, { due }) => {
      const { due: _, ...rest } = $.model
      return due === undefined ? rest : { ...rest, due }
    },
    Reminded: ($, { reminders }) => ({ ...$.model, reminders }),
    Submitted: ($) => ({ ...$.model, submitted: $.model.submitted + 1 })
  },
  view: (h, model) =>
    h.main.children(
      h.button.attr("type", "button").on("click", Msg.Opened()).children("Assign course"),
      AssignDialog(h, {
        id: "assign",
        open: model.open,
        course: { title: "Hand hygiene" },
        people: {
          selected: model.selected,
          query: model.query,
          results: everyone.filter((option) => option.label.toLowerCase().includes(model.query.toLowerCase())),
          onQuery: (query) => Msg.Queried({ query }),
          onChange: (selected) => Msg.Changed({ selected })
        },
        due: model.due,
        onDue: (due) => Msg.Dated(due === undefined ? {} : { due }),
        reminders: model.reminders,
        onReminders: (reminders) => Msg.Reminded({ reminders }),
        summary: { people: model.selected.reduce((sum, option) => sum + (reach[option.value] ?? 0), 0) },
        error: h.props.error,
        onSubmit: () => Msg.Submitted(),
        onClose: () => Msg.Closed(),
        now: new Date(2026, 11, 11),
        locale: h.props.portuguese === true ? "pt-BR" : "en-GB",
        labels: h.props.portuguese === true ? portuguese : undefined
      }),
      h.output.attr("data-submitted", "").children(String(model.submitted)),
      h.output.attr("data-due", "").children(model.due === undefined ? "" : model.due.toDateString())
    )
})

type Props = {
  readonly open: boolean
  readonly start: ReadonlyArray<string>
  readonly due?: Date
  readonly error?: string
  readonly portuguese?: boolean
}

const play = (steps: (p: HtmlPlay.HtmlPlay<any, any, any, any>) => Effect.Effect<void, unknown>, props: Props) =>
  Effect.runPromise(
    HtmlPlay.make(Page, props).pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      Effect.provide(TestHost.layer()),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )

const button = (name: string | RegExp) => HtmlLocator.role("button", { name })
const dialog = HtmlLocator.role("dialog", { name: "Assign Hand hygiene" })
const summary = Locator.attr("data-assign-summary")

describe("AssignDialog", () => {
  test("is a dialog named by its title, with the people, due date and reminders fields", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(dialog).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("combobox", { name: "People and groups" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("textbox", { name: /Due date/ })).toHaveCount(1)
        const reminders = HtmlLocator.role("switch", { name: "Send reminder emails" })
        yield* p.expect(reminders).toHaveAttribute("aria-checked", "true")
        yield* p.expect(Locator.text("3 days before and on the due date")).toHaveCount(1)
      }), { open: true, start: [] }))

  test("Assign is disabled until someone is chosen", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(button("Assign")).toHaveAttribute("disabled", "")
        yield* p.expect(summary).toHaveCount(0)
        yield* p.type(HtmlLocator.role("combobox"), "ward")
        yield* p.click(HtmlLocator.role("option", { name: /Ward 4B/ }))
        yield* p.expect(Locator.and(button("Assign"), Locator.attr("disabled"))).toHaveCount(0)
        yield* p.click(button("Assign"))
        yield* p.expect(Locator.attr("data-submitted")).toHaveText("1")
      }), { open: true, start: [] }))

  test("the summary counts people with the right plural and writes the due date", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(summary).toHaveText("43 people, due 20 January 2027")
        yield* p.click(button("Remove Ward 4B"))
        yield* p.expect(summary).toHaveText("1 person, due 20 January 2027")
      }), { open: true, start: ["ana", "ward"], due: new Date(2027, 0, 20) }))

  test("the summary says there is no due date when none is set", () =>
    play((p) => p.expect(summary).toHaveText("42 people, no due date"), { open: true, start: ["ward"] }))

  test("in Portuguese, the summary takes the labels' words, the locale's plural and date", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("dialog", { name: "Atribuir Hand hygiene" })).toHaveCount(1)
        yield* p.expect(summary).toHaveText("43 pessoas, prazo 20 de janeiro de 2027")
        yield* p.click(button("Remove Ward 4B"))
        yield* p.expect(summary).toHaveText("1 pessoa, prazo 20 de janeiro de 2027")
      }), { open: true, start: ["ana", "ward"], due: new Date(2027, 0, 20), portuguese: true }))

  test("past days are refused: disabled in the calendar, and a typed one is not sent", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Choose the due date"))
        yield* p.expect(button(/^Thursday, 10 December 2026/)).toHaveAttribute("disabled", "")
        yield* p.expect(Locator.and(button(/^Friday, 11 December 2026/), Locator.attr("disabled"))).toHaveCount(0)
        yield* p.click(button(/^Monday, 14 December 2026/))
        yield* p.expect(Locator.attr("data-due")).toHaveText(new Date(2026, 11, 14).toDateString())
        const field = HtmlLocator.role("textbox", { name: /Due date/ })
        yield* p.type(field, "01/12/2026")
        yield* p.keydown(field, "Enter")
        yield* p.expect(Locator.attr("data-due")).toHaveText(new Date(2026, 11, 14).toDateString())
      }), { open: true, start: [] }))

  test("an error shows in an alert above the buttons", () =>
    play((p) =>
      Effect.gen(function*() {
        const alert = HtmlLocator.role("alert")
        yield* p.expect(alert).toHaveText("The assignment could not be saved. Try again.")
        yield* p.expect(Locator.inside(dialog, alert)).toHaveCount(1)
      }), { open: true, start: ["ana"], error: "The assignment could not be saved. Try again." }))

  // The kit's Dialog gives focus back to the opener with the real DOM, which
  // this host doesn't run: `e2e/assign-dialog.e2e.ts` checks it in Chromium.
  // Here: Cancel and the close button both ask the app to close.
  test("Cancel and the close button send onClose, and the dialog goes", () =>
    play((p) =>
      Effect.gen(function*() {
        const opener = button("Assign course")
        yield* p.click(opener)
        yield* p.expect(dialog).toHaveCount(1)
        yield* p.click(button("Cancel"))
        yield* p.expect(dialog).toHaveCount(0)
        yield* p.click(opener)
        yield* p.click(button("Close"))
        yield* p.expect(dialog).toHaveCount(0)
      }), { open: false, start: [] }))
})
