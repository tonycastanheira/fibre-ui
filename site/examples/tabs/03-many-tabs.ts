import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tabs } from "effect/ui/kit"
import { TabsIndicator, TabsList, TabsPanel, TabsRoot, TabsTab } from "#ui/tabs"

export const meta = { title: "More tabs than fit", about: "When the tabs are wider than their container the row scrolls sideways; it never wraps or runs past it." }

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

const Message = UiSchema.TaggedEnum({ Selected: { value: Schema.String } })

const Demo = Html.component({ name: "ExampleTabsOverflow", model: Schema.Struct({ tab: Schema.String }), message: Message }).make({
  init: () => ({ tab: "March" }),
  update: { Selected: (_, { value }) => ({ tab: value }) },
  view: (h, model) =>
    Tabs(h, {
      key: "example-tabs-overflow",
      props: { value: model.tab, tabs: months.map((value) => ({ value })) },
      onEmit: { Selected: ({ value }) => Message.Selected({ value }) },
      view: (parts) =>
        TabsRoot(h, parts, { class: "w-full max-w-sm" }).children(
          TabsList(h, parts, { variant: "segmented" }).attr("aria-label", "Month").children(
            ...months.map((month) => TabsTab(h, parts, { value: month }).children(month)),
            TabsIndicator(h, parts)
          ),
          ...months.map((month) => TabsPanel(h, parts, { value: month })?.children(`Rota for ${month}.`))
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "tabs-overflow" })
