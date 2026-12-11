// Fibre's parts over the kit's choice and measure components: checkbox,
// checkbox group, radio group, switch, slider, rating, meter, progress and
// the virtual keyboard's boxes.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Checkbox, CheckboxGroup, Meter, Progress, RadioGroup, Slider, VirtualKeyboard } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { Check } from "lucide"
import { describe, test } from "vitest"
import { CheckboxIndicator, CheckboxLabel, CheckboxRoot } from "../ui/checkbox.ts"
import { CheckboxGroupChip, CheckboxGroupItem, CheckboxGroupLegend, CheckboxGroupMembers, CheckboxGroupRoot } from "../ui/checkbox-group.ts"
import { MeterIndicator, MeterLabel, MeterRing, MeterRoot, MeterTrack, MeterValue } from "../ui/meter.ts"
import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue } from "../ui/progress.ts"
import { RadioGroupIndicator, RadioGroupLabel, RadioGroupLegend, RadioGroupRadio, RadioGroupRoot } from "../ui/radio-group.ts"
import { RatingDisplay, RatingLabel, RatingRoot, RatingStar, ratingItems } from "../ui/rating.ts"
import { SliderControl, SliderHeader, SliderIndicator, SliderLabel, SliderRoot, SliderThumb, SliderTrack, SliderValue } from "../ui/slider.ts"
import { Switch, SwitchLabel } from "../ui/switch.ts"
import { KeyboardBar, KeyboardInset } from "../ui/virtual-keyboard.ts"

const Msg = UiSchema.TaggedEnum({
  Updates: { checked: Schema.Boolean },
  Topics: { value: Schema.Array(Schema.String) },
  Plan: { value: Schema.String },
  Wifi: { checked: Schema.Boolean },
  Volume: { value: Schema.Union([Schema.Number, Schema.Array(Schema.Number)]) },
  Rated: { value: Schema.String },
  Band: { band: Schema.NullOr(VirtualKeyboard.Band) }
})

const topics = ["comments", "mentions", "reviews"] as const
const plans = [{ value: "starter" }, { value: "team" }, { value: "enterprise", disabled: true }] as const

const Page = Html.component({
  name: "KitChoicesPage",
  model: Schema.Struct({
    updates: Schema.Boolean,
    topics: Schema.Array(Schema.String),
    plan: Schema.NullOr(Schema.String),
    wifi: Schema.Boolean,
    volume: Schema.Number,
    rating: Schema.NullOr(Schema.Number)
  }),
  message: Msg
}).make({
  init: () => ({ updates: false, topics: ["mentions"], plan: "starter", wifi: false, volume: 40, rating: 4 }),
  update: {
    Updates: ($, { checked }) => ({ ...$.model, updates: checked }),
    Topics: ($, { value }) => ({ ...$.model, topics: value }),
    Plan: ($, { value }) => ({ ...$.model, plan: value }),
    Wifi: ($, { checked }) => ({ ...$.model, wifi: checked }),
    Volume: ($, { value }) => ({ ...$.model, volume: typeof value === "number" ? value : value[0] ?? 0 }),
    Rated: ($, { value }) => ({ ...$.model, rating: Number(value) }),
    Band: ($) => $.model
  },
  view: (h, model) =>
    KeyboardInset(h, { class: "grid gap-4" }).children(
      Checkbox(h, {
        key: "updates",
        props: { checked: model.updates, name: "updates" },
        onEmit: { Toggled: ({ checked }) => Msg.Updates({ checked }) },
        view: (checkbox) => CheckboxLabel(h).children(CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)), "Email me")
      }),
      CheckboxGroupLegend(h).attr("id", "topics-legend").children("Topics"),
      CheckboxGroup(h, {
        props: { value: model.topics, allValues: topics, name: "topics" },
        onEmit: { Updated: ({ value }) => Msg.Topics({ value }) },
        view: (group) =>
          CheckboxGroupRoot(h, group).attr("aria-labelledby", "topics-legend").children(
            CheckboxGroupItem(h).children(
              Checkbox(h, { key: "all", props: { parent: true }, view: (checkbox) => CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)) }),
              "All topics"
            ),
            CheckboxGroupMembers(h).children(
              topics.map((topic) =>
                topic === "reviews"
                  ? Checkbox(h, { key: topic, props: { value: topic }, view: (checkbox) => CheckboxGroupChip(h, checkbox).children("Reviews") })
                  : CheckboxGroupItem(h).children(
                    Checkbox(h, { key: topic, props: { value: topic }, view: (checkbox) => CheckboxRoot(h, checkbox).children(CheckboxIndicator(h, checkbox)) }),
                    topic === "comments" ? "Comments" : "Mentions"
                  )
              )
            )
          )
      }),
      RadioGroupLegend(h).attr("id", "plan-legend").children("Plan"),
      RadioGroup(h, {
        key: "plan",
        props: { value: model.plan, items: plans, name: "plan" },
        onEmit: { Picked: ({ value }) => Msg.Plan({ value }) },
        view: (group) =>
          RadioGroupRoot(h, group, { orientation: "horizontal" }).attr("aria-labelledby", "plan-legend").children(
            plans.map((plan) =>
              RadioGroupLabel(h).children(
                RadioGroupRadio(h, group, { value: plan.value }).children(RadioGroupIndicator(h, group, { value: plan.value })),
                plan.value === "starter" ? "Starter" : plan.value === "team" ? "Team" : "Enterprise"
              )
            )
          )
      }),
      SwitchLabel(h).children(Switch(h, { size: "sm", props: { checked: model.wifi, name: "wifi" }, onToggle: ({ checked }) => Msg.Wifi({ checked }) }), "Wi-Fi"),
      Slider(h, {
        key: "volume",
        props: { value: model.volume, min: 0, max: 100, step: 1 },
        onEmit: { Moved: ({ value }) => Msg.Volume({ value }), Committed: () => undefined },
        view: (slider) =>
          SliderRoot(h, slider).children(
            SliderHeader(h, slider).children(SliderLabel(h).attr("for", "volume-input").children("Volume"), SliderValue(h, slider).children(`${model.volume}%`)),
            SliderControl(h, slider).children(
              SliderTrack(h, slider).children(SliderIndicator(h, slider), SliderThumb(h, slider, { input: h.input.attrs({ id: "volume-input", name: "volume" }) }))
            )
          )
      }),
      h.div.attr("id", "rate-label").children("Rate this article"),
      RadioGroup(h, {
        key: "rating",
        props: { value: model.rating === null ? null : String(model.rating), items: ratingItems() },
        onEmit: { Picked: ({ value }) => Msg.Rated({ value }) },
        view: (group) =>
          RatingRoot(h, group, { size: "sm" }).attr("aria-labelledby", "rate-label").children(
            ratingItems().map(({ value }) => RatingStar(h, group, { value, rating: model.rating }))
          )
      }),
      RatingDisplay(h, { value: 4.5 }),
      RatingLabel(h).children("4.5 from 128 reviews"),
      Meter(h, {
        key: "storage",
        props: { value: 12, max: 16, valueText: "12 of 16 GB" },
        view: (meter) =>
          MeterRoot(h, meter, { level: "medium", size: "lg" }).children(
            MeterLabel(h, meter).children("Storage"),
            MeterValue(h, meter),
            MeterTrack(h, meter).children(MeterIndicator(h, meter))
          )
      }),
      Meter(h, {
        key: "quota",
        props: { value: 68 },
        view: (meter) => MeterRing(h, meter).children(MeterValue(h, meter), MeterLabel(h, meter).children("Quota"))
      }),
      Progress(h, {
        key: "upload",
        props: { value: 40 },
        view: (progress) =>
          ProgressRoot(h, progress).children(
            ProgressLabel(h, progress).children("Uploading"),
            ProgressValue(h, progress),
            ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
          )
      }),
      Progress(h, {
        key: "checking",
        props: { value: null },
        view: (progress) =>
          ProgressRoot(h, progress, { size: "sm", variant: "success" }).children(
            ProgressLabel(h, progress).children("Checking links"),
            ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
          )
      }),
      KeyboardBar(h, { onBand: (band) => Msg.Band({ band }) }).children(h.button.attr("type", "button").children("Send")),
      h.output.attrs({
        id: "state",
        "data-updates": String(model.updates),
        "data-topics": model.topics.join(","),
        "data-plan": model.plan ?? "",
        "data-wifi": String(model.wifi),
        "data-volume": String(model.volume),
        "data-rating": String(model.rating)
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const output = Locator.attr("id", "state")

describe("checkbox", () => {
  test("a named checkbox ticks on click and shows a tick", () =>
    play((p) =>
      Effect.gen(function*() {
        const box = HtmlLocator.role("checkbox", { name: "Email me" })
        yield* p.expect(box).toHaveAttribute("aria-checked", "false")
        yield* p.expect(box).toHaveAttribute("type", "button")
        yield* p.click(box)
        yield* p.expect(output).toHaveAttribute("data-updates", "true")
        yield* p.expect(box).toHaveAttribute("aria-checked", "true")
        yield* p.expect(box).toHaveAttribute("data-checked", "")
        // Two ticked boxes, and the chip, which keeps its tick hidden while unticked.
        yield* p.expect(Locator.and(Locator.tag("path"), Locator.attr("d", String(Check[0]?.[1].d)))).toHaveCount(3)
      })
    ))
})

describe("checkbox group", () => {
  test("a named group whose parent is mixed, then ticks every member", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("group", { name: "Topics" })).toHaveCount(1)
        const all = HtmlLocator.role("checkbox", { name: "All topics" })
        yield* p.expect(all).toHaveAttribute("aria-checked", "mixed")
        yield* p.expect(HtmlLocator.role("checkbox", { name: "Mentions" })).toHaveAttribute("aria-checked", "true")
        yield* p.click(all)
        yield* p.expect(output).toHaveAttribute("data-topics", "comments,mentions,reviews")
        yield* p.expect(all).toHaveAttribute("aria-checked", "true")
      })
    ))

  test("a chip is a checkbox named by its text, with a tick while ticked", () =>
    play((p) =>
      Effect.gen(function*() {
        const chip = HtmlLocator.role("checkbox", { name: "Reviews" })
        yield* p.expect(chip).toHaveAttribute("aria-checked", "false")
        yield* p.click(chip)
        yield* p.expect(chip).toHaveAttribute("aria-checked", "true")
        yield* p.expect(output).toHaveAttribute("data-topics", "mentions,reviews")
      })
    ))
})

describe("radio group", () => {
  test("one Tab stop; the arrow keys move and pick, skipping a disabled radio", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("radiogroup", { name: "Plan" })).toHaveCount(1)
        const starter = HtmlLocator.role("radio", { name: "Starter" })
        const team = HtmlLocator.role("radio", { name: "Team" })
        yield* p.expect(starter).toHaveAttribute("aria-checked", "true")
        yield* p.expect(starter).toHaveAttribute("tabindex", "0")
        yield* p.expect(team).toHaveAttribute("tabindex", "-1")
        yield* p.keydown(starter, "ArrowDown")
        yield* p.expect(output).toHaveAttribute("data-plan", "team")
        yield* p.keydown(team, "ArrowDown")
        yield* p.expect(output).toHaveAttribute("data-plan", "starter")
        yield* p.expect(HtmlLocator.role("radio", { name: "Enterprise" })).toHaveAttribute("disabled", "")
      })
    ))
})

describe("switch", () => {
  test("a named switch flips on click", () =>
    play((p) =>
      Effect.gen(function*() {
        const wifi = HtmlLocator.role("switch", { name: "Wi-Fi" })
        yield* p.expect(wifi).toHaveAttribute("aria-checked", "false")
        yield* p.click(wifi)
        yield* p.expect(output).toHaveAttribute("data-wifi", "true")
        yield* p.expect(wifi).toHaveAttribute("aria-checked", "true")
      })
    ))
})

describe("slider", () => {
  test("the thumb's range input is named by the label and moves with the keys", () =>
    play((p) =>
      Effect.gen(function*() {
        const volume = HtmlLocator.role("slider", { name: "Volume" })
        yield* p.expect(volume).toHaveAttribute("aria-valuenow", "40")
        yield* p.keydown(volume, "ArrowRight")
        yield* p.expect(output).toHaveAttribute("data-volume", "41")
        yield* p.keydown(volume, "PageDown")
        yield* p.expect(output).toHaveAttribute("data-volume", "31")
        yield* p.keydown(volume, "End")
        yield* p.expect(output).toHaveAttribute("data-volume", "100")
        yield* p.expect(Locator.and(Locator.tag("output"), Locator.attr("aria-live", "off"))).toHaveCount(1)
      })
    ))
})

describe("rating", () => {
  test("stars are radios named by count; filled ones are marked; arrows pick", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("radiogroup", { name: "Rate this article" })).toHaveCount(1)
        const four = HtmlLocator.role("radio", { name: "4 stars" })
        yield* p.expect(four).toHaveAttribute("aria-checked", "true")
        yield* p.expect(HtmlLocator.role("radio", { name: "1 star" })).toHaveCount(1)
        yield* p.expect(Locator.attr("data-filled", "")).toHaveCount(4)
        yield* p.click(HtmlLocator.role("radio", { name: "2 stars" }))
        yield* p.expect(output).toHaveAttribute("data-rating", "2")
        yield* p.expect(Locator.attr("data-filled", "")).toHaveCount(2)
        yield* p.keydown(HtmlLocator.role("radio", { name: "2 stars" }), "ArrowRight")
        yield* p.expect(output).toHaveAttribute("data-rating", "3")
      })
    ))

  test("a display score is one image named in words", () =>
    play((p) => p.expect(HtmlLocator.role("img", { name: "4.5 out of 5" })).toHaveCount(1)))
})

describe("meter and progress", () => {
  test("a meter is named by its label and reports its value text", () =>
    play((p) =>
      Effect.gen(function*() {
        const storage = HtmlLocator.role("meter", { name: "Storage" })
        yield* p.expect(storage).toHaveAttribute("aria-valuenow", "12")
        yield* p.expect(storage).toHaveAttribute("aria-valuetext", "12 of 16 GB")
        yield* p.expect(storage).toHaveAttribute("data-level", "medium")
        yield* p.expect(HtmlLocator.role("meter", { name: "Quota" })).toHaveAttribute("aria-valuetext", "68%")
      })
    ))

  test("a progress bar reports its value, and leaves it out while indeterminate", () =>
    play((p) =>
      Effect.gen(function*() {
        const upload = HtmlLocator.role("progressbar", { name: "Uploading" })
        yield* p.expect(upload).toHaveAttribute("aria-valuenow", "40")
        yield* p.expect(upload).toHaveAttribute("data-progressing", "")
        const checking = HtmlLocator.role("progressbar", { name: "Checking links" })
        yield* p.expect(checking).toHaveAttribute("data-indeterminate", "")
        yield* p.expect(Locator.and(Locator.attr("role", "progressbar"), Locator.attr("aria-valuenow", "40"))).toHaveCount(1)
      })
    ))
})

describe("virtual keyboard", () => {
  test("the bar keeps its contents' roles and names", () =>
    play((p) => p.expect(HtmlLocator.role("button", { name: "Send" })).toHaveCount(1)))
})
