// Language switcher: each language named in itself by Intl.DisplayNames,
// each option marked with its `lang`; picking one reports its tag, as a
// select and as a menu; the page's language is the app's to change.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { LanguageSwitcher, languageName } from "../ui/language-switcher.ts"

const languages = [{ tag: "en" }, { tag: "pt-BR" }, { tag: "es" }]

const Msg = UiSchema.TaggedEnum({ Changed: { tag: Schema.String } })

const pageFor = (variant: "select" | "menu", given: ReadonlyArray<{ readonly tag: string }> = languages) =>
  Html.component({
    name: "LanguageSwitcherPage",
    model: Schema.Struct({ value: Schema.String, log: Schema.Array(Schema.String) }),
    message: Msg
  }).make({
    init: () => ({ value: "en", log: [] }),
    update: { Changed: ($, { tag }) => ({ value: tag, log: [...$.model.log, tag] }) },
    view: (h, model) =>
      h.main.children(
        LanguageSwitcher(h, { key: "language", value: model.value, languages: given, onChange: (tag) => Msg.Changed({ tag }), variant }),
        h.output.attr("data-log", model.log.join("|"))
      )
  })

const play = (variant: "select" | "menu", steps: (p: Effect.Success<ReturnType<typeof mount>>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount(variant).pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)
const mount = (variant: "select" | "menu") => HtmlPlay.make(pageFor(variant), {})

const role = HtmlLocator.role
const output = Locator.tag("output")

// The names as the runtime's own Intl gives them, with the first letter in capitals.
const own = (tag: string) => {
  const name = new Intl.DisplayNames([tag], { type: "language" }).of(tag) ?? tag
  return name.charAt(0).toLocaleUpperCase(tag) + name.slice(1)
}

describe("languageName", () => {
  test("names each language in itself, from Intl.DisplayNames", () => {
    expect(languageName("en")).toBe(own("en"))
    expect(languageName("pt-BR")).toBe(own("pt-BR"))
    expect(languageName("pt-BR")).toMatch(/^Português/)
    expect(languageName("es")).toMatch(/^Español/)
  })

  test("gives back a tag Intl can't read", () => {
    expect(languageName("not a tag")).toBe("not a tag")
  })
})

describe("LanguageSwitcher as a select", () => {
  test("a combobox named by its label shows the language in use, marked with its lang", () =>
    play("select", (p) =>
      Effect.gen(function*() {
        const trigger = role("combobox", { name: "Language" })
        yield* p.expect(trigger).toHaveText(own("en"))
        yield* p.expect(Locator.inside(trigger, Locator.attr("lang", "en"))).toHaveCount(1)
      })))

  test("each option is named in its own language and has a lang; picking one reports its tag", () =>
    play("select", (p) =>
      Effect.gen(function*() {
        const trigger = role("combobox", { name: "Language" })
        yield* p.click(trigger)
        yield* p.expect(role("option")).toHaveCount(3)
        yield* p.expect(role("option", { name: own("pt-BR") })).toHaveAttribute("lang", "pt-BR")
        yield* p.expect(role("option", { name: own("es") })).toHaveAttribute("lang", "es")
        yield* p.expect(role("option", { name: own("en") })).toHaveAttribute("lang", "en")
        yield* p.click(role("option", { name: own("pt-BR") }))
        yield* p.expect(output).toHaveAttribute("data-log", "pt-BR")
        yield* p.expect(trigger).toHaveText(own("pt-BR"))
      })))

  test("picking the language in use again sends nothing", () =>
    play("select", (p) =>
      Effect.gen(function*() {
        yield* p.click(role("combobox", { name: "Language" }))
        yield* p.click(role("option", { name: own("en") }))
        yield* p.expect(output).toHaveAttribute("data-log", "")
      })))
})

describe("LanguageSwitcher as a menu", () => {
  test("a button names the language in use, and opens radio items in their own languages", () =>
    play("menu", (p) =>
      Effect.gen(function*() {
        const trigger = role("button", { name: `Language: ${own("en")}` })
        yield* p.expect(trigger).toHaveAttribute("aria-haspopup", "menu")
        yield* p.click(trigger)
        yield* p.expect(role("group", { name: "Language" })).toHaveCount(1)
        yield* p.expect(role("menuitemradio")).toHaveCount(3)
        yield* p.expect(role("menuitemradio", { name: own("en") })).toHaveAttribute("aria-checked", "true")
        yield* p.expect(role("menuitemradio", { name: own("es") })).toHaveAttribute("lang", "es")
        yield* p.expect(role("menuitemradio", { name: own("pt-BR") })).toHaveAttribute("lang", "pt-BR")
      })))

  test("picking one reports its tag and closes the menu", () =>
    play("menu", (p) =>
      Effect.gen(function*() {
        yield* p.click(role("button", { name: `Language: ${own("en")}` }))
        yield* p.click(role("menuitemradio", { name: own("es") }))
        yield* p.expect(output).toHaveAttribute("data-log", "es")
        yield* p.expect(role("menuitemradio")).toHaveCount(0)
        yield* p.expect(role("button", { name: `Language: ${own("es")}` })).toHaveCount(1)
      })))

  test("never sets the page's language itself", () =>
    play("menu", (p) =>
      Effect.gen(function*() {
        yield* p.click(role("button", { name: `Language: ${own("en")}` }))
        yield* p.click(role("menuitemradio", { name: own("pt-BR") }))
        yield* p.expect(Locator.and(Locator.tag("main"), Locator.attr("lang", "pt-BR"))).toHaveCount(0)
      })))

  test("a repeated or blank tag draws its language once, as a select and as a menu", () =>
    Effect.runPromise(
      Effect.gen(function*() {
        const repeated = [{ tag: "en" }, { tag: "es" }, { tag: "en" }, { tag: " " }]
        const select = yield* HtmlPlay.make(pageFor("select", repeated), {})
        yield* select.click(role("combobox", { name: "Language" }))
        yield* select.expect(role("option")).toHaveCount(2)
        const menu = yield* HtmlPlay.make(pageFor("menu", repeated), {})
        yield* menu.click(role("button", { name: `Language: ${own("en")}` }))
        yield* menu.expect(role("menuitemradio")).toHaveCount(2)
      }).pipe(Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>
    ))
})
