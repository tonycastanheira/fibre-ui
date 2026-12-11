import { Schema } from "effect"
import type { View } from "effect/ui"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

/** The page every fixture draws into. `Noop` stands in for any message a component sends. */
export const PageMessage = UiSchema.TaggedEnum({ Noop: {} })
export type PageMessage = typeof PageMessage.Type
export const noop: PageMessage = PageMessage.cases.Noop.make({})

/**
 * One component drawn with its text replaced. `english` is the component's
 * exported English defaults; `view` draws it with `labels`, a copy of them in
 * which every string, and every function's result, is a marked fake such as
 * `⟦next⟧`. Draw it open where it has text that only shows when open.
 */
export type LabelFixture = {
  /** The file in `ui/`, without `.ts`. */
  readonly component: string
  readonly english: object
  readonly view: (h: Html.H<PageMessage>, labels: any) => View.Content<PageMessage>
}

/** The marked fake of `english`: the same keys, every value `⟦key⟧`. */
export const fake = (english: object): any =>
  Object.fromEntries(
    Object.entries(english).map(([key, value]) => [
      key,
      typeof value === "function"
        ? () => `⟦${key}⟧`
        : typeof value === "object" && value !== null
        ? fake(value)
        : `⟦${key}⟧`
    ])
  )

/**
 * A stand-in for any argument a label function takes: it reads as `§`
 * wherever it is put into text, and every property of it is another one.
 */
const hole: any = new Proxy(function() {}, {
  get: (_, key) => (key === Symbol.toPrimitive || key === "toString" || key === "valueOf" ? () => "§" : hole),
  apply: () => "§"
})

/**
 * The English words a person would see from `english`: every plain string,
 * and the fixed parts of every function's result (`Move ${label}` gives
 * "Move"), at any depth.
 */
export const englishStrings = (english: object): ReadonlyArray<string> =>
  Object.values(english).flatMap((value): ReadonlyArray<string> => {
    if (typeof value === "string") return [value]
    if (typeof value === "object" && value !== null) return englishStrings(value)
    if (typeof value !== "function") return []
    try {
      const result: unknown = value(hole, hole, hole)
      return typeof result === "string"
        ? result.split("§").map((part) => part.trim().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "")).filter((part) =>
          part.length > 2
        )
        : []
    } catch {
      return []
    }
  })

export const pageOf = (fixture: LabelFixture) =>
  Html.component({
    name: "LabelsPage",
    model: Schema.Struct({}),
    message: PageMessage
  }).make({
    init: () => ({}),
    update: { Noop: () => ({}) },
    view: (h) => h.main.children(fixture.view(h, fake(fixture.english)))
  })
