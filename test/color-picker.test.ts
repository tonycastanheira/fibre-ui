// The colour picker: repeated swatch values, and three-digit hex in the native input.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { ColorPicker } from "../ui/color-picker.ts"

const Msg = UiSchema.TaggedEnum({ Picked: { value: Schema.String } })

const Page = Html.component({ name: "ColourPage", model: Schema.Struct({ colour: Schema.String }), message: Msg }).make({
  init: () => ({ colour: "#FFF" }),
  update: { Picked: ($, { value }) => ({ ...$.model, colour: value }) },
  view: (h, model) =>
    h.main.attr("data-colour", model.colour).children(
      ColorPicker(h, {
        label: "Accent colour",
        value: model.colour,
        swatches: [
          { value: "#ffffff", name: "White" },
          { value: "#7c3aed", name: "Violet" },
          { value: "#7C3AED", name: "Purple" }
        ],
        onPick: (value) => Msg.Picked({ value })
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const radio = (name: string) => HtmlLocator.role("radio", { name })

describe("ColorPicker", () => {
  test("offers a repeated colour once, under its first name", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("radio")).toHaveCount(2)
        yield* p.expect(radio("Violet")).toHaveCount(1)
        yield* p.expect(radio("Purple")).toHaveCount(0)
        yield* p.click(radio("Violet"))
        yield* p.expect(Locator.attr("data-colour", "#7c3aed")).toHaveCount(1)
      })
    ))

  test("writes three-digit hex out in full, so it matches a swatch and the native input shows it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(radio("White")).toHaveAttribute("aria-checked", "true")
        yield* p.expect(Locator.and(Locator.tag("input"), Locator.attr("type", "color"))).toHaveAttribute("value", "#ffffff")
      })
    ))
})
