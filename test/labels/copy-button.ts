import { CopyButton } from "../../ui/copy-button.ts"
import type { LabelFixture } from "./fixture.ts"

// It takes its words as props: `label` names it, and these are said after a press.
const english = { copiedLabel: "Copied", failedLabel: "Couldn't copy" }

export default {
  component: "copy-button",
  english,
  view: (h, labels: typeof english) =>
    CopyButton(h, { key: "fixture", props: { text: "bun add fibre-ui", label: "Copiar", showLabel: true, ...labels } })
} satisfies LabelFixture
