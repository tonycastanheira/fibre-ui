import { Schema } from "effect"
import { Command, UiSchema, type View } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Form } from "effect/ui/kit"
import { cn } from "#lib/cn"
import { Button } from "#ui/button"
import { FormActions, FormRoot } from "#ui/form"
import {
  Stepper,
  StepperDescription,
  StepperHeader,
  StepperIndicator,
  StepperItem,
  type StepperLabels,
  StepperSeparator,
  stepperStatus,
  StepperText,
  StepperTitle,
  StepperTrigger
} from "#ui/stepper"

/** Every piece of text the onboarding shows or says to a screen reader. Pass your own to translate them. */
export type OnboardingLabels = {
  /** Names the list of steps, such as "Setup steps". */
  readonly steps: string
  /** Above the step's title, and read with it: "Step 2 of 4". Both numbers count from 1. */
  readonly progress: (options: { readonly current: number; readonly count: number }) => string
  /** Under an optional step's name in the list, and beside its title. */
  readonly optional: string
  readonly back: string
  readonly continue: string
  /** The button on an optional step that moves on without finishing it. */
  readonly skip: string
  /** The last step's button, in place of Continue. */
  readonly finish: string
  /** The words the step list's indicators say to a screen reader. See `StepperLabels`. */
  readonly stepper: Partial<StepperLabels>
}

/** The English defaults. */
export const onboardingLabels: OnboardingLabels = {
  steps: "Setup steps",
  progress: ({ current, count }) => `Step ${current} of ${count}`,
  optional: "Optional",
  back: "Back",
  continue: "Continue",
  skip: "Skip",
  finish: "Finish",
  stepper: { completed: "Completed:", failed: "Failed:" }
}

/** One step of the onboarding. Its `content` is yours: the fields the step asks for. */
export type OnboardingStep<Msg> = {
  /** Unique among the steps. */
  readonly id: string
  /** The step's name: its heading, and its name in the list of steps. */
  readonly title: string
  /** A sentence under the heading that says what the step is for. */
  readonly description?: string | undefined
  /** Shows Skip, and "Optional" beside the title. */
  readonly optional?: boolean | undefined
  /** What the step asks for, such as a `Field` with an `Input`. Don't put a `<form>` in it: the step is one already. */
  readonly content: View.Content<Msg>
  /** Whether Continue, or Finish on the last step, may be pressed. Until it is true the button says why it can't with `aria-disabled`. */
  readonly canContinue: boolean
}

const Heading = Html.ref("OnboardingHeading", "h2")

const HeadingMessage = UiSchema.TaggedEnum({ Moved: {} })

// The step's heading. It is a component only so it can move focus to itself
// when the step changes: a view function can't run a command.
const StepHeading = Html.component({
  name: "OnboardingStepHeading",
  props: Schema.Struct({
    id: Schema.String,
    index: Schema.Number,
    title: Schema.String,
    progress: Schema.String,
    optional: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({}),
  message: HeadingMessage
}).make({
  init: () => ({}),
  onPropsChange: (props, previous) => (props.index !== previous.index ? HeadingMessage.Moved() : undefined),
  update: {
    Moved: ($) => $.set($.model).run(HtmlCommand.Focus.make({ ref: Heading.at($.props.id) }).pipe(Command.asNoop))
  },
  view: (h) => {
    const props = h.props
    return h.h2
      .ref(Heading.at(props.id))
      .attrs({ id: `${props.id}-heading`, tabindex: "-1" })
      .class(
        "m-0 grid gap-1 text-lg leading-snug font-semibold text-foreground outline-none " +
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      )
      .children(
        h.span.class("text-xs font-medium text-muted-foreground").attr("data-progress", "").children(props.progress),
        h.span.class("flex flex-wrap items-baseline gap-x-2").children(
          props.title,
          props.optional === undefined
            ? ""
            : h.span.class("text-xs font-normal text-muted-foreground").attr("data-optional", "").children(props.optional)
        )
      )
  }
})

/**
 * The first-run setup of a new workspace: a few steps, one at a time. The
 * list of steps sits at the top, in a row, or stacked under 640px wide.
 * Under it, the step's heading ("Step 2 of 4" and its title), its
 * description, its content, and Back, Skip and Continue. Continue waits for
 * the step's `canContinue`; Skip shows only on an optional step; on the last
 * step Continue becomes Finish. Pressing `Enter` in a field continues too.
 *
 * It is a block: it lays out and moves between the steps, and holds nothing.
 * Each step's fields are yours, in `content`; keep `current` in your model
 * and store what `onGo` sends. Steps already done are buttons in the list,
 * to go back to.
 *
 * Focus moves by itself to the new step's heading when `current` changes,
 * so a screen reader reads "Step 2 of 4" and the step's title.
 */
export const Onboarding = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: every element id starts with it. */
    readonly id: string
    /** The steps, in order. */
    readonly steps: ReadonlyArray<OnboardingStep<Msg>>
    /** The index of the step shown, from 0. Store what `onGo` sends. */
    readonly current: number
    /** The message to send with the index of the step to show: from Back, Continue, and a done step in the list. */
    readonly onGo: (index: number) => Msg
    /** The message to send from Skip, on an optional step. Move on to the next step, or finish after the last. */
    readonly onSkip: () => Msg
    /** The message to send from Finish, on the last step once its `canContinue` is true. */
    readonly onFinish: () => Msg
    /** Your own wording, such as a translation. See `OnboardingLabels`. */
    readonly labels?: Partial<OnboardingLabels> | undefined
    /** A BCP 47 tag such as `"pt-BR"`, for the numbers in the list of steps. The browser's when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...onboardingLabels, ...options.labels }
  const { id, steps } = options
  const count = steps.length
  const index = Math.min(Math.max(0, options.current), Math.max(0, count - 1))
  const step = steps[index]
  const last = index === count - 1
  const ready = step?.canContinue === true
  const locale = options.locale === undefined ? {} : { locale: options.locale }

  // The list of steps, drawn twice: in a row from 640px up, stacked below.
  // The one not in use is `display: none`, so it is hidden from screen readers too.
  const stepper = (orientation: "horizontal" | "vertical") =>
    Stepper(h, {
      orientation,
      class: orientation === "horizontal" ? "hidden @min-[40rem]/onboarding:flex" : "@min-[40rem]/onboarding:hidden"
    })
      .attr("aria-label", labels.steps)
      .children(
        ...steps.map((each, position) => {
          const status = stepperStatus(position, index)
          const inner = [
            StepperIndicator(h, { step: position + 1, labels: labels.stepper, ...locale }),
            StepperText(h).children(
              StepperTitle(h).children(each.title),
              each.optional === true ? StepperDescription(h).children(labels.optional) : ""
            )
          ]
          return StepperItem(h, { status }).key(`${orientation}-${each.id}`).children(
            status === "complete"
              ? StepperTrigger(h).on("click", () => options.onGo(position)).children(...inner)
              : StepperHeader(h).children(...inner),
            StepperSeparator(h)
          )
        })
      )

  const continueLabel = last ? labels.finish : labels.continue
  const next = () => (last ? options.onFinish() : options.onGo(index + 1))

  return h.section
    .attr("id", id)
    .class(cn("@container/onboarding grid w-full min-w-0 gap-6 text-[13px]", options.class))
    .children(
      stepper("horizontal"),
      stepper("vertical"),
      step === undefined ? "" : Form(h, {
        key: `${id}-form`,
        // Enter in a field submits the step, as Continue does; nothing happens until it may continue.
        // After a submit the kit's form moves focus to the first field marked invalid, if any.
        onEmit: () => (ready ? next() : undefined),
        view: (form) =>
          FormRoot(h, form, { class: "max-w-none gap-5" }).attr("data-step", step.id).children(
          h.div.class("grid gap-1.5").children(
            StepHeading(h, {
              key: `${id}-heading`,
              props: {
                id,
                index,
                title: step.title,
                progress: labels.progress({ current: index + 1, count }),
                ...(step.optional === true ? { optional: labels.optional } : {})
              }
            }),
            step.description === undefined
              ? ""
              : h.p.class("m-0 text-[13px] text-muted-foreground").attr("id", `${id}-description`).children(step.description)
          ),
          h.div.class("grid min-w-0 gap-4").children(step.content),
          FormActions(h, { class: "justify-between border-t pt-4" }).children(
            index === 0
              ? h.span.attr("aria-hidden", "true")
              : Button(h, { variant: "outline", onPress: options.onGo(index - 1) }).attr("data-action", "back").children(labels.back),
            h.div.class("flex flex-wrap items-center justify-end gap-2").children(
              step.optional === true
                ? Button(h, { variant: "ghost", onPress: options.onSkip() }).attr("data-action", "skip").children(labels.skip)
                : "",
              // A submit button, so the form's own submit is the one way on. While the step
              // can't continue it stays focusable with `aria-disabled`, and its clicks are cancelled.
              Button(h, { props: { type: "submit", disabled: !ready, focusableWhenDisabled: true } })
                .attr("data-action", last ? "finish" : "continue")
                .children(continueLabel)
            )
          )
        )
      })
    )
}
