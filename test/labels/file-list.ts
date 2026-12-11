import { FileList, fileListLabels } from "../../ui/file-list.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "file-list",
  english: fileListLabels,
  view: (h, labels) =>
    FileList(h, {
      key: "fixture",
      label: "Sources",
      items: [
        { id: "a", name: "Alpha.pdf", kind: "pdf", size: 2_400_000, state: "uploading", progress: 0.4 },
        { id: "b", name: "Beta.docx", kind: "docx", size: 48_000, state: "processing", detail: "Omega" },
        { id: "c", name: "Gamma.pptx", kind: "pptx", size: 9_100_000, state: "queued" },
        { id: "d", name: "Delta", kind: "url", state: "ready" },
        { id: "e", name: "Epsilon.png", kind: "image", size: 812_000, state: "failed", error: "Zeta" },
        { id: "f", name: "Eta.mp4", kind: "video", size: 3_000_000, state: "ready" },
        { id: "g", name: "Theta.txt", kind: "other", size: 1_000, state: "queued" }
      ],
      onRemove: () => noop,
      onRetry: () => noop,
      labels
    })
} satisfies LabelFixture
