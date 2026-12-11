import { Citation, Sources, sourcesLabels } from "../../ui/sources.ts"
import { type LabelFixture, noop } from "./fixture.ts"

const sources = [
  { id: "a", title: "Alpha", url: "https://example.com/a", site: "Beta" },
  { id: "b", title: "Gamma", url: "/b", page: 4, passage: "Delta epsilon." }
]

export default {
  component: "sources",
  english: sourcesLabels,
  view: (h, labels) =>
    h.div.children(
      h.p.children(
        "Zeta",
        Citation(h, { index: 1, source: sources[0]!, labels }),
        Citation(h, { index: 2, source: sources[1]!, labels, onOpen: () => noop })
      ),
      Sources(h, { sources, open: true, labels })
    )
} satisfies LabelFixture
