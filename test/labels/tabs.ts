import { Tabs } from "effect/ui/kit"
import { TabsIndicator, TabsList, TabsPanel, TabsRoot, TabsTab } from "../../ui/tabs.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The tabs' names and panels are the caller's.
export default {
  component: "tabs",
  english: {},
  view: (h) =>
    Tabs(h, {
      key: "fixture",
      props: { value: "a", tabs: [{ value: "a" }, { value: "b" }] },
      onEmit: { Selected: () => noop },
      view: (tabs) =>
        TabsRoot(h, tabs).children(
          TabsList(h, tabs).attr("aria-label", "Curso").children(
            TabsTab(h, tabs, { value: "a" }).children("Aulas"),
            TabsTab(h, tabs, { value: "b" }).children("Notas"),
            TabsIndicator(h, tabs)
          ),
          TabsPanel(h, tabs, { value: "a" })?.children("Conteúdo")
        )
    })
} satisfies LabelFixture
