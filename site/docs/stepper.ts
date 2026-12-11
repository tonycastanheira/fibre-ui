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
    "`StepperTrigger` with `current: true` gets `aria-current=\"step\"`, so a screen reader says \"current step\". `StepperHeader` sets nothing: on a stepper without buttons, say which step is current in the text.",
    "The indicator and the line are hidden from screen readers. Whether a step is complete or failed is shown only by the tick, the mark and colour, so put it in the title or description too, such as \"Payment, failed\".",
    "Disable steps that can't be reached yet with the `disabled` attribute; they dim and can't be focused.",
    "The current step is filled and ringed, a complete step has a tick and a failed one a mark, so the status doesn't rest on colour alone for sighted people."
  ],
  motion: "The indicator's colours and the line between steps change over 150ms when a step's status changes, and a step button's hover background fades in over 150ms. With `prefers-reduced-motion: reduce`, Fibre UI's stylesheet makes every change instant.",
  responsive: "A horizontal stepper shares its width between the steps and never scrolls, so on a narrow screen the titles wrap and the lines between steps shrink to 24px. With more than three or four steps on a phone, use `orientation: \"vertical\"` or hide the descriptions. Each indicator is 32px; a step button covers the indicator and its text plus 4px of padding, which suits touch.",
  aiNotes: [
    "`StepperItem` needs `status`. Work it out with `stepperStatus(index, current)`, and set `\"error\"` yourself for a step that failed.",
    "`StepperIndicator` needs `step`, the number it shows, counting from 1.",
    "Pass `current: true` to the current step's `StepperTrigger`, or no step is marked as current for screen readers.",
    "Use `StepperTrigger` only when people may jump to a step, and disable the steps ahead. Otherwise use `StepperHeader`.",
    "Put a `StepperSeparator` in every item; the last one hides itself.",
    "`StepperContent` is for vertical steppers only.",
    "The stepper doesn't move between steps by itself: keep the current step in the model and change it from your own Back and Next buttons."
  ],
  related: ["progress", "tabs", "timeline", "plan", "form"],
  options: {
    Stepper: {
      orientation: "`\"horizontal\"` (the default) puts the steps in a row with lines between them. `\"vertical\"` stacks them, with room for `StepperContent` under each."
    },
    StepperItem: {
      status: "Where the step stands: `\"complete\"`, `\"current\"`, `\"upcoming\"` or `\"error\"`. It sets the indicator's look, the title's colour and whether the line after it is filled."
    },
    StepperTrigger: {
      current: "Marks this step as the current one with `aria-current=\"step\"`."
    },
    StepperIndicator: {
      step: "The number shown in the circle, counting from 1. A complete step shows a tick and a failed step a mark instead."
    }
  }
} satisfies Doc
