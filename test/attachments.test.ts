// Attachments: the remove and upload names come from label functions that take one object.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { Attachments } from "../ui/attachments.ts"

const Page = Html.component({ name: "AttachmentsPage", model: Schema.Struct({}), message: UiSchema.TaggedEnum({ Noop: {} }) }).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) => h.main.children(
    Attachments(h, {
      items: [{ id: "a", name: "notas.pdf", size: 10, state: "uploading" }],
      onRemove: () => ({ _tag: "Noop" as const }),
      labels: { remove: ({ name }) => `Remover ${name}`, uploading: ({ name }) => `A enviar ${name}` }
    })
  )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("Attachments", () => {
  test("names each file's button and bar from labels that take { name }", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("button", { name: "Remover notas.pdf" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("progressbar", { name: "A enviar notas.pdf" })).toHaveCount(1)
      })
    ))
})
