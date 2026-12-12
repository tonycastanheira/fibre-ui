// Quiz: Next waits for an answer, the last question submits, the all-at-once
// layout lists what is unanswered, focus follows the question and the result,
// the result's buttons, and the score written by Intl for the locale.
import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { Quiz, quizLabels, QuizResult } from "../ui/quiz.ts"
import type { QuizQuestionData } from "../ui/quiz-question.ts"

const questions: ReadonlyArray<QuizQuestionData> = [
  {
    id: "ward",
    kind: "single",
    prompt: "Which ward is on the top floor?",
    options: [{ id: "a", text: "Maple" }, { id: "b", text: "Cedar" }],
    correct: ["b"],
    explanation: "Cedar moved upstairs last spring."
  },
  {
    id: "sign",
    kind: "multiple",
    prompt: "Which need two signatures?",
    options: [{ id: "x", text: "Controlled drugs" }, { id: "y", text: "Leave requests" }],
    correct: ["x"]
  },
  {
    id: "doors",
    kind: "true-false",
    prompt: "Fire doors may be propped open.",
    options: [{ id: "t", text: "" }, { id: "f", text: "" }],
    correct: ["f"]
  }
]

const Msg = UiSchema.TaggedEnum({
  Answered: { question: Schema.String, selected: Schema.Array(Schema.String) },
  Went: { index: Schema.Number },
  Submitted: {},
  Retried: {},
  Continued: {},
  Scored: { score: Schema.Number }
})

const Page = Html.component({
  name: "QuizPage",
  props: Schema.Struct({ layout: Schema.Literals(["one-at-a-time", "all"]), locale: Schema.String }),
  model: Schema.Struct({
    answers: Schema.Record(Schema.String, Schema.Array(Schema.String)),
    current: Schema.Number,
    submitting: Schema.Boolean,
    result: Schema.NullOr(QuizResult),
    submitted: Schema.Number,
    continued: Schema.Boolean
  }),
  message: Msg
}).make({
  init: () => ({ answers: {}, current: 0, submitting: false, result: null, submitted: 0, continued: false }),
  update: {
    Answered: ($, { question, selected }) => ({ ...$.model, answers: { ...$.model.answers, [question]: selected } }),
    Went: ($, { index }) => ({ ...$.model, current: index }),
    Submitted: ($) => ({ ...$.model, submitting: true, submitted: $.model.submitted + 1 }),
    Retried: ($) => ({ ...$.model, answers: {}, current: 0, result: null }),
    Continued: ($) => ({ ...$.model, continued: true }),
    // Stands in for the server: the first question is always wrong.
    Scored: ($, { score }) => ({ ...$.model, submitting: false, result: { score, passMark: 0.7, wrong: ["ward"] } })
  },
  view: (h, model) =>
    h.main.children(
      Quiz(h, {
        id: "quiz",
        title: "Ward safety",
        questions,
        layout: h.props.layout,
        current: model.current,
        answers: model.answers,
        ...(model.result === null ? {} : { result: model.result }),
        submitting: model.submitting,
        onAnswer: ({ questionId, selected }) => Msg.Answered({ question: questionId, selected }),
        onGo: (index) => Msg.Went({ index }),
        onSubmit: () => Msg.Submitted(),
        onRetry: () => Msg.Retried(),
        onContinue: () => Msg.Continued(),
        locale: h.props.locale
      }),
      h.button.attr("data-score", "pass").on("click", () => Msg.Scored({ score: 0.8 })).children("Score high"),
      h.button.attr("data-score", "fail").on("click", () => Msg.Scored({ score: 0.333 })).children("Score low"),
      h.output.attrs({ "data-submitted": String(model.submitted), "data-continued": String(model.continued) })
    )
})

const play = (
  props: { readonly layout: "one-at-a-time" | "all"; readonly locale: string },
  steps: (p: HtmlPlay.HtmlPlay<any, any, any, any>) => Effect.Effect<void, unknown>
) =>
  Effect.runPromise(
    HtmlPlay.make(Page, props).pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      Effect.provide(TestHost.layer()),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )

const button = (name: string | RegExp) => HtmlLocator.role("button", { name })
const action = (name: string) => Locator.attr("data-action", name)
const legend = (id: string) => Locator.attr("id", `${id}-legend`)
const output = Locator.tag("output")
const one = { layout: "one-at-a-time", locale: "en" } as const

describe("Quiz, one at a time", () => {
  test("Next waits for an answer, moves focus to the next legend, and the last question submits", () =>
    play(one, (p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("Question 1 of 3")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("progressbar", { name: "Quiz progress" })).toHaveAttribute("aria-valuetext", "Question 1 of 3")
        yield* p.expect(action("back")).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(action("next")).toHaveAttribute("aria-disabled", "true")
        yield* p.click(action("next"))
        yield* p.expectIgnored()
        yield* p.expect(Locator.text("Question 1 of 3")).toHaveCount(1)

        yield* p.click(HtmlLocator.role("radio", { name: "Cedar" }))
        yield* p.expect(action("next")).toHaveAttribute("aria-disabled", false)
        yield* p.click(action("next"))
        yield* p.expect(Locator.text("Question 2 of 3")).toHaveCount(1)
        yield* p.expect(legend("quiz-sign")).toBeFocused()

        yield* p.click(action("back"))
        yield* p.expect(legend("quiz-ward")).toBeFocused()
        yield* p.click(action("next"))
        yield* p.click(HtmlLocator.role("checkbox", { name: "Controlled drugs" }))
        yield* p.click(action("next"))
        yield* p.expect(legend("quiz-doors")).toBeFocused()

        yield* p.expect(action("next")).toHaveCount(0)
        yield* p.expect(action("submit")).toHaveAttribute("aria-disabled", "true")
        yield* p.click(HtmlLocator.role("radio", { name: "False" }))
        yield* p.click(action("submit"))
        yield* p.expect(output).toHaveAttribute("data-submitted", "1")
        // While submitting: a spinner, its own words, aria-disabled, and no second send.
        yield* p.expect(action("submit")).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(action("submit")).toHaveText("Submitting")
        yield* p.click(action("submit"))
        yield* p.expectIgnored()
        yield* p.expect(output).toHaveAttribute("data-submitted", "1")
      })
    ))

  test("a passing result takes focus, shows the score and the wrong question checked, and offers Continue", () =>
    play(one, (p) =>
      Effect.gen(function*() {
        yield* p.click(Locator.attr("data-score", "pass"))
        yield* p.expect(Locator.attr("id", "quiz-result")).toBeFocused()
        yield* p.expect(Locator.attr("id", "quiz-result")).toHaveText("Passed")
        yield* p.expect(Locator.attr("data-score", "")).toHaveText("Your score: 80%")
        yield* p.expect(Locator.text("Pass mark: 70%")).toHaveCount(1)
        yield* p.expect(Locator.text("Review your answers")).toHaveCount(1)
        yield* p.expect(Locator.text("Cedar moved upstairs last spring.")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("radio", { name: /Maple/ })).toHaveAttribute("disabled", "")
        yield* p.expect(button("Retry")).toHaveCount(0)
        yield* p.click(button("Continue"))
        yield* p.expect(output).toHaveAttribute("data-continued", "true")
      })
    ))

  test("a result that doesn't pass offers Retry, which starts again on the first legend", () =>
    play(one, (p) =>
      Effect.gen(function*() {
        yield* p.click(Locator.attr("data-score", "fail"))
        yield* p.expect(Locator.attr("id", "quiz-result")).toHaveText("Not passed yet")
        yield* p.expect(Locator.attr("data-score", "")).toHaveText("Your score: 33%")
        yield* p.expect(button("Continue")).toHaveCount(0)
        yield* p.click(button("Retry"))
        yield* p.expect(Locator.text("Question 1 of 3")).toHaveCount(1)
        yield* p.expect(legend("quiz-ward")).toBeFocused()
      })
    ))

  test("the score is written by Intl.NumberFormat for the locale", () =>
    play({ layout: "one-at-a-time", locale: "fr" }, (p) =>
      Effect.gen(function*() {
        // French puts a space before the sign ("80 %"), so English formatting fails this. The
        // space is a narrow no-break one, which the text match reads as a plain space.
        const percent = (value: number) =>
          new Intl.NumberFormat("fr", { style: "percent", maximumFractionDigits: 0 }).format(value).replace(/\s/g, " ")
        expect(percent(0.8)).toBe("80 %")
        yield* p.click(Locator.attr("data-score", "pass"))
        yield* p.expect(Locator.attr("data-score", "")).toHaveText(`Your score: ${percent(0.8)}`)
        yield* p.expect(Locator.and(Locator.tag("p"), Locator.text("Pass mark: 70"))).toHaveText(`Pass mark: ${percent(0.7)}`)
      })
    ))
})

describe("Quiz, all at once", () => {
  test("Submit lists the unanswered questions as links instead of submitting, then submits", () =>
    play({ layout: "all", locale: "en" }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("group", { name: /Which ward/ })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("group", { name: /Fire doors/ })).toHaveCount(1)
        yield* p.click(HtmlLocator.role("radio", { name: "Cedar" }))
        yield* p.click(action("submit"))
        yield* p.expect(output).toHaveAttribute("data-submitted", "0")
        yield* p.expect(Locator.attr("id", "quiz-unanswered")).toBeFocused()
        yield* p.expect(Locator.attr("id", "quiz-unanswered")).toHaveText("2 questions have no answer yet:")
        yield* p.expect(HtmlLocator.role("link")).toHaveCount(2)
        yield* p.click(HtmlLocator.role("link", { name: "Question 3" }))
        yield* p.expect(legend("quiz-doors")).toBeFocused()

        yield* p.click(HtmlLocator.role("radio", { name: "True" }))
        yield* p.expect(Locator.attr("id", "quiz-unanswered")).toHaveText("1 question has no answer yet:")
        yield* p.click(HtmlLocator.role("checkbox", { name: "Leave requests" }))
        yield* p.expect(Locator.attr("data-unanswered", "")).toHaveCount(0)
        yield* p.click(action("submit"))
        yield* p.expect(output).toHaveAttribute("data-submitted", "1")
      })
    ))
})

describe("quizLabels", () => {
  test("the unanswered count takes its plural from Intl.PluralRules", () => {
    expect(quizLabels.unanswered({ count: 1, plural: new Intl.PluralRules("en").select(1) })).toBe("1 question has no answer yet:")
    expect(quizLabels.unanswered({ count: 4, plural: new Intl.PluralRules("en").select(4) })).toBe("4 questions have no answer yet:")
  })
})

const EmptyMsg = UiSchema.TaggedEnum({ Noop: {} })

const Empty = Html.component({
  name: "QuizEmptyPage",
  props: Schema.Struct({ layout: Schema.Literals(["one-at-a-time", "all"]) }),
  model: Schema.Struct({}),
  message: EmptyMsg
}).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) =>
    h.main.children(
      Quiz(h, {
        id: "empty",
        title: "Ward safety",
        questions: [],
        layout: h.props.layout,
        current: 0,
        answers: {},
        onAnswer: () => EmptyMsg.Noop(),
        onGo: () => EmptyMsg.Noop(),
        onSubmit: () => EmptyMsg.Noop(),
        onRetry: () => EmptyMsg.Noop(),
        locale: "en"
      })
    )
})

describe("Quiz, with no questions", () => {
  for (const layout of ["one-at-a-time", "all"] as const) {
    test(`says so in the ${layout} layout, with nothing to step through or submit`, () =>
      Effect.runPromise(
        HtmlPlay.make(Empty, { layout }).pipe(
          Effect.flatMap((p) =>
            Effect.gen(function*() {
              yield* p.expect(Locator.attr("data-empty", "")).toHaveText(quizLabels.empty)
              yield* p.expect(Locator.text("of 0")).toHaveCount(0)
              yield* p.expect(HtmlLocator.role("progressbar")).toHaveCount(0)
              yield* p.expect(Locator.tag("button")).toHaveCount(0)
            })
          ),
          Effect.scoped,
          Effect.provide(TestHost.layer()),
          Effect.provide(TestClock.layer())
        ) as Effect.Effect<void>
      ))
  }
})
