// The members list: its pickers and buttons are named for the person, by
// label functions that put the name where the language wants it.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { MembersList } from "../ui/members-list.ts"

const Msg = UiSchema.TaggedEnum({ Noop: {} })
const members = [{ id: "a", name: "Ada Lee", email: "ada@example.com", role: "member" }]
const roles = [{ value: "member", label: "Member" }]

const Page = Html.component({ name: "MembersListPage", model: Schema.Struct({}), message: Msg }).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) =>
    h.main.children(
      MembersList(h, { label: "Team", members, roles, onRole: () => Msg.Noop(), onRemove: () => Msg.Noop() }),
      MembersList(h, {
        label: "Equipe",
        members: [{ id: "b", name: "Bo Chan", email: "bo@example.com", role: "member" }],
        roles,
        onRole: () => Msg.Noop(),
        onRemove: () => Msg.Noop(),
        // The name in the middle, which joined pieces couldn't do.
        labels: { remove: "Tirar", removeMember: ({ name }) => `Tirar ${name} da equipe`, roleFor: ({ name }) => `Papel de ${name} na equipe` }
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("MembersList", () => {
  test("names each picker and button for the person, in English by default", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("combobox", { name: "Role for Ada Lee" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("button", { name: "Remove Ada Lee" })).toHaveCount(1)
      })
    ))

  test("label functions place the name anywhere in the words", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("combobox", { name: "Papel de Bo Chan na equipe" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("button", { name: "Tirar Bo Chan da equipe" })).toHaveText("Tirar")
      })
    ))
})
