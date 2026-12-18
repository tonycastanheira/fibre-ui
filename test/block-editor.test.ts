// Block editor: one structural operation per action, with the right indexes;
// Alt+Arrow moves; "/" opens the add menu; a generating block is locked;
// a delete offers Undo; read-only hides every control; an empty lesson.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { Image, Sparkles, Type } from "lucide"
import { describe, expect, test } from "vitest"
import { BlockEditor, BlockEditorAddMenu, blockEditorLabels, type BlockOperation, type EditorBlock } from "../ui/block-editor.ts"

const Block = Schema.Struct({ id: Schema.String, type: Schema.String, label: Schema.String, generating: Schema.optional(Schema.Boolean) })

const Msg = UiSchema.TaggedEnum({
  Operated: { operation: Schema.Any },
  Acted: { block: Schema.String, action: Schema.String },
  Undid: {},
  Slashed: { block: Schema.String }
})

const lesson: ReadonlyArray<EditorBlock> = [
  { id: "a", type: "text", label: "Text: Welcome" },
  { id: "b", type: "image", label: "Image: Ward map" },
  { id: "c", type: "quiz", label: "Quiz: Masks" }
]

// The app applies each operation, and keeps a log of them.
const apply = (blocks: ReadonlyArray<EditorBlock>, operation: BlockOperation): ReadonlyArray<EditorBlock> => {
  if (operation.op === "delete") return blocks.filter((block) => block.id !== operation.id)
  if (operation.op === "insert") {
    const block = { id: `new-${operation.type}`, type: operation.type, label: `New ${operation.type}` }
    return [...blocks.slice(0, operation.index), block, ...blocks.slice(operation.index)]
  }
  const moving = blocks[operation.from]
  const rest = blocks.filter((_, index) => index !== operation.from)
  return moving === undefined ? blocks : [...rest.slice(0, operation.to), moving, ...rest.slice(operation.to)]
}

const pageFor = (start: Start) =>
  Html.component({
    name: "BlockEditorPage",
    model: Schema.Struct({ blocks: Schema.Array(Block), log: Schema.Array(Schema.String) }),
    message: Msg
  }).make({
    init: () => ({ blocks: start.blocks, log: [] }),
    update: {
      Operated: ($, { operation }) => ({
        blocks: apply($.model.blocks, operation as BlockOperation),
        log: [...$.model.log, JSON.stringify(operation)]
      }),
      Acted: ($, { action, block }) => ({ ...$.model, log: [...$.model.log, `${action}:${block}`] }),
      Undid: ($) => ({ ...$.model, log: [...$.model.log, "undo"] }),
      Slashed: ($, { block }) => $.set($.model).run(BlockEditorAddMenu.make({ editor: "lesson", after: block }))
    },
    view: (h, model) =>
      h.main.children(
        BlockEditor(h, {
          key: "lesson",
          label: "Hand hygiene",
          blocks: model.blocks,
          types: {
            text: {
              name: "Text",
              icon: Type,
              view: (id) => h.div.attr("data-content", id).children(h.button.on("click", Msg.Slashed({ block: id })).children(`Slash in ${id}`))
            },
            image: { name: "Image", icon: Image, view: (id) => h.p.attr("data-content", id).children(`Picture ${id}`) },
            quiz: { name: "Quiz question", icon: Sparkles, view: (id) => h.p.attr("data-content", id).children(`Question ${id}`) }
          },
          onOperation: (operation) => Msg.Operated({ operation }),
          actions: [
            { id: "shorten", label: "Shorten", for: ["text"] },
            { id: "regenerate", label: "Regenerate", icon: Sparkles }
          ],
          onAction: (block, action) => Msg.Acted({ block, action }),
          onUndo: () => Msg.Undid(),
          readOnly: start.readOnly === true,
          ...(start.look === undefined ? {} : { look: start.look })
        }),
        h.output.attr("data-log", model.log.join("|")).attr("data-order", model.blocks.map((block) => block.id).join(","))
      )
  })

type Start = {
  readonly blocks: ReadonlyArray<EditorBlock>
  readonly readOnly?: boolean
  readonly look?: "boxed" | "document"
}
const mountOf = (start: Start) => HtmlPlay.make(pageFor(start), {})

const play = (start: Start, steps: (p: Effect.Success<ReturnType<typeof mountOf>>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    mountOf(start).pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>
  )

const role = HtmlLocator.role
const output = Locator.tag("output")
const block = (name: string) => role("listitem", { name })
const inBlock = (name: string, locator: Locator.Locator) => Locator.inside(block(name), locator)
const operation = (value: BlockOperation) => JSON.stringify(value)

describe("BlockEditor", () => {
  test("a list named by the lesson, each block an item named by its label, with a handle and a toolbar", () =>
    play({ blocks: lesson }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(role("list", { name: "Hand hygiene" })).toHaveCount(1)
        yield* p.expect(role("listitem")).toHaveCount(3)
        yield* p.expect(inBlock("Text: Welcome", role("button", { name: "Move Text: Welcome" }))).toHaveCount(1)
        yield* p.expect(role("toolbar", { name: "Tools for Image: Ward map" })).toHaveCount(1)
        yield* p.expect(Locator.attr("data-content", "b")).toHaveText("Picture b")
      })))

  test("actions apply to the types they name, and report the block and the action", () =>
    play({ blocks: lesson }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(inBlock("Text: Welcome", role("button", { name: "Shorten" }))).toHaveCount(1)
        yield* p.expect(inBlock("Image: Ward map", role("button", { name: "Shorten" }))).toHaveCount(0)
        yield* p.click(inBlock("Image: Ward map", role("button", { name: "Regenerate" })))
        yield* p.expect(output).toHaveAttribute("data-log", "regenerate:b")
      })))

  test("the + between blocks inserts after that block: one operation, at the next index", () =>
    play({ blocks: lesson }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(role("button", { name: "Add a block after Quiz: Masks" })).toHaveCount(0)
        yield* p.click(role("button", { name: "Add a block after Text: Welcome" }))
        yield* p.expect(role("menuitem")).toHaveCount(3)
        yield* p.click(role("menuitem", { name: "Image" }))
        yield* p.expect(output).toHaveAttribute("data-log", operation({ op: "insert", type: "image", index: 1 }))
        yield* p.expect(output).toHaveAttribute("data-order", "a,new-image,b,c")
      })))

  test("the button after the last block inserts at the end", () =>
    play({ blocks: lesson }, (p) =>
      Effect.gen(function*() {
        yield* p.click(role("button", { name: "Add block" }))
        yield* p.click(role("menuitem", { name: "Quiz question" }))
        yield* p.expect(output).toHaveAttribute("data-log", operation({ op: "insert", type: "quiz", index: 3 }))
      })))

  test("More moves a block one place, and can't move the first block up", () =>
    play({ blocks: lesson }, (p) =>
      Effect.gen(function*() {
        yield* p.click(role("button", { name: "More for Text: Welcome" }))
        yield* p.expect(role("menuitem", { name: "Move up" })).toHaveAttribute("aria-disabled", "true")
        yield* p.click(role("menuitem", { name: "Move down" }))
        yield* p.expect(output).toHaveAttribute("data-log", operation({ op: "move", id: "a", from: 0, to: 1 }))
        yield* p.expect(output).toHaveAttribute("data-order", "b,a,c")
        yield* p.click(role("button", { name: "More for Quiz: Masks" }))
        yield* p.expect(role("menuitem", { name: "Move down" })).toHaveAttribute("aria-disabled", "true")
        yield* p.click(role("menuitem", { name: "Move up" }))
        yield* p.expect(output).toHaveAttribute("data-order", "b,c,a")
      })))

  test("Delete sends one operation, then a toast offers Undo", () =>
    play({ blocks: lesson }, (p) =>
      Effect.gen(function*() {
        yield* p.click(role("button", { name: "More for Image: Ward map" }))
        yield* p.click(role("menuitem", { name: "Delete" }))
        yield* p.expect(output).toHaveAttribute("data-log", operation({ op: "delete", id: "b" }))
        yield* p.expect(output).toHaveAttribute("data-order", "a,c")
        yield* p.expect(Locator.text("Block deleted")).toHaveCount(1)
        yield* p.click(role("button", { name: "Undo" }))
        yield* p.expect(output).toHaveAttribute("data-log", `${operation({ op: "delete", id: "b" })}|undo`)
      })))

  test("deleting the only block empties the lesson and still offers Undo", () =>
    play({ blocks: [lesson[0]!] }, (p) =>
      Effect.gen(function*() {
        yield* p.click(role("button", { name: "More for Text: Welcome" }))
        yield* p.click(role("menuitem", { name: "Delete" }))
        yield* p.expect(Locator.text("This lesson has no blocks yet")).toHaveCount(1)
        yield* p.click(role("button", { name: "Undo" }))
        yield* p.expect(output).toHaveAttribute("data-log", `${operation({ op: "delete", id: "a" })}|undo`)
      })))

  test("Alt+ArrowUp and Alt+ArrowDown move the block with focus, within the list", () =>
    play({ blocks: lesson }, (p) =>
      Effect.gen(function*() {
        yield* p.keydown(block("Image: Ward map"), "ArrowDown", { alt: true })
        yield* p.expect(output).toHaveAttribute("data-log", operation({ op: "move", id: "b", from: 1, to: 2 }))
        // Already last, already first, and no Alt: nothing moves.
        yield* p.keydown(block("Image: Ward map"), "ArrowDown", { alt: true })
        yield* p.expectIgnored()
        yield* p.keydown(block("Text: Welcome"), "ArrowUp", { alt: true })
        yield* p.expectIgnored()
        yield* p.keydown(block("Text: Welcome"), "ArrowDown")
        yield* p.expectIgnored()
        yield* p.expect(output).toHaveAttribute("data-log", operation({ op: "move", id: "b", from: 1, to: 2 }))
        yield* p.keydown(block("Image: Ward map"), "ArrowUp", { alt: true })
        yield* p.expect(output).toHaveAttribute("data-order", "a,b,c")
      })))

  test("a generating block is busy, locked and announced, and its toolbar is disabled", () =>
    play({ blocks: lesson.map((each) => (each.id === "b" ? { ...each, generating: true } : each)) }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(block("Image: Ward map")).toHaveAttribute("aria-busy", "true")
        yield* p.expect(block("Text: Welcome")).toHaveAttribute("aria-busy", false)
        yield* p.expect(inBlock("Image: Ward map", Locator.attr("data-generating"))).toHaveText("Rewriting Image: Ward map…")
        yield* p.expect(Locator.and(role("status"), Locator.text("Rewriting Image: Ward map…"))).toHaveCount(1)
        yield* p.expect(Locator.inside(Locator.attr("inert"), Locator.attr("data-content", "b"))).toHaveCount(1)
        yield* p.expect(inBlock("Image: Ward map", role("button", { name: "Regenerate" }))).toHaveAttribute("aria-disabled", "true")
        yield* p.expect(inBlock("Image: Ward map", role("button", { name: "More for Image: Ward map" }))).toHaveAttribute("aria-disabled", "true")
        yield* p.keydown(block("Image: Ward map"), "ArrowDown", { alt: true })
        yield* p.expectIgnored()
        yield* p.expect(output).toHaveAttribute("data-log", "")
      })))

  test("read-only shows the content with no handles, toolbars or + buttons", () =>
    play({ blocks: lesson, readOnly: true }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(role("list", { name: "Hand hygiene" })).toHaveCount(1)
        yield* p.expect(role("listitem")).toHaveCount(3)
        yield* p.expect(Locator.attr("data-content", "c")).toHaveText("Question c")
        yield* p.expect(role("toolbar")).toHaveCount(0)
        yield* p.expect(role("button", { name: /^Move / })).toHaveCount(0)
        yield* p.expect(Locator.attr("data-block-add")).toHaveCount(0)
      })))

  test("an empty lesson says so and adds the first block at index 0", () =>
    play({ blocks: [] }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("This lesson has no blocks yet")).toHaveCount(1)
        yield* p.click(role("button", { name: "Add the first block" }))
        yield* p.click(role("menuitem", { name: "Text" }))
        yield* p.expect(output).toHaveAttribute("data-log", operation({ op: "insert", type: "text", index: 0 }))
      })))

  test("an empty read-only lesson has no add button", () =>
    play({ blocks: [], readOnly: true }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.text("This lesson has no blocks yet")).toHaveCount(1)
        yield* p.expect(role("button")).toHaveCount(0)
      })))

  test("\"/\" in a text block opens the add menu after that block", () =>
    play({ blocks: lesson }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(role("menu")).toHaveCount(0)
        yield* p.click(role("button", { name: "Slash in a" }))
        yield* p.expect(role("menu")).toHaveCount(1)
        yield* p.expect(role("button", { name: "Add a block after Text: Welcome" })).toHaveAttribute("aria-expanded", "true")
        yield* p.click(role("menuitem", { name: "Quiz question" }))
        yield* p.expect(output).toHaveAttribute("data-log", operation({ op: "insert", type: "quiz", index: 1 }))
      })))
})

describe("BlockEditor's document look", () => {
  test("no boxes and no + between blocks: each block's margin holds its + and its handle", () =>
    play({ blocks: lesson, look: "document" }, (p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.attr("data-block-add-menu", "between")).toHaveCount(0)
        yield* p.expect(Locator.attr("data-block-gutter", "")).toHaveCount(3)
        yield* p.expect(inBlock("Text: Welcome", Locator.inside(Locator.attr("data-block-gutter", ""), role("button", { name: "Move Text: Welcome" })))).toHaveCount(1)
        // The last block has one too.
        yield* p.click(inBlock("Quiz: Masks", role("button", { name: "Add a block after Quiz: Masks" })))
        yield* p.click(role("menuitem", { name: "Image" }))
        yield* p.expect(output).toHaveAttribute("data-log", operation({ op: "insert", type: "image", index: 3 }))
        yield* p.expect(Locator.attr("data-block", "a")).toHaveAttribute("class", /^(?!.*\bborder\b).*$/)
      })))

  test("\"/\" in the last block opens its margin menu, not the one after the list", () =>
    play({ blocks: [lesson[0]!], look: "document" }, (p) =>
      Effect.gen(function*() {
        yield* p.click(role("button", { name: "Slash in a" }))
        yield* p.expect(role("menu")).toHaveCount(1)
        yield* p.expect(role("button", { name: "Add a block after Text: Welcome" })).toHaveAttribute("aria-expanded", "true")
        yield* p.expect(role("button", { name: "Add block" })).toHaveAttribute("aria-expanded", "false")
      })))
})

describe("blockEditorLabels", () => {
  test("a label cut short with an ellipsis isn't given a second one", () => {
    expect(blockEditorLabels.generating({ label: "Text: Clean hands stop…" })).toBe("Rewriting Text: Clean hands stop…")
    expect(blockEditorLabels.generating({ label: "Image: Ward map" })).toBe("Rewriting Image: Ward map…")
  })
})

describe("the lesson example", () => {
  test("registers text, image and quiz question block types", async () => {
    const { default: example } = await import("../site/examples/block-editor/01-a-lesson.ts")
    const Page = Html.component({ name: "BlockEditorExamplePage", model: Schema.Struct({}), message: Schema.Never }).make({
      init: () => ({}),
      update: ($) => $.model,
      view: (h) => h.main.children(example(h))
    })
    await Effect.runPromise(
      HtmlPlay.make(Page, {}).pipe(
        Effect.flatMap((p) =>
          Effect.gen(function*() {
            yield* p.click(role("button", { name: "Add block" }))
            yield* p.expect(role("menuitem", { name: "Text" })).toHaveCount(1)
            yield* p.expect(role("menuitem", { name: "Image" })).toHaveCount(1)
            yield* p.expect(role("menuitem", { name: "Quiz question" })).toHaveCount(1)
            yield* p.expect(Locator.attr("data-block")).toHaveCount(3)
          })
        ),
        Effect.scoped,
        Effect.provide(TestHost.layer())
      ) as Effect.Effect<void>
    )
  })
})
