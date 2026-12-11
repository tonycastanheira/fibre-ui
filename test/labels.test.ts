import { readdirSync } from "node:fs"
import { Effect } from "effect"
import { TestClock } from "effect/testing"
import { HtmlPlay } from "effect/ui/html/testing"
import { TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { englishStrings, type LabelFixture, pageOf } from "./labels/fixture.ts"

/**
 * Every component takes all of its text through options, so an app can ship
 * in another language. Each `test/labels/<name>.ts` draws one component with
 * every label replaced by a marked fake; this fails if any English default
 * still shows, as text or as an attribute a person can hear or read.
 */
const fixtures = Object.values(
  import.meta.glob<{ readonly default: LabelFixture }>(["./labels/*.ts", "!./labels/fixture.ts"], { eager: true })
).map((module) => module.default)

/**
 * Components with no text of their own: every word they show comes from the
 * caller's own options. Each needs a reason.
 */
const noText: Readonly<Record<string, string>> = {
  "direction-provider": "sets the reading direction; draws nothing",
  "positioning": "placement helpers; draws nothing"
}

const components = readdirSync(new URL("../ui", import.meta.url)).map((file) => file.replace(/\.ts$/, ""))

const readable = ["aria-label", "aria-description", "aria-valuetext", "aria-roledescription", "title", "placeholder", "alt"]

type Node = { readonly _tag: string; readonly text?: string; readonly attrs?: Record<string, string>; readonly children?: ReadonlyArray<Node> }
const said = (node: Node): ReadonlyArray<string> =>
  node._tag === "Text"
    ? [node.text ?? ""]
    : [
      ...readable.flatMap((name) => node.attrs?.[name] === undefined ? [] : [node.attrs[name]!]),
      ...(node.children ?? []).flatMap(said)
    ]

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const contains = (haystack: string, needle: string) =>
  new RegExp(`(^|[^\\p{L}])${escape(needle)}($|[^\\p{L}])`, "u").test(haystack)

describe("labels", () => {
  test("every component has a fixture, or a reason it has no text", () => {
    const covered = new Set([...fixtures.map((fixture) => fixture.component), ...Object.keys(noText)])
    expect(components.filter((name) => !covered.has(name))).toEqual([])
  })

  test.each(fixtures.map((fixture) => [fixture.component, fixture] as const))(
    "%s shows none of its English defaults when every label is replaced",
    async (_, fixture) => {
      const text = await Effect.runPromise(
        HtmlPlay.make(pageOf(fixture), {}).pipe(
          Effect.map((p) => said(p.root.container as unknown as Node)),
          Effect.scoped,
          Effect.provide(TestHost.layer()),
          Effect.provide(TestClock.layer())
        ) as Effect.Effect<ReadonlyArray<string>>
      )
      const english = englishStrings(fixture.english).filter((word) => word.trim().length > 1)
      // The fakes name their key, which may itself be an English word (`⟦items⟧`): look past them.
      const shown = text.map((line) => line.replace(/⟦[^⟧]*⟧/g, " "))
      const left = english.filter((word) => shown.some((line) => contains(line, word)))
      expect(left).toEqual([])
    }
  )
})
