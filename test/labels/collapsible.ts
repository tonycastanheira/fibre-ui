import { Collapsible } from "effect/ui/kit"
import { CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger } from "../../ui/collapsible.ts"
import { type LabelFixture, noop } from "./fixture.ts"

/** No text of its own: the trigger's and the panel's words are the caller's. */
export default {
  component: "collapsible",
  english: {},
  view: (h) =>
    Collapsible(h, {
      key: "fixture",
      props: { open: true },
      onEmit: { Toggled: () => noop, Settled: () => noop },
      view: (collapsible) =>
        CollapsibleRoot(h, collapsible).children(
          CollapsibleTrigger(h, collapsible).children("Mais opções"),
          CollapsiblePanel(h, collapsible)?.children(h.p.children("Conteúdo"))
        )
    })
} satisfies LabelFixture
