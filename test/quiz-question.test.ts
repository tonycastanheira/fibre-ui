// Quiz question: the learner's view (each kind, locked feedback once checked,
// nothing given away before), the problems a question can have, and the
// editor (kind switches, adding options from the keyboard).
import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html, HtmlServer } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { QuizQuestion, QuizQuestionData, QuizQuestionEditor, quizQuestionProblems } from "../ui/quiz-question.ts"

const single: QuizQuestionData = {
  id: "q1",
  kind: "single",
  prompt: "Which ward is on the top floor?",
  options: [{ id: "a", text: "Maple" }, { id: "b", text: "Cedar" }, { id: "c", text: "Birch" }],
  correct: ["b"],
  explanation: "Cedar moved upstairs last spring.",
  citation: { title: "Site guide", page: 4 }
}
const multiple: QuizQuestionData = {
  id: "q2",
  kind: "multiple",
  prompt: "Which need two signatures?",
  options: [{ id: "x", text: "Controlled drugs" }, { id: "y", text: "Leave requests" }, { id: "z", text: "Blood products" }],
  correct: ["x", "z"]
}
const trueFalse: QuizQuestionData = {
  id: "q3",
  kind: "true-false",
  prompt: "Visitors may stay overnight.",
  options: [{ id: "t", text: "" }, { id: "f", text: "" }],
  correct: ["f"]
}

const Msg = UiSchema.TaggedEnum({
  Selected: { question: Schema.String, selected: Schema.Array(Schema.String) },
  Checked: { question: Schema.String },
  Changed: { question: QuizQuestionData }
})

let next = 0
const newId = () => `new-${++next}`

const Page = Html.component({
  name: "QuizQuestionPage",
  model: Schema.Struct({
    selected: Schema.Record(Schema.String, Schema.Array(Schema.String)),
    checked: Schema.Array(Schema.String),
    draft: QuizQuestionData
  }),
  message: Msg
}).make({
  init: () => ({ selected: {}, checked: [], draft: { ...single, id: "draft", explanation: undefined, citation: undefined } }),
  update: {
    Selected: ($, { question, selected }) => ({ ...$.model, selected: { ...$.model.selected, [question]: selected } }),
    Checked: ($, { question }) => ({ ...$.model, checked: [...$.model.checked, question] }),
    Changed: ($, { question }) => ({ ...$.model, draft: question })
  },
  view: (h, model) =>
    h.main.children(
      ...[single, multiple, trueFalse].map((question) =>
        QuizQuestion(h, {
          id: question.id,
          question,
          number: { current: 1, count: 3 },
          selected: model.selected[question.id] ?? [],
          checked: model.checked.includes(question.id),
          onSelect: (selected) => Msg.Selected({ question: question.id, selected }),
          onCheck: () => Msg.Checked({ question: question.id }),
          locale: "en"
        })
      ),
      QuizQuestionEditor(h, {
        id: "editor",
        question: model.draft,
        onChange: (question) => Msg.Changed({ question }),
        onNewOptionId: newId
      }),
      h.output
        .attr("data-kind", model.draft.kind)
        .attr("data-options", model.draft.options.map((option) => option.text).join("|"))
        .attr("data-correct", model.draft.correct.join(","))
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer()), Effect.provide(TestClock.layer())) as Effect.Effect<void>
  )

const within = (id: string, locator: Locator.Locator) => Locator.inside(Locator.attr("id", id), locator)
const button = (name: string) => HtmlLocator.role("button", { name })
const output = Locator.tag("output")

describe("QuizQuestion", () => {
  test("draws radios for one answer and true or false, and checkboxes with a hint for several", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("group", { name: /Which ward is on the top floor\?/ })).toHaveCount(1)
        yield* p.expect(within("q1", HtmlLocator.role("radio"))).toHaveCount(3)
        yield* p.expect(within("q2", HtmlLocator.role("checkbox"))).toHaveCount(3)
        yield* p.expect(within("q2", Locator.text("Choose all that apply"))).toHaveCount(1)
        yield* p.expect(within("q3", HtmlLocator.role("radio", { name: "True" }))).toHaveCount(1)
        yield* p.expect(within("q3", HtmlLocator.role("radio", { name: "False" }))).toHaveCount(1)
        yield* p.expect(within("q1", Locator.text("Question 1 of 3"))).toHaveCount(1)
      })
    ))

  test("once checked, locks the inputs, marks each answer and announces the result once", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(within("q1", HtmlLocator.role("radio", { name: "Maple" })))
        yield* p.click(within("q1", button("Check answer")))
        // The button stays, locked, so focus on it isn't lost to the page.
        yield* p.expect(within("q1", button("Check answer"))).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(within("q1", button("Check answer"))).toBeFocused()
        yield* p.expect(within("q1", HtmlLocator.role("radio", { name: /Maple/ }))).toHaveAttribute("disabled", "")
        yield* p.expect(within("q1", Locator.attr("data-feedback", "incorrect"))).toHaveText("Incorrect")
        yield* p.expect(within("q1", Locator.attr("data-feedback", "missed"))).toHaveText("Correct answer")
        yield* p.expect(Locator.attr("id", "q1-feedback")).toHaveText("Incorrect. The correct answer is Cedar.")
        yield* p.expect(within("q1", Locator.text("Cedar moved upstairs last spring."))).toHaveCount(1)
        yield* p.expect(within("q1", Locator.text("From: Site guide, page 4"))).toHaveCount(1)

        yield* p.click(within("q2", HtmlLocator.role("checkbox", { name: "Controlled drugs" })))
        yield* p.click(within("q2", HtmlLocator.role("checkbox", { name: "Blood products" })))
        yield* p.click(within("q2", button("Check answer")))
        yield* p.expect(within("q2", HtmlLocator.role("checkbox", { name: /Controlled drugs/ }))).toHaveAttribute("disabled", "")
        yield* p.expect(within("q2", Locator.attr("data-feedback", "correct"))).toHaveCount(2)
        yield* p.expect(Locator.attr("id", "q2-feedback")).toHaveText("Correct")
      })
    ))

  test("the Check button waits for an answer", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(within("q3", button("Check answer"))).toHaveAttribute("aria-disabled", "true")
        yield* p.click(within("q3", HtmlLocator.role("radio", { name: "True" })))
        yield* p.expect(within("q3", button("Check answer"))).toHaveAttribute("aria-disabled", false)
        yield* p.click(within("q3", button("Check answer")))
        yield* p.expect(Locator.attr("id", "q3-feedback")).toHaveText("Incorrect. The correct answer is False.")
      })
    ))

  test("before checking, nothing on the page says which option is right", async () => {
    const pageFor = (correct: ReadonlyArray<string>) =>
      Html.component({ name: "Unchecked", model: Schema.Struct({}), message: Msg }).make({
        init: () => ({}),
        update: {
          Selected: ($) => $.model,
          Checked: ($) => $.model,
          Changed: ($) => $.model
        },
        view: (h) =>
          h.main.children(
            QuizQuestion(h, {
              id: "q",
              question: { ...single, correct },
              selected: ["a"],
              checked: false,
              onSelect: () => Msg.Checked({ question: "q" }),
              onCheck: () => Msg.Checked({ question: "q" })
            }),
            QuizQuestion(h, {
              id: "m",
              question: { ...multiple, correct: correct.map((id) => ({ a: "x", b: "y", c: "z" })[id] ?? id) },
              selected: ["x"],
              checked: false,
              onSelect: () => Msg.Checked({ question: "m" })
            })
          )
      })
    const render = (correct: ReadonlyArray<string>) =>
      Effect.runPromise(HtmlServer.renderToHtml(pageFor(correct), {}).pipe(Effect.map(({ html }) => html)))
    const [first, second, third] = await Promise.all([render(["a"]), render(["b"]), render(["c"])])
    expect(second).toBe(first)
    expect(third).toBe(first)
    expect(first).not.toMatch(/correct/i)
  })
})

describe("quizQuestionProblems", () => {
  const ready: QuizQuestionData = { ...single }

  test("finds nothing in a ready question", () => {
    expect(quizQuestionProblems(ready)).toEqual([])
  })

  test("finds each invalid case", () => {
    expect(quizQuestionProblems({ ...ready, prompt: "  " })).toEqual([{ code: "empty-prompt" }])
    expect(quizQuestionProblems({ ...ready, options: [{ id: "b", text: "Cedar" }] })).toEqual([{ code: "too-few-options" }])
    expect(quizQuestionProblems({ ...ready, options: [...ready.options, { id: "d", text: " " }] })).toEqual([
      { code: "empty-option", optionId: "d", position: 4 }
    ])
    expect(quizQuestionProblems({ ...ready, correct: [] })).toEqual([{ code: "no-correct" }])
    expect(quizQuestionProblems({ ...ready, correct: ["gone"] })).toEqual([{ code: "no-correct" }])
    expect(quizQuestionProblems({ ...ready, correct: ["a", "b"] })).toEqual([{ code: "several-correct" }])
    expect(quizQuestionProblems({ ...multiple, correct: ["x", "y", "z"] })).toEqual([])
  })

  test("true or false needs no option text", () => {
    expect(quizQuestionProblems(trueFalse)).toEqual([])
  })
})

describe("QuizQuestionEditor", () => {
  const editor = (locator: Locator.Locator) => within("editor", locator)
  const kind = (name: string) => editor(HtmlLocator.role("radio", { name }))

  test("several answers to one keeps the first correct option", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(kind("Several answers"))
        yield* p.click(editor(button("Mark option 1 correct")))
        yield* p.click(editor(button("Mark option 3 correct")))
        yield* p.expect(output).toHaveAttribute("data-correct", "b,a,c")
        yield* p.click(kind("One answer"))
        yield* p.expect(output).toHaveAttribute("data-kind", "single")
        yield* p.expect(output).toHaveAttribute("data-correct", "a")
      })
    ))

  test("true or false asks in place before replacing the options, and can keep them", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(kind("True or false"))
        yield* p.expect(output).toHaveAttribute("data-kind", "single")
        yield* p.expect(editor(HtmlLocator.role("alert"))).toHaveText("True or false replaces these options with True and False.")
        yield* p.click(editor(button("Keep options")))
        yield* p.expect(editor(HtmlLocator.role("alert"))).toHaveCount(0)
        yield* p.expect(output).toHaveAttribute("data-options", "Maple|Cedar|Birch")
        yield* p.expect(editor(HtmlLocator.role("group", { name: "Question type" }))).toBeFocused()

        yield* p.click(kind("True or false"))
        yield* p.click(editor(button("Replace options")))
        yield* p.expect(output).toHaveAttribute("data-kind", "true-false")
        yield* p.expect(output).toHaveAttribute("data-options", "True|False")
        yield* p.expect(output).toHaveAttribute("data-correct", "")
        yield* p.expect(editor(button("Add option"))).toHaveCount(0)
      })
    ))

  test("Enter in the last option adds one and focuses it; elsewhere it adds nothing", () =>
    play((p) =>
      Effect.gen(function*() {
        const option = (position: number) => editor(HtmlLocator.role("textbox", { name: `Option ${position}` }))
        yield* p.keydown(option(2), "Enter")
        yield* p.expectIgnored()
        yield* p.keydown(option(3), "Enter")
        yield* p.expect(output).toHaveAttribute("data-options", "Maple|Cedar|Birch|")
        yield* p.expect(option(4)).toBeFocused()
        yield* p.expect(editor(Locator.attr("data-problem", "empty-option"))).toHaveText("Option 4 is empty.")
        yield* p.type(option(4), "Rowan")
        yield* p.expect(output).toHaveAttribute("data-options", "Maple|Cedar|Birch|Rowan")
        yield* p.click(editor(button("Remove option 4")))
        yield* p.expect(output).toHaveAttribute("data-options", "Maple|Cedar|Birch")
        yield* p.expect(option(3)).toBeFocused()
      })
    ))

  test("removing the last option left moves focus to Add option", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(editor(button("Remove option 3")))
        yield* p.click(editor(button("Remove option 2")))
        yield* p.click(editor(button("Remove option 1")))
        yield* p.expect(output).toHaveAttribute("data-options", "")
        yield* p.expect(editor(button("Add option"))).toBeFocused()
      })
    ))
})
