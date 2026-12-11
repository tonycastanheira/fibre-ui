// The components effectcn lacks: sortable list, tag input, inline edit, stat card, shortcut list.
import { Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { InlineEdit, inlineEditRefs } from "../ui/inline-edit.ts"
import { ShortcutList } from "../ui/shortcut-list.ts"
import { SortableList } from "../ui/sortable-list.ts"
import { StatCard } from "../ui/stat-card.ts"
import { TagInput } from "../ui/tag-input.ts"

const Msg = UiSchema.TaggedEnum({
  Reordered: { from: Schema.Number, to: Schema.Number },
  Drafted: { value: Schema.String },
  Added: { tag: Schema.String },
  Removed: { tag: Schema.String },
  Edit: {},
  TitleDrafted: { value: Schema.String },
  Save: {},
  Cancel: {}
})

const names = { a: "Alpha", b: "Bravo", c: "Charlie" } as Record<string, string>

const Page = Html.component({
  name: "Page",
  model: Schema.Struct({
    order: Schema.Array(Schema.String),
    tags: Schema.Array(Schema.String),
    draft: Schema.String,
    title: Schema.String,
    editing: Schema.Boolean,
    titleDraft: Schema.String
  }),
  message: Msg
}).make({
  init: () => ({ order: ["a", "b", "c"], tags: ["effect"], draft: "", title: "Roadmap", editing: false, titleDraft: "" }),
  update: {
    Reordered: ($, { from, to }) => {
      const order = [...$.model.order]
      order.splice(to, 0, ...order.splice(from, 1))
      return { ...$.model, order }
    },
    Drafted: ($, { value }) => ({ ...$.model, draft: value }),
    Added: ($, { tag }) => ({ ...$.model, tags: [...$.model.tags, tag], draft: "" }),
    Removed: ($, { tag }) => ({ ...$.model, tags: $.model.tags.filter((each) => each !== tag) }),
    Edit: ($) =>
      $.set({ ...$.model, editing: true, titleDraft: $.model.title })
        .run(HtmlCommand.Focus.make({ ref: inlineEditRefs("title").field }).pipe(Command.asNoop))
        .run(HtmlCommand.Select.make({ ref: inlineEditRefs("title").field }).pipe(Command.asNoop)),
    TitleDrafted: ($, { value }) => ({ ...$.model, titleDraft: value }),
    Save: ($) =>
      !$.model.editing ? $.model : $.set({ ...$.model, editing: false, title: $.model.titleDraft.trim() === "" ? $.model.title : $.model.titleDraft.trim() })
        .run(HtmlCommand.Focus.make({ ref: inlineEditRefs("title").trigger }).pipe(Command.asNoop)),
    Cancel: ($) =>
      $.set({ ...$.model, editing: false })
        .run(HtmlCommand.Focus.make({ ref: inlineEditRefs("title").trigger }).pipe(Command.asNoop))
  },
  view: (h, model) =>
    h.main.children(
      SortableList(h, {
        key: "list",
        label: "Priorities",
        rows: model.order.map((id) => ({ id, label: names[id]! })),
        onReorder: ({ from, to }) => Msg.Reordered({ from, to })
      }),
      TagInput(h, {
        label: "Tags",
        tags: model.tags,
        draft: model.draft,
        onDraft: (value) => Msg.Drafted({ value }),
        onAdd: (tag) => Msg.Added({ tag }),
        onRemove: (tag) => Msg.Removed({ tag })
      }),
      InlineEdit(h, {
        key: "title",
        label: "Title",
        value: model.title,
        editing: model.editing,
        draft: model.titleDraft,
        onEdit: Msg.Edit(),
        onDraft: (value) => Msg.TitleDrafted({ value }),
        onSave: Msg.Save(),
        onCancel: Msg.Cancel()
      }),
      StatCard(h, { label: "Errors", value: "12", change: "-30%", trend: "down", good: "down", period: "this week" }),
      ShortcutList(h, { mac: true, headingLevel: 2, groups: [{ title: "General", shortcuts: [{ action: "Search", keys: ["Mod", "K"] }] }] }),
      h.output.attr("data-order", model.order.join(",")).attr("data-tags", model.tags.join(","))
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const button = (name: string) => HtmlLocator.role("button", { name })
const output = Locator.tag("output")
const status = Locator.and(HtmlLocator.role("status"), Locator.tag("div"))

describe("SortableList", () => {
  test("moves a row with the keyboard and says each step", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("list", { name: "Priorities" })).toHaveCount(1)
        yield* p.click(button("Move Alpha"))
        yield* p.expect(status).toHaveText(
          "Alpha picked up, 1 of 3. Use the arrow keys to move it, Enter to drop it, Escape to cancel."
        )
        yield* p.keydown(button("Move Alpha"), "ArrowDown")
        yield* p.expect(status).toHaveText("2 of 3.")
        yield* p.click(button("Move Alpha"))
        yield* p.expect(output).toHaveAttribute("data-order", "b,a,c")
        yield* p.expect(status).toHaveText("Alpha dropped, 2 of 3.")
      })
    ))
})

describe("TagInput", () => {
  const field = HtmlLocator.role("textbox", { name: "Tags" })

  test("adds with Enter or a comma, never twice or blank, and removes", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.type(field, "ui")
        yield* p.keydown(field, "Enter")
        yield* p.expect(output).toHaveAttribute("data-tags", "effect,ui")
        yield* p.type(field, "agents,")
        yield* p.expect(output).toHaveAttribute("data-tags", "effect,ui,agents")
        yield* p.type(field, "ui")
        yield* p.keydown(field, "Enter")
        yield* p.expectIgnored()
        yield* p.expect(output).toHaveAttribute("data-tags", "effect,ui,agents")
        yield* p.click(button("Remove effect"))
        yield* p.expect(output).toHaveAttribute("data-tags", "ui,agents")
        yield* p.type(field, "")
        yield* p.keydown(field, "Backspace")
        yield* p.expect(output).toHaveAttribute("data-tags", "ui")
      })
    ))
})

describe("InlineEdit", () => {
  test("edits, saves with Enter, cancels with Escape, and keeps focus on it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Edit Title: Roadmap"))
        const field = HtmlLocator.role("textbox", { name: "Title" })
        yield* p.expect(field).toBeFocused()
        yield* p.type(field, "Plan")
        yield* p.keydown(field, "Enter")
        yield* p.expect(button("Edit Title: Plan")).toBeFocused()
        yield* p.click(button("Edit Title: Plan"))
        yield* p.type(field, "Nope")
        yield* p.keydown(field, "Escape")
        yield* p.expect(button("Edit Title: Plan")).toBeFocused()
      })
    ))
})

describe("StatCard and ShortcutList", () => {
  test("a stat says its trend in words, and shortcuts say their key names", () =>
    play((p) =>
      Effect.gen(function*() {
        const stat = HtmlLocator.role("group", { name: "Errors" })
        yield* p.expect(stat).toHaveText("Errors12Down:-30%this week")
        yield* p.expect(Locator.and(Locator.attr("data-trend", "down"), Locator.className("rounded-lg"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("span"), Locator.text("Command + K"))).toHaveCount(1)
        yield* p.expect(Locator.tag("kbd")).toHaveCount(2)
        yield* p.expect(HtmlLocator.role("heading", { name: "General", level: 2 })).toHaveCount(1)
      })
    ))
})
