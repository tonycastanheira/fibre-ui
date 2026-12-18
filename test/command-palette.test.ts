// The command palette's `filter` and `description` options: results an app
// finds itself, such as from a search index, are shown as given, with a
// second line under each label.
import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { CommandPalette } from "../ui/command-palette.ts"

const Msg = UiSchema.TaggedEnum({ Opened: { open: Schema.Boolean }, Queried: { query: Schema.String }, Ran: { value: Schema.String } })

const results = [
  { value: "guides/themes.html#make-a-theme", label: "Make a theme", group: "Themes", description: "Start from the theme that is closest." },
  { value: "guides/tailwind.html#roles", label: "Roles", group: "Tailwind CSS", description: "Every role is a Tailwind colour." }
]

const page = (filter: "contains" | "none" | undefined) =>
  Html.component({
    name: "CommandPaletteFilterPage",
    model: Schema.Struct({ open: Schema.Boolean, query: Schema.String, ran: Schema.String }),
    message: Msg
  }).make({
    // The text matches neither label, as a search index's text often doesn't.
    init: () => ({ open: true, query: "colour", ran: "" }),
    update: {
      Opened: ($, { open }) => ({ ...$.model, open }),
      Queried: ($, { query }) => ({ ...$.model, query }),
      Ran: ($, { value }) => ({ ...$.model, ran: value })
    },
    view: (h, model) =>
      h.main.children(
        CommandPalette(h, {
          key: "search",
          title: "Search the docs",
          open: model.open,
          query: model.query,
          commands: results,
          ...(filter === undefined ? {} : { filter }),
          onOpenChange: (open) => Msg.Opened({ open }),
          onQuery: (query) => Msg.Queried({ query }),
          onRun: (value) => Msg.Ran({ value })
        }),
        h.output.attr("data-ran", model.ran)
      )
  })

const mount = (filter: "contains" | "none" | undefined) => HtmlPlay.make(page(filter), {})
const play = (filter: "contains" | "none" | undefined, steps: (p: Effect.Success<ReturnType<typeof mount>>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    mount(filter).pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      Effect.provide(TestHost.layer()),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )

const option = Locator.attr("role", "option")
const search = Locator.attr("role", "combobox")

describe("CommandPalette filter", () => {
  test("by default the text filters the labels", () =>
    play(undefined, (p) => p.expect(option).toHaveCount(0)))

  test("\"none\" shows every command as given, and Enter runs the first", () =>
    play("none", (p) =>
      Effect.gen(function*() {
        yield* p.expect(option).toHaveCount(2)
        yield* p.focus(search)
        yield* p.keydown(search, "Enter")
        yield* p.expect(Locator.tag("output")).toHaveAttribute("data-ran", "guides/themes.html#make-a-theme")
      })))

  test("a command's description is drawn under its label, inside the option, so it is read out with it", () =>
    play("none", (p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.inside(option, Locator.text("Make a theme"))).toHaveCount(1)
        yield* p.expect(Locator.inside(option, Locator.text("Start from the theme that is closest."))).toHaveCount(1)
      })))
})
