import type { Html } from "effect/ui/html"
import {
  Stepper,
  StepperDescription,
  StepperHeader,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  type StepperStatus,
  StepperText,
  StepperTitle
} from "#ui/stepper"

export const meta = {
  title: "A step that failed",
  about: "Set `status: \"error\"` yourself: the step shows a mark on the destructive fill and is read as failed. Pass `current: true` too, so it stays the current step."
}

const steps: ReadonlyArray<{ readonly title: string; readonly about: string; readonly status: StepperStatus }> = [
  { title: "Upload", about: "rota-march.csv", status: "complete" },
  { title: "Check", about: "3 rows have no staff ID", status: "error" },
  { title: "Import", about: "Waiting", status: "upcoming" }
]

export default <Msg>(h: Html.H<Msg>) =>
  Stepper(h, { class: "max-w-2xl" }).attr("aria-label", "Rota import").children(
    ...steps.map((step, index) =>
      StepperItem(h, { status: step.status, current: step.status === "error" }).children(
        StepperHeader(h).children(
          StepperIndicator(h, { step: index + 1 }),
          StepperText(h).children(StepperTitle(h).children(step.title), StepperDescription(h).children(step.about))
        ),
        StepperSeparator(h)
      )
    )
  )
