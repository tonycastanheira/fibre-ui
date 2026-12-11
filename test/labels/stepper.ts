import {
  Stepper,
  StepperHeader,
  StepperIndicator,
  StepperItem,
  stepperLabels,
  StepperSeparator,
  StepperText,
  StepperTitle
} from "../../ui/stepper.ts"
import type { LabelFixture } from "./fixture.ts"

const steps = [{ title: "Account", status: "complete" }, { title: "Plan", status: "error" }, { title: "Pay", status: "current" }] as const

export default {
  component: "stepper",
  english: stepperLabels,
  view: (h, labels) =>
    Stepper(h).attr("aria-label", "Sign-up").children(
      ...steps.map((step, index) =>
        StepperItem(h, { status: step.status }).children(
          StepperHeader(h).children(
            StepperIndicator(h, { step: index + 1, labels }),
            StepperText(h).children(StepperTitle(h).children(step.title))
          ),
          StepperSeparator(h)
        )
      )
    )
} satisfies LabelFixture
