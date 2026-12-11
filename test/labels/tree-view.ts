import { TreeView } from "../../ui/tree-view.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The tree's name and every node's label are the caller's.
export default {
  component: "tree-view",
  english: {},
  view: (h) =>
    TreeView(h, {
      key: "fixture",
      props: {
        id: "fixture",
        label: "Ficheiros",
        nodes: [{ id: "a", label: "Aulas" }, { id: "b", label: "Aula 1", parent: "a" }],
        expanded: ["a"],
        selected: "b"
      },
      onEmit: { Toggled: () => noop, Selected: () => noop }
    })
} satisfies LabelFixture
