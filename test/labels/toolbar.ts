import { Toolbar } from "effect/ui/kit"
import { ToolbarButton, ToolbarGroup, ToolbarInput, ToolbarLink, ToolbarRoot, ToolbarSeparator } from "../../ui/toolbar.ts"
import type { LabelFixture } from "./fixture.ts"

// Every name and word in a toolbar is the caller's.
export default {
  component: "toolbar",
  english: {},
  view: (h) =>
    Toolbar(h, {
      key: "fixture",
      props: { items: [{ value: "b", group: "marks" }, { value: "help" }, { value: "find" }], groups: [{ value: "marks" }] },
      view: (toolbar) =>
        ToolbarRoot(h, toolbar, { label: "Formatação" }).children(
          ToolbarGroup(h, toolbar, { value: "marks", label: "Estilo" }).children(
            ToolbarButton(h, toolbar, { value: "b", label: "Negrito" }).children("N")
          ),
          ToolbarSeparator(h, toolbar),
          ToolbarLink(h, toolbar, { value: "help", href: "#" }).children("Ajuda"),
          ToolbarInput(h, toolbar, { value: "find", placeholder: "Procurar" })
        )
    })
} satisfies LabelFixture
