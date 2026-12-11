import type { Html } from "effect/ui/html"
import { Stepper, StepperHeader, StepperIndicator, StepperItem, StepperSeparator, stepperStatus, StepperText, StepperTitle } from "#ui/stepper"

export const meta = { title: "Titles only", about: "Without descriptions the steps fit a card header or a dialog. `StepperHeader` is for steps people can't jump to." }

const steps = ["Details", "Schedule", "Confirm"]

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("w-full max-w-md rounded-lg border bg-card p-4").children(
    Stepper(h).attr("aria-label", "Booking").children(
      ...steps.map((title, index) =>
        StepperItem(h, { status: stepperStatus(index, 2) }).children(
          StepperHeader(h).children(StepperIndicator(h, { step: index + 1 }), StepperText(h).children(StepperTitle(h).children(title))),
          StepperSeparator(h)
        )
      )
    )
  )
