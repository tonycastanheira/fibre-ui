// Regressions found by using the feedback components in a browser: scrolling
// regions a keyboard couldn't reach, a side drawer whose parts spread down
// its height, focus lost when an alert was dismissed, a snap-point sheet with
// no close button, and a skeleton shorter than the text that replaced it.
import { Effect, Schema } from "effect"
import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Dialog, Drawer } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import DismissibleAlert from "../site/examples/alert/01-dismissible.ts"
import AnnouncedAlert from "../site/examples/alert/03-announced.ts"
import SnapPoints from "../site/examples/drawer/02-snap-points.ts"
import LoadingThenLoaded from "../site/examples/skeleton/02-loading-then-loaded.ts"
import { DialogBody, DialogPopup, DialogTitle, DialogViewport } from "../ui/dialog.ts"
import { DrawerContent, DrawerPopup, DrawerScrollArea, DrawerTitle, DrawerViewport } from "../ui/drawer.ts"

const run = <A, R>(mount: Effect.Effect<A, unknown, R>, steps: (p: A) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>
  )

const button = (name: string) => HtmlLocator.role("button", { name })

const Msg = UiSchema.TaggedEnum({ Dialog: { open: Schema.Boolean }, Sheet: { open: Schema.Boolean } })

const Page = Html.component({
  name: "QaFeedbackScrolling",
  model: Schema.Struct({ dialog: Schema.Boolean, sheet: Schema.Boolean }),
  message: Msg
}).make({
  init: () => ({ dialog: true, sheet: true }),
  update: {
    Dialog: ($, { open }) => ({ ...$.model, dialog: open }),
    Sheet: ($, { open }) => ({ ...$.model, sheet: open })
  },
  view: (h, model) =>
    h.main.children(
      Dialog(h, {
        key: "dialog",
        props: { open: model.dialog },
        onEmit: { RequestedOpen: () => Msg.Dialog({ open: true }), RequestedClose: () => Msg.Dialog({ open: false }), Settled: () => undefined },
        view: (dialog) =>
          h.div.children(
            dialog.trigger(h.button).children("Terms"),
            dialog.portal(h.div)?.children(
              DialogViewport(h, dialog).children(
                DialogPopup(h, dialog).children(
                  DialogTitle(h, dialog).children("Terms of service"),
                  DialogBody(h, { scrollable: true, label: "The terms" }).children(h.p.children("Long text")),
                  DialogBody(h, { scrollable: true }).children(h.p.children("More text")),
                  DialogBody(h).children(h.p.children("Short text"))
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
            drawer.trigger(h.button).children("Files"),
            drawer.portal(h.div)?.children(
              DrawerViewport(h, drawer).children(
                DrawerPopup(h, drawer).children(
                  DrawerContent(h).children(DrawerTitle(h, drawer).children("Uploaded files")),
                  DrawerScrollArea(h, drawer, { label: "Files list" }).children(h.ul.children(h.li.children("scan-001.pdf")))
                )
              )
            )
          )
      })
    )
})

describe("scrolling regions a keyboard can reach", () => {
  test("a scrollable DialogBody is a tab stop, and a named region with `label`", () =>
    run(HtmlPlay.make(Page, {}), (p) =>
      Effect.gen(function*() {
        const terms = HtmlLocator.role("region", { name: "The terms" })
        yield* p.expect(terms).toHaveCount(1)
        yield* p.expect(terms).toHaveAttribute("tabindex", "0")
        // Without a label it is still a tab stop, but not a region.
        yield* p.expect(Locator.and(Locator.attr("tabindex", "0"), Locator.className("border-y"))).toHaveCount(2)
        yield* p.expect(Locator.and(Locator.attr("role", "region"), Locator.className("border-y"))).toHaveCount(1)
        // A body that doesn't scroll is no tab stop.
        yield* p.expect(Locator.and(Locator.attr("tabindex", "0"), Locator.className("gap-3"))).toHaveCount(2)
      })
    ))

  test("DrawerScrollArea is a tab stop, named by `label`", () =>
    run(HtmlPlay.make(Page, {}), (p) =>
      Effect.gen(function*() {
        const files = HtmlLocator.role("region", { name: "Files list" })
        yield* p.expect(files).toHaveCount(1)
        yield* p.expect(files).toHaveAttribute("tabindex", "0")
      })
    ))

  test("DrawerContent stacks its parts from the top, so a tall side drawer doesn't spread them out", () =>
    run(HtmlPlay.make(Page, {}), (p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.className("flex-col"), Locator.className("max-w-lg"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.className("grid"), Locator.className("max-w-lg"))).toHaveCount(0)
      })
    ))
})

describe("examples", () => {
  const mount = (name: string, view: <M>(h: Html.H<M>) => View.Content<M>) =>
    Html.component({ name, model: Schema.Struct({}), message: UiSchema.TaggedEnum({ None: {} }) }).make({
      init: () => ({}),
      update: { None: ($) => $.model },
      view: (h) => h.main.children(view(h))
    })

  test("dismissing an alert moves focus to the note that replaces it", () =>
    run(HtmlPlay.make(mount("QaFeedbackDismissible", DismissibleAlert), {}), (p) =>
      Effect.gen(function*() {
        yield* p.click(button("Dismiss the rota notice"))
        yield* p.expect(button("Dismiss the rota notice")).toHaveCount(0)
        yield* p.expect(Locator.text("Notice dismissed.")).toBeFocused()
      })
    ))

  test("dismissing an announced alert moves focus back to the button that started it", () =>
    run(HtmlPlay.make(mount("QaFeedbackAnnounced", AnnouncedAlert), {}), (p) =>
      Effect.gen(function*() {
        yield* p.click(button("Import staff list"))
        yield* p.expect(Locator.attr("role", "alert")).toHaveCount(1)
        yield* p.click(button("Dismiss"))
        yield* p.expect(Locator.attr("role", "alert")).toHaveCount(0)
        yield* p.expect(button("Import staff list")).toBeFocused()
      })
    ))

  test("the snap-point sheet has a close button, not only a swipe", () =>
    run(HtmlPlay.make(mount("QaFeedbackSnap", SnapPoints), {}), (p) =>
      Effect.gen(function*() {
        yield* p.click(button("Show route"))
        yield* p.expect(HtmlLocator.role("dialog", { name: "Route to the main entrance" })).toHaveCount(1)
        yield* p.click(button("Close"))
        yield* p.expect(HtmlLocator.role("dialog", { name: "Route to the main entrance" })).toHaveCount(0)
      })
    ))

  test("the loading skeleton's text lines take a whole line's height", () =>
    run(HtmlPlay.make(mount("QaFeedbackSkeleton", LoadingThenLoaded), {}), (p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.attr("data-shape", "text"), Locator.className("my-[calc((1lh-0.75rem)/2)]"))).toHaveCount(2)
      })
    ))
})
