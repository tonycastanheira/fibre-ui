import { Changelog, changelogLabels } from "../../ui/changelog.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "changelog",
  english: changelogLabels,
  view: (h, labels) =>
    Changelog(h, {
      locale: "pt-BR",
      labels,
      releases: [{
        version: "1.2.0",
        date: "2026-12-11",
        title: "Versão nova",
        changes: [
          { kind: "added", text: "Exportar" },
          { kind: "changed", text: "Cores" },
          { kind: "fixed", text: "Datas" },
          { kind: "removed", text: "Modo antigo" }
        ]
      }]
    })
} satisfies LabelFixture
