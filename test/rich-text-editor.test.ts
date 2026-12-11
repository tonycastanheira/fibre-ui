// The rich text editor without Tiptap: mounts don't run on TestHost, so each
// test answers the editor's mount as the browser would. Typing, formatting and
// links in the real editor are checked in Chromium (e2e/site.e2e.ts).
import { Effect } from "effect"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { RichTextEditor, RichTextEditorParts } from "../ui/rich-text-editor.ts"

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

const start = (p: P, state: Partial<typeof idle> = {}) =>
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
