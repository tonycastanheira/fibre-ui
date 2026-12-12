import { Effect, Queue, Schema, Stream } from "effect"
import { Command, Component, Mount, UiSchema } from "effect/ui"
import type { View } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Toolbar } from "effect/ui/kit"
import type { AnyExtension, ChainedCommands, Editor } from "@tiptap/core"
import type { IconNode } from "lucide"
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

// The running editors, by instance, and by `handle` when one is given. The
// mount puts one here when it starts and takes it out when the element goes;
// the toolbar's Commands, and `RichTextCommand`, find it here.
const editors = new Map<string, Editor>()

/**
 * A Tiptap command chain to run on the editor, such as
 * `(chain) => chain.insertContent("Seen by the ward team.")`. Return the
 * chain: the editor runs it.
 */
export type RichTextChain = (chain: ChainedCommands) => ChainedCommands

const Chain = Schema.declare((input: unknown): input is RichTextChain => typeof input === "function")

const Extension = Schema.declare((input: unknown): input is AnyExtension => typeof input === "object" && input !== null)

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

/** Every built-in tool, in the toolbar's default order: spread it to add your own after them. */
export const RichTextTools: ReadonlyArray<RichTextTool> = toolNames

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

/** The English words of the rich text editor: the defaults `labels` replaces. */
export const richTextEditorLabels: RichTextEditorLabels = {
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
  ...richTextEditorLabels,
  ...given,
  tools: { ...richTextEditorLabels.tools, ...given?.tools }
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
  Ran: { run: Chain },
  Held: {},
  AskedLink: {},
  TypedLink: { value: Schema.String },
  SavedLink: {},
  RemovedLink: {},
  CancelledLink: {},
  Slashed: {}
})

/**
 * What a `RichTextEditor` sends its parent: each edit, focus leaving the
 * text, and, with `slashMenu`, "/" typed at the start of an empty paragraph.
 */
export const RichTextEditorEvents = UiSchema.TaggedEnum({
  Changed: { content: RichTextContent },
  Left: {},
  Slash: {}
})

const Model = Schema.Struct({
  id: Schema.String,
  // Counts the editor's transactions, so the parts are drawn again whenever
  // the selection moves: a custom tool's pressed and disabled state reads it.
  version: Schema.Number,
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
        // With nothing selected and no link to extend, there's no text to link:
        // the address goes in as its own linked text, rather than nothing happening.
        ? editor.state.selection.empty && !editor.isActive("link")
          ? chain.insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] })
          : chain.extendMarkRange("link").setLink({ href })
        : action === "unsetLink"
        ? chain.extendMarkRange("link").unsetLink()
        : chain
      ran.run()
    })
)

/**
 * Runs a Tiptap command chain on a running editor, from outside it: give the
 * editor a `handle`, then return
 * `$.run(RichTextCommand.make({ editor: "notes", run: (chain) => chain.focus().insertContent("Seen.") }))`
 * from your `update`. Add `.focus()` to the chain to put the caret back in
 * the text. Nothing happens while no editor with that handle is running.
 */
export const RichTextCommand = Command.make(
  "fibre/RichTextCommand",
  { args: { editor: Schema.String, run: Chain } },
  ({ editor: name, run }) =>
    Effect.sync(() => {
      const editor = editors.get(name)
      if (editor === undefined || editor.isDestroyed) return
      run(editor.chain()).run()
    }).pipe(Effect.as(Component.noop))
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
  headingLevels: Schema.Array(Schema.Literals([2, 3])),
  extensions: Schema.Array(Extension),
  handle: Schema.String,
  slash: Schema.Boolean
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
  readonly extensions: ReadonlyArray<AnyExtension>
  readonly handle: string
  readonly slash: boolean
}

// Where "/" asks for a menu instead of being typed: the caret, with nothing
// selected, in a paragraph that holds nothing yet, in text that can be edited.
type SlashState = {
  readonly isEditable: boolean
  readonly state: {
    readonly selection: {
      readonly empty: boolean
      readonly $from: { readonly parent: { readonly type: { readonly name: string }; readonly content: { readonly size: number } } }
    }
  }
}
const atEmptyParagraph = (editor: SlashState): boolean => {
  const { selection } = editor.state
  const block = selection.$from.parent
  return editor.isEditable && selection.empty && block.type.name === "paragraph" && block.content.size === 0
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
        // Read as "/" is typed, so a change to `slashMenu` applies at once.
        let slash = initial.slash
        // Escape and Alt+F10 leave the text for the toolbar, so Tab can move on
        // even inside a list, where Tab indents. Control or Command with K asks
        // for a link. With `slashMenu`, "/" in an empty paragraph asks for the
        // parent's menu and isn't typed; anywhere else it is typed as usual.
        const keys = Extension.create({
          name: "fibreRichTextKeys",
          addKeyboardShortcuts: () => ({
            Escape: () => toToolbar(node),
            "Alt-F10": () => toToolbar(node),
            "Mod-k": () => {
              send(Message.AskedLink())
              return true
            },
            "/": ({ editor }) => {
              if (!slash || !atEmptyParagraph(editor)) return false
              send(Message.Slashed())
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
                keys,
                ...initial.extensions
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
              if (initial.handle !== "" && editors.get(initial.handle) === editor) editors.delete(initial.handle)
              editor.destroy()
            })
        )
        editors.set(initial.id, editor)
        if (initial.handle !== "") editors.set(initial.handle, editor)
        send(Message.Started({ id: initial.id }))
        send(Message.Reported({ state: stateOf(editor) }))
        let revision = initial.revision
        yield* changes.pipe(
          Stream.runForEach((args) =>
            Effect.sync(() => {
              if (editor.isDestroyed) return
              slash = args.slash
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

const linkClosed = { linking: false, linkDraft: "", linkInvalid: false } as const


/**
 * The editor's state, headless: it starts Tiptap, follows the selection,
 * holds the link field and sends `Changed` and `Left`, and draws nothing.
 * Its `view` gets the parts, which `RichTextEditorRoot`, `RichTextToolbar`,
 * `RichTextLinkForm` and `RichTextEditable` draw:
 *
 * ```ts
 * RichText(h, {
 *   key: "notes",
 *   props: { label: "Notes", content: model.notes },
 *   onEmit: (event) => (event._tag === "Changed" ? Msg.Edited({ html: event.content.html }) : undefined),
 *   view: (editor) =>
 *     RichTextEditorRoot(h, editor).children(
 *       RichTextToolbar(h, editor, { tools: ["bold", "italic", "link", signOff] }),
 *       RichTextLinkForm(h, editor),
 *       RichTextEditable(h, editor)
 *     )
 * })
 * ```
 *
 * `RichTextEditor` is this, assembled.
 */
export const RichText = Html.component({
  name: "RichText",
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
    /** Shown in the empty editor, and given to screen readers as `aria-placeholder`. Read when the editor starts. */
    placeholder: Schema.optionalKey(Schema.String),
    /** Words, for another language. See `RichTextEditorLabels`. */
    labels: Schema.optionalKey(Schema.Any),
    /**
     * More Tiptap extensions, after StarterKit (which holds every built-in
     * tool, links and undo included), such as `[CharacterCount.configure({ limit: 500 })]`.
     * Read when the editor starts: keep the array outside `view`, so it's the same one each time.
     */
    extensions: Schema.optionalKey(Schema.Array(Extension)),
    /** A name, unique on the page, to reach this editor from outside with `RichTextCommand`. */
    handle: Schema.optionalKey(Schema.String),
    /** Sends `Slash` when "/" is typed at the start of an empty paragraph, instead of typing it, so the parent can open a menu. Off by default. */
    slashMenu: Schema.optionalKey(Schema.Boolean)
  }),
  model: Model,
  message: Message,
  events: RichTextEditorEvents
}).make({
  init: () => ({ id: "", version: 0, state: idle, ...linkClosed }),
  update: {
    Started: ($, { id }) => ({ ...$.model, id }),
    Reported: ($, { state }) => ({ ...$.model, state, version: $.model.version + 1 }),
    Edited: ($, { content }) => $.emit(RichTextEditorEvents.Changed({ content })),
    Left: ($) => $.emit(RichTextEditorEvents.Left()),
    // The link field opens with the current link's address, and takes focus.
    Pressed: ($, { tool }) =>
      tool === "link"
        ? $.set({ ...$.model, linking: true, linkDraft: $.model.state.href, linkInvalid: false }).run(
          HtmlCommand.Focus.make({ ref: LinkField }).pipe(Command.asNoop)
        )
        : $.set($.model).run(Run.make({ id: $.model.id, action: tool, href: "" }).pipe(Command.asNoop)),
    // A custom tool's chain, run with the focus kept in the text.
    Ran: ($, { run }) => $.set($.model).run(RichTextCommand.make({ editor: $.model.id, run: (chain) => run(chain.focus()) })),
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
        return $.set({ ...$.model, ...linkClosed }).run(Run.make({ id: $.model.id, action: "unsetLink", href: "" }).pipe(Command.asNoop))
      }
      const href = safeHref($.model.linkDraft)
      return href === undefined
        ? $.set({ ...$.model, linkInvalid: true }).run(HtmlCommand.Focus.make({ ref: LinkField }).pipe(Command.asNoop))
        : $.set({ ...$.model, ...linkClosed }).run(Run.make({ id: $.model.id, action: "setLink", href }).pipe(Command.asNoop))
    },
    RemovedLink: ($) =>
      $.set({ ...$.model, ...linkClosed }).run(Run.make({ id: $.model.id, action: "unsetLink", href: "" }).pipe(Command.asNoop)),
    CancelledLink: ($) =>
      $.set({ ...$.model, ...linkClosed }).run(Run.make({ id: $.model.id, action: "focus", href: "" }).pipe(Command.asNoop)),
    Slashed: ($) => $.emit(RichTextEditorEvents.Slash())
  },
  parts: (p, model) => {
    const props = p.props
    const labels = labelsOf(props.labels as Partial<RichTextEditorLabels> | undefined)
    const editable = props.editable !== false
    const ready = model.id !== ""
    // The running Tiptap editor: none on the server, in tests, or before it starts.
    const tiptap = ready ? editors.get(model.id) : undefined
    const live = tiptap !== undefined && !tiptap.isDestroyed ? tiptap : undefined
    const toolDisabled = (tool: RichTextTool) => !ready || disabled(model.state, tool)
    const customDisabled = (tool: RichTextCustomToolOptions) =>
      !ready || (live !== undefined && tool.disabled !== undefined && tool.disabled(live))
    const customPressed = (tool: RichTextCustomToolOptions): boolean | undefined =>
      tool.pressed === undefined ? undefined : live !== undefined && tool.pressed(live)
    // A mouse press leaves focus, and the selection, in the text. A disabled
    // tool sends nothing: the toolbar cancels clicks only outside this layer.
    const held = <B extends { readonly on: (event: "mousedown", handler: () => typeof Message.Type, options: View.EventOptions) => B }>(b: B) =>
      b.on("mousedown", () => Message.Held(), { preventDefault: true })
    return {
      /** The editor has started, so its tools work. */
      ready,
      /** `false` when the text is read-only. */
      editable,
      /** The text is marked invalid. */
      invalid: props.invalid === true,
      /** The words, with the defaults filled in. */
      labels,
      /** The toolbar's accessible name: "Formatting, Notes". */
      toolbarLabel: `${labels.toolbar}, ${props.label}`,
      /** The editable text's id, once Tiptap has drawn it: point `aria-controls` at it. */
      textId: ready ? p.id("text") : undefined,
      /** The running Tiptap editor, to read its state in `view`. `undefined` on the server and until it starts. */
      tiptap: live,
      /** Whether a built-in tool shows pressed for the selection. `undefined` for Undo and Redo, which don't toggle. */
      pressed: (tool: RichTextTool) => pressed(model.state, tool),
      /** Whether a built-in tool is disabled: before the editor starts, or Undo and Redo with nothing to do. */
      isDisabled: toolDisabled,
      /** A custom tool's pressed state, from its `pressed`. */
      customPressed,
      /** Whether a custom tool is disabled, from its `disabled`. */
      customDisabled,
      /** The link field is open. */
      linking: model.linking,
      /** The link field's text. */
      linkDraft: model.linkDraft,
      /** The address in the link field was refused. */
      linkInvalid: model.linkInvalid,
      /** The current link's address, or "". */
      href: model.state.href,
      /** The id of the link field's error. */
      linkErrorId: p.id("link-error"),
      root: p.part("div", (b) => b.attr("data-rich-text-editor", "")),
      /** Where Tiptap draws the text. It has no children of its own. */
      content: p.part("div", (b, contentClass: string) =>
        b.onMount(
          AttachEditor({
            id: p.id("editor"),
            textId: p.id("text"),
            content: props.content ?? "",
            revision: props.revision ?? 0,
            editable,
            label: props.label,
            labelledBy: props.labelledBy ?? "",
            describedBy: props.describedBy ?? "",
            invalid: props.invalid === true,
            placeholder: props.placeholder ?? "",
            class: contentClass,
            headingLevels: [2, 3],
            extensions: props.extensions ?? [],
            handle: props.handle ?? "",
            slash: props.slashMenu === true
          })
        )),
      tool: p.part("button", (b, tool: RichTextTool) =>
        held(b).on("click", () => (!editable || toolDisabled(tool) ? undefined : Message.Pressed({ tool })))),
      customTool: p.part("button", (b, tool: RichTextCustomToolOptions) =>
        held(b).on("click", () => (!editable || customDisabled(tool) ? undefined : Message.Ran({ run: tool.run })))),
      // The address is checked here, not by the browser: "example.org" is fine, and gets https://.
      linkForm: p.part("form", (b) =>
        b.attr("novalidate", "")
          .on("submit", Message.SavedLink(), { preventDefault: true })
          .on("keydown", ({ key }) => (key === "Escape" ? Message.CancelledLink() : undefined))),
      linkInput: p.part("input", (b) =>
        b.ref(LinkField)
          .attrs({
            type: "url",
            inputmode: "url",
            "aria-label": labels.linkField,
            autocomplete: "url",
            "aria-invalid": model.linkInvalid ? "true" : undefined,
            "aria-describedby": model.linkInvalid ? p.id("link-error") : undefined
          })
          .value(model.linkDraft)
          .on("input", ({ value }) => Message.TypedLink({ value }))),
      linkRemove: p.part("button", (b) => b.attr("type", "button").on("click", Message.RemovedLink())),
      linkCancel: p.part("button", (b) => b.attr("type", "button").on("click", Message.CancelledLink()))
    }
  }
})

/** What `RichText` hands its `view`: the parts the functions below draw. */
export type RichTextParts = Component.Headless.Parts<typeof RichText>

/**
 * A tool of your own: a button that runs a Tiptap command chain, beside the
 * built-in ones. Give it to `RichTextToolbar`'s `tools`, or draw it with
 * `RichTextCustomTool` in the toolbar's `view`.
 */
export type RichTextCustomToolOptions = {
  /** Unique in the toolbar, and not a built-in tool's name, such as `"sign-off"`. */
  readonly value: string
  /** Its accessible name, and the word it shows when it has no `icon`. */
  readonly label: string
  /** A Lucide icon, such as `PenLine` from `lucide`. Without one, the button shows `label`. */
  readonly icon?: IconNode | undefined
  /** What it does, such as `(chain) => chain.insertContent("Seen by the ward team.")`. The focus stays in the text. */
  readonly run: RichTextChain
  /** Makes it a toggle: pressed when this says so, such as `(editor) => editor.isActive("highlight")`. Read on every change of the selection. */
  readonly pressed?: ((editor: Editor) => boolean) | undefined
  /** Disabled when this says so, such as `(editor) => editor.isActive("codeBlock")`. */
  readonly disabled?: ((editor: Editor) => boolean) | undefined
  /** The group it sits in, drawn apart by a separator. `"custom"` by default. */
  readonly group?: string | undefined
}

/** One entry of `RichTextToolbar`'s `tools`: a built-in tool by name, or one of your own. */
export type RichTextToolbarItem = RichTextTool | RichTextCustomToolOptions

/** What `RichTextToolbar` hands its `view`: the kit toolbar's parts, and the editor's. */
export type RichTextToolbarParts = Component.Headless.Parts<typeof Toolbar> & { readonly editor: RichTextParts }

/** `RichTextToolbar`'s `view`: draws the toolbar's contents from its parts. */
export type RichTextToolbarView<Msg> = (toolbar: RichTextToolbarParts) => View.Input<Msg>

const isBuiltIn = (item: RichTextToolbarItem): item is RichTextTool => typeof item === "string"
const valueOf = (item: RichTextToolbarItem) => (isBuiltIn(item) ? item : item.value)
const groupOf = (item: RichTextToolbarItem) =>
  isBuiltIn(item) ? tools.find((tool) => tool.value === item)?.group ?? "text" : item.group ?? "custom"

/**
 * The editor's frame: a rounded border round the toolbar and the text, in
 * the destructive colour when invalid, muted when read-only, with the focus
 * ring round the whole of it while the text has keyboard focus.
 */
export const RichTextEditorRoot = <Msg>(
  h: Html.H<Msg>,
  editor: RichTextParts,
  options: { readonly class?: string | undefined } = {}
) =>
  editor.root(h.div).class(cn(
    "grid overflow-hidden rounded-md border border-input bg-background",
    "has-[[role=textbox]:focus-visible]:outline-2 has-[[role=textbox]:focus-visible]:outline-offset-2 has-[[role=textbox]:focus-visible]:outline-ring",
    editor.invalid && "border-destructive",
    !editor.editable && "bg-muted",
    options.class
  ))

/**
 * The formatting toolbar, named after the editor ("Formatting, Notes"): one
 * Tab stop, the arrow keys between its buttons, disabled while read-only.
 * `tools` lists its buttons in order; by default each group of them is drawn
 * apart by a separator. Pass `view` to lay them out yourself with
 * `RichTextToolGroup`, `RichTextToolButton`, `RichTextCustomTool` and
 * `RichTextToolSeparator`: draw exactly the tools `tools` lists.
 */
export const RichTextToolbar = <Msg>(
  h: Html.H<Msg>,
  editor: RichTextParts,
  options: {
    readonly class?: string | undefined
    /** The buttons, in order: built-in tools by name and your own as `RichTextCustomToolOptions`. Every built-in tool by default. */
    readonly tools?: ReadonlyArray<RichTextToolbarItem> | undefined
    /** The toolbar's accessible name. "Formatting, " and the editor's `label` by default. */
    readonly label?: string | undefined
    /** Draws the toolbar's contents from its parts. Each group of `tools`, apart, by default. */
    readonly view?: RichTextToolbarView<Msg> | undefined
    /** The kit toolbar's key. Change it only to draw two toolbars for one editor. */
    readonly key?: string | undefined
  } = {}
) => {
  const items = options.tools ?? toolNames
  const groups = [...new Set(items.map(groupOf))]
  return Toolbar(h, {
    key: options.key ?? "rich-text-toolbar",
    props: {
      items: items.map((item) => ({
        value: valueOf(item),
        group: groupOf(item),
        disabled: isBuiltIn(item) ? editor.isDisabled(item) : editor.customDisabled(item)
      })),
      groups: groups.map((value) => ({ value })),
      disabled: !editor.editable
    },
    view: (kit) => {
      const toolbar: RichTextToolbarParts = { ...kit, editor }
      return ToolbarRoot(h, toolbar, {
        label: options.label ?? editor.toolbarLabel,
        class: cn("w-full max-w-none rounded-none border-0 border-b bg-transparent", options.class)
      })
        // Tiptap draws the text, and its id, when it starts: until then
        // there is nothing for the toolbar to name.
        .attr("aria-controls", editor.textId)
        .children(
          options.view !== undefined
            ? options.view(toolbar)
            : groups.flatMap((group, index) => [
              ...(index === 0 ? [] : [RichTextToolSeparator(h, toolbar)]),
              RichTextToolGroup(h, toolbar, { value: group }).children(
                ...items.filter((item) => groupOf(item) === group).map((item) =>
                  isBuiltIn(item) ? RichTextToolButton(h, toolbar, { tool: item }) : RichTextCustomTool(h, toolbar, item)
                )
              )
            ])
        )
    }
  })
}

/**
 * Holds tools that belong together. `value` is a built-in group, `"text"`,
 * `"blocks"`, `"link"` or `"history"`, or a custom tool's `group`: one the
 * toolbar's `tools` uses.
 */
export const RichTextToolGroup = <Msg>(
  h: Html.H<Msg>,
  toolbar: RichTextToolbarParts,
  options: {
    readonly class?: string | undefined
    /** The group, as the toolbar's `tools` places it. */
    readonly value: string
    /** The group's accessible name, such as "Text style". */
    readonly label?: string | undefined
  }
) => ToolbarGroup(h, toolbar, options)

/** A hairline between two groups of tools. */
export const RichTextToolSeparator = <Msg>(
  h: Html.H<Msg>,
  toolbar: RichTextToolbarParts,
  options: { readonly class?: string | undefined } = {}
) => ToolbarSeparator(h, toolbar, { class: cn("mx-0.5", options.class) })

/**
 * One built-in tool, by name: its icon, its name in `labels`, its shortcut
 * as `aria-keyshortcuts`, pressed for the selection (`aria-pressed`) and
 * disabled as the editor says. A press with the mouse keeps the caret in the text.
 */
export const RichTextToolButton = <Msg>(
  h: Html.H<Msg>,
  toolbar: RichTextToolbarParts,
  options: {
    readonly class?: string | undefined
    /** The built-in tool, such as `"bold"`. It must be in the toolbar's `tools`. */
    readonly tool: RichTextTool
  }
) => {
  const { editor } = toolbar
  const tool = tools.find((each) => each.value === options.tool) ?? tools[0]!
  const on = editor.pressed(tool.value)
  return ToolbarButton(h, toolbar, {
    value: tool.value,
    label: editor.labels.tools[tool.value],
    element: editor.tool(h.button.attr("type", "button"), tool.value),
    class: options.class
  })
    .attrs({
      ...(on === undefined ? {} : { "aria-pressed": on ? "true" : "false", "data-pressed": on ? "" : undefined }),
      "aria-keyshortcuts": shortcut(tool.keys)
    })
    .children(Icon(h, { icon: tool.icon }))
}

/**
 * A tool of your own, as `RichTextCustomToolOptions` describes: an icon
 * button named by `label`, or `label` as a word, that runs `run` on the
 * editor. With `pressed` it is a toggle, with `aria-pressed`.
 */
export const RichTextCustomTool = <Msg>(
  h: Html.H<Msg>,
  toolbar: RichTextToolbarParts,
  options: RichTextCustomToolOptions & { readonly class?: string | undefined }
) => {
  const { editor } = toolbar
  const on = editor.customPressed(options)
  const icon = options.icon
  return ToolbarButton(h, toolbar, {
    value: options.value,
    size: icon === undefined ? "text" : "icon",
    label: icon === undefined ? undefined : options.label,
    element: editor.customTool(h.button.attr("type", "button"), options),
    class: options.class
  })
    .attrs(on === undefined ? {} : { "aria-pressed": on ? "true" : "false", "data-pressed": on ? "" : undefined })
    .children(icon === undefined ? options.label : Icon(h, { icon }))
}

/**
 * The link field, shown under the toolbar while a link is being made: the
 * address, Save, Remove (when the selection is a link) and Cancel. Enter
 * saves and Escape cancels, both putting focus back in the text. Draw it
 * whenever the toolbar has the Link tool, or Control+K does nothing to see.
 */
export const RichTextLinkForm = <Msg>(
  h: Html.H<Msg>,
  editor: RichTextParts,
  options: { readonly class?: string | undefined } = {}
) =>
  !editor.linking ? "" : editor.linkForm(h.form)
    .class(cn("flex flex-wrap items-center gap-2 border-b px-2 py-2", options.class))
    .children(
      editor.linkInput(h.input)
        .attr("placeholder", "https://")
        .class(inputVariants({ size: "sm", class: "w-auto min-w-0 flex-1 basis-48" })),
      h.button.attr("type", "submit").class(buttonVariants({ size: "sm" })).children(editor.labels.saveLink),
      editor.href !== ""
        ? editor.linkRemove(h.button).class(buttonVariants({ size: "sm", variant: "outline" })).children(editor.labels.removeLink)
        : "",
      editor.linkCancel(h.button).class(buttonVariants({ size: "sm", variant: "ghost" })).children(editor.labels.cancelLink),
      editor.linkInvalid
        ? h.p.attr("id", editor.linkErrorId).class("basis-full text-[13px] text-destructive").children(editor.labels.invalidLink)
        : ""
    )

/**
 * Where Tiptap draws the text: a `role="textbox"` named by the editor's
 * `label` or `labelledBy`, 128px tall and growing with its content. `class`
 * goes on the editable text itself, such as a taller `min-h-64`.
 */
export const RichTextEditable = <Msg>(
  h: Html.H<Msg>,
  editor: RichTextParts,
  options: { readonly class?: string | undefined } = {}
) => editor.content(h.div.class("min-w-0"), options.class ?? "")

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
 * It is `RichText` with every part drawn, in order. To add a tool of your
 * own, or put something else in the frame, draw the parts yourself.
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
    /** Shown in the empty editor, and given to screen readers as `aria-placeholder`. Read when the editor starts. */
    placeholder: Schema.optionalKey(Schema.String),
    /** Words, for another language. See `RichTextEditorLabels`. */
    labels: Schema.optionalKey(Schema.Any),
    /**
     * More Tiptap extensions, after StarterKit (which holds every built-in
     * tool, links and undo included), such as `[CharacterCount.configure({ limit: 500 })]`.
     * Read when the editor starts: keep the array outside `view`, so it's the same one each time.
     */
    extensions: Schema.optionalKey(Schema.Array(Extension)),
    /** A name, unique on the page, to reach this editor from outside with `RichTextCommand`. */
    handle: Schema.optionalKey(Schema.String),
    /** Sends `Slash` when "/" is typed at the start of an empty paragraph, instead of typing it, so the parent can open a menu. Off by default. */
    slashMenu: Schema.optionalKey(Schema.Boolean),
    /** Which buttons the toolbar shows, in its order. All of them by default. */
    tools: Schema.optionalKey(Schema.Array(Tool)),
    /** Classes for the outer box. */
    class: Schema.optionalKey(Schema.String),
    /** Classes for the editable text, such as a taller `min-h-64`. */
    contentClass: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Null,
  message: RichTextEditorEvents,
  events: RichTextEditorEvents
}).make({
  init: () => null,
  // The editor's events, passed on as they come.
  update: ($, event) => $.emit(event),
  view: (h) => {
    const { class: className, contentClass, tools: shown, ...props } = h.props
    return RichText(h, {
      key: "editor",
      props,
      onEmit: (event) => event,
      view: (editor) =>
        RichTextEditorRoot(h, editor, { class: className }).children(
          shown?.length === 0 ? "" : RichTextToolbar(h, editor, { key: "toolbar", tools: shown }),
          RichTextLinkForm(h, editor),
          RichTextEditable(h, editor, { class: contentClass })
        )
    })
  }
})

/**
 * For tests, where Tiptap doesn't run: answer the editor's mount as the
 * browser would, such as
 * `p.mounted(RichTextEditorParts.AttachEditor, RichTextEditorParts.Message.Started({ id: "e" }))`.
 */
export const RichTextEditorParts = { Message, AttachEditor, Run, safeHref, atEmptyParagraph }
