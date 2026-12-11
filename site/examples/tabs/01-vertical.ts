import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tabs } from "effect/ui/kit"
import { TabsIndicator, TabsList, TabsPanel, TabsRoot, TabsTab } from "#ui/tabs"

export const meta = { title: "Vertical settings", about: "With `orientation: \"vertical\"` the tabs stack beside their panels, and Up and Down move between them." }

const sections = [
  { value: "general", label: "General", body: "The workspace name and time zone." },
  { value: "notifications", label: "Notifications", body: "Which emails each member gets." },
  { value: "security", label: "Security", body: "Two-step sign-in and session length." }
]

const Message = UiSchema.TaggedEnum({ Selected: { value: Schema.String } })

const Demo = Html.component({ name: "ExampleTabsVertical", model: Schema.Struct({ tab: Schema.String }), message: Message }).make({
  init: () => ({ tab: "general" }),
  update: { Selected: (_, { value }) => ({ tab: value }) },
  view: (h, model) =>
    Tabs(h, {
      key: "example-tabs-vertical",
      props: { value: model.tab, orientation: "vertical", tabs: sections.map(({ value }) => ({ value })) },
      onEmit: { Selected: ({ value }) => Message.Selected({ value }) },
      view: (parts) =>
        TabsRoot(h, parts, { class: "w-full max-w-lg" }).children(
          TabsList(h, parts).attr("aria-label", "Settings").children(
            ...sections.map((section) => TabsTab(h, parts, { value: section.value }).children(section.label)),
            TabsIndicator(h, parts)
          ),
          ...sections.map((section) => TabsPanel(h, parts, { value: section.value, class: "p-2" })?.children(section.body))
        )
    })
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "tabs-vertical" })
