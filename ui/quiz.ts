import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Progress } from "effect/ui/kit"
import { CircleAlert, CircleCheck } from "lucide"
import { cn } from "#lib/cn"
import { Button } from "#ui/button"
import { Icon } from "#ui/icon"
import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack } from "#ui/progress"
import { ProgressRing } from "#ui/progress-ring"
import { QuizQuestion, QuizQuestionData, type QuizQuestionLabels, quizQuestionLabels, quizQuestionRefs } from "#ui/quiz-question"

/** Every piece of text the quiz shows or says to a screen reader. Pass your own to translate them. */
export type QuizLabels = {
  /** Names the progress bar in the one-at-a-time layout. */
  readonly progress: string
  readonly back: string
  readonly next: string
  readonly submit: string
  /** The Submit button's text while the answers are being sent. */
  readonly submitting: string
  readonly retry: string
  readonly continue: string
  /** The result's heading when the score reaches the pass mark. */
  readonly passed: string
  /** The result's heading when it doesn't. */
  readonly notPassed: string
  /** The learner's score. `percent` is already written for the locale, such as "80%". */
  readonly score: (options: { readonly percent: string }) => string
  /** The score needed to pass. `percent` is already written for the locale. */
  readonly passMark: (options: { readonly percent: string }) => string
  /**
   * Above the links to unanswered questions, in the all-at-once layout.
   * `plural` is `count`'s plural form in the locale, from `Intl.PluralRules`
   * (`"one"`, `"other"`…), for choosing the words.
   */
  readonly unanswered: (options: { readonly count: number; readonly plural: Intl.LDMLPluralRule }) => string
  /** Each link to an unanswered question. `position` counts from 1. */
  readonly goToQuestion: (options: { readonly position: number }) => string
  /** The heading over the questions answered wrongly, after the result. */
  readonly review: string
  /** Shown in place of the questions and buttons when there are no questions. */
  readonly empty: string
  /** The text of each question: its number, "Choose all that apply", the feedback. See `QuizQuestionLabels`. */
  readonly question: Partial<QuizQuestionLabels>
}

/** The English defaults. */
export const quizLabels: QuizLabels = {
  progress: "Quiz progress",
  back: "Back",
  next: "Next",
  submit: "Submit",
  submitting: "Submitting",
  retry: "Retry",
  continue: "Continue",
  passed: "Passed",
  notPassed: "Not passed yet",
  score: ({ percent }) => `Your score: ${percent}`,
  passMark: ({ percent }) => `Pass mark: ${percent}`,
  unanswered: ({ count, plural }) =>
    plural === "one" ? `${count} question has no answer yet:` : `${count} questions have no answer yet:`,
  goToQuestion: ({ position }) => `Question ${position}`,
  review: "Review your answers",
  empty: "This quiz has no questions yet.",
  question: quizQuestionLabels
}

/** How the quiz shows its questions: one at a time with Back and Next, or all on one page. */
export type QuizLayout = "one-at-a-time" | "all"

/** The scored result, as the server returns it. */
export const QuizResult = Schema.Struct({
  /** The learner's score, from 0 to 1. */
  score: Schema.Number,
  /** The score needed to pass, from 0 to 1. */
  passMark: Schema.Number,
  /** The ids of the questions answered wrongly. */
  wrong: Schema.Array(Schema.String)
})

/** The scored result. See the `QuizResult` Schema. */
export type QuizResult = typeof QuizResult.Type

const ResultHeading = Html.ref("QuizResultHeading", "h3")
const Unanswered = Html.ref("QuizUnanswered", "p")

// Labels hold functions, which a Schema can't describe: this checks only their shape.
const Labels = Schema.declare((input: unknown): input is QuizLabels => typeof input === "object" && input !== null)

const Message = UiSchema.TaggedEnum({
  Answered: { question: Schema.String, selected: Schema.Array(Schema.String) },
  Went: { index: Schema.Number },
  PressedSubmit: {},
  Retried: {},
  Continued: {},
  Jumped: { question: Schema.String },
  Changed: {}
})

const Events = UiSchema.TaggedEnum({
  Answered: { question: Schema.String, selected: Schema.Array(Schema.String) },
  Went: { index: Schema.Number },
  Submitted: {},
  Retried: {},
  Continued: {}
})

type Props = {
  readonly id: string
  readonly layout: QuizLayout
  readonly questions: ReadonlyArray<QuizQuestionData>
  readonly current: number
  readonly answers: Readonly<Record<string, ReadonlyArray<string>>>
  readonly result?: QuizResult | undefined
}

const focusOn = (ref: Parameters<typeof HtmlCommand.Focus.make>[0]["ref"]) => HtmlCommand.Focus.make({ ref }).pipe(Command.asNoop)

const questionId = (options: { readonly id: string; readonly question: string }) => `${options.id}-${options.question}`

const at = (props: Props) => Math.min(Math.max(0, props.current), Math.max(0, props.questions.length - 1))

const answered = (props: Props, question: QuizQuestionData) => (props.answers[question.id] ?? []).length > 0

// Where focus goes after the question or the result changes: the result's
// heading, or the legend of the question now in view.
const focusTarget = (props: Props) => {
  if (props.result !== undefined) return ResultHeading.at(props.id)
  const question = props.questions[props.layout === "all" ? 0 : at(props)]
  return question === undefined ? undefined : quizQuestionRefs(questionId({ id: props.id, question: question.id })).legend
}

// The quiz keeps one thing of its own: whether Submit was pressed with
// questions left unanswered, in the all-at-once layout. It is a component so
// it can move focus when the question or the result changes.
const Component = Html.component({
  name: "Quiz",
  props: Schema.Struct({
    id: Schema.String,
    title: Schema.String,
    questions: Schema.Array(QuizQuestionData),
    layout: Schema.Literals(["one-at-a-time", "all"]),
    current: Schema.Number,
    answers: Schema.Record(Schema.String, Schema.Array(Schema.String)),
    result: Schema.optionalKey(QuizResult),
    submitting: Schema.Boolean,
    continues: Schema.Boolean,
    labels: Labels,
    locale: Schema.optionalKey(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ missing: Schema.Boolean }),
  message: Message,
  events: Events
}).make({
  init: () => ({ missing: false }),
  onPropsChange: (props, previous) =>
    (props.result === undefined) !== (previous.result === undefined) ||
      (props.result === undefined && props.layout === "one-at-a-time" && at(props) !== at(previous))
      ? Message.Changed()
      : undefined,
  update: {
    Answered: ($, { question, selected }) => $.emit(Events.Answered({ question, selected })),
    Went: ($, { index }) => $.emit(Events.Went({ index })),
    // With questions unanswered in the all-at-once layout, lists them
    // instead of submitting, and moves focus to the list.
    PressedSubmit: ($) => {
      if ($.props.submitting) return $.model
      const left = $.props.questions.some((question) => !answered($.props, question))
      return left && $.props.layout === "all"
        ? $.set({ missing: true }).run(focusOn(Unanswered.at($.props.id)))
        : $.emit(Events.Submitted())
    },
    Retried: ($) => $.set({ missing: false }).emit(Events.Retried()),
    Continued: ($) => $.emit(Events.Continued()),
    Jumped: ($, { question }) => $.run(focusOn(quizQuestionRefs(questionId({ id: $.props.id, question })).legend)),
    Changed: ($) => {
      const target = focusTarget($.props)
      const model = { missing: false }
      return target === undefined ? model : $.set(model).run(focusOn(target))
    }
  },
  view: (h, model) => {
    const props = h.props
    const { id, labels, questions } = props
    const questionLabels = { ...quizQuestionLabels, ...labels.question }
    const count = questions.length
    const percent = new Intl.NumberFormat(props.locale, { style: "percent", maximumFractionDigits: 0 })
    const selected = (question: QuizQuestionData) => props.answers[question.id] ?? []
    const locale = props.locale === undefined ? {} : { locale: props.locale }

    const question = (options: { readonly question: QuizQuestionData; readonly index: number; readonly checked: boolean; readonly id: string }) =>
      QuizQuestion(h, {
        id: options.id,
        question: options.question,
        number: { current: options.index + 1, count },
        selected: selected(options.question),
        checked: options.checked,
        onSelect: (picked) => Message.Answered({ question: options.question.id, selected: picked }),
        labels: labels.question,
        ...locale
      })

    const submit = (disabled: boolean) =>
      Button(h, {
        loading: props.submitting,
        props: { disabled, focusableWhenDisabled: true },
        onPress: Message.PressedSubmit()
      }).attr("data-action", "submit").children(props.submitting ? labels.submitting : labels.submit)

    const title = h.h2.class("m-0 text-base font-semibold text-foreground").children(props.title)

    if (props.result !== undefined) {
      const result = props.result
      const passed = result.score >= result.passMark
      const wrong = questions.flatMap((each, index) => (result.wrong.includes(each.id) ? [{ question: each, index }] : []))
      return h.section.class(cn("grid min-w-0 gap-5 text-[13px]", props.class)).attrs({ id, "data-result": passed ? "passed" : "not-passed" })
        .children(
          title,
          h.div.class("flex flex-wrap items-center gap-4 rounded-lg border bg-card p-4").children(
            // The ring repeats the score in the text beside it, so a screen reader hears it once.
            h.div.attr("aria-hidden", "true").children(
              ProgressRing(h, {
                label: labels.score({ percent: percent.format(result.score) }),
                value: Math.round(result.score * 100),
                size: "lg",
                tone: passed ? "success" : "warning",
                ...locale
              })
            ),
            h.div.class("grid min-w-0 gap-1").children(
              h.h3
                .ref(ResultHeading.at(id))
                .attrs({ id: `${id}-result`, tabindex: "-1" })
                .class("m-0 flex items-center gap-2 text-base font-semibold text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")
                .children(
                  Icon(h, { icon: passed ? CircleCheck : CircleAlert, class: passed ? "text-success" : "text-warning" }),
                  passed ? labels.passed : labels.notPassed
                ),
              h.p.class("m-0 text-sm font-medium text-foreground").attr("data-score", "").children(
                labels.score({ percent: percent.format(result.score) })
              ),
              h.p.class("m-0 text-muted-foreground").children(labels.passMark({ percent: percent.format(result.passMark) }))
            )
          ),
          wrong.length === 0 ? "" : h.div.class("grid gap-4").children(
            h.h3.class("m-0 text-sm font-semibold text-foreground").children(labels.review),
            ...wrong.map((each) =>
              h.div.key(each.question.id).class("rounded-lg border bg-card p-4").children(
                question({ question: each.question, index: each.index, checked: true, id: `${id}-review-${each.question.id}` })
              )
            )
          ),
          h.div.class("flex flex-wrap gap-2").children(
            passed ? "" : Button(h, { onPress: Message.Retried() }).children(labels.retry),
            passed && props.continues ? Button(h, { onPress: Message.Continued() }).children(labels.continue) : ""
          )
        )
    }

    // With nothing to answer there is nothing to step through or submit.
    if (count === 0) {
      return h.section.class(cn("grid min-w-0 gap-4 text-[13px]", props.class)).attr("id", id).children(
        title,
        h.p.class("m-0 text-muted-foreground").attr("data-empty", "").children(labels.empty)
      )
    }

    if (props.layout === "all") {
      const left = questions.flatMap((each, index) => (answered(props, each) ? [] : [{ question: each, index }]))
      return h.section.class(cn("grid min-w-0 gap-5 text-[13px]", props.class)).attr("id", id).children(
        title,
        ...questions.map((each, index) =>
          h.div.key(each.id).class("rounded-lg border bg-card p-4").children(
            question({ question: each, index, checked: false, id: questionId({ id, question: each.id }) })
          )
        ),
        model.missing && left.length > 0
          ? h.div.class("grid gap-2 rounded-md border border-dashed p-3").attr("data-unanswered", "").children(
            h.p
              .ref(Unanswered.at(id))
              .attrs({ id: `${id}-unanswered`, tabindex: "-1" })
              .class("m-0 flex items-start gap-2 font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")
              .children(
                Icon(h, { icon: CircleAlert, class: "mt-0.5 text-warning" }),
                labels.unanswered({ count: left.length, plural: new Intl.PluralRules(props.locale).select(left.length) })
              ),
            h.ul.class("m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0").attr("aria-labelledby", `${id}-unanswered`).children(
              ...left.map((each) =>
                h.li.key(each.question.id).children(
                  h.a
                    .attr("href", `#${questionId({ id, question: each.question.id })}`)
                    .class("inline-flex min-h-6 items-center text-brand underline underline-offset-2")
                    .on("click", () => Message.Jumped({ question: each.question.id }), { preventDefault: true })
                    .children(labels.goToQuestion({ position: each.index + 1 }))
                )
              )
            )
          )
          : "",
        h.div.children(submit(false))
      )
    }

    const index = at(props)
    const shown = questions[index]
    const last = index === count - 1
    const ready = shown !== undefined && answered(props, shown)
    return h.section.class(cn("grid min-w-0 gap-4 text-[13px]", props.class)).attr("id", id).children(
      title,
      Progress(h, {
        key: `${id}-progress`,
        props: { value: count === 0 ? 0 : index + 1, max: Math.max(1, count), valueText: questionLabels.question({ current: index + 1, count }) },
        view: (progress) =>
          ProgressRoot(h, progress, { size: "sm", class: "grid-cols-1" }).children(
            ProgressLabel(h, progress, { class: "sr-only" }).children(labels.progress),
            ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
          )
      }),
      shown === undefined ? "" : h.div.key(shown.id).children(
        question({ question: shown, index, checked: false, id: questionId({ id, question: shown.id }) })
      ),
      h.div.class("flex flex-wrap items-center justify-between gap-2").children(
        Button(h, {
          variant: "outline",
          props: { disabled: index === 0, focusableWhenDisabled: true },
          onPress: Message.Went({ index: index - 1 })
        }).attr("data-action", "back").children(labels.back),
        last
          ? submit(!ready)
          : Button(h, {
            props: { disabled: !ready, focusableWhenDisabled: true },
            onPress: Message.Went({ index: index + 1 })
          }).attr("data-action", "next").children(labels.next)
      )
    )
  }
})

/**
 * A quiz: several `QuizQuestion`s, then the result. One at a time, it shows
 * a question with its number, a progress bar, and Back and Next; Next waits
 * for an answer and becomes Submit on the last question. All at once, it
 * shows every question and a Submit at the end, which lists the unanswered
 * questions as links to them instead of submitting.
 *
 * It holds no answers: pass the learner's `answers` and the `current`
 * question, and store what `onAnswer` and `onGo` send. Scoring is your
 * server's: send the answers `onSubmit`, set `submitting` while you wait,
 * then pass `result`. The result shows the score, the pass mark, "Passed" or
 * "Not passed yet", and each wrong question checked, with its explanation.
 *
 * Focus moves by itself: to the new question's legend when `current`
 * changes, and to the result's heading when `result` arrives.
 */
export const Quiz = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: every element id starts with it, and the quiz keeps its own state under it. */
    readonly id: string
    /** The quiz's heading, such as "Fire safety quiz". */
    readonly title: string
    /** The questions, in order. */
    readonly questions: ReadonlyArray<QuizQuestionData>
    /** `"one-at-a-time"` (the default) shows one question with Back and Next; `"all"` shows every question on one page. */
    readonly layout?: QuizLayout | undefined
    /** The index of the question shown, from 0, in the one-at-a-time layout. Store what `onGo` sends. */
    readonly current: number
    /** The learner's answers so far: each question's id to the option ids chosen. */
    readonly answers: Readonly<Record<string, ReadonlyArray<string>>>
    /** The score, the pass mark and the wrong questions, once your server has scored the answers. Shows the result in place of the questions. */
    readonly result?: QuizResult | undefined
    /** True while the answers are being sent: Submit shows a spinner and stays focusable with `aria-disabled`. */
    readonly submitting?: boolean | undefined
    /** The message to send with a question's id and its whole new choice when the learner picks or ticks. */
    readonly onAnswer: (answer: { readonly questionId: string; readonly selected: ReadonlyArray<string> }) => Msg
    /** The message to send with the index of the question to show, from Back and Next. */
    readonly onGo: (index: number) => Msg
    /** The message to send when every question has an answer and the learner presses Submit. */
    readonly onSubmit: () => Msg
    /** The message to send from Retry, shown when the result didn't pass. Clear the answers and the result. */
    readonly onRetry: () => Msg
    /** The message to send from Continue, shown when the result passed. No Continue button when left out. */
    readonly onContinue?: (() => Msg) | undefined
    /** Your own wording, such as a translation. See `QuizLabels`; `question` holds each question's text. */
    readonly labels?: Partial<QuizLabels> | undefined
    /** A BCP 47 tag such as `"pt-BR"`, for the percentages, plurals and lists. The browser's when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  }
) =>
  Component(h, {
    key: options.id,
    props: {
      id: options.id,
      title: options.title,
      questions: options.questions,
      layout: options.layout ?? "one-at-a-time",
      current: options.current,
      answers: options.answers,
      ...(options.result === undefined ? {} : { result: options.result }),
      submitting: options.submitting === true,
      continues: options.onContinue !== undefined,
      labels: { ...quizLabels, ...options.labels },
      ...(options.locale === undefined ? {} : { locale: options.locale }),
      ...(options.class === undefined ? {} : { class: options.class })
    },
    onEmit: {
      Answered: ({ question, selected }) => options.onAnswer({ questionId: question, selected }),
      Went: ({ index }) => options.onGo(index),
      Submitted: () => options.onSubmit(),
      Retried: () => options.onRetry(),
      Continued: () => options.onContinue?.()
    }
  })
