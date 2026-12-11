import { Attachments, attachmentsLabels } from "../../ui/attachments.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "attachments",
  english: attachmentsLabels,
  view: (h, labels) =>
    Attachments(h, {
      items: [
        { id: "a", name: "notas.pdf", size: 1536, state: "uploading", progress: 0.5 },
        { id: "b", name: "foto.png", size: 2048, type: "image/png", state: "failed" },
        { id: "c", name: "lista.txt", size: 12, state: "ready" }
      ],
      onRemove: () => noop,
      locale: "pt-BR",
      labels
    })
} satisfies LabelFixture
