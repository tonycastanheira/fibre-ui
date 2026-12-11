import { FileDrop } from "effect/ui/kit"
import { FileDropButton, FileDropHint, FileDropIcon, FileDropTitle, FileDropTrigger, FileDropZone } from "../../ui/file-drop.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// No text of its own: every word comes from the caller. It shows no sizes.
export default {
  component: "file-drop",
  english: {},
  view: (h) =>
    h.div.children(
      FileDrop(h, {
        key: "labels-file-drop",
        props: { multiple: true },
        onEmit: { Picked: () => noop, Rejected: () => noop },
        view: (fileDrop) =>
          FileDropZone(h, fileDrop).children(
            FileDropIcon(h).children("⇪"),
            FileDropTitle(h).children("Largue aqui, ou ", FileDropTrigger(h, fileDrop).children("escolha")),
            FileDropHint(h).children("Imagens ou PDF.")
          )
      }),
      FileDrop(h, {
        key: "labels-file-drop-button",
        props: {},
        onEmit: { Picked: () => noop, Rejected: () => noop },
        view: (fileDrop) => FileDropButton(h, fileDrop).children("Anexar")
      })
    )
} satisfies LabelFixture
