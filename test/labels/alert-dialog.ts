import { AlertDialog } from "effect/ui/kit"
import {
  AlertDialogBackdrop,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogViewport
} from "../../ui/alert-dialog.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The alert dialog has no text of its own: the question and the answers are the caller's.
export default {
  component: "alert-dialog",
  english: {},
  view: (h) =>
    AlertDialog(h, {
      key: "fixture",
      props: { open: true },
      onEmit: { RequestedOpen: () => noop, RequestedClose: () => noop, Settled: () => undefined },
      view: (alertDialog) =>
        h.div.children(
          alertDialog.trigger(h.button).children("Apagar"),
          alertDialog.portal(h.div)?.children(
            AlertDialogBackdrop(h, alertDialog),
            AlertDialogViewport(h, alertDialog).children(
              AlertDialogPopup(h, alertDialog).children(
                AlertDialogHeader(h).children(
                  AlertDialogTitle(h, alertDialog).children("Apagar o projeto?"),
                  AlertDialogDescription(h, alertDialog).children("Não pode desfazer.")
                ),
                AlertDialogFooter(h).children(alertDialog.close(h.button).children("Cancelar"))
              )
            )
          )
        )
    })
} satisfies LabelFixture
