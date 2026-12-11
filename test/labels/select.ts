import { Select } from "effect/ui/kit"
import {
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPopup,
  SelectPositioner,
  SelectTrigger,
  SelectValue
} from "../../ui/select.ts"
import type { LabelFixture } from "./fixture.ts"

const wards = [{ value: "cardiology", label: "Cardiology" }, { value: "maternity", label: "Maternity" }]

// No words of its own: the label, the placeholder and every option come from the caller.
export default {
  component: "select",
  english: {},
  view: (h) =>
    Select(h, {
      props: { open: true, value: "cardiology", items: wards, placeholder: "Choose a ward" },
      onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined, Picked: () => undefined, Settled: () => undefined },
      view: (select) =>
        h.div.children(
          SelectLabel(h, select).children("Ward"),
          SelectTrigger(h, select).children(SelectValue(h, select), SelectIcon(h, select)),
          SelectPositioner(h, select).children(
            SelectPopup(h, select).children(
              ...wards.map(({ label, value }) =>
                SelectItem(h, select, { value }).children(
                  SelectItemText(h, select).children(label),
                  SelectItemIndicator(h, select, { value })
                )
              )
            )
          )
        )
    })
} satisfies LabelFixture
