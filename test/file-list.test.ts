import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { FileList, fileListFocusAfterRemove, type FileListItem, formatFileSize } from "../ui/file-list.ts"

const longName = `${"Quarterly clinical governance review and handover notes ".repeat(3).slice(0, 116)}.pdf`

const start: ReadonlyArray<FileListItem> = [
  { id: "a", name: "Onboarding handbook.pdf", kind: "pdf", size: 2_400_000, state: "uploading", progress: 0.4 },
  { id: "b", name: "Ward rota.docx", kind: "docx", size: 48_000, state: "processing", detail: "Reading page 12 of 30" },
  { id: "c", name: "Induction slides.pptx", kind: "pptx", size: 9_100_000, state: "queued" },
  { id: "d", name: "Hand washing", kind: "url", state: "ready" },
  { id: "e", name: "Scan.png", kind: "image", size: 812, state: "failed", error: "The file is empty." }
]

const State = Schema.Literals(["queued", "uploading", "processing", "ready", "failed"])

const Msg = UiSchema.TaggedEnum({
  Removed: { id: Schema.String },
  Retried: { id: Schema.String },
  Moved: { id: Schema.String, state: State, progress: Schema.optional(Schema.Number), error: Schema.optional(Schema.String) },
  Cleared: {}
})

const Item = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  kind: Schema.Literals(["pdf", "docx", "pptx", "image", "video", "url", "other"]),
  size: Schema.optional(Schema.Number),
  state: State,
  progress: Schema.optional(Schema.Number),
  detail: Schema.optional(Schema.String),
  error: Schema.optional(Schema.String)
})

const Page = Html.component({
  name: "FileListPage",
  props: Schema.Struct({ locale: Schema.optional(Schema.String) }),
  model: Schema.Struct({ items: Schema.Array(Item) }),
  message: Msg
}).make({
  init: () => ({ items: start }),
  update: {
    Removed: ($, { id }) => {
      const next = fileListFocusAfterRemove({ key: "sources", items: $.model.items, id })
      const model = { items: $.model.items.filter((item) => item.id !== id) }
      return next === undefined ? model : $.set(model).run(HtmlCommand.Focus.make({ ref: next }).pipe(Command.asNoop))
    },
    Retried: ($, { id }) => ({ items: $.model.items.map((item) => (item.id === id ? { ...item, state: "queued" as const, error: undefined } : item)) }),
    Moved: ($, { error, id, progress, state }) => ({
      items: $.model.items.map((item) => (item.id === id ? { ...item, state, progress, error } : item))
    }),
    Cleared: () => ({ items: [] })
  },
  view: (h, model) =>
    h.main.children(
      h.button.on("click", Msg.Moved({ id: "a", state: "uploading", progress: 0.8 })).children("a at 80"),
      h.button.on("click", Msg.Moved({ id: "a", state: "ready" })).children("a ready"),
      h.button.on("click", Msg.Moved({ id: "b", state: "failed", error: "Too many pages." })).children("b fails"),
      h.button.on("click", Msg.Cleared()).children("clear"),
      h.button.attr("data-before", "").children("Choose files"),
      FileList(h, {
        key: "sources",
        label: "Sources",
        items: model.items,
        onRemove: (id) => Msg.Removed({ id }),
        onRetry: (id) => Msg.Retried({ id }),
        locale: h.props.locale
      })
    )
})

const LongName = Html.component({ name: "FileListLongName", model: Schema.Struct({}), message: Msg }).make({
  init: () => ({}),
  update: { Removed: ($) => $.model, Retried: ($) => $.model, Moved: ($) => $.model, Cleared: ($) => $.model },
  view: (h) =>
    h.div.class("w-[360px]").children(
      FileList(h, { key: "long", label: "Sources", items: [{ id: "long", name: longName, kind: "pdf", size: 1, state: "queued" }] })
    )
})

const mount = (props: { readonly locale?: string }) => HtmlPlay.make(Page, props)

const play = (
  steps: (p: Effect.Success<ReturnType<typeof mount>>) => Effect.Effect<void, unknown>,
  props: { readonly locale?: string } = {}
) =>
  Effect.runPromise(
    mount(props).pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      Effect.provide(TestHost.layer()),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )

const button = (name: string) => HtmlLocator.role("button", { name })
const row = (id: string) => Locator.attr("data-row", id)
const status = HtmlLocator.role("status")
const attrsOf = (node: TestHost.TestNode): Record<string, string> => (node._tag === "Element" ? node.attrs : {})
const contains = (text: string) => new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))

describe("FileList", () => {
  test("is a list named by its label, one row per file", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("list", { name: "Sources" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("listitem")).toHaveCount(5)
      })
    ))

  test("every state shows its words and its icon", () =>
    play((p) =>
      Effect.gen(function*() {
        const words = { a: "Uploading", b: "Processing", c: "Waiting", d: "Ready", e: "Failed" } as const
        yield* Effect.forEach(Object.entries(words), ([id, word]) =>
          Effect.gen(function*() {
            const line = Locator.inside(row(id), Locator.attr("data-status", ""))
            yield* p.expect(line).toHaveText(contains(word))
            yield* p.expect(Locator.inside(line, Locator.tag("svg"))).toHaveCount(1)
          }))
        // Each kind's icon has a name.
        yield* p.expect(HtmlLocator.role("img", { name: "PDF" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("img", { name: "Web page" })).toHaveCount(1)
        yield* p.expect(Locator.inside(row("b"), Locator.attr("data-status", ""))).toHaveText(contains("Reading page 12 of 30"))
      })
    ))

  test("a failed row shows its error in the destructive colour, and a retry button", () =>
    play((p) =>
      Effect.gen(function*() {
        const line = Locator.inside(row("e"), Locator.attr("data-status", ""))
        yield* p.expect(line).toHaveText(contains("The file is empty."))
        expect(attrsOf(p.root.get(line)).class).toContain("text-destructive")
        yield* p.expect(button("Retry Scan.png")).toHaveCount(1)
        yield* p.expect(button("Retry Ward rota.docx")).toHaveCount(0)
        yield* p.click(button("Retry Scan.png"))
        yield* p.expect(Locator.inside(row("e"), Locator.attr("data-status", ""))).toHaveText(contains("Waiting"))
      })
    ))

  test("shows a bar only while uploading or processing, named after the file", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("progressbar")).toHaveCount(2)
        yield* p.expect(HtmlLocator.role("progressbar", { name: "Onboarding handbook.pdf, uploading" })).toHaveCount(1)
        const known = p.root.get(HtmlLocator.role("progressbar", { name: "Onboarding handbook.pdf, uploading" }))
        expect(attrsOf(known)["aria-valuenow"]).toBe("40")
        // No progress given: the bar is indeterminate.
        const unknown = p.root.get(HtmlLocator.role("progressbar", { name: "Ward rota.docx, processing" }))
        expect(attrsOf(unknown)["aria-valuenow"]).toBeUndefined()
        expect("data-indeterminate" in attrsOf(unknown)).toBe(true)
        yield* p.click(button("a ready"))
        yield* p.expect(HtmlLocator.role("progressbar")).toHaveCount(1)
      })
    ))

  test("says a change of state once, and nothing as a bar moves", () =>
    play((p) =>
      Effect.gen(function*() {
        const said = Locator.inside(status, Locator.tag("p"))
        // Already ready or failed when drawn: d and e.
        yield* p.expect(said).toHaveCount(2)
        const before = p.root.all(said)
        yield* p.click(button("a at 80"))
        yield* p.expect(HtmlLocator.role("progressbar", { name: "Onboarding handbook.pdf, uploading" })).toHaveAttribute("aria-valuenow", "80")
        // The bar moved; the region kept the same lines, the same nodes.
        const after = p.root.all(said)
        expect(after).toHaveLength(2)
        expect(after.every((node, index) => node === before[index])).toBe(true)
        yield* p.click(button("a ready"))
        yield* p.expect(said).toHaveCount(3)
        yield* p.expect(status).toHaveText(contains("Onboarding handbook.pdf is ready"))
        yield* p.click(button("b fails"))
        yield* p.expect(said).toHaveCount(4)
        yield* p.expect(status).toHaveText(contains("Ward rota.docx failed: Too many pages."))
        // The earlier lines stay as they were, so only the new one is read.
        expect(before.every((node) => p.root.all(said).includes(node))).toBe(true)
        expect(attrsOf(p.root.get(status))["aria-relevant"]).toBe("additions")
        expect(attrsOf(p.root.get(status))["aria-live"]).toBe("polite")
      })
    ))

  test("remove moves focus to the next row's remove button, then the one before, then off the list", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Remove Ward rota.docx"))
        yield* p.expect(row("b")).toHaveCount(0)
        yield* p.expect(button("Remove Induction slides.pptx")).toBeFocused()
        yield* p.click(button("Remove Scan.png"))
        yield* p.expect(button("Remove Hand washing")).toBeFocused()
      })
    ))

  test("fileListFocusAfterRemove picks the next row, the one before, or nothing", () => {
    const items = [{ id: "a" }, { id: "b" }, { id: "c" }]
    expect(fileListFocusAfterRemove({ key: "k", items, id: "a" })?.key).toContain("[b]")
    expect(fileListFocusAfterRemove({ key: "k", items, id: "c" })?.key).toContain("[b]")
    expect(fileListFocusAfterRemove({ key: "k", items: [{ id: "a" }], id: "a" })).toBeUndefined()
    expect(fileListFocusAfterRemove({ key: "k", items, id: "z" })).toBeUndefined()
  })

  test("draws nothing with no items, and keeps only its unseen live region", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("clear"))
        yield* p.expect(HtmlLocator.role("list")).toHaveCount(0)
        yield* p.expect(HtmlLocator.role("listitem")).toHaveCount(0)
        // The wrapper takes no box of its own, and its region shows nothing.
        yield* p.expect(Locator.attr("data-file-list", "sources")).toHaveAttribute("class", /^contents$/)
        yield* p.expect(status).toHaveText("")
        expect(attrsOf(p.root.get(status)).class).toContain("sr-only")
      })
    ))

  test("formats sizes for the locale", () =>
    play(
      (p) =>
        Effect.gen(function*() {
          yield* p.expect(row("a")).toHaveText(contains("2,4 MB"))
          yield* p.expect(row("b")).toHaveText(contains("48 kB"))
        }),
      { locale: "pt-BR" }
    ))

  test("formats sizes in English with a point", () => {
    expect(formatFileSize({ bytes: 2_400_000, locale: "en" })).toBe("2.4 MB")
    expect(formatFileSize({ bytes: 2_400_000, locale: "pt-BR" })).toBe("2,4 MB")
    expect(formatFileSize({ bytes: 812, locale: "en" })).toBe("812 bytes")
    expect(formatFileSize({ bytes: 0, locale: "en" })).toBe("0 bytes")
    expect(formatFileSize({ bytes: 1, locale: "en" })).toBe("1 byte")
  })

  test("a 120-character name is cut short in its row, and whole in its tooltip", () =>
    Effect.runPromise(
      HtmlPlay.make(LongName, {}).pipe(
        Effect.flatMap((p) =>
          Effect.gen(function*() {
            expect(longName).toHaveLength(120)
            const name = p.root.get(Locator.attr("data-name"))
            expect(attrsOf(name).title).toBe(longName)
            // Cut with an ellipsis, and allowed to shrink below its text's width.
            expect(attrsOf(name).class).toMatch(/\btruncate\b/)
            expect(attrsOf(name).class).toMatch(/\bmin-w-0\b/)
            // Every box around it can shrink too, so it never widens the row.
            const boxes = [name.parent, name.parent?.parent, name.parent?.parent?.parent]
            expect(boxes.every((box) => /\bmin-w-0\b/.test(box?.attrs.class ?? ""))).toBe(true)
            yield* p.expect(Locator.attr("data-row", "long")).toHaveCount(1)
          })
        ),
        Effect.scoped,
        Effect.provide(TestHost.layer())
      ) as Effect.Effect<void>
    ))
})
