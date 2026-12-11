import type { Html } from "effect/ui/html"
import { RadioGroup } from "effect/ui/kit"
import { RadioGroupIndicator, RadioGroupLabel, RadioGroupLegend, RadioGroupRadio, RadioGroupRoot } from "#ui/radio-group"

export const meta = { title: "Required, with an error", about: "`required` and `invalid` turn every circle red; the message, tied with `aria-describedby`, says why in words." }

const contacts = ["Phone", "Email", "Letter"]

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid gap-2.5").children(
    RadioGroupLegend(h).attr("id", "radio-group-invalid-legend").children("How should we contact you?"),
    RadioGroup(h, {
      props: { value: null, items: contacts.map((value) => ({ value })), required: true, invalid: true },
      view: (group) =>
        RadioGroupRoot(h, group)
          .attrs({ "aria-labelledby": "radio-group-invalid-legend", "aria-describedby": "radio-group-invalid-error" })
          .children(
            ...contacts.map((contact) =>
              RadioGroupLabel(h).children(RadioGroupRadio(h, group, { value: contact }).children(RadioGroupIndicator(h, group, { value: contact })), contact)
            )
          )
    }),
    h.p.attr("id", "radio-group-invalid-error").class("m-0 text-xs font-medium text-destructive").children("Choose one way to contact you.")
  )
