import { DiffViewer, diffViewerLabels } from "../../ui/diff-viewer.ts"
import type { LabelFixture } from "./fixture.ts"

export default {
  component: "diff-viewer",
  english: diffViewerLabels,
  // No `title`, so `labels.region` names the box.
  view: (h, labels) => DiffViewer(h, { before: "alpha\nbeta", after: "alpha\ngamma", labels })
} satisfies LabelFixture
