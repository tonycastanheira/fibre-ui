import type { Html } from "effect/ui/html"
import { Button } from "#ui/button"
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperHeader,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  stepperStatus,
  StepperText,
  StepperTitle
} from "#ui/stepper"

export const meta = { title: "Vertical, with content", about: "A vertical stepper shows the current step's content under it with `StepperContent`." }

const steps = [
  { title: "Create the ward", about: "Name and location" },
  { title: "Add beds", about: "How many, and which bays" },
  { title: "Invite staff", about: "Send sign-in links" }
]
const current = 1

export default <Msg>(h: Html.H<Msg>) =>
  Stepper(h, { orientation: "vertical", class: "max-w-sm" }).attr("aria-label", "Ward set-up").children(
    ...steps.map((step, index) =>
      StepperItem(h, { status: stepperStatus(index, current) }).children(
        StepperHeader(h).children(
          StepperIndicator(h, { step: index + 1 }),
          StepperText(h).children(StepperTitle(h).children(step.title), StepperDescription(h).children(step.about))
        ),
        StepperSeparator(h),
        index === current
          ? StepperContent(h).children(
            h.p.class("mt-0 mb-3 text-muted-foreground").children("Add the beds in bays A to D. You can change them later."),
            Button(h, { size: "sm" }).children("Add beds")
          )
          : null
      )
    )
  )
