import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Checkbox, CheckboxGroup, RadioGroup } from "effect/ui/kit"
import { Check, CircleAlert, CircleCheck, Plus, X } from "lucide"
import { cn } from "#lib/cn"
import { Button, buttonVariants } from "#ui/button"
import { CheckboxIndicator, CheckboxRoot } from "#ui/checkbox"
import { CheckboxGroupItem, CheckboxGroupRoot } from "#ui/checkbox-group"
import { Icon } from "#ui/icon"
import { Input } from "#ui/input"
import { RadioGroupIndicator, RadioGroupLabel, RadioGroupRadio, RadioGroupRoot } from "#ui/radio-group"
import { SegmentedControl } from "#ui/segmented-control"
import { SortableList, type SortableListLabels, sortableListLabels } from "#ui/sortable-list"
import { Textarea } from "#ui/textarea"

/**
 * One multiple-choice question, as a Schema, so an app can keep it in its
 * model. `kind` is `"single"` (one answer), `"multiple"` (several) or
 * `"true-false"`. A true-or-false question has two options: the first is
 * True and the second is False; their `text` isn't shown, the labels are.
 * `correct` holds option ids: one for `"single"` and `"true-false"`.
 */
export const QuizQuestionData = Schema.Struct({
  id: Schema.String,
  kind: Schema.Literals(["single", "multiple", "true-false"]),
  prompt: Schema.String,
  options: Schema.Array(Schema.Struct({ id: Schema.String, text: Schema.String })),
  correct: Schema.Array(Schema.String),
  /** Shown to the learner after checking. */
  explanation: Schema.optional(Schema.String),
  /** The source the question came from, shown after checking. */
  citation: Schema.optional(Schema.Struct({ title: Schema.String, page: Schema.optional(Schema.Number) }))
})

/** One multiple-choice question. See the `QuizQuestionData` Schema. */
export type QuizQuestionData = typeof QuizQuestionData.Type

/** What kind of question it is: one answer, several, or true or false. */
export type QuizQuestionKind = QuizQuestionData["kind"]

/** Every piece of text both modes show or say to a screen reader. Pass your own to translate them. */
export type QuizQuestionLabels = {
  /** Above the prompt when `number` is given. */
  readonly question: (options: { readonly current: number; readonly count: number }) => string
  /** Under the prompt of a question with several answers. */
  readonly chooseAll: string
  readonly true: string
  readonly false: string
  /** The button that checks the answer. */
  readonly check: string
  /** Beside a chosen option that is right, and said when the whole answer is right. */
  readonly correct: string
  /** Beside a chosen option that is wrong. */
  readonly incorrect: string
  /** Beside a right option the learner didn't choose. */
  readonly correctAnswer: string
  /** Said when a one-answer question is answered wrongly. `answer` is the right option's text. */
  readonly incorrectOne: (options: { readonly answer: string }) => string
  /** Said when a several-answer question is answered wrongly. `answers` is the right options' text, already joined as a list. */
  readonly incorrectSeveral: (options: { readonly answers: string }) => string
  /** Where the question came from, after checking. */
  readonly from: (options: { readonly title: string; readonly page: number | undefined }) => string
  /** Editor: names the kind switch. */
  readonly kind: string
  readonly kindSingle: string
  readonly kindMultiple: string
  readonly kindTrueFalse: string
  /** Editor: the prompt field's label. */
  readonly prompt: string
  /** Editor: names the list of options. */
  readonly options: string
  /** Editor: names an option's field, and the option when its text is empty. */
  readonly option: (options: { readonly position: number }) => string
  /** Editor: the text on each option's "correct" toggle. */
  readonly markCorrect: string
  /** Editor: names each option's "correct" toggle. */
  readonly markCorrectOption: (options: { readonly position: number }) => string
  /** Editor: names each option's remove button. */
  readonly removeOption: (options: { readonly position: number }) => string
  readonly addOption: string
  /** Editor: the explanation field's label, and its hint. */
  readonly explanation: string
  readonly explanationHint: string
  /** Editor: the question asked before a switch to true or false replaces the options. */
  readonly confirmTrueFalse: string
  readonly confirmReplace: string
  readonly confirmKeep: string
  /** Editor: the heading over the problems. */
  readonly problems: string
  readonly problemEmptyPrompt: string
  readonly problemTooFewOptions: string
  readonly problemEmptyOption: (options: { readonly position: number }) => string
  readonly problemNoCorrect: string
  readonly problemSeveralCorrect: string
  /** Editor: what the option list says to a screen reader as an option moves. */
  readonly sortable: SortableListLabels
}

/** The English defaults. */
export const quizQuestionLabels: QuizQuestionLabels = {
  question: ({ count, current }) => `Question ${current} of ${count}`,
  chooseAll: "Choose all that apply",
  true: "True",
  false: "False",
  check: "Check answer",
  correct: "Correct",
  incorrect: "Incorrect",
  correctAnswer: "Correct answer",
  incorrectOne: ({ answer }) => `Incorrect. The correct answer is ${answer}.`,
  incorrectSeveral: ({ answers }) => `Incorrect. The correct answers are ${answers}.`,
  from: ({ page, title }) => (page === undefined ? `From: ${title}` : `From: ${title}, page ${page}`),
  kind: "Question type",
  kindSingle: "One answer",
  kindMultiple: "Several answers",
  kindTrueFalse: "True or false",
  prompt: "Question",
  options: "Options",
  option: ({ position }) => `Option ${position}`,
  markCorrect: "Correct",
  markCorrectOption: ({ position }) => `Mark option ${position} correct`,
  removeOption: ({ position }) => `Remove option ${position}`,
  addOption: "Add option",
  explanation: "Explanation",
  explanationHint: "Learners see it after they check their answer.",
  confirmTrueFalse: "True or false replaces these options with True and False.",
  confirmReplace: "Replace options",
  confirmKeep: "Keep options",
  problems: "To fix before publishing",
  problemEmptyPrompt: "Write the question.",
  problemTooFewOptions: "Add at least two options.",
  problemEmptyOption: ({ position }) => `Option ${position} is empty.`,
  problemNoCorrect: "Mark the correct option.",
  problemSeveralCorrect: "Mark only one correct option.",
  sortable: sortableListLabels
}

/** Something that stops a question being published, as `quizQuestionProblems` finds it. */
export type QuizQuestionProblem =
  | { readonly code: "empty-prompt" }
  | { readonly code: "too-few-options" }
  | { readonly code: "empty-option"; readonly optionId: string; readonly position: number }
  | { readonly code: "no-correct" }
  | { readonly code: "several-correct" }

/**
 * What is wrong with a question, in the order the editor shows it: an empty
 * prompt, fewer than two options, each empty option, no correct option, and
 * more than one for a one-answer or true-or-false question. Empty when it is
 * ready. A pure function, so an app can block publishing on it.
 */
export const quizQuestionProblems = (question: QuizQuestionData): ReadonlyArray<QuizQuestionProblem> => {
  const correct = question.correct.filter((id) => question.options.some((option) => option.id === id))
  return [
    ...(question.prompt.trim() === "" ? [{ code: "empty-prompt" } as const] : []),
    ...(question.options.length < 2 ? [{ code: "too-few-options" } as const] : []),
    ...(question.kind === "true-false" ? [] : question.options.flatMap((option, index) =>
      option.text.trim() === "" ? [{ code: "empty-option", optionId: option.id, position: index + 1 } as const] : []
    )),
    ...(correct.length === 0 ? [{ code: "no-correct" } as const] : []),
    ...(question.kind !== "multiple" && correct.length > 1 ? [{ code: "several-correct" } as const] : [])
  ]
}

const Legend = Html.ref("QuizQuestionLegend", "legend")

/**
 * The question's legend, for the question drawn with this `id`. It can take
 * focus, so a quiz can move focus to it when the question changes:
 * `.run(HtmlCommand.Focus.make({ ref: quizQuestionRefs("q1").legend }).pipe(Command.asNoop))`.
 */
export const quizQuestionRefs = (id: string) => ({ legend: Legend.at(id) })

const Mark = <Msg>(h: Html.H<Msg>, options: { readonly good: boolean; readonly text: string; readonly missed?: boolean }) =>
  h.span
    .class(cn("inline-flex items-center gap-1 text-xs font-medium", options.good ? "text-success" : "text-destructive"))
    .attr("data-feedback", options.missed === true ? "missed" : options.good ? "correct" : "incorrect")
    .children(Icon(h, { icon: options.good ? (options.missed === true ? CircleCheck : Check) : X, class: "size-3.5" }), options.text)

/**
 * One multiple-choice question for a learner to answer. The prompt names a
 * `fieldset`; a one-answer or true-or-false question is radio buttons, a
 * several-answer question checkboxes. It holds no state: pass what the
 * learner has `selected`, and set `checked` once the answer is checked, which
 * locks the inputs and shows which answers were right, the explanation and
 * where it came from. Nothing on the page says which answer is right before
 * then, not even an attribute.
 */
export const QuizQuestion = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: every element id and the legend's ref start with it. */
    readonly id: string
    /** The question to show. */
    readonly question: QuizQuestionData
    /** Its place in a quiz, shown above the prompt, such as "Question 2 of 8". */
    readonly number?: { readonly current: number; readonly count: number } | undefined
    /** The option ids the learner has chosen so far, held by your app. */
    readonly selected: ReadonlyArray<string>
    /** True once the answer is checked: the inputs lock and the feedback shows. */
    readonly checked: boolean
    /** The message to send with the whole new choice when the learner picks or ticks. */
    readonly onSelect: (selected: ReadonlyArray<string>) => Msg
    /** Shows a "Check answer" button when given, for practice. A quiz leaves it out and checks on submit. */
    readonly onCheck?: (() => Msg) | undefined
    /** A BCP 47 tag such as `"pt-BR"`, for joining several right answers into a list. The browser's when left out. */
    readonly locale?: string | undefined
    /** Your own wording, such as a translation. See `QuizQuestionLabels`. */
    readonly labels?: Partial<QuizQuestionLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...quizQuestionLabels, ...options.labels }
  const { checked, id, question } = options
  const choices = question.kind === "true-false"
    ? question.options.slice(0, 2).map((option, index) => ({ id: option.id, text: index === 0 ? labels.true : labels.false }))
    : question.options
  const selected = new Set(options.selected)
  const multiple = question.kind === "multiple"
  // Read only once checked, so nothing before then can give the answer away.
  const correct = checked ? new Set(question.correct) : new Set<string>()
  const feedback = (optionId: string) =>
    !checked
      ? ""
      : selected.has(optionId)
      ? Mark(h, { good: correct.has(optionId), text: correct.has(optionId) ? labels.correct : labels.incorrect })
      : correct.has(optionId)
      ? Mark(h, { good: true, missed: true, text: labels.correctAnswer })
      : ""
  const right = choices.filter((choice) => correct.has(choice.id)).map((choice) => choice.text)
  const allRight = choices.every((choice) => correct.has(choice.id) === selected.has(choice.id))
  const announcement = !checked
    ? ""
    : allRight
    ? labels.correct
    : right.length === 1
    ? labels.incorrectOne({ answer: right[0]! })
    : labels.incorrectSeveral({ answers: new Intl.ListFormat(options.locale, { type: "conjunction" }).format(right) })
  const text = (option: { readonly text: string }) => h.span.class("min-w-0 break-words").children(option.text)
  const row = "flex flex-wrap items-start gap-x-3 gap-y-1"
  const group = multiple
    ? CheckboxGroup(h, {
      key: `${id}-choices`,
      props: { value: choices.filter((choice) => selected.has(choice.id)).map((choice) => choice.id), disabled: checked },
      onEmit: {
        Updated: ({ value }) => options.onSelect(choices.filter((choice) => value.includes(choice.id)).map((choice) => choice.id))
      },
      view: (parts) =>
        CheckboxGroupRoot(h, parts).attr("aria-labelledby", `${id}-prompt`).attr("aria-describedby", `${id}-hint`).children(
          ...choices.map((choice) =>
            h.div.key(choice.id).class(row).children(
              CheckboxGroupItem(h).children(
                Checkbox(h, {
                  key: `${id}-${choice.id}`,
                  props: { value: choice.id },
                  view: (checkbox) => CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox))
                }),
                text(choice)
              ),
              feedback(choice.id)
            )
          )
        )
    })
    : RadioGroup(h, {
      key: `${id}-choices`,
      props: {
        value: choices.find((choice) => selected.has(choice.id))?.id ?? null,
        items: choices.map((choice) => ({ value: choice.id })),
        disabled: checked
      },
      onEmit: { Picked: ({ value }) => options.onSelect([value]) },
      view: (parts) =>
        RadioGroupRoot(h, parts).attr("aria-labelledby", `${id}-prompt`).children(
          ...choices.map((choice) =>
            h.div.key(choice.id).class(row).children(
              RadioGroupLabel(h).children(
                RadioGroupRadio(h, parts, { value: choice.id }).children(RadioGroupIndicator(h, parts, { value: choice.id })),
                text(choice)
              ),
              feedback(choice.id)
            )
          )
        )
    })
  return h.fieldset.class(cn("m-0 grid min-w-0 gap-3 border-0 p-0 text-[13px]", options.class)).attr("id", id).children(
    h.legend
      .ref(Legend.at(id))
      .attr("id", `${id}-legend`)
      .attr("tabindex", "-1")
      .class("mb-3 grid gap-1 p-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")
      .children(
        options.number === undefined
          ? ""
          : h.span.class("text-xs font-medium text-muted-foreground").children(labels.question(options.number)),
        h.span.attr("id", `${id}-prompt`).class("text-sm font-medium text-foreground").children(question.prompt)
      ),
    multiple ? h.p.attr("id", `${id}-hint`).class("-mt-2 mb-0 text-xs text-muted-foreground").children(labels.chooseAll) : "",
    group,
    checked && question.explanation !== undefined && question.explanation.trim() !== ""
      ? h.p.class("m-0 rounded-md bg-muted px-3 py-2 leading-relaxed text-foreground").children(question.explanation)
      : "",
    checked && question.citation !== undefined
      ? h.p.class("m-0 text-xs text-muted-foreground").children(labels.from({ title: question.citation.title, page: question.citation.page }))
      : "",
    // The button stays once the answer is checked, locked, so focus on it
    // isn't lost to the page when it is pressed.
    options.onCheck === undefined
      ? ""
      : h.div.children(
        Button(h, {
          variant: "outline",
          props: { disabled: checked || options.selected.length === 0, focusableWhenDisabled: true },
          onPress: options.onCheck()
        }).children(labels.check)
      ),
    // Present from the start, so the feedback is announced when it arrives.
    h.div.attr("id", `${id}-feedback`).attr("aria-live", "polite").class("sr-only").children(announcement)
  )
}

const OptionField = Html.ref("QuizQuestionOption", "input")
const KindField = Html.ref("QuizQuestionKind", "div")
const AddOptionButton = Html.ref("QuizQuestionAddOption", "button")

// Labels and the id maker hold functions, which a Schema can't describe:
// these check only their shape.
const Labels = Schema.declare((input: unknown): input is QuizQuestionLabels => typeof input === "object" && input !== null)
const NewId = Schema.declare((input: unknown): input is () => string => typeof input === "function")

const EditorMessage = UiSchema.TaggedEnum({
  PickedKind: { kind: Schema.String },
  ConfirmedKind: {},
  KeptKind: {},
  EditedPrompt: { value: Schema.String },
  EditedOption: { id: Schema.String, value: Schema.String },
  ToggledCorrect: { id: Schema.String },
  RemovedOption: { id: Schema.String },
  AddedOption: {},
  Reordered: { from: Schema.Number, to: Schema.Number },
  EditedExplanation: { value: Schema.String }
})

const EditorEvents = UiSchema.TaggedEnum({ Changed: { question: QuizQuestionData } })

const kinds: ReadonlyArray<QuizQuestionKind> = ["single", "multiple", "true-false"]

const focusOn = (ref: Parameters<typeof HtmlCommand.Focus.make>[0]["ref"]) => HtmlCommand.Focus.make({ ref }).pipe(Command.asNoop)

// The editor keeps two things of its own: whether it is asking before a
// switch to true or false, and where focus goes after an edit. The question
// itself stays the app's.
const Editor = Html.component({
  name: "QuizQuestionEditor",
  props: Schema.Struct({
    id: Schema.String,
    question: QuizQuestionData,
    labels: Labels,
    newOptionId: NewId,
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({ confirming: Schema.Boolean }),
  message: EditorMessage,
  events: EditorEvents
}).make({
  init: () => ({ confirming: false }),
  update: {
    PickedKind: ($, { kind }) => {
      const question = $.props.question
      const next = kinds.find((each) => each === kind)
      if (next === undefined || next === question.kind) return { confirming: false }
      if (next === "true-false") {
        return question.options.some((option) => option.text.trim() !== "")
          ? { confirming: true }
          : $.set({ confirming: false }).emit(EditorEvents.Changed({ question: trueFalse($.props) }))
      }
      // One answer keeps only the first correct option, in the options' order.
      const first = question.options.find((option) => question.correct.includes(option.id))
      const correct = next === "single" ? (first === undefined ? [] : [first.id]) : question.correct
      return $.set({ confirming: false }).emit(EditorEvents.Changed({ question: { ...question, kind: next, correct } }))
    },
    ConfirmedKind: ($) =>
      $.set({ confirming: false })
        .emit(EditorEvents.Changed({ question: trueFalse($.props) }))
        .run(focusOn(KindField.at($.props.id))),
    KeptKind: ($) => $.set({ confirming: false }).run(focusOn(KindField.at($.props.id))),
    EditedPrompt: ($, { value }) => $.emit(EditorEvents.Changed({ question: { ...$.props.question, prompt: value } })),
    EditedOption: ($, { id, value }) =>
      $.emit(EditorEvents.Changed({
        question: {
          ...$.props.question,
          options: $.props.question.options.map((option) => (option.id === id ? { ...option, text: value } : option))
        }
      })),
    ToggledCorrect: ($, { id }) => {
      const question = $.props.question
      const on = question.correct.includes(id)
      const correct = question.kind === "multiple"
        ? on ? question.correct.filter((each) => each !== id) : [...question.correct, id]
        : on ? [] : [id]
      return $.emit(EditorEvents.Changed({ question: { ...question, correct } }))
    },
    RemovedOption: ($, { id }) => {
      const question = $.props.question
      const at = question.options.findIndex((option) => option.id === id)
      const options = question.options.filter((option) => option.id !== id)
      // Focus goes to the option that takes its place, or the one before it,
      // or, with none left, to Add option, so it isn't lost with the removed button.
      const next = options[Math.min(at, options.length - 1)]
      const changed = $.emit(EditorEvents.Changed({
        question: { ...question, options, correct: question.correct.filter((each) => each !== id) }
      }))
      return changed.run(focusOn(next === undefined ? AddOptionButton.at($.props.id) : OptionField.at(`${$.props.id}:${next.id}`)))
    },
    // Adds an empty option at the end and moves focus into it.
    AddedOption: ($) => {
      const optionId = $.props.newOptionId()
      return $.emit(EditorEvents.Changed({
        question: { ...$.props.question, options: [...$.props.question.options, { id: optionId, text: "" }] }
      })).run(focusOn(OptionField.at(`${$.props.id}:${optionId}`)))
    },
    Reordered: ($, { from, to }) => {
      const options = [...$.props.question.options]
      options.splice(to, 0, ...options.splice(from, 1))
      return $.emit(EditorEvents.Changed({ question: { ...$.props.question, options } }))
    },
    EditedExplanation: ($, { value }) =>
      $.emit(EditorEvents.Changed({ question: { ...$.props.question, explanation: value } }))
  },
  view: (h, model) => {
    const { id, labels, question } = h.props
    const problems = quizQuestionProblems(question)
    const trueOrFalse = question.kind === "true-false"
    const kindLabels: Record<QuizQuestionKind, string> = {
      single: labels.kindSingle,
      multiple: labels.kindMultiple,
      "true-false": labels.kindTrueFalse
    }
    // One column that can't grow past the editor, so a narrow screen
    // squeezes the fields instead of pushing them off the side.
    const field = "grid grid-cols-[minmax(0,1fr)] gap-1.5"
    const label = "text-[13px] font-medium text-foreground"
    const emptyOption = (optionId: string) =>
      problems.some((problem) => problem.code === "empty-option" && problem.optionId === optionId)
    const optionRow = (option: { readonly id: string; readonly text: string }, index: number) => {
      const position = index + 1
      const on = question.correct.includes(option.id)
      const last = index === question.options.length - 1
      return h.div.class("flex min-w-0 items-center gap-2").children(
        trueOrFalse
          ? h.span.class("min-w-0 flex-1 ps-1").children(index === 0 ? labels.true : labels.false)
          : Input(h, {
            element: h.input.ref(OptionField.at(`${id}:${option.id}`)),
            props: { value: option.text },
            onUpdate: ({ value }) => EditorMessage.EditedOption({ id: option.id, value })
          })
            .attr("id", `${id}-option-${option.id}`)
            .attr("aria-label", labels.option({ position }))
            .attr("aria-invalid", emptyOption(option.id) ? "true" : undefined)
            .attr("enterkeyhint", "next")
            .on("keydown", ({ composing, key }) =>
              !composing && key === "Enter" && last ? EditorMessage.AddedOption() : undefined, { preventDefault: true }),
        h.button
          .attrs({ type: "button", "aria-label": labels.markCorrectOption({ position }), "aria-pressed": on ? "true" : "false" })
          .class(cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "duration-(--duration-fast) aria-pressed:border-success aria-pressed:text-success"
          ))
          .on("click", () => EditorMessage.ToggledCorrect({ id: option.id }))
          // In a narrow editor the word goes and the icon stays, so the option's field keeps its room.
          .children(
            Icon(h, { icon: on ? CircleCheck : Check, class: on ? "" : "opacity-40" }),
            h.span.class("@max-sm/question:sr-only").children(labels.markCorrect)
          ),
        trueOrFalse
          ? ""
          : h.button
            .attrs({ type: "button", "aria-label": labels.removeOption({ position }) })
            .class(buttonVariants({ variant: "ghost", size: "icon-sm" }))
            .on("click", () => EditorMessage.RemovedOption({ id: option.id }))
            .children(Icon(h, { icon: X }))
      )
    }
    const problemText = (problem: QuizQuestionProblem) =>
      problem.code === "empty-prompt"
        ? labels.problemEmptyPrompt
        : problem.code === "too-few-options"
        ? labels.problemTooFewOptions
        : problem.code === "empty-option"
        ? labels.problemEmptyOption({ position: problem.position })
        : problem.code === "no-correct"
        ? labels.problemNoCorrect
        : labels.problemSeveralCorrect
    return h.div.class(cn("@container/question grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 text-[13px]", h.props.class)).attr("id", id).children(
      h.div.class(field).children(
        h.span.attr("id", `${id}-kind-label`).class(label).children(labels.kind),
        h.div
          .ref(KindField.at(id))
          .attrs({ role: "group", "aria-labelledby": `${id}-kind-label`, tabindex: "-1" })
          // Scrolls sideways when the kinds don't fit on a narrow screen.
          .class("w-fit max-w-full overflow-x-auto rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")
          .children(
            SegmentedControl(h, {
              key: `${id}-kind`,
              label: labels.kind,
              value: question.kind,
              items: kinds.map((kind) => ({ value: kind, label: kindLabels[kind] })),
              onPick: (kind) => EditorMessage.PickedKind({ kind })
            })
          ),
        model.confirming
          ? h.div.class("grid gap-2 rounded-md border bg-muted p-3").attr("data-confirm", "").children(
            h.p.class("m-0 flex items-start gap-2 text-foreground").attr("role", "alert").children(
              Icon(h, { icon: CircleAlert, class: "mt-0.5 text-warning" }),
              labels.confirmTrueFalse
            ),
            h.div.class("flex flex-wrap gap-2").children(
              Button(h, { variant: "outline", size: "sm", onPress: EditorMessage.ConfirmedKind() }).children(labels.confirmReplace),
              Button(h, { variant: "ghost", size: "sm", onPress: EditorMessage.KeptKind() }).children(labels.confirmKeep)
            )
          )
          : ""
      ),
      h.div.class(field).children(
        h.label.attr("for", `${id}-prompt`).class(label).children(labels.prompt),
        Textarea(h, { autoResize: true, class: "max-h-48" })
          .attr("id", `${id}-prompt`)
          .attr("aria-invalid", problems.some((problem) => problem.code === "empty-prompt") ? "true" : undefined)
          .value(question.prompt)
          .on("input", ({ value }) => EditorMessage.EditedPrompt({ value }))
      ),
      h.div.class(field).attrs({ role: "group", "aria-labelledby": `${id}-options-label` }).children(
        h.span.attr("id", `${id}-options-label`).class(label).children(labels.options),
        trueOrFalse
          ? h.ul.class("m-0 grid list-none gap-1 p-0").children(
            ...question.options.slice(0, 2).map((option, index) =>
              h.li.key(option.id).class("rounded-md border bg-card py-1.5 pe-3 ps-2").children(optionRow(option, index))
            )
          )
          : SortableList(h, {
            key: `${id}-options`,
            label: labels.options,
            rows: question.options.map((option, index) => ({
              id: option.id,
              label: option.text.trim() === "" ? labels.option({ position: index + 1 }) : option.text
            })),
            row: (optionId) => {
              const index = question.options.findIndex((option) => option.id === optionId)
              // Every row comes from an option, so it is always found.
              return optionRow(question.options[index]!, index)
            },
            onReorder: ({ from, to }) => EditorMessage.Reordered({ from, to }),
            labels: labels.sortable
          }),
        trueOrFalse
          ? ""
          : h.div.children(
            Button(h, { variant: "ghost", size: "sm", element: h.button.ref(AddOptionButton.at(id)), onPress: EditorMessage.AddedOption() }).children(
              Icon(h, { icon: Plus }),
              labels.addOption
            )
          )
      ),
      h.div.class(field).children(
        h.label.attr("for", `${id}-explanation`).class(label).children(labels.explanation),
        Textarea(h, { autoResize: true, class: "max-h-48" })
          .attr("id", `${id}-explanation`)
          .attr("aria-describedby", `${id}-explanation-hint`)
          .value(question.explanation ?? "")
          .on("input", ({ value }) => EditorMessage.EditedExplanation({ value })),
        h.p.attr("id", `${id}-explanation-hint`).class("m-0 text-xs text-muted-foreground").children(labels.explanationHint)
      ),
      problems.length === 0
        ? ""
        : h.div.class("grid gap-1.5 rounded-md border border-dashed p-3").attr("data-problems", "").children(
          h.p.class(cn(label, "m-0")).children(labels.problems),
          h.ul.class("m-0 grid list-none gap-1 p-0").children(
            ...problems.map((problem) =>
              h.li.class("flex items-start gap-2 text-muted-foreground").attr("data-problem", problem.code).children(
                Icon(h, { icon: CircleAlert, class: "mt-0.5 text-warning" }),
                problemText(problem)
              )
            )
          )
        )
    )
  }
})

type EditorProps = { readonly id: string; readonly question: QuizQuestionData; readonly labels: QuizQuestionLabels; readonly newOptionId: () => string }

// True or false always has two fresh options, so no old answer carries over.
const trueFalse = (props: EditorProps): QuizQuestionData => ({
  ...props.question,
  kind: "true-false",
  options: [{ id: props.newOptionId(), text: props.labels.true }, { id: props.newOptionId(), text: props.labels.false }],
  correct: []
})

/**
 * One multiple-choice question for an admin to write: its kind, the prompt,
 * the options (each with a "correct" toggle and a remove button, in an order
 * the admin can change), and the explanation. Enter in the last option's
 * field adds an option and moves focus into it.
 *
 * You keep the question: store each whole question `onChange` sends. A
 * switch to one answer keeps only the first correct option; a switch to true
 * or false asks first, in place, before it replaces the options. Under the
 * fields it lists what `quizQuestionProblems` finds, which you can block
 * publishing on.
 */
export const QuizQuestionEditor = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: every element id starts with it, and the editor keeps its own state under it. */
    readonly id: string
    /** The question being written. */
    readonly question: QuizQuestionData
    /** The message to send with the whole question after every edit. Store it and pass it back as `question`. */
    readonly onChange: (question: QuizQuestionData) => Msg
    /** Makes an id for each option the editor adds, such as `() => crypto.randomUUID()`. */
    readonly onNewOptionId: () => string
    /** Your own wording, such as a translation. See `QuizQuestionLabels`. */
    readonly labels?: Partial<QuizQuestionLabels> | undefined
    readonly class?: string | undefined
  }
) =>
  Editor(h, {
    key: options.id,
    props: {
      id: options.id,
      question: options.question,
      labels: { ...quizQuestionLabels, ...options.labels },
      newOptionId: options.onNewOptionId,
      ...(options.class === undefined ? {} : { class: options.class })
    },
    onEmit: { Changed: ({ question }) => options.onChange(question) }
  })
