import {
  Stepper,
  StepperDescription,
  StepperHeader,
  StepperIndicator,
  StepperItem,
  type StepperOrientation,
  StepperSeparator,
  stepperStatus,
  StepperText,
  StepperTitle
} from "#ui/stepper"
import { options, playground } from "../playground.ts"

const orientations = ["horizontal", "vertical"] as const satisfies ReadonlyArray<StepperOrientation>
const currents = ["1", "2", "3", "4"] as const

const steps = [
  { title: "Patient", about: "Name and date of birth" },
  { title: "Referral", about: "Reason and urgency" },
  { title: "Documents", about: "Letters and results" },
  { title: "Review", about: "Check and send" }
]

export default playground({
  name: "stepper",
  controls: [
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "horizontal" },
    { kind: "choice", name: "current", label: "Current step", options: currents, initial: "2" },
    { kind: "toggle", name: "error", label: "Current step failed", initial: false },
    { kind: "toggle", name: "descriptions", label: "Descriptions", initial: true }
  ],
  render: (h, values) => {
    const current = Number(values.text("current")) - 1
    return Stepper(h, { orientation: orientations.find((each) => each === values.text("orientation")) ?? "horizontal", class: "max-w-3xl" })
      .attr("aria-label", "Referral")
      .children(
        ...steps.map((step, index) =>
          StepperItem(h, { status: values.on("error") && index === current ? "error" : stepperStatus(index, current), current: index === current }).children(
            StepperHeader(h).children(
              StepperIndicator(h, { step: index + 1 }),
              StepperText(h).children(
                StepperTitle(h).children(step.title),
                values.on("descriptions") ? StepperDescription(h).children(step.about) : null
              )
            ),
            StepperSeparator(h)
          )
        )
      )
  },
  code: (values) => {
    const root = options({ orientation: values.text("orientation") }, { orientation: "horizontal" })
    const status = values.on("error")
      ? `index === model.step && model.failed ? "error" : stepperStatus(index, model.step)`
      : "stepperStatus(index, model.step)"
    const text = values.on("descriptions")
      ? `StepperText(h).children(StepperTitle(h).children(step.title), StepperDescription(h).children(step.about))`
      : `StepperText(h).children(StepperTitle(h).children(step.title))`
    return `Stepper(h${root === "" ? "" : `, ${root}`}).attr("aria-label", "Referral").children(
  ...steps.map((step, index) =>
    StepperItem(h, { status: ${status}${values.on("error") ? ", current: index === model.step" : ""} }).children(
      StepperHeader(h).children(
        StepperIndicator(h, { step: index + 1 }),
        ${text}
      ),
      StepperSeparator(h)
    )
  )
)`
  }
})
