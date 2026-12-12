import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "The first-run setup right after a new organisation signs up: a few steps, one at a time, to a working workspace.",
    "Any short setup where each step asks for one thing, some steps may be skipped, and the last one finishes.",
    "A flow whose steps you want to lay out and move between the same way everywhere, with your own fields in each."
  ],
  whenNotToUse: [
    { text: "A single form that fits on one screen. Splitting it into steps only adds presses.", instead: "form" },
    { text: "Showing where a process stands, with no fields to fill in.", instead: "stepper" },
    { text: "A course's questions with a score at the end.", instead: "quiz" }
  ],
  usage: `
import { Field } from "effect/ui/kit"
import { FieldLabel, FieldRoot } from "#ui/field"
import { Input } from "#ui/input"
import { LanguageSwitcher } from "#ui/language-switcher"
import { Onboarding } from "#ui/onboarding"

// In the model: \`current: Schema.Number\`, \`name: Schema.String\`, \`language: Schema.String\`…
Onboarding(h, {
  id: "setup",
  current: model.current,
  steps: [
    {
      id: "name",
      title: "Name your workspace",
      canContinue: model.name.trim() !== "",
      content: Field(h, {
        view: (field) =>
          FieldRoot(h, field).children(
            FieldLabel(h, field).children("Workspace name"),
            Input(h, { element: field.control(h.input), props: { value: model.name }, onUpdate: ({ value }) => Msg.Named({ value }) })
          )
      })
    },
    {
      id: "language",
      title: "Choose a language",
      canContinue: true,
      content: LanguageSwitcher(h, { key: "language", value: model.language, languages: [{ tag: "en" }, { tag: "pt-BR" }], onChange: (tag) => Msg.Spoke({ tag }), hideLabel: true })
    },
    // … Upload your first document, then Invite people with \`optional: true\`
  ],
  onGo: (index) => Msg.Went({ index }),
  onSkip: () => Msg.Skipped(),   // move to the next step, or finish after the last
  onFinish: () => Msg.Finished()
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through the steps already done in the list, the step's fields, then Back, Skip and Continue." },
    { keys: ["Enter"], action: "In a text field, continues to the next step, as Continue does, once the step may continue. On a button, presses it." },
    { keys: ["Space"], action: "Presses the focused button." }
  ],
  accessibility: [
    "Each step is a `form` with a heading that holds \"Step 2 of 4\" and the step's title. When the step changes, focus moves to that heading, so a screen reader reads where the person is at once. Nothing takes focus when the page first draws.",
    "The list of steps is an ordered list named \"Setup steps\". The current step has `aria-current=\"step\"`, and done steps say \"Completed:\" before their title. Steps already done are buttons, to go back to; steps ahead are plain text.",
    "Continue stays focusable while the step can't continue, with `aria-disabled=\"true\"`, so a screen reader still finds it. Pressing it, or `Enter` in a field, does nothing until `canContinue` is true. Tell people what is missing in the step's content, such as a field's hint or error.",
    "After a submit, the kit's form moves focus to the first field marked `aria-invalid`, so an error is never missed.",
    "Optional steps say \"Optional\" in words beside their title, both in the list and in the heading, and only they show Skip.",
    "Back is not drawn on the first step. Every button has a press area of at least 24px."
  ],
  motion: "The list's circles and lines change colour over the theme's fast duration as a step is done. With `prefers-reduced-motion: reduce` they change at once. Nothing else moves.",
  responsive: "The block fills its container. From 640px wide the list of steps is a row; below, it is a stacked list, so long titles and Portuguese words still fit. Back sits at the start of the button row and Skip and Continue at the end; they wrap under each other only when the labels can't fit.",
  aiNotes: [
    "The block holds nothing: keep `current` in the model and store what `onGo` sends. Keep each step's values in the model too, so going back shows them again.",
    "Set each step's `canContinue` from the model, such as `model.name.trim() !== \"\"`. Never leave it always true for a step with a required field.",
    "`onSkip` doesn't say where to go: move to the next step yourself, or finish when the skipped step is the last.",
    "Don't put a `<form>` in a step's `content`: the step is already one, and forms can't nest. Give each field a `name`.",
    "Don't move focus yourself when `current` changes: the block does it.",
    "For the language step, use `LanguageSwitcher` with `hideLabel: true`; the step's heading already says what to pick.",
    "Translate with `labels`, including `labels.stepper` for the list's \"Completed:\", and set `locale` for the step numbers."
  ],
  related: ["stepper", "form", "field", "language-switcher", "file-drop", "file-list"]
} satisfies Doc
