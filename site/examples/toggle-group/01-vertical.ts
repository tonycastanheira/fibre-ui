import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { ToggleGroup } from "effect/ui/kit"
import { ToggleGroupItem, ToggleGroupRoot } from "#ui/toggle-group"

export const meta = { title: "Vertical", about: "`orientation: \"vertical\"` stacks the items, and Up and Down move between them instead of Left and Right." }

const sorts = [{ value: "newest", label: "Newest first" }, { value: "oldest", label: "Oldest first" }, { value: "updated", label: "Recently updated" }]

const Message = UiSchema.TaggedEnum({ Picked: { value: Schema.Array(Schema.String) } })

const Sort = Html.component({ name: "ExampleToggleGroupVertical", model: Schema.Struct({ sort: Schema.Array(Schema.String) }), message: Message }).make({
  init: () => ({ sort: ["newest"] }),
  update: { Picked: ($, { value }) => $.evolve({ sort: value }) },
  view: (h, model) =>
    ToggleGroup(h, {
      props: { value: model.sort, items: sorts.map(({ value }) => ({ value })), orientation: "vertical" },
      onEmit: ({ value }) => Message.Picked({ value }),
      view: (group) =>
        ToggleGroupRoot(h, group, { variant: "outline" }).attr("aria-label", "Sort projects").children(
          sorts.map((sort) => ToggleGroupItem(h, group, { variant: "outline", value: sort.value, class: "justify-start px-3" }).children(sort.label))
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Sort(h, { key: "toggle-group-vertical" })
