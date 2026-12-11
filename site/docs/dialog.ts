import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A short task that needs the user's full attention before they go back to the page, such as editing a name.",
    "Details of one item, shown over a list without leaving it.",
    "A form of a few fields that would clutter the page if it were always shown."
  ],
  whenNotToUse: [
    { text: "Confirming something that can't be undone, such as a deletion.", instead: "alert-dialog" },
    { text: "A panel that slides in from an edge, such as filters on a phone.", instead: "drawer" },
    { text: "A few controls tied to one button, that shouldn't block the page.", instead: "popover" },
    { text: "A message that needs no answer.", instead: "toast" },
    { text: "A long or many-step task. Give it a page of its own." }
  ],
  usage: `
import { Dialog } from "effect/ui/kit"
import { Button, buttonVariants } from "#ui/button"
import {
  DialogBackdrop,
  DialogBody,
  DialogCloseIcon,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogViewport
} from "#ui/dialog"

// In the model: \`open: Schema.Boolean\`.
// In the messages: \`Opened: { open: Schema.Boolean }\`, \`Saved: {}\`.
Dialog(h, {
  props: { open: model.open },
  onEmit: {
    RequestedOpen: () => Msg.Opened({ open: true }),
    RequestedClose: () => Msg.Opened({ open: false }),
    Settled: () => undefined
  },
  view: (dialog) =>
    h.div.children(
      dialog.trigger(h.button.class(buttonVariants({ variant: "outline" }))).children("Edit profile"),
      dialog.portal(h.div)?.children(
        DialogBackdrop(h, dialog),
        DialogViewport(h, dialog).children(
          DialogPopup(h, dialog).children(
            DialogHeader(h).children(
              DialogTitle(h, dialog).children("Edit profile"),
              DialogDescription(h, dialog).children("Change the name other people see.")
            ),
            DialogBody(h).children(/* the fields */),
            DialogFooter(h).children(
              dialog.close(h.button.class(buttonVariants({ variant: "outline" }))).children("Cancel"),
              Button(h, { onPress: Msg.Saved() }).children("Save")
            ),
            DialogCloseIcon(h, dialog)
          )
        )
      )
    )
})`,
  keyboard: [
    { keys: ["Enter"], action: "On the trigger, opens the dialog. On a close button, closes it. `Space` does the same; both are native buttons." },
    { keys: ["Tab"], action: "Moves to the next control in the dialog. In a modal dialog, the default, focus stays inside the dialog." },
    { keys: ["Shift+Tab"], action: "Moves to the previous control. In a modal dialog, focus stays inside it." },
    { keys: ["Escape"], action: "Asks the topmost open dialog to close, wherever focus is." }
  ],
  accessibility: [
    "The popup has `role=\"dialog\"` and, unless `modal: false`, `aria-modal=\"true\"`. It's named by `DialogTitle` and described by `DialogDescription` through `aria-labelledby` and `aria-describedby`, so a screen reader says \"Edit profile, dialog, Change the name other people see\" as it opens.",
    "The trigger has `aria-haspopup=\"dialog\"` and `aria-expanded`.",
    "When it opens, focus moves to the first control in the popup that Tab reaches, or to the popup when there is none. Opened by touch, focus goes to the popup instead, so the on-screen keyboard doesn't open.",
    "When it closes, focus goes back to the trigger, or to what had focus before it opened.",
    "In a modal dialog the page behind is `inert`: it can't be reached by Tab, by a screen reader or by a press, and it doesn't scroll. Live regions such as toasts stay available.",
    "Always draw `DialogTitle`. It is an `<h2>`, so the popup has a name and a heading.",
    "`DialogCloseIcon` is a native button named by `label`, \"Close\" by default. Keep a visible Cancel or Close button in the footer as well: the icon is small and easy to miss.",
    "The popup is set apart from the dimmed page by its border and shadow, not colour alone. Focus shows the base focus outline."
  ],
  motion: "The backdrop fades in and out over 200ms. The popup fades and grows from 95% of its size over 200ms, easing out; at `size: \"full\"` it rises 16px instead of growing. With a dialog open inside it, the popup moves up, shrinks by 5% and darkens slightly for each one. With `prefers-reduced-motion: reduce`, Fibre's base styles make every change instant.",
  responsive: "The popup is as wide as the screen less 16px on each side, up to 340px at `size: \"sm\"`, 440px by default and 680px at `lg`. `size: \"full\"` fills the whole screen with no padding, which suits phones. It is never taller than the screen; give `DialogBody` `scrollable: true` so long content scrolls inside it. The footer's buttons wrap onto a new line when they don't fit. The close icon is 28px square.",
  aiNotes: [
    "The kit's `open` prop is required, and the dialog doesn't change it: store what `RequestedOpen` and `RequestedClose` ask for. Handle `Settled` too, even if only with `() => undefined`.",
    "Draw the backdrop, viewport and popup inside `dialog.portal(h.div)`, which is `undefined` while the dialog is closed, so chain on it with `?.`.",
    "Pass the same `size` to `DialogViewport` and `DialogPopup` when it's `\"full\"`: the viewport drops its padding, and the popup fills it.",
    "Use `dialog.close(...)` for Cancel. A Save button sends its own message, and `update` sets `open` to false once it's done.",
    "To refuse a close, such as with unsaved changes, ignore `RequestedClose` and ask first: the dialog stays open until `open` changes.",
    "Give each dialog a `key` when a view has more than one.",
    "Don't open a dialog on page load or without a user action."
  ],
  related: ["alert-dialog", "drawer", "popover", "form"],
  options: {
    DialogViewport: {
      size: "Pass `\"full\"` with a full-screen popup, to drop the viewport's 16px padding. Other sizes leave the padding."
    },
    DialogPopup: {
      size: "The popup's width: `sm` (up to 340px), `default` (up to 440px), `lg` (up to 680px), or `full`, the whole screen with no border or rounded corners. `default` when left out."
    },
    DialogBody: {
      scrollable: "Lets the body scroll when the dialog is taller than the screen, between lines above and below it."
    },
    DialogCloseIcon: {
      label: "The button's accessible name. \"Close\" when left out."
    }
  }
} satisfies Doc
