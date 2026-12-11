import { Spinner, spinnerLabels } from "../../ui/spinner.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "spinner",
  english: spinnerLabels,
  view: (h, labels) => Spinner(h, { labels })
} satisfies LabelFixture
