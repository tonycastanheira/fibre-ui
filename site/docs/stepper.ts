import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing where people are in a task of three to six steps done in order, such as sign-up or checkout.",
    "Letting people go back to a step they've finished, with `StepperTrigger`.",
    "A vertical list of steps with content under each, such as setting up an integration."
  ],
  whenNotToUse: [
    { text: "Sections people can visit in any order.", instead: "tabs" },
    { text: "Progress through one long operation, such as an upload.", instead: "progress" },
    { text: "A record of things that happened, with times.", instead: "timeline" },
    { text: "A plan an agent is working through.", instead: "plan" },
    { text: "A task with one or two steps. Show the form and a Save button instead." }
  ],
  usage: `
import { Stepper, StepperDescription, StepperIndicator, StepperItem, StepperSeparator, StepperText, StepperTitle, StepperTrigger, stepperStatus } from "#ui/stepper"

// In the model: \`step: Schema.Number\`, the index of the current step.
// In the messages: \`WentToStep: { step: Schema.Number }\`.
const steps = [
  { title: "Account", about: "Your name and email" },
  { title: "Plan", about: "Pick a plan" },
  { title: "Review", about: "Check and confirm" }
]

Stepper(h).attr("aria-label", "Sign-up").children(
  steps.map((step, index) =>
    StepperItem(h, { status: stepperStatus(index, model.step) }).children(
      StepperTrigger(h, { current: index === model.step })
        .attr("disabled", index > model.step ? "" : undefined)
        .on("click", Msg.WentToStep({ step: index }))
        .children(
          StepperIndicator(h, { step: index + 1 }),
          StepperText(h).children(
            StepperTitle(h).children(step.title),
            StepperDescription(h).children(step.about)
          )
        ),
      StepperSeparator(h)
    )
  )
)`,
  keyboard: [],
  accessibility: [
    "The stepper is an ordered list, so a screen reader says how many steps there are and which one it's reading: \"list, 3 items\". Name it with an `aria-label`, such as \"Sign-up\".",
    "It takes no keys of its own. Each `StepperTrigger` is a native button: it's a Tab stop and `Enter` or `Space` presses it. `StepperHeader` is not focusable.",
    "The current step's `StepperItem` has `aria-current=\"step\"` (a current step that failed has it with `current: true`), so a screen reader reading the list says \"current step\", with buttons or without. `StepperTrigger` with `current: true` sets it on the button too, for people who Tab to it.",
    "The line and the indicator's number and marks are hidden from screen readers, but the indicator says \"Completed:\" or \"Failed:\" before the step's name, so a complete step is read as \"Completed: Account\". Those words are in English; for another language, say it in the title or description too.",
    "Disable steps that can't be reached yet with the `disabled` attribute; they can't be focused or pressed, and show the not-allowed cursor.",
    "The current step has a heavier brand ring and bolder number, a complete step a tick on the brand fill and a failed one a mark on the destructive fill, so the status doesn't rest on colour alone. Step buttons show the base 2px focus outline."
  ],
  motion: "The indicator's colours and the line between steps change over the theme's fast duration (150ms by default) when a step's status changes, and so does a step button's hover background. With `prefers-reduced-motion: reduce`, the change is instant.",
  responsive: "A horizontal stepper shares its width between the steps and never scrolls: the titles wrap and the lines between steps shrink to 16px. When the stepper is under 448px wide, as on a phone, complete and upcoming steps show only their indicator and keep their text for screen readers, so the current and any failed step have room for theirs. With more than four or five steps on a phone, use `orientation: \"vertical\"`. Each indicator is 32px; a step button covers the indicator and its text plus 4px of padding, which suits touch.",
  aiNotes: [
    "For another language pass `StepperIndicator` `labels: { completed, failed }`, the words read before a finished or failed step's title, and `locale` for its number. `stepperLabels` holds the English.",
    "`StepperItem` needs `status`. Work it out with `stepperStatus(index, current)`, and set `\"error\"` yourself for a step that failed. When the failed step is the current one, pass `current: true` as well, so it keeps `aria-current=\"step\"`.",
    "`StepperIndicator` needs `step`, the number it shows, counting from 1.",
    "Pass `current: true` to the current step's `StepperTrigger`, so the button itself is marked current for people who Tab to it.",
    "Use `StepperTrigger` only when people may jump to a step, and disable the steps ahead. Otherwise use `StepperHeader`.",
    "Put a `StepperSeparator` in every item; the last one hides itself.",
    "`StepperContent` is for vertical steppers only.",
    "The stepper doesn't move between steps by itself: keep the current step in the model and change it from your own Back and Next buttons."
  ],
  related: ["progress", "tabs", "timeline", "plan", "form"]
} satisfies Doc
