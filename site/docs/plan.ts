import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing an agent's plan as a checklist that fills in while it works.",
    "A short list of steps, each with a state, that people watch rather than act on."
  ],
  whenNotToUse: [
    { text: "Steps that people go through themselves, such as a setup wizard.", instead: "stepper" },
    { text: "Events with times, in the order they happened.", instead: "timeline" },
    { text: "One state on its own, such as the run's.", instead: "agent-status" },
    { text: "A single call the agent makes, with its arguments and result.", instead: "tool-call" }
  ],
  usage: `
import { Plan } from "#ui/plan"

// In the model: \`tasks: Schema.Array(Task)\`, each
// \`{ id, label, state: "pending" | "working" | "done" | "failed" | "skipped", detail? }\`,
// usually read from the agent's state.
Plan(h, {
  title: "Plan",
  tasks: model.tasks
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the summary line. The tasks are not Tab stops." },
    { keys: ["Enter"], action: "Folds the list away, or opens it again. `Space` does the same." }
  ],
  accessibility: [
    "It is a native `<details>`, so a screen reader says the summary, such as \"Plan, 2 of 5 done\", and whether it is expanded or collapsed.",
    "The tasks are an ordered list. Each task's state is read in words after its label, such as \"Search the docs, Done\", from hidden text.",
    "Each state has its own icon as well as a colour: an empty circle for to do, a turning arc for in progress, a tick for done, a cross for failed and a dashed circle for skipped. The task in progress is bold, and skipped tasks are struck through.",
    "The icons are `aria-hidden`; the words carry the state.",
    "Changes aren't announced: a screen reader hears the new states when it reads the plan again. If a step finishing matters, say it with a `chat-announcer`.",
    "Each task has `data-task` and `data-state`, for tests."
  ],
  motion: "The arrow in the summary turns 90° over 150ms as it opens or closes, and the task in progress has an arc that turns once a second. With `prefers-reduced-motion: reduce`, the arrow turns instantly and the arc stays still.",
  responsive: "It fills its container's width. Long labels and details wrap under their icon. The summary line is the touch target, across the full width.",
  aiNotes: [
    "Pass `labels` (a `Partial<PlanLabels>`) to translate the words a screen reader hears for each state and `progress`, a function that writes the count from numbers already written for `locale`. Each falls back to `planLabels`.",
    "`title` and `tasks` are required. Each task needs a unique `id`, a `label` and a `state`.",
    "It starts open. Pass `open: false` to start folded, such as once the run is done.",
    "Keep the tasks in the order the agent will do them; it is an ordered list.",
    "Use `detail` for one short line, such as what a step found or why it failed. Don't put long output there.",
    "Pass `labels` to translate the state words and the count, \"2 of 5 done\"."
  ],
  related: ["agent-status", "tool-call", "stepper", "timeline", "reasoning"]
} satisfies Doc
