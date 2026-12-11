import { Effect, Queue, Schema, Stream } from "effect"
import { Command, Mount, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Toolbar } from "effect/ui/kit"
import type { Editor } from "@tiptap/core"
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link,
  List,
  ListOrdered,
  Redo2,
  SquareCode,
  Strikethrough,
  TextQuote,
  Underline,
  Undo2
} from "lucide"
import { buttonVariants } from "#ui/button"
import { Icon } from "#ui/icon"
import { inputVariants } from "#ui/input"
import { ToolbarButton, ToolbarGroup, ToolbarRoot, ToolbarSeparator } from "#ui/toolbar"
import { cn } from "#lib/cn"

// Tiptap loads when an editor first starts, in the browser only: it never
// runs where mounts don't (the server, tests).
const tiptap = () =>
  Promise.all([import("@tiptap/core"), import("@tiptap/starter-kit"), import("@tiptap/extensions")])

// The running editors, by instance. The mount puts one here when it starts
// and takes it out when the element goes; the toolbar's Command finds it here.
const editors = new Map<string, Editor>()

/** A toolbar button. */
export type RichTextTool =
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "code"
  | "heading2"
  | "heading3"
  | "bulletList"
  | "orderedList"
  | "blockquote"
  | "codeBlock"
  | "link"
  | "undo"
  | "redo"

const toolNames = [
  "bold",
  "italic",
  "underline",
  "strike",
  "code",
  "heading2",
  "heading3",
  "bulletList",
  "orderedList",
  "blockquote",
  "codeBlock",
  "link",
  "undo",
  "redo"
] as const satisfies ReadonlyArray<RichTextTool>

const Tool = Schema.Literals(toolNames)

/** The words the editor shows and says. English by default; pass any of them for another language. */
export type RichTextEditorLabels = {
  readonly toolbar: string
  readonly tools: Readonly<Record<RichTextTool, string>>
  readonly linkField: string
  readonly saveLink: string
  readonly removeLink: string
  readonly cancelLink: string
  readonly invalidLink: string
}

const defaultLabels: RichTextEditorLabels = {
  toolbar: "Formatting",
  tools: {
    bold: "Bold",
    italic: "Italic",
    underline: "Underline",
    strike: "Strikethrough",
    code: "Code",
    heading2: "Heading 2",
    heading3: "Heading 3",
    bulletList: "Bulleted list",
    orderedList: "Numbered list",
    blockquote: "Quote",
    codeBlock: "Code block",
    link: "Link",
    undo: "Undo",
    redo: "Redo"
  },
  linkField: "Link address",
  saveLink: "Save link",
  removeLink: "Remove link",
  cancelLink: "Cancel",
  invalidLink: "Use a web, email or phone address."
}

const labelsOf = (given: Partial<RichTextEditorLabels> | undefined): RichTextEditorLabels => ({
  ...defaultLabels,
  ...given,
  tools: { ...defaultLabels.tools, ...given?.tools }
})

const tools: ReadonlyArray<{
  readonly value: RichTextTool
  readonly icon: typeof Bold
  readonly group: "text" | "blocks" | "link" | "history"
  readonly keys?: string
}> = [
  { value: "bold", icon: Bold, group: "text", keys: "B" },
  { value: "italic", icon: Italic, group: "text", keys: "I" },
  { value: "underline", icon: Underline, group: "text", keys: "U" },
  { value: "strike", icon: Strikethrough, group: "text", keys: "Shift+S" },
  { value: "code", icon: Code, group: "text", keys: "E" },
  { value: "heading2", icon: Heading2, group: "blocks", keys: "Alt+2" },
  { value: "heading3", icon: Heading3, group: "blocks", keys: "Alt+3" },
  { value: "bulletList", icon: List, group: "blocks", keys: "Shift+8" },
  { value: "orderedList", icon: ListOrdered, group: "blocks", keys: "Shift+7" },
  { value: "blockquote", icon: TextQuote, group: "blocks", keys: "Shift+B" },
  { value: "codeBlock", icon: SquareCode, group: "blocks", keys: "Alt+C" },
  { value: "link", icon: Link, group: "link", keys: "K" },
  { value: "undo", icon: Undo2, group: "history", keys: "Z" },
  { value: "redo", icon: Redo2, group: "history", keys: "Shift+Z" }
]

// `aria-keyshortcuts` for both Control (Windows, Linux) and Command (Mac).
const shortcut = (keys: string | undefined) => (keys === undefined ? undefined : `Control+${keys} Meta+${keys}`)

// What the selection is, for the toolbar's pressed and disabled states.
const State = Schema.Struct({
  bold: Schema.Boolean,
  italic: Schema.Boolean,
  underline: Schema.Boolean,
  strike: Schema.Boolean,
  code: Schema.Boolean,
  heading2: Schema.Boolean,
  heading3: Schema.Boolean,
  bulletList: Schema.Boolean,
  orderedList: Schema.Boolean,
  blockquote: Schema.Boolean,
  codeBlock: Schema.Boolean,
  link: Schema.Boolean,
  canUndo: Schema.Boolean,
  canRedo: Schema.Boolean,
  href: Schema.String
})
type State = typeof State.Type

const stateOf = (editor: Editor): State => ({
  bold: editor.isActive("bold"),
  italic: editor.isActive("italic"),
  underline: editor.isActive("underline"),
  strike: editor.isActive("strike"),
  code: editor.isActive("code"),
  heading2: editor.isActive("heading", { level: 2 }),
  heading3: editor.isActive("heading", { level: 3 }),
  bulletList: editor.isActive("bulletList"),
  orderedList: editor.isActive("orderedList"),
  blockquote: editor.isActive("blockquote"),
  codeBlock: editor.isActive("codeBlock"),
  link: editor.isActive("link"),
  canUndo: editor.can().undo(),
  canRedo: editor.can().redo(),
  href: String(editor.getAttributes("link")["href"] ?? "")
})

const idle: State = {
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

/** What the editor holds, as `Changed` sends it. */
export const RichTextContent = Schema.Struct({
  /** The document as HTML. Only the elements the editor knows survive: no scripts, styles or event handlers. */
  html: Schema.String,
  /** The document as Tiptap's JSON, to store and give back as `content` or render without the editor. */
  json: Schema.Any,
  /** The words alone, blocks on lines of their own, for search or a preview. */
  text: Schema.String,
  /** Nothing typed yet, or everything removed. */
  empty: Schema.Boolean
})
export type RichTextContent = typeof RichTextContent.Type

const Message = UiSchema.TaggedEnum({
  Started: { id: Schema.String },
  Reported: { state: State },
  Edited: { content: RichTextContent },
  Left: {},
  Pressed: { tool: Tool },
  Held: {},
  AskedLink: {},
  TypedLink: { value: Schema.String },
  SavedLink: {},
  RemovedLink: {},
  CancelledLink: {}
})

/** What a `RichTextEditor` sends its parent: each edit, and focus leaving the text. */
export const RichTextEditorEvents = UiSchema.TaggedEnum({
  Changed: { content: RichTextContent },
  Left: {}
})

const Model = Schema.Struct({
  id: Schema.String,
  state: State,
  linking: Schema.Boolean,
  linkDraft: Schema.String,
  linkInvalid: Schema.Boolean
})
type Model = typeof Model.Type

const LinkField = Html.ref("RichTextLink", "input")

// A link the editor will keep: a web or mail address, given `https://` when it
// has no scheme. Anything else, such as `javascript:`, is refused.
const safeHref = (value: string): string | undefined => {
  const trimmed = value.trim()
  if (trimmed === "") return undefined
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith("/") || trimmed.startsWith("#")
    ? trimmed
    : `https://${trimmed}`
  return /^(https?:|mailto:|tel:|\/|#)/i.test(withScheme) ? withScheme : undefined
}

// Runs a toolbar action on the editor, then gives the text its focus back.
const Run = Command.make(
  "fibre/RichTextRun",
  { args: { id: Schema.String, action: Schema.Union([Tool, Schema.Literals(["setLink", "unsetLink", "focus"])]), href: Schema.String } },
  ({ action, href, id }) =>
    Effect.sync(() => {
      const editor = editors.get(id)
      if (editor === undefined || editor.isDestroyed) return
      const chain = editor.chain().focus()
      const ran = action === "bold"
        ? chain.toggleBold()
        : action === "italic"
        ? chain.toggleItalic()
        : action === "underline"
        ? chain.toggleUnderline()
        : action === "strike"
        ? chain.toggleStrike()
        : action === "code"
        ? chain.toggleCode()
        : action === "heading2"
        ? chain.toggleHeading({ level: 2 })
        : action === "heading3"
        ? chain.toggleHeading({ level: 3 })
        : action === "bulletList"
        ? chain.toggleBulletList()
        : action === "orderedList"
        ? chain.toggleOrderedList()
        : action === "blockquote"
        ? chain.toggleBlockquote()
        : action === "codeBlock"
        ? chain.toggleCodeBlock()
        : action === "undo"
        ? chain.undo()
        : action === "redo"
        ? chain.redo()
        : action === "setLink"
        ? chain.extendMarkRange("link").setLink({ href })
        : action === "unsetLink"
        ? chain.extendMarkRange("link").unsetLink()
        : chain
      ran.run()
    })
)

// The editable element's attributes: its role, name, description and state,
// which ProseMirror's own `contenteditable` doesn't say.
const attributesOf = (args: Args): Record<string, string> => ({
  id: args.textId,
  role: "textbox",
  "aria-multiline": "true",
  // Read-only text stays in the Tab order, to read and copy.
  tabindex: "0",
  ...(args.labelledBy === "" ? { "aria-label": args.label } : { "aria-labelledby": args.labelledBy }),
  ...(args.describedBy === "" ? {} : { "aria-describedby": args.describedBy }),
  ...(args.invalid ? { "aria-invalid": "true" } : {}),
  ...(args.editable ? {} : { "aria-readonly": "true" }),
  ...(args.placeholder === "" ? {} : { "aria-placeholder": args.placeholder }),
  class: cn(
    "min-h-32 px-3 py-2.5 outline-none",
    "[&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
    "[&_p]:my-2 [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-base [&_h3]:font-semibold",
    "[&_ul]:my-2 [&_ul]:list-disc [&_ul]:ps-6 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:ps-6 [&_li>p]:my-0.5",
    "[&_blockquote]:my-3 [&_blockquote]:border-s-2 [&_blockquote]:ps-3 [&_blockquote]:text-muted-foreground",
    "[&_code]:rounded-xs [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em]",
    "[&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-[13px] [&_pre_code]:bg-transparent [&_pre_code]:p-0",
    "[&_a]:text-brand [&_a]:underline [&_a]:underline-offset-2 [&_hr]:my-4 [&_hr]:border-border",
    "[&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-start " +
      "[&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:text-muted-foreground " +
      "[&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
    args.class
  )
})

const Args = {
  id: Schema.String,
  textId: Schema.String,
  content: Schema.Any,
  revision: Schema.Number,
  editable: Schema.Boolean,
  label: Schema.String,
  labelledBy: Schema.String,
  describedBy: Schema.String,
  invalid: Schema.Boolean,
  placeholder: Schema.String,
  class: Schema.String,
  headingLevels: Schema.Array(Schema.Literals([2, 3]))
}
type Args = {
  readonly id: string
  readonly textId: string
  readonly content: unknown
  readonly revision: number
  readonly editable: boolean
  readonly label: string
  readonly labelledBy: string
  readonly describedBy: string
  readonly invalid: boolean
  readonly placeholder: string
  readonly class: string
  readonly headingLevels: ReadonlyArray<2 | 3>
}

const contentOf = (editor: Editor): RichTextContent => ({
  html: editor.getHTML(),
  json: editor.getJSON(),
  text: editor.getText({ blockSeparator: "\n" }),
  empty: editor.isEmpty
})

// The editor itself. It starts on the element, reports the selection and each
// edit as they happen, and takes in later changes to its arguments: a new
// `revision` replaces the content, the rest change in place. It is destroyed
// when the element goes.
const AttachEditor = Mount.makeStream(
  "fibre/RichTextEditor",
  { args: Args },
  (node: HTMLElement, initial, changes) =>
    Stream.callback<typeof Message.Type>((queue) =>
      Effect.gen(function*() {
        const send = (message: typeof Message.Type) => {
          Queue.offerUnsafe(queue, message)
        }
        const [{ Editor, Extension }, { StarterKit }, { Placeholder }] = yield* Effect.promise(tiptap)
        // Escape and Alt+F10 leave the text for the toolbar, so Tab can move on
        // even inside a list, where Tab indents. Control or Command with K asks
        // for a link.
        const keys = Extension.create({
          name: "fibreRichTextKeys",
          addKeyboardShortcuts: () => ({
            Escape: () => toToolbar(node),
            "Alt-F10": () => toToolbar(node),
            "Mod-k": () => {
              send(Message.AskedLink())
              return true
            }
          })
        })
        const editor = yield* Effect.acquireRelease(
          Effect.sync(() =>
            new Editor({
              element: node,
              extensions: [
                StarterKit.configure({
                  heading: { levels: [...initial.headingLevels] },
                  link: { openOnClick: false, autolink: true, defaultProtocol: "https" }
                }),
                Placeholder.configure({ placeholder: initial.placeholder }),
                keys
              ],
              content: initial.content,
              editable: initial.editable,
              editorProps: { attributes: attributesOf(initial) },
              onTransaction: ({ editor }) => send(Message.Reported({ state: stateOf(editor) })),
              onUpdate: ({ editor }) => send(Message.Edited({ content: contentOf(editor) })),
              onBlur: () => send(Message.Left())
            })
          ),
          (editor) =>
            Effect.sync(() => {
              editors.delete(initial.id)
              editor.destroy()
            })
        )
        editors.set(initial.id, editor)
        send(Message.Started({ id: initial.id }))
        send(Message.Reported({ state: stateOf(editor) }))
        let revision = initial.revision
        yield* changes.pipe(
          Stream.runForEach((args) =>
            Effect.sync(() => {
              if (editor.isDestroyed) return
              if (args.revision !== revision) {
                revision = args.revision
                editor.commands.setContent(args.content, { emitUpdate: false })
              }
              if (args.editable !== editor.isEditable) editor.setEditable(args.editable, false)
              editor.setOptions({ editorProps: { attributes: attributesOf(args) } })
            })
          ),
          Effect.forkScoped
        )
      })
    )
)

// Focuses the toolbar's current button. `true`: the key was used.
const toToolbar = (node: HTMLElement): boolean => {
  const toolbar = node.closest("[data-rich-text-editor]")?.querySelector<HTMLElement>("[role=toolbar] [tabindex='0']")
  if (toolbar === undefined || toolbar === null) return false
  toolbar.focus()
  return true
}

const pressed = (state: State, tool: RichTextTool): boolean | undefined =>
  tool === "undo" || tool === "redo" ? undefined : state[tool]

const disabled = (state: State, tool: RichTextTool): boolean =>
  tool === "undo" ? !state.canUndo : tool === "redo" ? !state.canRedo : false

/**
 * Formatted text, edited in place: headings, bold, italic, underline, strike,
 * code, lists, quotes, code blocks and links, from its toolbar or the
 * keyboard. It is Tiptap's editor (MIT), drawn with Fibre's toolbar, and
 * loads Tiptap when it first starts, not with the page.
 *
 * `content` is read when the editor starts, and again only when `revision`
 * changes: each edit comes out as `Changed`, so store that and don't feed it
 * back in. Feeding it back would fight the caret.
 *
 * `RichTextEditor(h, { key: "notes", props: { label: "Notes", content: model.notes }, onEmit: (event) => (event._tag === "Changed" ? Msg.Edited({ html: event.content.html }) : undefined) })`.
 */
export const RichTextEditor = Html.component({
  name: "RichTextEditor",
  props: Schema.Struct({
    /** The editor's accessible name, when no visible label names it. Its toolbar is named after it. */
    label: Schema.String,
    /** The id of a visible label that names the editor, such as a `Field`'s. Used instead of `label` to name the text. */
    labelledBy: Schema.optionalKey(Schema.String),
    /** The ids of the hint and error that describe it. */
    describedBy: Schema.optionalKey(Schema.String),
    /** Marks the text `aria-invalid` and draws the border in the destructive colour. */
    invalid: Schema.optionalKey(Schema.Boolean),
    /** What it starts with: HTML, or Tiptap's JSON as `Changed` sends it. Empty by default. */
    content: Schema.optionalKey(Schema.Any),
    /** Change it to replace the text with `content`, such as after loading another document. */
    revision: Schema.optionalKey(Schema.Number),
    /** `false` shows the text read-only and disables the toolbar. `true` by default. */
    editable: Schema.optionalKey(Schema.Boolean),
    /** Shown in the empty editor, and given to screen readers as `aria-placeholder`. */
    placeholder: Schema.optionalKey(Schema.String),
    /** Which buttons the toolbar shows, in its order. All of them by default. */
    tools: Schema.optionalKey(Schema.Array(Tool)),
    /** Words, for another language. See `RichTextEditorLabels`. */
    labels: Schema.optionalKey(Schema.Any),
    /** Classes for the outer box. */
    class: Schema.optionalKey(Schema.String),
    /** Classes for the editable text, such as a taller `min-h-64`. */
    contentClass: Schema.optionalKey(Schema.String)
  }),
  model: Model,
  message: Message,
  events: RichTextEditorEvents
}).make({
  init: () => ({ id: "", state: idle, linking: false, linkDraft: "", linkInvalid: false }),
  update: {
    Started: ($, { id }) => ({ ...$.model, id }),
    Reported: ($, { state }) => ({ ...$.model, state }),
    Edited: ($, { content }) => $.emit(RichTextEditorEvents.Changed({ content })),
    Left: ($) => $.emit(RichTextEditorEvents.Left()),
    // The link field opens with the current link's address, and takes focus.
    Pressed: ($, { tool }) =>
      tool === "link"
        ? $.set({ ...$.model, linking: true, linkDraft: $.model.state.href, linkInvalid: false }).run(
          HtmlCommand.Focus.make({ ref: LinkField }).pipe(Command.asNoop)
        )
        : $.set($.model).run(Run.make({ id: $.model.id, action: tool, href: "" }).pipe(Command.asNoop)),
    AskedLink: ($) =>
      $.set({ ...$.model, linking: true, linkDraft: $.model.state.href, linkInvalid: false }).run(
        HtmlCommand.Focus.make({ ref: LinkField }).pipe(Command.asNoop)
      ),
    Held: ($) => $.model,
    TypedLink: ($, { value }) => ({ ...$.model, linkDraft: value, linkInvalid: false }),
    // An empty address removes the link. One the editor won't keep, such as
    // `javascript:`, leaves the link as it was and says why in the field.
    SavedLink: ($) => {
      if ($.model.linkDraft.trim() === "") {
        return $.set({ ...$.model, linking: false, linkDraft: "", linkInvalid: false }).run(
          Run.make({ id: $.model.id, action: "unsetLink", href: "" }).pipe(Command.asNoop)
        )
      }
      const href = safeHref($.model.linkDraft)
      return href === undefined
        ? $.set({ ...$.model, linkInvalid: true }).run(HtmlCommand.Focus.make({ ref: LinkField }).pipe(Command.asNoop))
        : $.set({ ...$.model, linking: false, linkDraft: "", linkInvalid: false }).run(
          Run.make({ id: $.model.id, action: "setLink", href }).pipe(Command.asNoop)
        )
    },
    RemovedLink: ($) =>
      $.set({ ...$.model, linking: false, linkDraft: "", linkInvalid: false }).run(
        Run.make({ id: $.model.id, action: "unsetLink", href: "" }).pipe(Command.asNoop)
      ),
    CancelledLink: ($) =>
      $.set({ ...$.model, linking: false, linkDraft: "", linkInvalid: false }).run(
        Run.make({ id: $.model.id, action: "focus", href: "" }).pipe(Command.asNoop)
      )
  },
  view: (h, model) => {
    const labels = labelsOf(h.props.labels as Partial<RichTextEditorLabels> | undefined)
    const editable = h.props.editable !== false
    const shown = (h.props.tools ?? toolNames).flatMap((name) => tools.filter((tool) => tool.value === name))
    const groups = [...new Set(shown.map((tool) => tool.group))]
    const ready = model.id !== ""
    return h.div
      .attr("data-rich-text-editor", "")
      .class(cn(
        "grid overflow-hidden rounded-md border border-input bg-background",
        "has-[[role=textbox]:focus-visible]:outline-2 has-[[role=textbox]:focus-visible]:outline-offset-2 has-[[role=textbox]:focus-visible]:outline-ring",
        h.props.invalid === true && "border-destructive",
        !editable && "bg-muted",
        h.props.class
      ))
      .children(
        shown.length === 0 ? "" : Toolbar(h, {
          key: "toolbar",
          props: {
            items: shown.map((tool) => ({ value: tool.value, group: tool.group, disabled: !ready || disabled(model.state, tool.value) })),
            groups: groups.map((value) => ({ value })),
            disabled: !editable
          },
          view: (toolbar) =>
            ToolbarRoot(h, toolbar, { label: `${labels.toolbar}, ${h.props.label}`, class: "w-full max-w-none rounded-none border-0 border-b bg-transparent" })
              // Tiptap draws the text, and its id, when it starts: until then
              // there is nothing for the toolbar to name.
              .attr("aria-controls", ready ? h.id("text") : undefined)
              .children(
                ...groups.flatMap((group, index) => [
                  ...(index === 0 ? [] : [ToolbarSeparator(h, toolbar, { class: "mx-0.5" })]),
                  ToolbarGroup(h, toolbar, { value: group }).children(
                    ...shown.filter((tool) => tool.group === group).map((tool) => {
                      const on = pressed(model.state, tool.value)
                      return ToolbarButton(h, toolbar, { value: tool.value, label: labels.tools[tool.value] })
                        .attrs({
                          ...(on === undefined ? {} : { "aria-pressed": on ? "true" : "false", "data-pressed": on ? "" : undefined }),
                          "aria-keyshortcuts": shortcut(tool.keys)
                        })
                        // A press with the mouse leaves focus, and the selection, in the text.
                        .on("mousedown", () => Message.Held(), { preventDefault: true })
                        .on("click", Message.Pressed({ tool: tool.value }))
                        .children(Icon(h, { icon: tool.icon }))
                    })
                  )
                ])
              )
        }),
        model.linking
          ? h.form
            .class("flex flex-wrap items-center gap-2 border-b px-2 py-2")
            // The address is checked here, not by the browser: "example.org" is fine, and gets https://.
            .attr("novalidate", "")
            .on("submit", Message.SavedLink(), { preventDefault: true })
            .on("keydown", ({ key }) => (key === "Escape" ? Message.CancelledLink() : undefined))
            .children(
              h.input
                .ref(LinkField)
                .attrs({
                  type: "url",
                  inputmode: "url",
                  "aria-label": labels.linkField,
                  placeholder: "https://",
                  autocomplete: "url",
                  "aria-invalid": model.linkInvalid ? "true" : undefined,
                  "aria-describedby": model.linkInvalid ? h.id("link-error") : undefined
                })
                .class(inputVariants({ size: "sm", class: "w-auto min-w-0 flex-1 basis-48" }))
                .value(model.linkDraft)
                .on("input", ({ value }) => Message.TypedLink({ value })),
              h.button.attr("type", "submit").class(buttonVariants({ size: "sm" })).children(labels.saveLink),
              model.state.link
                ? h.button.attr("type", "button").class(buttonVariants({ size: "sm", variant: "outline" })).on("click", Message.RemovedLink()).children(labels.removeLink)
                : "",
              h.button.attr("type", "button").class(buttonVariants({ size: "sm", variant: "ghost" })).on("click", Message.CancelledLink()).children(labels.cancelLink),
              model.linkInvalid
                ? h.p.attr("id", h.id("link-error")).class("basis-full text-[13px] text-destructive").children(labels.invalidLink)
                : ""
            )
          : "",
        // Tiptap draws the text inside this element: it has no children of its own.
        h.div.class("min-w-0").onMount(
          AttachEditor({
            id: h.id("editor"),
            textId: h.id("text"),
            content: h.props.content ?? "",
            revision: h.props.revision ?? 0,
            editable,
            label: h.props.label,
            labelledBy: h.props.labelledBy ?? "",
            describedBy: h.props.describedBy ?? "",
            invalid: h.props.invalid === true,
            placeholder: h.props.placeholder ?? "",
            class: h.props.contentClass ?? "",
            headingLevels: [2, 3]
          })
        )
      )
  }
})


/**
 * For tests, where Tiptap doesn't run: answer the editor's mount as the
 * browser would, such as
 * `p.mounted(RichTextEditorParts.AttachEditor, RichTextEditorParts.Message.Started({ id: "e" }))`.
 */
export const RichTextEditorParts = { Message, AttachEditor, Run, safeHref }
