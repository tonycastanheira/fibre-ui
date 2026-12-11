import { ToggleGroup } from "effect/ui/kit"
import { ToggleGroupItem, ToggleGroupRoot } from "../../ui/toggle-group.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The group's and each item's names are the caller's.
export default {
  component: "toggle-group",
  english: {},
  view: (h) =>
    ToggleGroup(h, {
      key: "fixture",
      props: { value: ["b"], items: [{ value: "b" }, { value: "i" }], multiple: true },
      onEmit: () => noop,
      view: (group) =>
        ToggleGroupRoot(h, group).attr("aria-label", "Estilo").children(
          ToggleGroupItem(h, group, { value: "b" }).attr("aria-label", "Negrito"),
          ToggleGroupItem(h, group, { value: "i" }).attr("aria-label", "Itálico")
        )
    })
} satisfies LabelFixture
