// Popover and preview card arrows on the logical sides. `arrowClass` turns the
// arrow round right to left; the parts must not also swap its borders, or the
// two corrections cancel and the arrow points away from its anchor. The
// browser draws what these classes say; here, the classes.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlPlay } from "effect/ui/html/testing"
import { Popover, PreviewCard } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { PopoverArrow, PopoverPopup, PopoverPositioner } from "../ui/popover.ts"
import { PreviewCardArrow, PreviewCardPopup, PreviewCardPositioner } from "../ui/preview-card.ts"

const sides = ["inline-start", "inline-end"] as const

const Page = Html.component({ name: "ArrowPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      ...sides.map((side) =>
        Popover(h, {
          key: `popover-${side}`,
          props: { open: true, side },
          onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined },
          view: (popover) =>
            h.div.children(
              popover.trigger({ element: h.button }).children("Open"),
              popover.portal(h.div)?.children(
                PopoverPositioner(h, popover).children(PopoverPopup(h, popover).children(PopoverArrow(h, popover).attr("data-arrow", `popover-${side}`)))
              )
            )
        })
      ),
      ...sides.map((side) =>
        PreviewCard(h, {
          key: `card-${side}`,
          props: { open: true, side },
          onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined },
          view: (card) =>
            h.div.children(
              card.trigger({ element: h.a.attr("href", "/ward") }).children("Ward"),
              card.portal(h.div)?.children(
                PreviewCardPositioner(h, card).children(PreviewCardPopup(h, card).children(PreviewCardArrow(h, card).attr("data-arrow", `card-${side}`)))
              )
            )
        })
      )
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("arrows on the logical sides", () => {
  test("turn round right to left once, without swapping their borders as well", () =>
    play((p) =>
      Effect.forEach(sides.flatMap((side) => [`popover-${side}`, `card-${side}`]), (name) =>
        Effect.gen(function*() {
          const arrow = Locator.attr("data-arrow", name)
          yield* p.expect(Locator.and(arrow, Locator.attr("class", /rtl:rotate-\[225deg\]/))).toHaveCount(1)
          yield* p.expect(Locator.and(arrow, Locator.attr("class", /rtl:border-/))).toHaveCount(0)
        }), { discard: true })
    ))
})
