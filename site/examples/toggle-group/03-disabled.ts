import type { Html } from "effect/ui/html"
import { ToggleGroup } from "effect/ui/kit"
import { ToggleGroupItem, ToggleGroupRoot } from "#ui/toggle-group"

export const meta = { title: "Disabled", about: "`disabled: true` in `props` disables every item and keeps the pressed one visible." }

const views = [{ value: "list", label: "List" }, { value: "board", label: "Board" }, { value: "calendar", label: "Calendar" }]

export default <Msg>(h: Html.H<Msg>) =>
  ToggleGroup(h, {
    key: "toggle-group-disabled",
    props: { value: ["board"], items: views.map(({ value }) => ({ value })), disabled: true },
    view: (group) =>
      ToggleGroupRoot(h, group, { variant: "outline", size: "sm" }).attr("aria-label", "Layout").children(
        views.map((view) => ToggleGroupItem(h, group, { variant: "outline", size: "sm", value: view.value, class: "px-3" }).children(view.label))
      )
  })
