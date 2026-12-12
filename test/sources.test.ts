// Citations and sources: the preview of a passage, opening a source in the
// app, and text through labels. The list itself is also covered in
// test/chat-blocks.test.ts.
import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { Citation, type Source, Sources } from "../ui/sources.ts"

const plain: Source = { id: "rota", title: "January rota", url: "/rota", site: "Staffing" }
const quoted: Source = {
  id: "handbook",
  title: "Ward handbook",
  url: "https://example.com/handbook.pdf",
  page: 2,
  passage: "Night shifts run from 19:30 to 08:00."
}
const unsafe: Source = { id: "bad", title: "A bad link", url: "javascript:alert(1)", passage: "Handover takes thirty minutes." }

const Msg = UiSchema.TaggedEnum({ Opened: { id: Schema.String } })

const Page = Html.component({
  name: "SourcesPage",
  props: Schema.Struct({ opens: Schema.Boolean }),
  model: Schema.Struct({ opened: Schema.Array(Schema.String) }),
  message: Msg
}).make({
  init: () => ({ opened: [] }),
  update: { Opened: ($, { id }) => ({ opened: [...$.model.opened, id] }) },
  view: (h, model) => {
    const onOpen = h.props.opens ? (source: Source) => Msg.Opened({ id: source.id }) : undefined
    return h.div.children(
      h.output.attr("data-opened", model.opened.join(" ")),
      h.p.children(
        "Rota",
        Citation(h, { index: 1, source: plain, onOpen }),
        " and nights",
        Citation(h, { index: 2, source: quoted, onOpen }),
        " and handover",
        Citation(h, { index: 3, source: unsafe, onOpen }),
        "."
      ),
      Sources(h, { sources: [plain, quoted, unsafe], open: true, onOpen })
    )
  }
})

const mount = (props: { readonly opens: boolean }) => HtmlPlay.make(Page, props)
const run = (steps: (p: Effect.Success<ReturnType<typeof mount>>) => Effect.Effect<void, unknown>, props = { opens: false }) =>
  Effect.runPromise(
    mount(props).pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer()), Effect.provide(TestClock.layer())) as Effect.Effect<void>
  )

const citation = (name: string) => HtmlLocator.role("link", { name })
const card = Locator.attr("data-side")
const output = Locator.tag("output")
// Past the card's 600ms delay.
const wait = TestClock.adjust("700 millis")

describe("Citation", () => {
  test("a source without a passage is a plain link, as before", () =>
    run((p) =>
      Effect.gen(function*() {
        const marker = citation("Source 1: January rota")
        yield* p.expect(marker).toHaveAttribute("href", "/rota")
        yield* p.expect(marker).toHaveAttribute("title", "January rota")
        yield* p.expect(Locator.and(marker, Locator.attr("aria-describedby"))).toHaveCount(0)
        yield* p.expect(Locator.and(marker, Locator.attr("data-preview-card-trigger"))).toHaveCount(0)
      })
    ))

  test("a source with a passage is described by it, and previews it on focus", () =>
    run((p) =>
      Effect.gen(function*() {
        // Its link opens in a new tab, and its name says so.
        const marker = citation("Source 2: Ward handbook (opens in a new tab)")
        yield* p.expect(marker).toHaveAttribute("target", "_blank")
        yield* p.expect(marker).toHaveAttribute("aria-describedby", "citation-passage-handbook")
        yield* p.expect(Locator.attr("id", "citation-passage-handbook")).toHaveText("Night shifts run from 19:30 to 08:00.")
        yield* p.expect(card).toHaveCount(0)
        yield* p.focus(marker)
        yield* wait
        yield* p.expect(Locator.tag("blockquote")).toHaveText("Night shifts run from 19:30 to 08:00.")
        yield* p.expect(Locator.inside(Locator.tag("blockquote"), Locator.text("Page 2"))).toHaveCount(0)
        yield* p.expect(Locator.text("Page 2")).toHaveCount(1)
        // Without `onOpen`, "Open source" follows the URL, in a new tab.
        const open = HtmlLocator.role("link", { name: "Open source (opens in a new tab)" })
        yield* p.expect(open).toHaveAttribute("href", "https://example.com/handbook.pdf")
        yield* p.expect(open).toHaveAttribute("target", "_blank")
        // Escape and hover run in the browser: e2e/pdf-viewer.e2e.ts.
      })
    ))

  test("onOpen replaces following the URL, from the citation and from the preview", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* p.click(citation("Source 1: January rota"))
        yield* p.expect(output).toHaveAttribute("data-opened", "rota")
        const marker = citation("Source 2: Ward handbook")
        yield* p.expect(Locator.and(marker, Locator.attr("target"))).toHaveCount(0)
        yield* p.focus(marker)
        yield* wait
        yield* p.click(HtmlLocator.role("button", { name: "Open source" }))
        yield* p.expect(output).toHaveAttribute("data-opened", "rota handbook")
        // Opening closes the preview.
        yield* p.expect(Locator.tag("blockquote")).toHaveCount(0)
        yield* p.click(marker)
        yield* p.expect(output).toHaveAttribute("data-opened", "rota handbook handbook")
        // A URL that can't be followed: the citation is a button that opens it in the app.
        yield* p.click(HtmlLocator.role("button", { name: "Source 3: A bad link" }))
        yield* p.expect(output).toHaveAttribute("data-opened", "rota handbook handbook bad")
      }), { opens: true }))

  test("an unsafe URL without onOpen stays text, with no preview", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.className("sr-only"), Locator.text("Source 3: A bad link"))).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("button", { name: "Source 3: A bad link" })).toHaveCount(0)
      })
    ))
})

describe("Citation keys and names", () => {
  const external: Source = { id: "guide", title: "Visiting guide", url: "https://example.com/visiting" }
  const other: Source = { ...quoted, id: "policy", title: "Leave policy", passage: "Leave is booked a month ahead." }
  // Two answers in one parent, each numbering its own citations from 1.
  const Answers = Html.component({ name: "CitationAnswers", model: Schema.Struct({}), message: Msg }).make({
    init: () => ({}),
    update: { Opened: ($) => $.model },
    view: (h) =>
      h.div.children(
        h.p.children("Nights", Citation(h, { index: 1, source: quoted })),
        h.p.children("Leave", Citation(h, { index: 1, source: other })),
        h.p.children("Visiting", Citation(h, { index: 2, source: external }))
      )
  })
  const mountAnswers = HtmlPlay.make(Answers, {})
  const answers = (steps: (p: Effect.Success<typeof mountAnswers>) => Effect.Effect<void, unknown>) =>
    Effect.runPromise(
      mountAnswers.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer()), Effect.provide(TestClock.layer())) as Effect.Effect<void>
    )

  test("two citations with the same number, of different sources, in one view both draw", () =>
    answers((p) =>
      Effect.gen(function*() {
        yield* p.expect(citation("Source 1: Ward handbook (opens in a new tab)")).toHaveCount(1)
        yield* p.expect(citation("Source 1: Leave policy (opens in a new tab)")).toHaveCount(1)
      })
    ))

  test("a plain external citation says it opens in a new tab", () =>
    answers((p) =>
      Effect.gen(function*() {
        const marker = citation("Source 2: Visiting guide (opens in a new tab)")
        yield* p.expect(marker).toHaveAttribute("target", "_blank")
      })
    ))
})

describe("Sources with onOpen", () => {
  test("a card opens the source in the app, not in a new tab", () =>
    run((p) =>
      Effect.gen(function*() {
        const link = HtmlLocator.role("link", { name: "2. Ward handbook, example.com" })
        yield* p.expect(Locator.and(link, Locator.attr("target"))).toHaveCount(0)
        yield* p.click(link)
        yield* p.expect(output).toHaveAttribute("data-opened", "handbook")
        yield* p.click(HtmlLocator.role("button", { name: "3. A bad link, javascript:alert(1)" }))
        yield* p.expect(output).toHaveAttribute("data-opened", "handbook bad")
      }), { opens: true }))

  test("without onOpen, an external card still opens in a new tab", () =>
    run((p) =>
      Effect.gen(function*() {
        const link = HtmlLocator.role("link", { name: "2. Ward handbook, example.com (opens in a new tab)" })
        yield* p.expect(link).toHaveAttribute("target", "_blank")
      })
    ))
})

describe("Sources labels", () => {
  const Labelled = Html.component({ name: "LabelledSources", model: Schema.Struct({}), message: Msg }).make({
    init: () => ({}),
    update: { Opened: ($) => $.model },
    view: (h) =>
      Sources(h, {
        sources: [plain],
        open: true,
        locale: "pt-BR",
        labels: { summary: ({ count }) => `${count} fonte`, source: ({ number, title }) => `Fonte ${number}: ${title}` }
      })
  })

  test("speaks another language, and the older label option still works", () =>
    Effect.runPromise(
      HtmlPlay.make(Labelled, {}).pipe(
        Effect.flatMap((p) =>
          Effect.gen(function*() {
            yield* p.expect(Locator.text("1 fonte")).toHaveCount(1)
            yield* p.expect(HtmlLocator.role("link", { name: "Fonte 1: January rota" })).toHaveCount(1)
          })
        ),
        Effect.scoped,
        Effect.provide(TestHost.layer())
      ) as Effect.Effect<void>
    ))
})

test("the older `label` option still writes the summary", () => {
  const Older = Html.component({ name: "OlderSources", model: Schema.Struct({}), message: Msg }).make({
    init: () => ({}),
    update: { Opened: ($) => $.model },
    view: (h) => Sources(h, { sources: [plain], label: (count) => `Based on ${count} policy` })
  })
  return Effect.runPromise(
    HtmlPlay.make(Older, {}).pipe(
      Effect.flatMap((p) => p.expect(Locator.text("Based on 1 policy")).toHaveCount(1)),
      Effect.scoped,
      Effect.provide(TestHost.layer())
    ) as Effect.Effect<void>
  ).then(() => expect(true).toBe(true))
})
