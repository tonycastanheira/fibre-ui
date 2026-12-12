import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { MultiSelect, type MultiSelectOption } from "../ui/multi-select.ts"

const everyone: ReadonlyArray<MultiSelectOption> = [
  { value: "ana", label: "Ana Souza", group: "People", description: "ana@example.com" },
  { value: "ben", label: "Ben Okafor", group: "People", description: "ben@example.com" },
  { value: "cai", label: "Cai Lin", group: "People", description: "cai@example.com" },
  { value: "dee", label: "Dee Hart", group: "People" },
  { value: "eli", label: "Eli Moss", group: "People" },
  { value: "fay", label: "Fay Ruiz", group: "People" },
  { value: "gus", label: "Gus Webb", group: "People" },
  { value: "ward", label: "Ward 4B", group: "Groups", description: "42 members" },
  { value: "night", label: "Night shift", group: "Groups", description: "18 members" }
]

const Option = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  group: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  avatar: Schema.optional(Schema.String)
})

const Msg = UiSchema.TaggedEnum({
  Queried: { query: Schema.String },
  Changed: { selected: Schema.Array(Option) },
  Pasted: { text: Schema.String }
})

const Page = Html.component({
  name: "MultiSelectPage",
  props: Schema.Struct({ start: Schema.Number, max: Schema.optional(Schema.Number), loading: Schema.optional(Schema.Boolean) }),
  model: Schema.Struct({ selected: Schema.Array(Option), query: Schema.String, pasted: Schema.Array(Schema.String) }),
  message: Msg
}).make({
  init: ($) => ({ selected: everyone.slice(0, $.props.start), query: "", pasted: [] }),
  update: {
    Queried: ($, { query }) => ({ ...$.model, query }),
    Changed: ($, { selected }) => ({ ...$.model, selected }),
    // The app adds the people whose email was pasted, as a real one would.
    Pasted: ($, { text }) => ({
      ...$.model,
      pasted: [...$.model.pasted, text],
      selected: [
        ...$.model.selected,
        ...everyone.filter((option) => option.description !== undefined && text.includes(option.description) && !$.model.selected.includes(option))
      ]
    })
  },
  view: (h, model) =>
    h.main.children(
      MultiSelect(h, {
        id: "assignees",
        label: "People and groups",
        selected: model.selected,
        query: model.query,
        // The app's search: a plain filter here.
        results: model.query === "" ? everyone : everyone.filter((option) => option.label.toLowerCase().includes(model.query.toLowerCase())),
        loading: h.props.loading,
        max: h.props.max,
        onQuery: (query) => Msg.Queried({ query }),
        onChange: (selected) => Msg.Changed({ selected }),
        onPaste: (text) => Msg.Pasted({ text })
      }),
      h.output.attr("data-pasted", "").children(model.pasted.join("|"))
    )
})

type Props = { readonly start: number; readonly max?: number; readonly loading?: boolean }

const play = (
  steps: (p: HtmlPlay.HtmlPlay<any, any, any, any>) => Effect.Effect<void, unknown>,
  props: Props = { start: 0 }
) =>
  Effect.runPromise(
    HtmlPlay.make(Page, props).pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      Effect.provide(TestHost.layer()),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )

const input = HtmlLocator.role("combobox")
const chips = Locator.attr("data-chip")
const chip = (value: string) => Locator.attr("data-chip", value)
const option = (name: RegExp) => HtmlLocator.role("option", { name })
const status = Locator.attr("data-multi-select-status")
const remove = (name: string) => HtmlLocator.role("button", { name: `Remove ${name}` })

describe("MultiSelect", () => {
  test("is a combobox named by its label, its chips a list named Selected", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("combobox", { name: "People and groups" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("list", { name: "Selected" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("listitem")).toHaveCount(2)
        yield* p.expect(remove("Ana Souza")).toHaveCount(1)
        yield* p.expect(remove("Ben Okafor")).toHaveCount(1)
      }), { start: 2 }))

  test("typing asks the app to search; the results are grouped under headings", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(input, "ward")
        yield* p.expect(input).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(HtmlLocator.role("group", { name: "Groups" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("group", { name: "People" })).toHaveCount(0)
        yield* p.expect(option(/Ward 4B/)).toHaveCount(1)
        yield* p.expect(option(/Gus Webb/)).toHaveCount(0)
        yield* p.type(input, "")
        yield* p.type(input, "e")
        yield* p.expect(HtmlLocator.role("group", { name: "People" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("group", { name: "Groups" })).toHaveCount(0)
      })))

  test("a click on a result adds it, and says so", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(input, "ward")
        yield* p.click(option(/Ward 4B/))
        yield* p.expect(chip("ward")).toHaveCount(1)
        yield* p.expect(status).toHaveText("Ward 4B added")
      })))

  test("Enter adds the highlighted result", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(input, "cai")
        yield* p.keydown(input, "Enter")
        yield* p.expect(chip("cai")).toHaveCount(1)
        yield* p.expect(status).toHaveText("Cai Lin added")
      })))

  test("a chosen result shows a tick, and choosing it again removes it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(input, "ana")
        yield* p.expect(option(/Ana Souza/)).toHaveAttribute("aria-selected", "true")
        yield* p.expect(Locator.inside(option(/Ana Souza/), Locator.tag("svg"))).toHaveCount(1)
        yield* p.click(option(/Ana Souza/))
        yield* p.expect(chips).toHaveCount(1)
        yield* p.expect(chip("ana")).toHaveCount(0)
        yield* p.expect(status).toHaveText("Ana Souza removed")
      }), { start: 2 }))

  test("a chip's remove button removes it, and says so", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(remove("Ben Okafor"))
        yield* p.expect(chip("ben")).toHaveCount(0)
        yield* p.expect(chips).toHaveCount(1)
        yield* p.expect(status).toHaveText("Ben Okafor removed")
      }), { start: 2 }))

  test("Backspace in the empty field focuses the last chip, and again removes it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.keydown(input, "Backspace")
        yield* p.expect(remove("Cai Lin")).toBeFocused()
        yield* p.expect(chips).toHaveCount(3)
        yield* p.keydown(remove("Cai Lin"), "Backspace")
        yield* p.expect(chips).toHaveCount(2)
        yield* p.expect(status).toHaveText("Cai Lin removed")
        // Focus goes to the chip before.
        yield* p.expect(remove("Ben Okafor")).toBeFocused()
      }), { start: 3 }))

  test("Backspace with text in the field leaves the chips alone", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(input, "x")
        yield* p.keydown(input, "Backspace")
        // Nothing for the multi-select to do: the browser deletes the text.
        yield* p.expectIgnored()
        yield* p.expect(chips).toHaveCount(2)
      }), { start: 2 }))

  test("ArrowLeft and ArrowRight move between chips; Delete removes the focused one", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.keydown(input, "ArrowLeft", { selectionStart: 0, selectionEnd: 0 })
        yield* p.expect(remove("Cai Lin")).toBeFocused()
        yield* p.keydown(remove("Cai Lin"), "ArrowLeft")
        yield* p.expect(remove("Ben Okafor")).toBeFocused()
        yield* p.keydown(remove("Ben Okafor"), "ArrowLeft")
        yield* p.expect(remove("Ana Souza")).toBeFocused()
        // At the first chip, ArrowLeft stays.
        yield* p.keydown(remove("Ana Souza"), "ArrowLeft")
        yield* p.expect(remove("Ana Souza")).toBeFocused()
        yield* p.keydown(remove("Ana Souza"), "ArrowRight")
        yield* p.expect(remove("Ben Okafor")).toBeFocused()
        yield* p.keydown(remove("Ben Okafor"), "Delete")
        yield* p.expect(chip("ben")).toHaveCount(0)
        // Focus goes to the chip that took its place.
        yield* p.expect(remove("Cai Lin")).toBeFocused()
      }), { start: 3 }))

  test("Escape closes the results and clears the text, never the chips", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(input, "cai")
        yield* p.keydown(input, "Escape")
        yield* p.expect(input).toHaveAttribute("aria-expanded", "false")
        yield* p.keydown(input, "Escape")
        yield* p.expect(input).toHaveAttribute("value", "")
        yield* p.expect(chips).toHaveCount(2)
      }), { start: 2 }))

  test("chip remove buttons stay out of the Tab order", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(remove("Ana Souza")).toHaveAttribute("tabindex", "-1")
      }), { start: 1 }))

  test("a paste with commas or new lines goes to onPaste; a plain one is typed", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.fire(input, "paste", { text: "a@example.com, b@example.com", files: [] })
        yield* p.fire(input, "paste", { text: "c@example.com\nd@example.com", files: [] })
        yield* p.expect(Locator.attr("data-pasted")).toHaveText(/^a@example.com, b@example.com\|c@example.com\sd@example.com$/)
        yield* p.fire(input, "paste", { text: "plain", files: [] })
        yield* p.expectIgnored()
        yield* p.expect(Locator.attr("data-pasted")).toHaveText(/^a@example.com, b@example.com\|c@example.com\sd@example.com$/)
      })))

  test("over five chips, the rest fold into a button that expands them", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(chips).toHaveCount(5)
        yield* p.expect(HtmlLocator.role("button", { name: "+2 more" })).toHaveCount(1)
        yield* p.click(HtmlLocator.role("button", { name: "+2 more" }))
        yield* p.expect(chips).toHaveCount(7)
        yield* p.expect(HtmlLocator.role("button", { name: /more/ })).toHaveCount(0)
      }), { start: 7 }))

  test("five chips don't fold", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(chips).toHaveCount(5)
        yield* p.expect(HtmlLocator.role("button", { name: /more/ })).toHaveCount(0)
      }), { start: 5 }))

  test("Backspace while folded opens the fold to focus the last chip", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.keydown(input, "Backspace")
        yield* p.expect(chips).toHaveCount(7)
        yield* p.expect(remove("Gus Webb")).toBeFocused()
      }), { start: 7 }))

  test("from the keyboard, the fold button focuses the first chip it showed", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.keydown(input, "ArrowLeft", { selectionStart: 0, selectionEnd: 0 })
        yield* p.expect(HtmlLocator.role("button", { name: "+2 more" })).toBeFocused()
        yield* p.keydown(HtmlLocator.role("button", { name: "+2 more" }), "Enter")
        yield* p.expect(chips).toHaveCount(7)
        yield* p.expect(remove("Fay Ruiz")).toBeFocused()
      }), { start: 7 }))

  test("past max, other results can't be added", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(input, "a")
        yield* p.expect(option(/Cai Lin/)).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(option(/Ana Souza/)).toHaveAttribute("aria-selected", "true")
        yield* p.expect(Locator.and(option(/Ana Souza/), Locator.attr("aria-disabled"))).toHaveCount(0)
        // Removing one makes room again.
        yield* p.click(remove("Ben Okafor"))
        yield* p.expect(Locator.and(option(/Cai Lin/), Locator.attr("aria-disabled"))).toHaveCount(0)
      }), { start: 2, max: 2 }))

  test("says it is searching while loading", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(input, "zzz")
        yield* p.expect(Locator.and(HtmlLocator.role("status"), Locator.text("Searching…"))).toHaveCount(1)
      }), { start: 0, loading: true }))

  test("says No results when the search found nothing", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(input, "zzz")
        yield* p.expect(Locator.and(HtmlLocator.role("status"), Locator.text("No results"))).toHaveCount(1)
      })))

  test("people the app adds from a paste are said too", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.fire(input, "paste", { text: "ben@example.com, cai@example.com", files: [] })
        yield* p.expect(chips).toHaveCount(2)
        yield* p.expect(status).toHaveText("Ben Okafor added. Cai Lin added")
      })))

  test("each chip shows the option's initials beside its name", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(chip("ana")).toHaveText(/AS\s*Ana Souza/)
      }), { start: 1 }))
})
