import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Confirming an action that can't be undone, such as deleting a project or discarding a draft.",
    "A question that must be answered before anything else on the page can go on, with two or three short answers.",
    "Warning that an action has a cost people may not expect, such as signing every member out."
  ],
  whenNotToUse: [
    { text: "A form, a detail view or anything people may want to dismiss by pressing outside it.", instead: "dialog" },
    { text: "Telling people something happened, with nothing to answer.", instead: "toast" },
    { text: "A message that belongs on the page, such as a problem with a form.", instead: "alert" },
    { text: "An action that is easy to undo. Do it at once and offer Undo in a toast instead of asking first.", instead: "toast" },
    { text: "Content or choices that suit a panel from the edge of the screen on a phone.", instead: "drawer" }
  ],
  usage: `
import { AlertDialog } from "effect/ui/kit"
import {
  AlertDialogBackdrop,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogViewport
} from "#ui/alert-dialog"
import { Button, buttonVariants } from "#ui/button"

// In the model: \`confirming: Schema.Boolean\`.
// In the messages: \`ConfirmOpened: { open: Schema.Boolean }\`, \`Deleted: {}\`.
// In update, \`Deleted\` also sets \`confirming\` to false.
AlertDialog(h, {
  props: { open: model.confirming },
  onEmit: {
    RequestedOpen: () => Msg.ConfirmOpened({ open: true }),
    RequestedClose: () => Msg.ConfirmOpened({ open: false }),
    Settled: () => undefined
  },
  view: (alertDialog) =>
    h.div.children(
      alertDialog.trigger(h.button.class(buttonVariants({ variant: "destructive" }))).children("Delete project"),
      alertDialog.portal(h.div)?.children(
        AlertDialogBackdrop(h, alertDialog),
        AlertDialogViewport(h, alertDialog).children(
          AlertDialogPopup(h, alertDialog).children(
            AlertDialogHeader(h).children(
              AlertDialogTitle(h, alertDialog).children("Delete this project?"),
              AlertDialogDescription(h, alertDialog).children("Its pages and files go too. You can't undo this.")
            ),
            AlertDialogFooter(h).children(
              alertDialog.initialFocus(
                alertDialog.close(h.button.class(buttonVariants({ variant: "outline" })))
              ).children("Cancel"),
              Button(h, { variant: "destructive", onPress: Msg.Deleted() }).children("Delete")
            )
          )
        )
      )
    )
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the next control in the popup. Focus stays inside the popup while it is open." },
    { keys: ["Shift+Tab"], action: "Moves to the previous control in the popup, also staying inside it." },
    { keys: ["Escape"], action: "Asks to close, with the reason `escape-key`. It doesn't close until `open` turns false in your model." },
    { keys: ["Enter"], action: "Presses the focused button: the trigger, Cancel or an answer. `Space` does the same." }
  ],
  accessibility: [
    "The popup has `role=\"alertdialog\"` and `aria-modal=\"true\"`. It is named by `AlertDialogTitle` and described by `AlertDialogDescription`, so a screen reader reads both as it opens, for example \"Delete this project?, alert dialog, Its pages and files go too.\"",
    "While it is open the page behind is `inert`: it can't be focused or pressed, screen readers can't reach it, and it doesn't scroll.",
    "On opening, focus goes to the `initialFocus` element. Put it on the least destructive answer, such as Cancel, so a stray `Enter` can't delete anything.",
    "As soon as it starts closing, focus goes back to the trigger that opened it, or to what had focus before.",
    "A press on the backdrop does nothing. Only Escape, the trigger, a `close` part and your own answer buttons end it.",
    "Always draw both a title and a description. Without them the popup has no name or the reason is never read out.",
    "Say what the action does in the answer itself, such as \"Delete\", not \"OK\", so the button makes sense when read on its own."
  ],
  motion: "The backdrop fades in and out, and the popup fades and grows from 95% to full size, over the theme's fast duration (150ms by default), and shrinks back as it closes. With `prefers-reduced-motion: reduce`, both have `motion-reduce:transition-none`, so the change is instant.",
  responsive: "The popup is at most 448px wide, or 384px with `size: \"sm\"`, and fills the screen less a 16px margin on a narrow phone. The footer's buttons wrap to a new line when there isn't room. The popup can't grow taller than the screen: on a short screen or at 400% zoom its content scrolls inside it, so the answers can always be reached. Keep the text short all the same.",
  aiNotes: [
    "It has no text of its own: the title, description and buttons are yours, so translate those.",
    "`open` lives in your model. Update it from `RequestedOpen` and `RequestedClose`; the alert dialog never opens or closes on its own.",
    "Handle every event in `onEmit`. Return `undefined` for one you don't need, such as `Settled`.",
    "Draw the popup inside `alertDialog.portal(h.div)`, chained with `?.children(...)`. The portal is `undefined` while it's closed, so keep the `?.`.",
    "The destructive answer is your own `Button` with an `onPress` message. Its `update` must also set `open` to false. Use `alertDialog.close` only for Cancel.",
    "Wrap Cancel in `alertDialog.initialFocus(...)`. Don't put initial focus on the destructive answer.",
    "Don't put a form or long content in an alert dialog. Use `dialog` instead."
  ],
  related: ["dialog", "drawer", "toast", "alert", "button"]
} satisfies Doc
