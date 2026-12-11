// The feedback batch: dialog, alert dialog, drawer, toast, alert, empty,
// skeleton and card, drawn with the kit and Fibre's styled parts.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { AlertDialog, Dialog, Drawer, ToastProvider } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { Alert, AlertClose, AlertDescription, AlertTitle } from "../ui/alert.ts"
import {
  AlertDialogBackdrop,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogViewport
} from "../ui/alert-dialog.ts"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card.ts"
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
} from "../ui/dialog.ts"
import {
  DrawerBackdrop,
  DrawerContent,
  DrawerFooter,
  DrawerHandle,
  DrawerPopup,
  DrawerTitle,
  DrawerViewport
} from "../ui/drawer.ts"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty.ts"
import { Skeleton } from "../ui/skeleton.ts"
import { Toaster } from "../ui/toast.ts"

const ToastMsg = UiSchema.TaggedEnum({ Saved: {}, Loading: {} })

// A component below the provider, which asks it for toasts.
const Sender = Html.component({ name: "Sender", model: Schema.Null, message: ToastMsg }).make({
  init: () => null,
  update: {
    Saved: ($) => $.send(ToastProvider, { _tag: "RequestedAdd", toast: { id: "saved", title: "Draft saved", description: "Only you can see it.", type: "success" } }),
    Loading: ($) => $.send(ToastProvider, { _tag: "RequestedAdd", toast: { id: "sync", title: "Syncing", type: "loading" } })
  },
  view: (h) =>
    h.div.children(
      h.button.attr("type", "button").on("click", ToastMsg.Saved()).children("Save"),
      h.button.attr("type", "button").on("click", ToastMsg.Loading()).children("Sync")
    )
})

const Msg = UiSchema.TaggedEnum({
  Dialog: { open: Schema.Boolean },
  Confirm: { open: Schema.Boolean },
  Sheet: { open: Schema.Boolean },
  Dismissed: {}
})

const Page = Html.component({
  name: "FeedbackPage",
  model: Schema.Struct({ dialog: Schema.Boolean, confirm: Schema.Boolean, sheet: Schema.Boolean, alert: Schema.Boolean }),
  message: Msg
}).make({
  init: () => ({ dialog: false, confirm: false, sheet: false, alert: true }),
  update: {
    Dialog: ($, { open }) => ({ ...$.model, dialog: open }),
    Confirm: ($, { open }) => ({ ...$.model, confirm: open }),
    Sheet: ($, { open }) => ({ ...$.model, sheet: open }),
    Dismissed: ($) => ({ ...$.model, alert: false })
  },
  view: (h, model) =>
    h.main.children(
      Dialog(h, {
        key: "dialog",
        props: { open: model.dialog },
        onEmit: { RequestedOpen: () => Msg.Dialog({ open: true }), RequestedClose: () => Msg.Dialog({ open: false }), Settled: () => undefined },
        view: (dialog) =>
          h.div.children(
            dialog.trigger(h.button).children("Edit profile"),
            dialog.portal(h.div)?.children(
              DialogBackdrop(h, dialog),
              DialogViewport(h, dialog).children(
                DialogPopup(h, dialog, { size: "lg" }).children(
                  DialogHeader(h).children(
                    DialogTitle(h, dialog).children("Edit profile"),
                    DialogDescription(h, dialog).children("Change the name other people see.")
                  ),
                  DialogBody(h, { scrollable: true }).children(h.p.children("Fields")),
                  DialogFooter(h).children(dialog.close(h.button).children("Cancel")),
                  DialogCloseIcon(h, dialog)
                )
              )
            )
          )
      }),
      AlertDialog(h, {
        key: "confirm",
        props: { open: model.confirm },
        onEmit: { RequestedOpen: () => Msg.Confirm({ open: true }), RequestedClose: () => Msg.Confirm({ open: false }), Settled: () => undefined },
        view: (alertDialog) =>
          h.div.children(
            alertDialog.trigger(h.button).children("Delete project"),
            alertDialog.portal(h.div)?.children(
              AlertDialogBackdrop(h, alertDialog),
              AlertDialogViewport(h, alertDialog).children(
                AlertDialogPopup(h, alertDialog, { size: "sm" }).children(
                  AlertDialogHeader(h).children(
                    AlertDialogTitle(h, alertDialog).children("Delete this project?"),
                    AlertDialogDescription(h, alertDialog).children("You can't undo this.")
                  ),
                  AlertDialogFooter(h).children(alertDialog.initialFocus(alertDialog.close(h.button)).children("Cancel"))
                )
              )
            )
          )
      }),
      Drawer(h, {
        key: "sheet",
        props: { open: model.sheet },
        onEmit: {
          RequestedOpen: () => Msg.Sheet({ open: true }),
          RequestedClose: () => Msg.Sheet({ open: false }),
          Settled: () => undefined,
          Snapped: () => undefined
        },
        view: (drawer) =>
          h.div.children(
            drawer.trigger(h.button).children("Open sheet"),
            drawer.portal(h.div)?.children(
              DrawerBackdrop(h, drawer),
              DrawerViewport(h, drawer).children(
                DrawerPopup(h, drawer, { size: "full" }).children(
                  DrawerHandle(h),
                  DrawerContent(h).children(
                    DrawerTitle(h, drawer).children("Move goal"),
                    DrawerFooter(h).children(drawer.close(h.button).children("Done"))
                  )
                )
              )
            )
          )
      }),
      ToastProvider(h, {
        key: "toasts",
        view: (toastProvider) => h.div.children(Sender(h, { key: "sender" }), Toaster(h, toastProvider, { position: "top-center" }))
      }),
      model.alert
        ? Alert(h, { variant: "warning" }).children(
          h.svg.attr("aria-hidden", "true"),
          AlertTitle(h).children("Your trial ends in 3 days"),
          AlertDescription(h).children("Add a payment method."),
          AlertClose(h, { label: "Dismiss the trial notice" }).on("click", Msg.Dismissed())
        )
        : "",
      Empty(h, { variant: "outline", size: "sm" }).children(
        EmptyHeader(h).children(EmptyMedia(h, { variant: "icon" }).children(h.svg), EmptyTitle(h).children("No projects yet"), EmptyDescription(h).children("Start one."))
      ),
      Skeleton(h, { shape: "text" }),
      Card(h, { size: "sm" }).children(
        CardHeader(h).children(CardTitle(h, { headingLevel: 2 }).children("Team plan")),
        CardContent(h).children("£24 per seat")
      ),
      Card(h).children(CardHeader(h).children(CardTitle(h).children("Starter plan")))
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const button = (name: string) => HtmlLocator.role("button", { name })

describe("overlays", () => {
  test("Dialog opens from its trigger, is named and described, and closes from the icon", () =>
    play((p) =>
      Effect.gen(function*() {
        const dialog = HtmlLocator.role("dialog", { name: "Edit profile" })
        yield* p.expect(dialog).toHaveCount(0)
        yield* p.click(button("Edit profile"))
        yield* p.expect(dialog).toHaveCount(1)
        yield* p.expect(dialog).toHaveAttribute("aria-modal", "true")
        yield* p.expect(Locator.and(Locator.attr("role", "dialog"), Locator.className("overflow-y-auto"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("role", "dialog"), Locator.className("max-w-2xl"))).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("heading", { name: "Edit profile", level: 2 })).toHaveCount(1)
        yield* p.expect(button("Edit profile")).toHaveAttribute("aria-expanded", "true")
        yield* p.click(button("Close"))
        yield* p.expect(dialog).toHaveCount(0)
      })
    ))

  test("AlertDialog is an alertdialog that scrolls inside itself, and Cancel closes it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Delete project"))
        const alert = HtmlLocator.role("alertdialog", { name: "Delete this project?" })
        yield* p.expect(alert).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("role", "alertdialog"), Locator.className("overflow-y-auto"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("role", "alertdialog"), Locator.className("max-w-sm"))).toHaveCount(1)
        yield* p.click(button("Cancel"))
        yield* p.expect(alert).toHaveCount(0)
      })
    ))

  test("Drawer is a dialog on the bottom edge, with a decorative handle", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Open sheet"))
        const sheet = HtmlLocator.role("dialog", { name: "Move goal" })
        yield* p.expect(sheet).toHaveCount(1)
        yield* p.expect(sheet).toHaveAttribute("data-swipe-direction", "down")
        yield* p.expect(Locator.and(Locator.attr("role", "dialog"), Locator.className("bottom-0"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("aria-hidden", "true"), Locator.className("w-10"))).toHaveCount(1)
        yield* p.click(button("Done"))
        yield* p.expect(sheet).toHaveCount(0)
      })
    ))
})

describe("toast", () => {
  test("Toaster shows a named toast in the Notifications region, with a 24px close button", () =>
    play((p) =>
      Effect.gen(function*() {
        const region = HtmlLocator.role("region", { name: "Notifications" })
        yield* p.expect(region).toHaveCount(1)
        yield* p.expect(region).toHaveAttribute("data-position", "top-center")
        yield* p.click(button("Save"))
        const toast = HtmlLocator.role("dialog", { name: "Draft saved" })
        yield* p.expect(toast).toHaveCount(1)
        yield* p.expect(toast).toHaveAttribute("data-type", "success")
        yield* p.expect(Locator.text("Only you can see it.")).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("button"), Locator.attr("aria-label", "Close"), Locator.className("size-6"))).toHaveCount(1)
        // Closing, it stays until its exit transition ends, marked to fade out.
        yield* p.click(button("Close"))
        yield* p.expect(toast).toHaveAttribute("data-ending-style", "")
      })
    ))

  test("a loading toast has a spinner and no close button", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Sync"))
        yield* p.expect(HtmlLocator.role("dialog", { name: "Syncing" })).toHaveCount(1)
        yield* p.expect(Locator.className("animate-spin")).toHaveCount(1)
        yield* p.expect(button("Close")).toHaveCount(0)
      })
    ))

  test("Escape closes the focused toast", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Save"))
        const toast = HtmlLocator.role("dialog", { name: "Draft saved" })
        yield* p.keydown(toast, "Escape")
        yield* p.expect(toast).toHaveAttribute("data-ending-style", "")
      })
    ))
})

describe("display", () => {
  test("Alert is read in place and its close button is named and dismisses it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("Your trial ends in 3 days")).toHaveCount(1)
        yield* p.expect(Locator.attr("role", "alert")).toHaveCount(0)
        yield* p.expect(Locator.attr("data-variant", "warning")).toHaveCount(1)
        yield* p.click(button("Dismiss the trial notice"))
        yield* p.expect(Locator.text("Your trial ends in 3 days")).toHaveCount(0)
      })
    ))

  test("Empty hides its media, Skeleton is hidden, Card titles take a heading level", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("No projects yet")).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("aria-hidden", "true"), Locator.className("size-10"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("data-shape", "text"), Locator.attr("aria-hidden", "true"))).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("heading", { name: "Team plan", level: 2 })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("heading", { name: "Starter plan", level: 3 })).toHaveCount(1)
        yield* p.expect(Locator.attr("data-size", "sm")).toHaveCount(2)
      })
    ))
})
