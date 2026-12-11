import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { afterEach, describe, expect, test } from "vitest"
import { AgentStatus } from "../ui/agent-status.ts"
import { ChatAnnouncer } from "../ui/chat-announcer.ts"
import { MessageList, messageListRef } from "../ui/message-list.ts"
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

  test("keeps its status region beside the button, where it is announced", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Copy link"))
        yield* p.expect(Locator.and(Locator.attr("data-copy-status"), HtmlLocator.role("status"), Locator.text("Copied"))).toHaveCount(1)
        yield* p.expect(Locator.inside(button("Copy link"), Locator.attr("data-copy-status"))).toHaveCount(0)
      })
    ))
})

describe("CodeBlock", () => {
  test("shows the code under its title, in a region Tab can reach, and copies it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.tag("figcaption")).toHaveText("Terminal")
        yield* p.expect(HtmlLocator.role("figure", { name: "Terminal" })).toHaveCount(1)
        yield* p.expect(Locator.and(HtmlLocator.role("region", { name: "Terminal" }), Locator.attr("tabindex", "0"))).toHaveText("bun add fibre-ui")
        yield* p.expect(Locator.and(Locator.tag("pre"), Locator.attr("aria-label"))).toHaveCount(0)
        yield* p.click(button("Copy Terminal"))
        expect(clipboard).toEqual(["bun add fibre-ui"])
      })
    ))
})

const messages = ["Hello", "Hi! How can I help?", "What's the weather?"]
const ChatMessage = UiSchema.TaggedEnum({ Scrolled: { atEnd: Schema.Boolean }, Jumped: {} })
const Chat = Html.component({
  name: "Chat",
  model: Schema.Struct({ atEnd: Schema.Boolean, jump: Schema.Number }),
  message: ChatMessage
}).make({
  init: () => ({ atEnd: false, jump: 0 }),
  update: {
    Scrolled: ($, { atEnd }) => ({ ...$.model, atEnd }),
    Jumped: ($) =>
      $.set({ ...$.model, jump: $.model.jump + 1 })
        .run(HtmlCommand.Focus.make({ ref: messageListRef("chat") }).pipe(Command.asNoop))
  },
  view: (h, model) =>
    h.main.children(
      MessageList(h, {
        key: "chat",
        label: "Conversation",
        keys: messages.map((_, index) => `m${index}`),
        item: (index) => h.p.children(messages[index]!),
        atEnd: model.atEnd,
        jump: model.jump,
        onScrolled: (atEnd) => ChatMessage.Scrolled({ atEnd }),
        onJump: ChatMessage.Jumped()
      }),
      ChatAnnouncer(h, { text: "It's sunny." }),
      h.output.attr("data-jump", String(model.jump))
    )
})
const chatMount = HtmlPlay.make(Chat, {})
const playChat = (steps: (p: Effect.Success<typeof chatMount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(chatMount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("MessageList", () => {
  test("is a named log that doesn't read what streams into it, with one list item per message", () =>
    playChat((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(HtmlLocator.role("log", { name: "Conversation" }), Locator.attr("aria-live", "off")))
          .toHaveCount(1)
        yield* p.expect(HtmlLocator.role("listitem")).toHaveCount(3)
        yield* p.expect(Locator.attr("data-key", "m2")).toHaveText("What's the weather?")
      })
    ))

  test("offers a jump to the latest message while the reader is away from it", () =>
    playChat((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Jump to latest"))
        yield* p.expect(Locator.tag("output")).toHaveAttribute("data-jump", "1")
        // Focus goes to the conversation, not with the button when it goes away.
        yield* p.expect(HtmlLocator.role("log", { name: "Conversation" })).toBeFocused()
      })
    ))
})

describe("ChatAnnouncer", () => {
  test("is a polite status region that shows nothing on screen", () =>
    playChat((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(HtmlLocator.role("status"), Locator.className("sr-only"))).toHaveText("It's sunny.")
        yield* p.expect(Locator.attr("data-chat-announcer")).toHaveAttribute("aria-live", "polite")
      })
    ))
})
