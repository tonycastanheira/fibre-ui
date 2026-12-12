import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { InviteForm, type InviteFormLabels, type InviteSubmission } from "../ui/invite-form.ts"
import type { MultiSelectOption } from "../ui/multi-select.ts"

const groups: ReadonlyArray<MultiSelectOption> = [
  { value: "g-ward", label: "Ward 4B" },
  { value: "g-night", label: "Night shift" }
]

const Msg = UiSchema.TaggedEnum({
  Submitted: { json: Schema.String },
  Queried: { query: Schema.String }
})

const Initial = Schema.Struct({
  tab: Schema.optional(Schema.Literals(["emails", "csv"])),
  text: Schema.optional(Schema.String),
  file: Schema.optional(Schema.Struct({ name: Schema.String, text: Schema.String }))
})

const Page = Html.component({
  name: "InviteFormPage",
  props: Schema.Struct({ initial: Initial, portuguese: Schema.Boolean, submitting: Schema.Boolean, error: Schema.optional(Schema.String) }),
  model: Schema.Struct({ sent: Schema.Array(Schema.String), query: Schema.String }),
  message: Msg
}).make({
  init: () => ({ sent: [], query: "" }),
  update: {
    Submitted: ($, { json }) => ({ ...$.model, sent: [...$.model.sent, json] }),
    Queried: ($, { query }) => ({ ...$.model, query })
  },
  view: (h, model) =>
    h.main.children(
      InviteForm(h, {
        id: "invite",
        initial: h.props.initial,
        submitting: h.props.submitting,
        error: h.props.error,
        onSubmit: (submission: InviteSubmission) => Msg.Submitted({ json: JSON.stringify(submission) }),
        onGroupQuery: (query) => Msg.Queried({ query }),
        groupResults: groups.filter((group) => group.label.toLowerCase().includes(model.query.toLowerCase())),
        ...(h.props.portuguese ? { labels: portuguese, locale: "pt-BR" } : {})
      }),
      h.output.attr("data-sent", "").children(model.sent.join("|"))
    )
})

const portuguese: Partial<InviteFormLabels> = {
  summary: ({ count, formatted }) => (count === 1 ? "1 pessoa será convidada." : `${formatted} pessoas serão convidadas.`),
  skipped: ({ count, formatted }) => (count === 1 ? "1 linha ignorada:" : `${formatted} linhas ignoradas:`),
  skippedRow: ({ reason, row }) => `Linha ${row}: ${reason}`,
  noEmail: "sem e-mail",
  invalidEmail: "e-mail inválido",
  duplicate: "repetido"
}

type Props = {
  readonly initial?: typeof Initial.Type
  readonly portuguese?: boolean
  readonly submitting?: boolean
  readonly error?: string
}

const play = (steps: (p: HtmlPlay.HtmlPlay<any, any, any, any>) => Effect.Effect<void, unknown>, props: Props = {}) =>
  Effect.runPromise(
    HtmlPlay.make(Page, {
      initial: props.initial ?? {},
      portuguese: props.portuguese === true,
      submitting: props.submitting === true,
      ...(props.error === undefined ? {} : { error: props.error })
    }).pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      Effect.provide(TestHost.layer()),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )

const emails = HtmlLocator.role("textbox", { name: "Emails" })
const submit = Locator.attr("data-invite-submit")
const sent = Locator.attr("data-sent")
const summary = Locator.attr("data-invite-summary")
const skipped = Locator.attr("data-invite-skipped")
const tab = (name: string) => HtmlLocator.role("tab", { name })
const option = (name: string) => HtmlLocator.role("option", { name })
const combobox = (name: string) => HtmlLocator.role("combobox", { name })
const chooseFile = HtmlLocator.role("button", { name: "choose one" })

// 120 good rows, with a missing email, a bad one and a repeat among them: the item's own example.
const bigCsv = [
  "nome;e-mail;setor",
  ...Array.from({ length: 120 }, (_, index) => `Pessoa ${index + 1};pessoa${index + 1}@exemplo.com.br;UTI`),
  "Sem Email;;UTI",
  "Errado;errado-exemplo.com.br;UTI",
  "Repetida;PESSOA1@exemplo.com.br;UTI"
].join("\r\n")

describe("InviteForm", () => {
  test("has two tabs, Type emails first", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("tablist", { name: "How to add people" })).toHaveCount(1)
        yield* p.expect(tab("Type emails")).toHaveAttribute("aria-selected", "true")
        yield* p.expect(tab("Upload a CSV")).toHaveAttribute("aria-selected", "false")
        yield* p.expect(emails).toHaveCount(1)
        yield* p.click(tab("Upload a CSV"))
        yield* p.expect(chooseFile).toHaveCount(1)
        yield* p.expect(emails).toHaveCount(0)
      })))

  test("typed emails, with mixed separators, show as chips; an invalid one is marked in words", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(emails, "ana@example.com, ben@example.com\ncai@example.com ana@example.com nope@")
        const list = HtmlLocator.role("list", { name: "Emails found" })
        yield* p.expect(list).toHaveCount(1)
        yield* p.expect(Locator.attr("data-valid", "true")).toHaveCount(3)
        yield* p.expect(Locator.attr("data-valid", "false")).toHaveCount(1)
        yield* p.expect(Locator.attr("data-valid", "false")).toHaveText(/nope@\s*\(not an email\)/)
        yield* p.expect(summary).toHaveText("3 people will be invited.")
      })))

  test("submit sends each valid email once, the role and the groups' values", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(emails, "Ana@example.com ana@example.com ben@example.com bad")
        yield* p.click(combobox("Role"))
        yield* p.click(option("Admin"))
        yield* p.type(combobox("Groups to join"), "ward")
        yield* p.click(option("Ward 4B"))
        yield* p.click(submit)
        yield* p.expect(sent).toHaveText(JSON.stringify({
          emails: [{ email: "Ana@example.com" }, { email: "ben@example.com" }],
          role: "admin",
          groups: ["g-ward"]
        }))
      })))

  test("the role is Learner by default, and nothing is sent with nobody to invite", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(combobox("Role")).toHaveText(/Learner/)
        yield* p.expect(submit).toHaveAttribute("aria-disabled", "true")
        yield* p.click(submit)
        yield* p.expectIgnored()
        yield* p.type(emails, "not-an-email")
        yield* p.click(submit)
        yield* p.expectIgnored()
        yield* p.expect(sent).toHaveText("")
      })))

  test("nothing is sent while submitting, and an error shows in an alert", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("alert")).toHaveText("Those invites couldn't be sent.")
        yield* p.click(submit)
        yield* p.expectIgnored()
        yield* p.expect(sent).toHaveText("")
      }), { initial: { text: "ana@example.com" }, submitting: true, error: "Those invites couldn't be sent." }))

  test("a dropped CSV with semicolons and a byte-order mark: columns guessed, five rows previewed, skipped rows listed", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(tab("Upload a CSV"))
        yield* p.drop(chooseFile, { files: [new File(["﻿", bigCsv], "equipe.csv", { type: "text/csv" })] })
        yield* p.expect(Locator.text("Using equipe.csv")).toHaveCount(1)
        yield* p.expect(combobox("Email column")).toHaveText(/e-mail/)
        yield* p.expect(combobox("Name column")).toHaveText(/nome/)
        const preview = HtmlLocator.role("region", { name: "First rows of equipe.csv" })
        yield* p.expect(preview).toHaveCount(1)
        // A header row and five rows.
        yield* p.expect(HtmlLocator.role("row")).toHaveCount(6)
        yield* p.expect(HtmlLocator.role("columnheader", { name: "nome" })).toHaveCount(1)
        yield* p.expect(summary).toHaveText(/120 people will be invited\.\s*3 rows skipped:/)
        yield* p.expect(skipped).toHaveText(/Row 122: no email\s*Row 123: invalid email\s*Row 124: duplicate/)
      })))

  test("the CSV is submitted with names, without the skipped rows", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(submit)
        yield* p.expect(sent).toHaveText(JSON.stringify({
          emails: [{ email: "ana@example.com", name: "Okafor, Ana" }, { email: "ben@example.com" }],
          role: "learner",
          groups: []
        }))
      }), {
      initial: {
        tab: "csv",
        file: { name: "team.csv", text: "Email,Name\nana@example.com,\"Okafor, Ana\"\nben@example.com,\nANA@example.com,Again\n" }
      }
    }))

  test("choosing other columns changes who is invited", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(combobox("Email column")).toHaveText(/Choose a column/)
        yield* p.expect(summary).toHaveText("")
        yield* p.click(combobox("Email column"))
        yield* p.click(option("Work address"))
        yield* p.expect(summary).toHaveText(/2 people will be invited\./)
        yield* p.click(combobox("Name column"))
        yield* p.click(option("Who"))
        yield* p.click(submit)
        yield* p.expect(sent).toHaveText(JSON.stringify({
          emails: [{ email: "ana@example.com", name: "Ana" }, { email: "ben@example.com", name: "Ben" }],
          role: "learner",
          groups: []
        }))
      }), { initial: { tab: "csv", file: { name: "odd.csv", text: "Who,Work address\nAna,ana@example.com\nBen,ben@example.com" } } }))

  test("a file that isn't a CSV, or two files, are refused with a reason", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(tab("Upload a CSV"))
        yield* p.drop(chooseFile, { files: [new File(["x"], "photo.png", { type: "image/png" })] })
        yield* p.expect(HtmlLocator.role("alert")).toHaveText("That isn't a CSV file.")
        yield* p.drop(chooseFile, { files: [new File(["a"], "a.csv"), new File(["b"], "b.csv")] })
        yield* p.expect(HtmlLocator.role("alert")).toHaveText("Choose one file at a time.")
      })))

  test("removing the file clears the preview", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(HtmlLocator.role("button", { name: "Remove team.csv" }))
        yield* p.expect(Locator.text("Using team.csv")).toHaveCount(0)
        yield* p.expect(HtmlLocator.role("table")).toHaveCount(0)
        // The Remove button went with the file, so focus goes to "choose one".
        yield* p.expect(chooseFile).toBeFocused()
      }), { initial: { tab: "csv", file: { name: "team.csv", text: "email\nana@example.com" } } }))

  test("the summary and skipped rows in Portuguese, with numbers for the locale", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(tab("Upload a CSV"))
        yield* p.drop(chooseFile, {
          files: [new File([`nome;e-mail\n${Array.from({ length: 1200 }, (_, index) => `P${index};p${index}@exemplo.com.br`).join("\n")}\nX;`], "grande.csv")]
        })
        yield* p.expect(summary).toHaveText(/1\.200 pessoas serão convidadas\.\s*1 linha ignorada:/)
        yield* p.expect(skipped).toHaveText("Linha 1.202: sem e-mail")
      }), { portuguese: true }))

  test("the groups field asks the app to search", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(combobox("Groups to join"), "night")
        yield* p.expect(option("Night shift")).toHaveCount(1)
        yield* p.expect(option("Ward 4B")).toHaveCount(0)
      })))
})
