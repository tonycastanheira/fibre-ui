import { Markdown, markdownLabels } from "../../ui/markdown.ts"
import type { LabelFixture } from "./fixture.ts"

const source = [
  "Veja [o guia](https://exemplo.pt) e ![gráfico](https://exemplo.pt/g.png).",
  "",
  "- [x] feito",
  "- [ ] por fazer",
  "",
  "| Nome | Uso |",
  "| --- | --- |",
  "| a | b |",
  "",
  "```",
  "x = 1",
  "```",
  "",
  "```ts",
  "const y = 2",
  "```"
].join("\n")

export default {
  component: "markdown",
  english: markdownLabels,
  view: (h, labels) => Markdown(h, { key: "labels-markdown", source, labels })
} satisfies LabelFixture
