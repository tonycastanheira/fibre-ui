import { LogViewer, logViewerLabels } from "../../ui/log-viewer.ts"
import type { LabelFixture } from "./fixture.ts"

// The fake of each level's word would repeat its key, which is the English word, so each gets its own mark.
const levels = { debug: "⟦d⟧", info: "⟦i⟧", warn: "⟦w⟧", error: "⟦e⟧" }

export default {
  component: "log-viewer",
  english: logViewerLabels,
  view: (h, labels) =>
    h.div.children(
      LogViewer(h, {
        label: "Registo de envio",
        lines: [
          { time: new Date(Date.UTC(2026, 0, 2, 9, 30, 5)), level: "debug", message: "a ligar" },
          { time: "09:30:06", level: "info", message: "pronto" },
          { time: "09:30:07", level: "warn", message: "lento" },
          { time: "09:30:08", level: "error", message: "falhou" }
        ],
        locale: "pt-BR",
        labels: { ...labels, levels }
      }),
      LogViewer(h, { label: "Vazio", lines: [], labels: { ...labels, levels } })
    )
} satisfies LabelFixture
