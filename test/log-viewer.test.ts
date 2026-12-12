// The log viewer: a line whose time is an invalid Date still draws.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { LogViewer } from "../ui/log-viewer.ts"

const Page = Html.component({ name: "LogViewerPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      LogViewer(h, {
        label: "Build log",
        locale: "en-GB",
        lines: [
          { time: new Date("not a date"), level: "warn", message: "Clock missing" },
          { time: new Date(Date.UTC(2026, 0, 1, 9, 30)), level: "info", message: "Started" }
        ]
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("LogViewer", () => {
  test("an invalid Date leaves the time blank instead of failing the view", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("Clock missing")).toHaveCount(1)
        yield* p.expect(Locator.text("Started")).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("li"), Locator.attr("data-level", "warn"))).toHaveText("warnClock missing")
      })
    ))
})
