import type { Html } from "effect/ui/html"
import { Checkbox } from "effect/ui/kit"
import { CheckboxIndicator, CheckboxLabel, CheckboxRoot } from "#ui/checkbox"

export const meta = { title: "Every state", about: "Unticked, ticked and mixed, then `disabled` and `readOnly`: a read-only box keeps its focus but ignores presses." }

const states = [
  { label: "Unticked", props: { checked: false } },
  { label: "Ticked", props: { checked: true } },
  { label: "Mixed", props: { indeterminate: true } },
  { label: "Disabled", props: { checked: true, disabled: true } },
  { label: "Read-only", props: { checked: true, readOnly: true } }
] as const

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("flex flex-wrap gap-x-6 gap-y-3").children(
    ...states.map((state) =>
      Checkbox(h, {
        key: `checkbox-states-${state.label}`,
        props: state.props,
        view: (checkbox) => CheckboxLabel(h).children(CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)), state.label)
      })
    )
  )
