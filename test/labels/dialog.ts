import { Dialog } from "effect/ui/kit"
import { DialogBackdrop, DialogBody, DialogCloseIcon, DialogHeader, DialogPopup, DialogTitle, DialogViewport } from "../../ui/dialog.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// Its one fixed piece of text, the close icon's name, is that part's `label` option.
const english = { close: "Close" }

export default {
  component: "dialog",
  english,
  view: (h, labels: typeof english) =>
    Dialog(h, {
      key: "fixture",
      props: { open: true },
      onEmit: { RequestedOpen: () => noop, RequestedClose: () => noop, Settled: () => noop },
      view: (dialog) =>
        h.div.children(
          dialog.portal(h.div)?.children(
            DialogBackdrop(h, dialog),
            DialogViewport(h, dialog).children(
              DialogPopup(h, dialog).children(
                DialogHeader(h).children(DialogTitle(h, dialog).children("Termos")),
                DialogBody(h).children(h.p.children("Leia antes de aceitar.")),
                DialogCloseIcon(h, dialog, { label: labels.close })
              )
            )
          )
        )
    })
} satisfies LabelFixture
