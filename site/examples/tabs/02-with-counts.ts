import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tabs } from "effect/ui/kit"
import { Badge } from "#ui/badge"
import { TabsIndicator, TabsList, TabsPanel, TabsRoot, TabsTab } from "#ui/tabs"

export const meta = { title: "With counts", about: "A `Badge` after a tab's label; it is read as part of the tab's name, so keep it short." }

const queues = [
  { value: "open", label: "Open", count: 12 },
  { value: "waiting", label: "Waiting", count: 3 },
  { value: "closed", label: "Closed", count: 248 }
]

const Message = UiSchema.TaggedEnum({ Selected: { value: Schema.String } })

const Demo = Html.component({ name: "ExampleTabsCounts", model: Schema.Struct({ tab: Schema.String }), message: Message }).make({
  init: () => ({ tab: "open" }),
  update: { Selected: (_, { value }) => ({ tab: value }) },
  view: (h, model) =>
    Tabs(h, {
      key: "example-tabs-counts",
      props: { value: model.tab, tabs: queues.map(({ value }) => ({ value })) },
      onEmit: { Selected: ({ value }) => Message.Selected({ value }) },
      view: (parts) =>
        TabsRoot(h, parts, { class: "w-full max-w-md" }).children(
          TabsList(h, parts).attr("aria-label", "Requests").children(
            ...queues.map((queue) => TabsTab(h, parts, { value: queue.value }).children(queue.label, Badge(h, { variant: "secondary" }).children(String(queue.count)))),
            TabsIndicator(h, parts)
          ),
          ...queues.map((queue) => TabsPanel(h, parts, { value: queue.value })?.children(`${queue.count} ${queue.label.toLowerCase()} requests.`))
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "tabs-counts" })
