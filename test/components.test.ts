import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { afterEach, describe, expect, test } from "vitest"
import { AgentStatus } from "../ui/agent-status.ts"
import { CodeBlock } from "../ui/code-block.ts"
import { CopyButton } from "../ui/copy-button.ts"

// The clipboard is the browser's; here it records what was written.
let clipboard: Array<string> = []
let refuse = false
Object.defineProperty(globalThis.navigator, "clipboard", {
  configurable: true,
  value: {
    writeText: (text: string) => (refuse ? Promise.reject(new Error("denied")) : Promise.resolve(void clipboard.push(text)))
  }
})
afterEach(() => {
  clipboard = []
  refuse = false
})

const Page = Html.component({
  name: "Page",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.main.children(
      AgentStatus(h, { state: "waiting" }),
      AgentStatus(h, { state: "working", label: "Searching the web", variant: "plain", live: true }),
      CopyButton(h, { key: "link", props: { text: "https://example.com", label: "Copy link" } }),
      CodeBlock(h, { key: "install", code: "bun add fibre-ui", title: "Terminal" })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    mount.pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      Effect.provide(TestHost.layer()),
      Effect.provide(TestClock.layer())
    ) as Effect.Effect<void>
  )

const button = (name: string) => HtmlLocator.role("button", { name })

describe("AgentStatus", () => {
  test("shows the state's word, or the label given, with a decorative icon", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.attr("data-state", "waiting")).toHaveText("Waiting for you")
        yield* p.expect(Locator.attr("data-state", "working")).toHaveText("Searching the web")
      })
    ))

  test("is a status region only when asked", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(HtmlLocator.role("status"), Locator.attr("data-state", "working")))
          .toHaveCount(1)
        yield* p.expect(Locator.and(Locator.attr("data-state", "waiting"), Locator.attr("role", "status"))).toHaveCount(0)
      })
    ))
})

describe("CopyButton", () => {
  test("copies its text, says so, and goes back after two seconds", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Copy link"))
        expect(clipboard).toEqual(["https://example.com"])
        yield* p.expect(Locator.attr("data-result", "copied")).toHaveCount(1)
        yield* p.expect(Locator.and(HtmlLocator.role("status"), Locator.text("Copied"))).toHaveCount(1)
        yield* TestClock.adjust("2 seconds")
        yield* p.expect(Locator.attr("data-result", "copied")).toHaveCount(0)
      })
    ))

  test("a second press keeps the tick for two seconds from that press", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Copy link"))
        yield* TestClock.adjust("1500 millis")
        yield* p.click(button("Copy link"))
        yield* TestClock.adjust("1 second")
        yield* p.expect(Locator.attr("data-result", "copied")).toHaveCount(1)
        yield* TestClock.adjust("1 second")
        yield* p.expect(Locator.attr("data-result", "copied")).toHaveCount(0)
      })
    ))

  test("says it couldn't copy when the browser refuses", () =>
    play((p) =>
      Effect.gen(function*() {
        refuse = true
        yield* p.click(button("Copy link"))
        yield* p.expect(Locator.attr("data-result", "failed")).toHaveCount(1)
        yield* p.expect(Locator.and(HtmlLocator.role("status"), Locator.text("Couldn't copy"))).toHaveCount(1)
      })
    ))
})

describe("CodeBlock", () => {
  test("shows the code under its title, in a region Tab can reach, and copies it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.tag("figcaption")).toHaveText("Terminal")
        yield* p.expect(Locator.and(Locator.tag("pre"), Locator.attr("tabindex", "0"))).toHaveText("bun add fibre-ui")
        yield* p.click(button("Copy Terminal"))
        expect(clipboard).toEqual(["bun add fibre-ui"])
      })
    ))
})
