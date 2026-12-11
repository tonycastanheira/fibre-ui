// Regressions found by using the choice and measure components in a browser:
// playground previews that can be pressed, typed in and moved, press areas
// that reach 24px, an off switch whose thumb shows, tracks that show where
// they end, and docs that say what the parts do.
import { readFileSync } from "node:fs"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Meter, Progress } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import CheckboxPlayground from "../site/playgrounds/checkbox.ts"
import CheckboxGroupPlayground from "../site/playgrounds/checkbox-group.ts"
import RadioGroupPlayground from "../site/playgrounds/radio-group.ts"
import RatingPlayground from "../site/playgrounds/rating.ts"
import SliderPlayground from "../site/playgrounds/slider.ts"
import SwitchPlayground from "../site/playgrounds/switch.ts"
import VirtualKeyboardPlayground from "../site/playgrounds/virtual-keyboard.ts"
import { MeterIndicator, MeterLabel, MeterRing, MeterRoot, MeterTrack } from "../ui/meter.ts"
import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack } from "../ui/progress.ts"
import { RatingDisplay } from "../ui/rating.ts"
import { Switch } from "../ui/switch.ts"

const run = <A, R>(mount: Effect.Effect<A, unknown, R>, steps: (p: A) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>
  )

const Nothing = UiSchema.TaggedEnum({ None: {} })

const role = (name: Parameters<typeof HtmlLocator.role>[0], options: { readonly name: string }) => HtmlLocator.role(name, options)

describe("playgrounds: the preview can be used", () => {
  test("checkbox: a press unticks and ticks it", () =>
    run(HtmlPlay.make(CheckboxPlayground, {}), (p) =>
      Effect.gen(function*() {
        const box = role("checkbox", { name: "Email me about product updates" })
        yield* p.expect(box).toHaveAttribute("aria-checked", "true")
        yield* p.click(box)
        yield* p.expect(box).toHaveAttribute("aria-checked", "false")
        yield* p.click(box)
        yield* p.expect(box).toHaveAttribute("aria-checked", "true")
      })
    ))

  test("checkbox: the State control names fit, and mixed starts the box mixed", () =>
    run(HtmlPlay.make(CheckboxPlayground, {}), (p) =>
      Effect.gen(function*() {
        yield* p.click(role("radio", { name: "mixed" }))
        const box = role("checkbox", { name: "Email me about product updates" })
        yield* p.expect(box).toHaveAttribute("aria-checked", "mixed")
        yield* p.click(box)
        yield* p.expect(box).toHaveAttribute("aria-checked", "true")
      })
    ))

  test("checkbox group: a press ticks a member", () =>
    run(HtmlPlay.make(CheckboxGroupPlayground, {}), (p) =>
      Effect.gen(function*() {
        const early = role("checkbox", { name: "Early" })
        yield* p.expect(early).toHaveAttribute("aria-checked", "false")
        yield* p.click(early)
        yield* p.expect(early).toHaveAttribute("aria-checked", "true")
        yield* p.expect(role("checkbox", { name: "Late" })).toHaveAttribute("aria-checked", "true")
      })
    ))

  test("radio group: a press and an arrow key pick", () =>
    run(HtmlPlay.make(RadioGroupPlayground, {}), (p) =>
      Effect.gen(function*() {
        const large = role("radio", { name: "Large" })
        yield* p.click(large)
        yield* p.expect(large).toHaveAttribute("aria-checked", "true")
        yield* p.keydown(large, "ArrowUp")
        yield* p.expect(role("radio", { name: "Medium" })).toHaveAttribute("aria-checked", "true")
      })
    ))

  test("switch: a press flips it", () =>
    run(HtmlPlay.make(SwitchPlayground, {}), (p) =>
      Effect.gen(function*() {
        const airplane = role("switch", { name: "Airplane mode" })
        yield* p.expect(airplane).toHaveAttribute("aria-checked", "true")
        yield* p.click(airplane)
        yield* p.expect(airplane).toHaveAttribute("aria-checked", "false")
      })
    ))

  test("rating: a press picks a star", () =>
    run(HtmlPlay.make(RatingPlayground, {}), (p) =>
      Effect.gen(function*() {
        const five = role("radio", { name: "5 stars" })
        yield* p.click(five)
        yield* p.expect(five).toHaveAttribute("aria-checked", "true")
        yield* p.expect(role("radio", { name: "3 stars" })).toHaveAttribute("aria-checked", "false")
      })
    ))

  test("slider: a key moves the thumb and the shown value", () =>
    run(HtmlPlay.make(SliderPlayground, {}), (p) =>
      Effect.gen(function*() {
        const brightness = role("slider", { name: "Brightness" })
        yield* p.expect(brightness).toHaveAttribute("aria-valuenow", "40")
        yield* p.keydown(brightness, "ArrowRight")
        yield* p.expect(brightness).toHaveAttribute("aria-valuenow", "41")
        yield* p.expect(Locator.and(Locator.tag("output"), Locator.text("41"))).toHaveCount(1)
      })
    ))

  test("slider: a range names its group and each thumb", () =>
    run(HtmlPlay.make(SliderPlayground, {}), (p) =>
      Effect.gen(function*() {
        yield* p.click(role("switch", { name: "Range" }))
        yield* p.expect(role("group", { name: "Brightness" })).toHaveCount(1)
        yield* p.expect(role("slider", { name: "Lowest" })).toHaveAttribute("aria-valuenow", "30")
        yield* p.expect(role("slider", { name: "Highest" })).toHaveAttribute("aria-valuenow", "70")
      })
    ))

  test("virtual keyboard: the field takes typing", () =>
    run(HtmlPlay.make(VirtualKeyboardPlayground, {}), (p) =>
      Effect.gen(function*() {
        const message = role("textbox", { name: "Message" })
        yield* p.type(message, "On my way")
        yield* p.expect(message).toHaveValue("On my way")
      })
    ))

  test("the fixed-width previews shrink to a narrow screen", () => {
    for (const name of ["meter", "progress", "virtual-keyboard"]) {
      expect(readFileSync(`site/playgrounds/${name}.ts`, "utf8")).toContain("w-72 max-w-full")
    }
  })
})

describe("press areas and contrast", () => {
  test("a checkbox's and a radio's press area reach 24px past their 1px border", () => {
    // `::after` is laid out from the padding box: 14px + 2 × 5px = 24px.
    expect(readFileSync("ui/checkbox.ts", "utf8")).toContain("after:-inset-[5px]")
    expect(readFileSync("ui/radio-group.ts", "utf8")).toContain("after:-inset-[5px]")
  })

  test("an off switch's thumb is the page colour, which shows against the input-coloured track", () =>
    run(
      HtmlPlay.make(
        Html.component({ name: "QaChoicesSwitch", model: Schema.Struct({}), message: Nothing }).make({
          init: () => ({}),
          update: { None: ($) => $.model },
          view: (h) => h.main.children(Switch(h, { props: { checked: false } }).attr("aria-label", "Wi-Fi"))
        }),
        {}
      ),
      (p) =>
        Effect.gen(function*() {
          // The input colour is at least 3:1 against the page colour (Theme.audit), so the thumb shows.
          const thumb = Locator.inside(role("switch", { name: "Wi-Fi" }), Locator.className("bg-background"))
          yield* p.expect(thumb).toHaveCount(1)
          yield* p.expect(Locator.inside(role("switch", { name: "Wi-Fi" }), Locator.className("data-unchecked:bg-muted-foreground"))).toHaveCount(0)
        })
    ))

  test("meter and progress tracks use the input colour, which shows where the track ends", () =>
    run(
      HtmlPlay.make(
        Html.component({ name: "QaChoicesTracks", model: Schema.Struct({}), message: Nothing }).make({
          init: () => ({}),
          update: { None: ($) => $.model },
          view: (h) =>
            h.main.children(
              Meter(h, {
                key: "bar",
                props: { value: 40 },
                view: (meter) =>
                  MeterRoot(h, meter).children(MeterLabel(h, meter).children("Storage"), MeterTrack(h, meter).children(MeterIndicator(h, meter)))
              }),
              Meter(h, { key: "ring", props: { value: 40 }, view: (meter) => MeterRing(h, meter).children(MeterLabel(h, meter).children("Quota")) }),
              Progress(h, {
                props: { value: 40 },
                view: (progress) =>
                  ProgressRoot(h, progress).children(
                    ProgressLabel(h, progress).children("Upload"),
                    ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
                  )
              })
            )
        }),
        {}
      ),
      (p) =>
        Effect.gen(function*() {
          yield* p.expect(Locator.className("bg-input")).toHaveCount(2)
          yield* p.expect(Locator.className("stroke-input")).toHaveCount(1)
          yield* p.expect(Locator.className("bg-muted")).toHaveCount(0)
        })
    ))

  test("a rating display is one image: its stars are hidden from screen readers", () =>
    run(
      HtmlPlay.make(Html.component({ name: "QaChoicesRatingDisplay", model: Schema.Struct({}), message: Nothing }).make({
          init: () => ({}),
          update: { None: ($) => $.model }, view: (h) => h.main.children(RatingDisplay(h, { value: 3.5 })) }), {}),
      (p) =>
        Effect.gen(function*() {
          yield* p.expect(role("img", { name: "3.5 out of 5" })).toHaveCount(1)
          yield* p.expect(Locator.and(Locator.tag("svg"), Locator.attr("aria-hidden", "true"))).toHaveCount(9)
        })
    ))
})

describe("docs", () => {
  test("switch: says it can be a field's control, since it takes an element", () => {
    const source = readFileSync("site/docs/switch.ts", "utf8")
    expect(source).not.toContain("takes no `element`")
    expect(source).toContain("element: field.control(h.button)")
  })

  test("slider: gives the thumb's real press area", () => {
    expect(readFileSync("site/docs/slider.ts", "utf8")).toContain("16px across with a 24px press area")
  })
})
