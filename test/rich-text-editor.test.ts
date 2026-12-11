// The rich text editor without Tiptap: mounts don't run on TestHost, so each
// test answers the editor's mount as the browser would. Typing, formatting and
// links in the real editor are checked in Chromium (e2e/site.e2e.ts).
import { Effect, Schema } from "effect"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { PenLine } from "lucide"
import { describe, expect, test } from "vitest"
import {
  RichText,
  type RichTextCustomToolOptions,
  RichTextEditable,
  RichTextEditor,
  RichTextEditorEvents,
  RichTextEditorParts,
  RichTextEditorRoot,
  RichTextCustomTool,
  RichTextLinkForm,
  RichTextToolbar,
  RichTextToolButton,
  RichTextToolGroup,
  RichTextToolSeparator,
  RichTextTools
} from "../ui/rich-text-editor.ts"

const { AttachEditor, Message, safeHref } = RichTextEditorParts

const mount = (props: Partial<typeof RichTextEditor.props.Type>) => HtmlPlay.make(RichTextEditor, { label: "Notes", ...props })
type P = Effect.Success<ReturnType<typeof mount>>

const run = (steps: (p: P) => Effect.Effect<void, unknown>, props: Partial<typeof RichTextEditor.props.Type> = {}) =>
  Effect.runPromise(
    mount(props).pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      Effect.provide(TestHost.layer())
    ) as Effect.Effect<void>
  )

const idle = {
  bold: false,
  italic: false,
  underline: false,
  strike: false,
  code: false,
  heading2: false,
  heading3: false,
  bulletList: false,
  orderedList: false,
  blockquote: false,
  codeBlock: false,
  link: false,
  canUndo: false,
  canRedo: false,
  href: ""
}

const start = (p: Pick<P, "mounted">, state: Partial<typeof idle> = {}) =>
  Effect.gen(function*() {
    yield* p.mounted(AttachEditor, Message.Started({ id: "editor" }))
    yield* p.mounted(AttachEditor, Message.Reported({ state: { ...idle, ...state } }))
  })

const toolbar = HtmlLocator.role("toolbar", { name: "Formatting, Notes" })
const tool = (name: string) => Locator.inside(toolbar, HtmlLocator.role("button", { name }))
// The element, without the attribute at all.
const without = (locator: Locator.Locator, name: string) => Locator.and(locator, Locator.not(Locator.attr(name)))
const linkField = HtmlLocator.role("textbox", { name: "Link address" })

describe("RichTextEditor", () => {
  test("the toolbar names the text it controls only once the editor has drawn it", () =>
    run((p) =>
      Effect.gen(function*() {
        // Before Tiptap starts there is no text area, so no id to point at.
        yield* p.expect(without(toolbar, "aria-controls")).toHaveCount(1)
        yield* start(p)
        yield* p.expect(without(toolbar, "aria-controls")).toHaveCount(0)
        yield* p.expect(Locator.and(toolbar, Locator.attr("aria-controls"))).toHaveCount(1)
      })
    ))

  test("a toolbar named after the editor, its buttons named, with their shortcuts", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* start(p)
        yield* p.expect(Locator.inside(toolbar, HtmlLocator.role("button"))).toHaveCount(14)
        yield* p.expect(tool("Bold")).toHaveAttribute("aria-keyshortcuts", "Control+B Meta+B")
        yield* p.expect(tool("Link")).toHaveAttribute("aria-keyshortcuts", "Control+K Meta+K")
      })
    ))

  test("buttons are disabled until the editor has started", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* p.expect(tool("Bold")).toHaveAttribute("data-disabled", "")
        yield* start(p)
        yield* p.expect(without(tool("Bold"), "data-disabled")).toHaveCount(1)
      })
    ))

  test("formatting buttons say whether the selection has them; Undo and Redo don't", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* start(p, { bold: true, heading2: true, canUndo: true })
        yield* p.expect(tool("Bold")).toHaveAttribute("aria-pressed", "true")
        yield* p.expect(tool("Italic")).toHaveAttribute("aria-pressed", "false")
        yield* p.expect(tool("Heading 2")).toHaveAttribute("aria-pressed", "true")
        yield* p.expect(without(tool("Undo"), "aria-pressed")).toHaveCount(1)
        yield* p.expect(without(tool("Undo"), "data-disabled")).toHaveCount(1)
        yield* p.expect(tool("Redo")).toHaveAttribute("data-disabled", "")
      })
    ))

  test("`tools` picks the buttons, in its order", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* start(p)
        yield* p.expect(Locator.inside(toolbar, HtmlLocator.role("button"))).toHaveCount(3)
        yield* p.expect(tool("Underline")).toHaveCount(0)
      }), { tools: ["link", "bold", "italic"] }))

  test("read-only disables the toolbar", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* start(p)
        yield* p.expect(toolbar).toHaveAttribute("data-disabled", "")
      }), { editable: false }))

  test("the link field opens with the current address, and Escape closes it", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* start(p, { link: true, href: "https://example.com" })
        yield* p.click(tool("Link"))
        yield* p.expect(linkField).toHaveValue("https://example.com")
        yield* p.expect(HtmlLocator.role("button", { name: "Remove link" })).toExist()
        yield* p.keydown(linkField, "Escape")
        yield* p.expect(linkField).toHaveCount(0)
      })
    ))

  test("Control+K from the text asks for a link; there's no Remove without one", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* start(p)
        yield* p.mounted(AttachEditor, Message.AskedLink())
        yield* p.expect(linkField).toHaveValue("")
        yield* p.expect(HtmlLocator.role("button", { name: "Remove link" })).toHaveCount(0)
      })
    ))

  test("an address it won't keep stays in the field, which says why", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* start(p)
        yield* p.click(tool("Link"))
        yield* p.type(linkField, "javascript:alert(1)")
        yield* p.submit(Locator.tag("form"))
        yield* p.expect(linkField).toHaveAttribute("aria-invalid", "true")
        yield* p.expect(Locator.text("Use a web, email or phone address.")).toHaveCount(1)
        yield* p.type(linkField, "example.org")
        yield* p.expect(without(linkField, "aria-invalid")).toHaveCount(1)
        yield* p.submit(Locator.tag("form"))
        yield* p.expect(linkField).toHaveCount(0)
      })
    ))

  test("labels change every word", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* start(p)
        yield* p.expect(HtmlLocator.role("toolbar", { name: "Formatação, Notas" })).toExist()
        yield* p.expect(HtmlLocator.role("button", { name: "Negrito" })).toExist()
        // Words left out stay English.
        yield* p.expect(HtmlLocator.role("button", { name: "Italic" })).toExist()
      }), { label: "Notas", labels: { toolbar: "Formatação", tools: { bold: "Negrito" } } }))
})

describe("safeHref", () => {
  test("keeps web, mail, phone and same-site addresses, adding https:// when there's no scheme", () => {
    expect(safeHref("example.org/ward")).toBe("https://example.org/ward")
    expect(safeHref(" http://example.org ")).toBe("http://example.org")
    expect(safeHref("mailto:ward@example.org")).toBe("mailto:ward@example.org")
    expect(safeHref("tel:+441234")).toBe("tel:+441234")
    expect(safeHref("/handbook")).toBe("/handbook")
    expect(safeHref("#section")).toBe("#section")
  })

  test("refuses scripts, data and empty addresses", () => {
    expect(safeHref("javascript:alert(1)")).toBeUndefined()
    expect(safeHref("JavaScript:alert(1)")).toBeUndefined()
    expect(safeHref("data:text/html,hi")).toBeUndefined()
    expect(safeHref("   ")).toBeUndefined()
  })
})

// The parts, assembled by hand, with tools of their own.
const signOff: RichTextCustomToolOptions = {
  value: "sign-off",
  label: "Add sign-off",
  icon: PenLine,
  run: (chain) => chain.insertContent("Seen.")
}
const plain: RichTextCustomToolOptions = {
  value: "template",
  label: "Template",
  run: (chain) => chain.insertContent("Plan:"),
  pressed: () => true,
  disabled: () => false
}

const Assembled = Html.component({
  name: "TestRichTextParts",
  props: Schema.Struct({ byHand: Schema.Boolean, editable: Schema.Boolean }),
  model: Schema.Null,
  message: RichTextEditorEvents
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    RichText(h, {
      key: "parts",
      props: { label: "Notes", editable: h.props.editable, handle: "test-notes" },
      view: (editor) =>
        RichTextEditorRoot(h, editor, { class: "w-full" }).children(
          RichTextToolbar(h, editor, {
            tools: ["bold", "link", signOff, plain],
            ...(h.props.byHand
              ? {
                view: (toolbar) => [
                  RichTextToolGroup(h, toolbar, { value: "text", label: "Text style" }).children(RichTextToolButton(h, toolbar, { tool: "bold" })),
                  RichTextToolSeparator(h, toolbar),
                  RichTextToolGroup(h, toolbar, { value: "link" }).children(RichTextToolButton(h, toolbar, { tool: "link" })),
                  RichTextToolGroup(h, toolbar, { value: "custom" }).children(
                    RichTextCustomTool(h, toolbar, signOff),
                    RichTextCustomTool(h, toolbar, plain)
                  )
                ]
              }
              : {})
          }),
          RichTextLinkForm(h, editor),
          RichTextEditable(h, editor, { class: "min-h-20" })
        )
    })
})

const runParts = (steps: (p: Effect.Success<ReturnType<typeof mountParts>>) => Effect.Effect<void, unknown>, props: { byHand?: boolean; editable?: boolean } = {}) =>
  Effect.runPromise(
    mountParts(props).pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>
  )
const mountParts = (props: { byHand?: boolean; editable?: boolean }) =>
  HtmlPlay.make(Assembled, { byHand: props.byHand ?? false, editable: props.editable ?? true })

describe("RichText parts", () => {
  test("the toolbar draws the built-in tools, then the custom ones, apart", () =>
    runParts((p) =>
      Effect.gen(function*() {
        yield* start(p)
        yield* p.expect(Locator.inside(toolbar, HtmlLocator.role("button"))).toHaveCount(4)
        yield* p.expect(Locator.inside(toolbar, HtmlLocator.role("separator"))).toHaveCount(2)
        // An icon tool is named by its label; one without an icon shows it.
        yield* p.expect(tool("Add sign-off")).toHaveCount(1)
        yield* p.expect(Locator.inside(toolbar, Locator.text("Template"))).toHaveCount(1)
      })
    ))

  test("a custom tool is disabled until the editor starts, then runs its chain as a command", () =>
    runParts((p) =>
      Effect.gen(function*() {
        yield* p.expect(tool("Add sign-off")).toHaveAttribute("data-disabled", "")
        yield* start(p)
        yield* p.expect(without(tool("Add sign-off"), "data-disabled")).toHaveCount(1)
        yield* p.click(tool("Add sign-off"))
        const ran = p.root.log().flatMap((entry) => ("commands" in entry ? entry.commands : []))
          .flatMap((command) => ("args" in command && command.name === "fibre/RichTextCommand" ? [command.args] : []))
        // On the editor that started, by its id.
        expect(ran.map((args) => (args as { readonly editor: string }).editor)).toEqual(["editor"])
      })
    ))

  test("a custom tool with `pressed` is a toggle; one without has no aria-pressed", () =>
    runParts((p) =>
      Effect.gen(function*() {
        yield* start(p)
        // Without a running Tiptap editor, `pressed` can't be asked: not pressed.
        yield* p.expect(Locator.inside(toolbar, HtmlLocator.role("button", { name: "Template" }))).toHaveAttribute("aria-pressed", "false")
        yield* p.expect(without(tool("Add sign-off"), "aria-pressed")).toHaveCount(1)
      })
    ))

  test("a toolbar laid out by hand keeps its groups' names and the toolbar's single tab stop", () =>
    runParts((p) =>
      Effect.gen(function*() {
        yield* start(p)
        yield* p.expect(Locator.inside(toolbar, HtmlLocator.role("group", { name: "Text style" }))).toHaveCount(1)
        yield* p.expect(Locator.inside(toolbar, HtmlLocator.role("separator"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.inside(toolbar, HtmlLocator.role("button")), Locator.attr("tabindex", "0"))).toHaveCount(1)
        yield* p.expect(tool("Bold")).toHaveAttribute("aria-keyshortcuts", "Control+B Meta+B")
      }), { byHand: true }))

  test("the link form part opens from the Link tool", () =>
    runParts((p) =>
      Effect.gen(function*() {
        yield* start(p)
        yield* p.expect(linkField).toHaveCount(0)
        yield* p.click(tool("Link"))
        yield* p.expect(linkField).toHaveCount(1)
        yield* p.keydown(linkField, "Escape")
        yield* p.expect(linkField).toHaveCount(0)
      })
    ))

  test("read-only disables the toolbar, custom tools included", () =>
    runParts((p) =>
      Effect.gen(function*() {
        yield* start(p)
        yield* p.expect(toolbar).toHaveAttribute("data-disabled", "")
        yield* p.expect(tool("Add sign-off")).toHaveAttribute("data-disabled", "")
      }), { editable: false }))
})

describe("RichTextEditor, assembled", () => {
  test("passes the editor's edits on as `Changed`", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* start(p)
        const content = { html: "<p>Hi</p>", json: {}, text: "Hi", empty: false }
        yield* p.mounted(AttachEditor, Message.Edited({ content }))
        yield* p.mounted(AttachEditor, Message.Left())
        expect(p.root.emitted.map((event) => event._tag)).toEqual(["Changed", "Left"])
      })
    ))

  test("with `slashMenu`, \"/\" at the start of an empty paragraph is passed on as `Slash`", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* start(p)
        yield* p.mounted(AttachEditor, Message.Slashed())
        expect(p.root.emitted.map((event) => event._tag)).toEqual(["Slash"])
      }), { slashMenu: true }))

  test("`tools: []` draws no toolbar", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* start(p)
        yield* p.expect(toolbar).toHaveCount(0)
      }), { tools: [] }))
})

describe("atEmptyParagraph", () => {
  const { atEmptyParagraph } = RichTextEditorParts
  const editor = (options: { readonly editable?: boolean; readonly empty?: boolean; readonly block?: string; readonly size?: number }) => ({
    isEditable: options.editable ?? true,
    state: {
      selection: {
        empty: options.empty ?? true,
        $from: { parent: { type: { name: options.block ?? "paragraph" }, content: { size: options.size ?? 0 } } }
      }
    }
  })

  test("is true only for the caret in an empty paragraph of editable text", () => {
    expect(atEmptyParagraph(editor({}))).toBe(true)
    // A paragraph with words in it: "/" is typed, wherever the caret is.
    expect(atEmptyParagraph(editor({ size: 5 }))).toBe(false)
    // A heading or a code block, though empty.
    expect(atEmptyParagraph(editor({ block: "heading" }))).toBe(false)
    expect(atEmptyParagraph(editor({ block: "codeBlock" }))).toBe(false)
    // A selection, or read-only text.
    expect(atEmptyParagraph(editor({ empty: false }))).toBe(false)
    expect(atEmptyParagraph(editor({ editable: false }))).toBe(false)
  })
})

describe("RichTextTools", () => {
  test("RichTextTools lists every built-in tool once", () => {
    expect(RichTextTools).toHaveLength(14)
    expect(new Set(RichTextTools).size).toBe(14)
  })
})
