import { JsonViewer, jsonViewerLabels } from "../../ui/json-viewer.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "json-viewer",
  english: jsonViewerLabels,
  view: (h, labels) =>
    JsonViewer(h, {
      label: "Resposta",
      value: { nome: "Ana", turmas: [1, 2], vazio: {}, um: { a: 1 }, lista: [3] },
      open: 0,
      labels
    })
} satisfies LabelFixture
