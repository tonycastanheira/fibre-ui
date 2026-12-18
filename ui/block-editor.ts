import { Effect, Queue, Schema, Stream } from "effect"
import { Command, Component, Mount, Subscription, UiSchema } from "effect/ui"
import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu, SortableList as KitSortableList, ToastProvider, Toolbar } from "effect/ui/kit"
import { Ellipsis, GripVertical, type IconNode, Plus } from "lucide"
import { cn } from "#lib/cn"
import { buttonVariants } from "#ui/button"
import { Empty, EmptyContent, EmptyHeader, EmptyMedia, EmptyTitle } from "#ui/empty"
import { Icon } from "#ui/icon"
import { MenuItem, MenuPopup, MenuPositioner, MenuSeparator, MenuTrigger } from "#ui/menu"
import { Shimmer } from "#ui/shimmer"
import { type SortableListLabels, sortableListLabels } from "#ui/sortable-list"
import { Toast, ToastClose, ToastContent, type ToastProviderParts, ToastText, ToastTitle, ToastViewport } from "#ui/toast"
import { ToolbarButton, ToolbarRoot } from "#ui/toolbar"

/** One block of a lesson, as the editor shows it. Its content is the app's, drawn by its type's `view`. */
export interface EditorBlock {
  /** Unique in the lesson. */
  readonly id: string
  /** A key of the editor's `types`, such as `"text"`, `"image"` or `"quiz"`. */
  readonly type: string
  /** A short name for the block, for its handle, its list item and what is announced, such as "Text: Welcome to…". */
  readonly label: string
  /** The AI is rewriting it: its content shows a shimmer and can't be edited, and its toolbar is disabled. */
  readonly generating?: boolean | undefined
}

/** A kind of block the app registers: what the add menu shows, and how to draw a block's content. */
export interface BlockType<Msg> {
  /** Shown in the add menu, in the app's language, such as "Text" or "Quiz question". */
  readonly name: string
  /** A Lucide icon, shown beside `name` in the add menu. */
  readonly icon: IconNode
  /** Draws a block's editable content by its id. The content sends its own messages; the app saves that block. */
  readonly view: (id: string) => View.Content<Msg>
}

/**
 * A change to the list of blocks, one per action: add a block of `type` at
 * `index`, delete one, or move one from `from` to `to` (splice it out at
 * `from` and back in at `to`). Never the whole list.
 */
export type BlockOperation =
  | { readonly op: "insert"; readonly type: string; readonly index: number }
  | { readonly op: "delete"; readonly id: string }
  | { readonly op: "move"; readonly id: string; readonly from: number; readonly to: number }

/** A per-block action, such as an AI rewrite, shown in the block's toolbar. */
export interface BlockAction {
  /** What `onAction` reports, such as `"shorten"`. */
  readonly id: string
  /** The button's name, such as "Shorten". Shown as a word when there's no `icon`. */
  readonly label: string
  /** A Lucide icon. With one, the button shows only the icon, named by `label`. */
  readonly icon?: IconNode | undefined
  /** The block types it applies to. Every type when left out. */
  readonly for?: ReadonlyArray<string> | undefined
}

/** Every piece of text the editor shows or says to a screen reader. Pass your own to translate them. */
export type BlockEditorLabels = {
  /** The button after the last block, which opens the add menu. */
  readonly add: string
  /** The name of the "+" button between a block and the next one. */
  readonly addAfter: (options: { readonly label: string }) => string
  /** The name of a block's toolbar. */
  readonly toolbar: (options: { readonly label: string }) => string
  /** The name of a block's "More" button, which opens Move up, Move down and Delete. */
  readonly more: (options: { readonly label: string }) => string
  /** The "More" menu's item that moves the block up one place. */
  readonly moveUp: string
  /** The "More" menu's item that moves the block down one place. */
  readonly moveDown: string
  /** The "More" menu's item that deletes the block. */
  readonly delete: string
  /** The toast shown after a delete. */
  readonly deleted: string
  /** The toast's button that asks the app to bring the block back. */
  readonly undo: string
  /** The toast's close button. */
  readonly close: string
  /** The name of the stack the toast shows in, from the editor's own `label`, so two editors on a page have different names. */
  readonly notices: (options: { readonly label: string }) => string
  /** What an empty lesson says. */
  readonly empty: string
  /** The button in an empty lesson, which opens the add menu. */
  readonly addFirst: string
  /** Shown over a block the AI is rewriting, and announced when it starts. */
  readonly generating: (options: { readonly label: string }) => string
  /** Announced after Alt+ArrowUp or Alt+ArrowDown moves a block. */
  readonly moved: (options: { readonly label: string; readonly position: number; readonly count: number }) => string
  /** The handles' names and what is said as a block is dragged, passed to the sortable list. */
  readonly reorder: Partial<SortableListLabels>
}

/** The English defaults. */
export const blockEditorLabels: BlockEditorLabels = {
  add: "Add block",
  addAfter: ({ label }) => `Add a block after ${label}`,
  toolbar: ({ label }) => `Tools for ${label}`,
  more: ({ label }) => `More for ${label}`,
  moveUp: "Move up",
  moveDown: "Move down",
  delete: "Delete",
  deleted: "Block deleted",
  undo: "Undo",
  close: "Close",
  notices: ({ label }) => `Changes to ${label}`,
  empty: "This lesson has no blocks yet",
  addFirst: "Add the first block",
  generating: ({ label }) => (label.endsWith("…") ? `Rewriting ${label}` : `Rewriting ${label}…`),
  moved: ({ count, label, position }) => `${label} moved to ${position} of ${count}.`,
  reorder: sortableListLabels
}

// The add menu's entries: one per registered type.
const TypeEntry = Schema.Struct({ value: Schema.String, name: Schema.String, icon: Schema.Any })

// "/" in a text block asks, through `BlockEditorAddMenu`, for the add menu
// after that block. The menus listening are here while they're drawn.
type SlashRequest = { readonly editor: string; readonly after: string }
const slashListeners = new Set<(request: SlashRequest) => void>()

const AddMessage = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Asked: {},
  Picked: { value: Schema.String }
})

const AddEvents = UiSchema.TaggedEnum({ Picked: { type: Schema.String } })

// The add menu: a "+" between blocks, a button after the last one, or the
// empty lesson's button. It keeps whether it is open, and opens on its own
// when "/" asks for it.
const AddMenu = Html.component({
  name: "BlockEditorAddMenu",
  props: Schema.Struct({
    editor: Schema.String,
    after: Schema.String,
    label: Schema.String,
    look: Schema.Literals(["between", "gutter", "end", "first"]),
    types: Schema.Array(TypeEntry)
  }),
  model: Schema.Struct({ open: Schema.Boolean, asked: Schema.Boolean }),
  message: AddMessage,
  events: AddEvents
}).make({
  init: () => ({ open: false, asked: false }),
  update: {
    Opened: (_, { open }) => ({ open, asked: false }),
    // Opened from "/": as from the keyboard, so the first type is highlighted.
    Asked: () => ({ open: true, asked: true }),
    Picked: ($, { value }) => $.set({ open: false, asked: false }).emit(AddEvents.Picked({ type: value }))
  },
  subscriptions: ({ props }) =>
    props.look === "first" ? [] : [
      Subscription.make("slash", [props.editor, props.after], ([editor, after]) =>
        Stream.callback<typeof AddMessage.Type>((queue) =>
          Effect.acquireRelease(
            Effect.sync(() => {
              const listen = (request: SlashRequest) => {
                if (request.editor === editor && request.after === after) Queue.offerUnsafe(queue, AddMessage.Asked())
              }
              slashListeners.add(listen)
              return listen
            }),
            (listen) => Effect.sync(() => slashListeners.delete(listen))
          )
        ))
    ],
  view: (h, model) => {
    const { look, types } = h.props
    return Menu(h, {
      key: "add",
      props: {
        open: model.open,
        align: look === "between" ? "center" : "start",
        items: types.map((type) => ({ value: type.value, label: type.name })),
        ...(model.asked ? { openMethod: "keyboard" as const } : {})
      },
      onEmit: {
        RequestedOpen: () => AddMessage.Opened({ open: true }),
        RequestedClose: () => AddMessage.Opened({ open: false }),
        Picked: ({ value }) => AddMessage.Picked({ value }),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.div.class(look === "between" ? "absolute inset-x-0 -bottom-3.5 z-10 mx-auto w-fit" : "contents").attr("data-block-add-menu", look).children(
          look === "gutter"
            ? MenuTrigger(h, menu, { variant: "ghost", size: "icon-sm", class: "size-7 text-muted-foreground hover:text-foreground" })
              .attrs({ "aria-label": h.props.label, "data-block-add": h.props.after })
              .children(Icon(h, { icon: Plus, class: "size-4" }))
            : look === "between"
            ? MenuTrigger(h, menu, {
              variant: "outline",
              size: "icon-sm",
              class:
                "size-6 rounded-full bg-background opacity-0 shadow-sm transition-opacity duration-(--duration-fast) motion-reduce:transition-none " +
                "group-hover/block:opacity-100 group-focus-within/block:opacity-100 focus-visible:opacity-100 " +
                "data-[popup-open]:opacity-100 [@media(hover:none)]:opacity-100"
            })
              .attrs({ "aria-label": h.props.label, "data-block-add": h.props.after })
              .children(Icon(h, { icon: Plus, class: "size-3.5" }))
            : MenuTrigger(h, menu, {
              variant: look === "first" ? "default" : "outline",
              size: "sm",
              class: look === "end" ? "justify-self-start" : undefined
            })
              .attr("data-block-add", h.props.after)
              .children(Icon(h, { icon: Plus }), h.props.label),
          MenuPositioner(h, menu).children(
            MenuPopup(h, menu).children(
              ...types.map((type) => MenuItem(h, menu, { value: type.value }).children(Icon(h, { icon: type.icon }), type.name))
            )
          )
        )
    })
  }
})

/**
 * Opens a block editor's add menu after a block, as typing "/" at the start
 * of an empty paragraph does. Give your text blocks' editors `slashMenu:
 * true`, and on their `Slash` event return
 * `$.set($.model).run(BlockEditorAddMenu.make({ editor: "lesson", after: blockId }))`,
 * where `editor` is the block editor's `key`. Nothing happens while that
 * editor isn't drawn, or is read-only.
 */
export const BlockEditorAddMenu = Command.make(
  "fibre/BlockEditorAddMenu",
  { args: { editor: Schema.String, after: Schema.String } },
  (request) =>
    Effect.sync(() => {
      slashListeners.forEach((listen) => listen(request))
    }).pipe(Effect.as(Component.noop))
)

const ControlsMessage = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Acted: { action: Schema.String },
  Picked: { value: Schema.String }
})

const ControlsEvents = UiSchema.TaggedEnum({
  Acted: { action: Schema.String },
  Moved: { by: Schema.Number },
  Deleted: {}
})

// How long the "Block deleted" toast offers Undo.
const undoFor = 8000

// A block's toolbar: its actions, then "More", a menu with Move up, Move down
// and Delete. A delete also posts the toast, to the provider round the editor.
const Controls = Html.component({
  name: "BlockEditorControls",
  props: Schema.Struct({
    label: Schema.String,
    more: Schema.String,
    moveUp: Schema.String,
    moveDown: Schema.String,
    delete: Schema.String,
    deleted: Schema.String,
    notice: Schema.String,
    first: Schema.Boolean,
    last: Schema.Boolean,
    busy: Schema.Boolean,
    actions: Schema.Array(Schema.Struct({ id: Schema.String, label: Schema.String, icon: Schema.optionalKey(Schema.Any) }))
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ControlsMessage,
  events: ControlsEvents
}).make({
  init: () => ({ open: false }),
  update: {
    Opened: (_, { open }) => ({ open }),
    Acted: ($, { action }) => $.emit(ControlsEvents.Acted({ action })),
    Picked: ($, { value }) =>
      value === "delete"
        ? $.send(ToastProvider, {
          _tag: "RequestedAdd",
          toast: { id: $.props.notice, title: $.props.deleted, timeout: undoFor }
        }).set({ open: false }).emit(ControlsEvents.Deleted())
        : $.set({ open: false }).emit(ControlsEvents.Moved({ by: value === "up" ? -1 : 1 }))
  },
  view: (h, model) => {
    const { actions, busy } = h.props
    const actionValue = (id: string) => `action-${id}`
    return Toolbar(h, {
      key: "toolbar",
      props: {
        items: [...actions.map((action) => ({ value: actionValue(action.id) })), { value: "more" }],
        disabled: busy
      },
      view: (toolbar) =>
        ToolbarRoot(h, toolbar, { label: h.props.label, class: "border-0 bg-transparent p-0" }).children(
          ...actions.map((action) => {
            const icon: IconNode | undefined = action.icon
            return ToolbarButton(h, toolbar, {
              value: actionValue(action.id),
              size: icon === undefined ? "text" : "icon",
              label: icon === undefined ? undefined : action.label
            })
              .on("click", ControlsMessage.Acted({ action: action.id }))
              .children(icon === undefined ? action.label : Icon(h, { icon }))
          }),
          Menu(h, {
            key: "more",
            props: {
              open: model.open,
              align: "end",
              disabled: busy,
              items: [
                { value: "up", label: h.props.moveUp, disabled: h.props.first },
                { value: "down", label: h.props.moveDown, disabled: h.props.last },
                { value: "delete", label: h.props.delete }
              ]
            },
            onEmit: {
              RequestedOpen: () => ControlsMessage.Opened({ open: true }),
              RequestedClose: () => ControlsMessage.Opened({ open: false }),
              Picked: ({ value }) => ControlsMessage.Picked({ value }),
              Highlighted: () => undefined,
              RequestedQuery: () => undefined,
              Settled: () => undefined
            },
            view: (menu) =>
              h.div.class("contents").children(
                ToolbarButton(h, toolbar, {
                  value: "more",
                  label: h.props.more,
                  element: menu.trigger({ element: h.button.attr("type", "button"), disabled: toolbar.isDisabled("more") })
                }).children(Icon(h, { icon: Ellipsis })),
                MenuPositioner(h, menu).children(
                  MenuPopup(h, menu).children(
                    MenuItem(h, menu, { value: "up" }).children(h.props.moveUp),
                    MenuItem(h, menu, { value: "down" }).children(h.props.moveDown),
                    MenuSeparator(h, menu),
                    MenuItem(h, menu, { value: "delete", variant: "destructive" }).children(h.props.delete)
                  )
                )
              )
          })
        )
    })
  }
})

// Keeps the keyboard's place when a block moves or goes. A block moved with
// Alt+Arrow can lose focus as the page puts it in its new place: it gets it
// back, and its new place is said. When the focused block is deleted, focus
// goes to the block that took its place, or the one before. When the empty
// lesson's add button goes because a block was added, or Undo brings back
// the last block, focus goes to the block.
const KeepPlace = Mount.makeStream(
  "fibre/BlockEditorKeepPlace",
  { args: { moved: Schema.Any } },
  (node: HTMLElement, initial, changes) =>
    Stream.callback<never>(() =>
      Effect.gen(function*() {
        let moved: BlockEditorLabels["moved"] = initial.moved
        const page = node.ownerDocument
        const blocks = () => [...node.querySelectorAll<HTMLElement>("[data-block]")]
        const later = (run: () => void) => requestAnimationFrame(() => requestAnimationFrame(run))
        const keydown = (event: KeyboardEvent) => {
          if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return
          const target = event.target instanceof Element ? event.target : null
          const block = target?.closest<HTMLElement>("[data-block]") ?? null
          if (target === null || block === null || !node.contains(block)) return
          // Effect UI hands a key only to the innermost element that listens
          // for keys, so the toolbar's buttons, "More", the + button and a
          // block's editable text, which answer keys of their own, keep
          // Alt+Arrow from the block. It is handed to the block instead,
          // which moves itself; an open menu keeps its keys.
          const control = target.closest("[role=toolbar], [data-block-add-menu], [contenteditable=true]") !== null &&
            target.closest("[role=menu]") === null
          if (control && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
            const view = page.defaultView
            if (view === null) return
            event.stopPropagation()
            event.preventDefault()
            block.dispatchEvent(new view.KeyboardEvent("keydown", { key: event.key, code: event.code, altKey: true, bubbles: true, cancelable: true }))
            return
          }
          const active = document.activeElement
          const before = blocks().indexOf(block)
          later(() => {
            const position = blocks().indexOf(block)
            if (position === before || position === -1) return
            if (active instanceof HTMLElement && active.isConnected && document.activeElement !== active) active.focus()
            const status = node.querySelector<HTMLElement>("[data-block-moved]")
            if (status !== null) {
              status.textContent = moved({ label: block.getAttribute("aria-label") ?? "", position: position + 1, count: blocks().length })
            }
          })
        }
        // Where the last focused block was, for Undo to bring focus back to.
        let place = 0
        const focusout = (event: FocusEvent) => {
          if (event.relatedTarget !== null || !(event.target instanceof Element)) return
          const block = event.target.closest<HTMLElement>("[data-block]")
          // Undo closes its toast, which gives focus back to where it was: if
          // that was the empty lesson's add button, it is gone.
          const undo = event.target.closest<HTMLElement>("[data-block-undo]")
          const left = block ?? event.target.closest<HTMLElement>("[data-block-add-menu=first]") ?? undo
          if (left === null) return
          if (block !== null) place = blocks().indexOf(block)
          const index = block === null ? place : blocks().indexOf(block)
          later(() => {
            if ((left !== undo && left.isConnected) || !node.isConnected) return
            const focused = document.activeElement
            if (focused !== null && focused !== document.body) return
            const rest = blocks()
            const next = rest[Math.min(index, rest.length - 1)] ?? node.querySelector<HTMLElement>("[data-block-add]")
            next?.focus()
          })
        }
        // Keys are heard on the document, on the way down, before Effect UI
        // hands them to the block, whose move redraws the page at once: so the
        // place the block started from is read first.
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            page.addEventListener("keydown", keydown, { capture: true })
            node.addEventListener("focusout", focusout)
          }),
          () =>
            Effect.sync(() => {
              page.removeEventListener("keydown", keydown, { capture: true })
              node.removeEventListener("focusout", focusout)
            })
        )
        yield* changes.pipe(
          Stream.runForEach((args) =>
            Effect.sync(() => {
              moved = args.moved
            })
          ),
          Effect.forkScoped
        )
      })
    )
)

/** The editor's moving parts, for tests: the mount that keeps focus in place. */
export const BlockEditorParts = { KeepPlace }

// In a narrow editor the handle and the toolbar share the top line and the
// content takes the full width under them, so it isn't squeezed between them.
const rowClass =
  "group/block relative flex items-start gap-2 rounded-md border bg-card p-2 outline-none @max-md/blocks:flex-wrap " +
  "data-[dragging]:z-10 data-[dragging]:shadow-lg data-[dragging]:[translate:var(--sortable-drag-x)_var(--sortable-drag-y)] " +
  "data-[moving]:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring " +
  // The landing line, just outside the block it lands next to.
  "before:pointer-events-none before:absolute before:inset-x-1 before:hidden before:h-0.5 before:rounded-full before:bg-ring " +
  "data-[drop-position=before]:before:block data-[drop-position=before]:before:-top-2 " +
  "data-[drop-position=after]:before:block data-[drop-position=after]:before:-bottom-2"

// The document look: no box, the margin holding the "+" and the handle, and
// the landing line as in the boxed look.
const documentRowClass =
  "group/block relative flex items-start gap-2 rounded-md outline-none " +
  "data-[dragging]:z-10 data-[dragging]:bg-background data-[dragging]:shadow-lg data-[dragging]:[translate:var(--sortable-drag-x)_var(--sortable-drag-y)] " +
  "data-[moving]:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring " +
  "before:pointer-events-none before:absolute before:inset-x-1 before:hidden before:h-0.5 before:rounded-full before:bg-ring " +
  "data-[drop-position=before]:before:block data-[drop-position=before]:before:-top-1 " +
  "data-[drop-position=after]:before:block data-[drop-position=after]:before:-bottom-1"

const gutterClass =
  "absolute end-full top-0.5 me-1 flex items-center opacity-0 transition-opacity duration-(--duration-fast) motion-reduce:transition-none " +
  "group-hover/block:opacity-100 group-focus-within/block:opacity-100 has-[[data-popup-open]]:opacity-100 has-[[aria-pressed=true]]:opacity-100 " +
  "[@media(hover:none)]:opacity-100"

const handleClass =
  "grid size-7 shrink-0 cursor-grab place-items-center rounded-sm text-muted-foreground hover:bg-accent " +
  "hover:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground data-[disabled]:cursor-not-allowed"

/**
 * A lesson's blocks in order, for an admin to add, edit, reorder and delete,
 * and to run AI actions on one at a time. The editor doesn't know the block
 * types: the app registers them in `types`, each drawing its own content.
 * The editor draws everything around it: a drag handle, a toolbar with the
 * `actions` that apply and "More" (Move up, Move down, Delete), the "+"
 * buttons that add a block, and the shimmer while a block is `generating`.
 *
 * It keeps no blocks of its own. Every structural change comes out as one
 * `BlockOperation` through `onOperation`: apply it and save that block.
 * Changes inside a block are the block's own messages. After a delete it
 * shows "Block deleted" with Undo for eight seconds, which sends `onUndo`.
 */
export const BlockEditor = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the editor keeps its menus and a move in progress under it, and `BlockEditorAddMenu` names it. */
    readonly key: string
    /** The list's name, such as the lesson's title. */
    readonly label: string
    /** The blocks in their order now. */
    readonly blocks: ReadonlyArray<EditorBlock>
    /** The block types, by the key a block's `type` names. The add menu lists them in this order. */
    readonly types: Readonly<Record<string, BlockType<Msg>>>
    /** The message to send with each structural change: one insert, delete or move. */
    readonly onOperation: (operation: BlockOperation) => Msg
    /** Per-block actions, such as AI rewrites, in each block's toolbar. */
    readonly actions?: ReadonlyArray<BlockAction> | undefined
    /** The message to send when an action is pressed, with the block's id and the action's. */
    readonly onAction?: ((blockId: string, actionId: string) => Msg) | undefined
    /** The message to send when Undo is pressed after a delete. Without it, the toast has no Undo. */
    readonly onUndo?: (() => Msg) | undefined
    /** Shows the blocks only: no handles, toolbars or "+" buttons. */
    readonly readOnly?: boolean | undefined
    /**
     * `"boxed"` (the default) draws each block in its own bordered card, with
     * a "+" between blocks. `"document"` draws the blocks as one page: no
     * borders, and the "+" and the drag handle in the margin to the left of
     * the block, shown on hover and focus. Leave room on the left for them.
     */
    readonly look?: "boxed" | "document" | undefined
    /** Your own wording, such as a translation. See `BlockEditorLabels`. */
    readonly labels?: Partial<BlockEditorLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels = { ...blockEditorLabels, ...options.labels }
  const reorder = { ...sortableListLabels, ...options.labels?.reorder }
  const { blocks, key } = options
  const readOnly = options.readOnly === true
  const documentLook = options.look === "document"
  const types = Object.entries(options.types).map(([value, type]) => ({ value, name: type.name, icon: type.icon }))
  const notice = `${key}-deleted`

  const content = (block: EditorBlock): View.Content<Msg> => {
    const type = options.types[block.type]
    const generating = block.generating === true
    return h.div.class("relative min-w-0 flex-1 @max-md/blocks:order-last @max-md/blocks:basis-full").children(
      h.div
        .class(cn("min-w-0", generating && "opacity-40"))
        .attr("inert", generating ? "" : undefined)
        .children(type === undefined ? "" : type.view(block.id)),
      generating
        ? h.div
          .class("absolute inset-0 grid place-items-center rounded-sm bg-background/60")
          .attrs({ "aria-hidden": "true", "data-generating": "" })
          .children(Shimmer(h, { text: labels.generating({ label: block.label }), class: "text-[13px] font-medium" }))
        : ""
    )
  }

  const addMenu = (options_: { readonly after: string; readonly index: number; readonly label: string; readonly look: "between" | "gutter" | "end" | "first" }) =>
    AddMenu(h, {
      // The button after the last block keeps its key as blocks come and go, so it keeps focus.
      key: options_.look === "end" ? `${key}-add-end` : `${key}-add-${options_.look}-${options_.after}`,
      props: { editor: key, after: options_.after, label: options_.label, look: options_.look, types },
      onEmit: { Picked: ({ type }) => options.onOperation({ op: "insert", type, index: options_.index }) }
    })

  const announcements = h.div
    .class("sr-only")
    .attrs({ role: "status", "aria-live": "polite" })
    .children(blocks.filter((block) => block.generating === true).map((block) => labels.generating({ label: block.label })).join(" "))

  const shell = <R>(children: ReadonlyArray<View.Content<Msg, R>>) =>
    h.section.class(cn("@container/blocks grid w-full gap-3", options.class)).attr("data-block-editor", key).onMount(KeepPlace({ moved: labels.moved })).children(
      ...children,
      announcements,
      // Written by the mount after an Alt+Arrow move: the page doesn't redraw it.
      h.div.class("sr-only").attrs({ role: "status", "aria-live": "polite", "data-block-moved": "" })
    )

  // The toast stack is drawn whatever the editor shows, so deleting the last
  // block, which empties the lesson, still offers Undo.
  const withNotices = <R>(body: (toasts: ToastProviderParts) => ReadonlyArray<View.Content<Msg, R>>) =>
    ToastProvider(h, {
      key: `${key}-notices`,
      props: { timeout: undoFor },
      view: (toasts) => shell([...body(toasts), notices(toasts)])
    })

  const notices = (toasts: ToastProviderParts) =>
    ToastViewport(h, toasts, { position: "bottom-center", label: labels.notices({ label: options.label }) }).children(
      ...toasts.toasts.map((toast) =>
        Toast(h, toasts, toast).children(
          ToastContent(h, toasts, toast).children(ToastText(h).children(ToastTitle(h, toasts, toast))),
          options.onUndo === undefined
            ? ""
            : toasts.close({
              element: h.button.class(buttonVariants({ variant: "outline", size: "sm", class: "h-7 shrink-0 px-2.5 text-xs" })),
              toast
            })
              .attr("data-block-undo", "")
              .on("click", options.onUndo())
              .children(labels.undo),
          ToastClose(h, toasts, toast, { labels: { close: labels.close } })
        )
      )
    )

  if (blocks.length === 0) {
    return withNotices(() => [
      Empty(h, { variant: "outline", size: "sm" }).children(
        EmptyHeader(h).children(
          EmptyMedia(h, { variant: "icon" }).children(Icon(h, { icon: Plus })),
          EmptyTitle(h).children(labels.empty)
        ),
        readOnly ? "" : EmptyContent(h).children(addMenu({ after: "", index: 0, label: labels.addFirst, look: "first" }))
      )
    ])
  }

  if (readOnly) {
    return withNotices(() => [
      h.ul.class(cn("m-0 grid list-none p-0", documentLook ? "gap-1" : "gap-3")).attrs({ role: "list", "aria-label": options.label }).children(
        ...blocks.map((block) =>
          h.li
            .key(block.id)
            .class(documentLook ? "" : "rounded-md border bg-card p-2")
            .attrs({ "aria-label": block.label, "aria-busy": block.generating === true ? "true" : undefined, "data-block": block.id })
            .children(content(block))
        )
      )
    ])
  }

  const count = blocks.length
  const move = (options_: { readonly block: EditorBlock; readonly from: number; readonly to: number }) =>
    options.onOperation({ op: "move", id: options_.block.id, from: options_.from, to: options_.to })

  return withNotices(() => [
    KitSortableList(h, {
      key,
      props: { items: blocks.map((block) => block.id) },
      onEmit: ({ from, to }) => {
        const block = blocks[from]
        return block === undefined ? undefined : move({ block, from, to })
      },
      view: (sortable) => {
        const said = sortable.announcement
        const sentence = said === undefined ? "" : (() => {
          const details = { label: blocks.find((block) => block.id === said.id)?.label ?? said.id, position: said.position, count: said.count }
          return said._tag === "PickedUp"
            ? reorder.pickedUp(details)
            : said._tag === "Moved"
            ? reorder.moved(details)
            : said._tag === "Dropped"
            ? reorder.dropped(details)
            : reorder.cancelled(details)
        })()
        return h.div.class("grid gap-3").children(
          sortable.list(h.ul)
            .class(cn("m-0 grid list-none p-0", documentLook ? "gap-1" : "gap-3"))
            .attrs({ role: "list", "aria-label": options.label })
            .children(
              ...blocks.map((block, index) => {
                const generating = block.generating === true
                const handle = (block: EditorBlock) =>
                  sortable.handle({ element: h.button, id: block.id })
                    .class(handleClass)
                    .attr("aria-label", reorder.handle({ label: block.label }))
                    .children(Icon(h, { icon: GripVertical, class: "size-4" }))
                const actions = (options.onAction === undefined ? [] : options.actions ?? []).filter((action) =>
                  action.for === undefined || action.for.includes(block.type)
                )
                return sortable.item({ element: h.li, id: block.id })
                  .class(documentLook ? documentRowClass : rowClass)
                  .attrs({
                    "aria-label": block.label,
                    "aria-busy": generating ? "true" : undefined,
                    "data-block": block.id,
                    // Focus comes here when the block before it is deleted.
                    tabindex: "-1"
                  })
                  .on(
                    "keydown",
                    ({ alt, ctrl, key: pressed, meta, shift }) => {
                      if (!alt || ctrl || meta || shift || generating) return undefined
                      const to = pressed === "ArrowUp" ? index - 1 : pressed === "ArrowDown" ? index + 1 : -1
                      return to < 0 || to >= count ? undefined : move({ block, from: index, to })
                    },
                    { preventDefault: true }
                  )
                  .children(
                    documentLook
                      ? h.div.class(gutterClass).attr("data-block-gutter", "").children(
                        addMenu({ after: block.id, index: index + 1, label: labels.addAfter({ label: block.label }), look: "gutter" }),
                        handle(block)
                      )
                      : handle(block),
                    content(block),
                    h.div
                      .class(
                        "shrink-0 opacity-0 transition-opacity duration-(--duration-fast) motion-reduce:transition-none @max-md/blocks:ms-auto " +
                          "group-hover/block:opacity-100 group-focus-within/block:opacity-100 has-[[data-popup-open]]:opacity-100 " +
                          "[@media(hover:none)]:opacity-100"
                      )
                      .children(
                        Controls(h, {
                          key: `${key}-controls-${block.id}`,
                          props: {
                            label: labels.toolbar({ label: block.label }),
                            more: labels.more({ label: block.label }),
                            moveUp: labels.moveUp,
                            moveDown: labels.moveDown,
                            delete: labels.delete,
                            deleted: labels.deleted,
                            notice,
                            first: index === 0,
                            last: index === count - 1,
                            busy: generating,
                            actions: actions.map((action) => ({
                              id: action.id,
                              label: action.label,
                              ...(action.icon === undefined ? {} : { icon: action.icon })
                            }))
                          },
                          onEmit: {
                            Acted: ({ action }) => options.onAction?.(block.id, action),
                            Moved: ({ by }) => move({ block, from: index, to: index + by }),
                            Deleted: () => options.onOperation({ op: "delete", id: block.id })
                          }
                        })
                      ),
                    documentLook || index === count - 1
                      ? ""
                      : addMenu({ after: block.id, index: index + 1, label: labels.addAfter({ label: block.label }), look: "between" })
                  )
              })
            ),
          sortable.status(h.div.class("sr-only")).children(sentence)
        )
      }
    }),
    addMenu({ after: documentLook ? "" : blocks[count - 1]?.id ?? "", index: count, label: labels.add, look: "end" })
  ])
}
