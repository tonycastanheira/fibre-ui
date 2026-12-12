import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu } from "effect/ui/kit"
import { Heading2, List, ListOrdered, type IconNode, TextQuote } from "lucide"
import { Icon } from "#ui/icon"
import { MenuChevron, MenuItem, MenuPopup, MenuPositioner, MenuTrigger } from "#ui/menu"
import { type RichTextChain, RichTextCommand, RichTextEditor } from "#ui/rich-text-editor"

export const meta = {
  title: "A \"/\" menu for blocks",
  about:
    "With `slashMenu`, \"/\" at the start of an empty paragraph sends `Slash` instead of being typed. Here it opens a menu of blocks; picking one turns the paragraph into it with `RichTextCommand`, and Escape goes back to the text. The Insert button opens the same menu."
}

// Each block the menu offers, and the Tiptap chain that makes it.
const blocks: ReadonlyArray<{ readonly value: string; readonly label: string; readonly icon: IconNode; readonly run: RichTextChain }> = [
  { value: "heading", label: "Heading", icon: Heading2, run: (chain) => chain.setHeading({ level: 2 }) },
  { value: "bullets", label: "Bulleted list", icon: List, run: (chain) => chain.toggleBulletList() },
  { value: "numbers", label: "Numbered list", icon: ListOrdered, run: (chain) => chain.toggleOrderedList() },
  { value: "quote", label: "Quote", icon: TextQuote, run: (chain) => chain.toggleBlockquote() }
]

// The handle that lets the menu reach this editor.
const editor = "slash-menu-notes"

const Message = UiSchema.TaggedEnum({
  Slashed: {},
  Opened: { open: Schema.Boolean, escaped: Schema.Boolean },
  Picked: { value: Schema.String }
})

const Demo = Html.component({
  name: "ExampleRichTextSlashMenu",
  // `fromSlash`: opened by "/", so it opens as from the keyboard, with the first block highlighted.
  model: Schema.Struct({ open: Schema.Boolean, fromSlash: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false, fromSlash: false }),
  update: {
    Slashed: () => ({ open: true, fromSlash: true }),
    Opened: ($, { escaped, open }) =>
      open
        ? { open: true, fromSlash: false }
        : escaped
        // Escape: the caret goes back where it was.
        ? $.set({ open: false, fromSlash: false }).run(RichTextCommand.make({ editor, run: (chain) => chain.focus() }))
        : { open: false, fromSlash: false },
    Picked: ($, { value }) => {
      const block = blocks.find((each) => each.value === value)
      return block === undefined
        ? $.model
        : $.set({ open: false, fromSlash: false }).run(RichTextCommand.make({ editor, run: (chain) => block.run(chain.focus()) }))
    }
  },
  view: (h, model) =>
    h.div.class("grid w-full gap-2").children(
      RichTextEditor(h, {
        key: "slash-notes",
        props: {
          label: "Shift notes",
          placeholder: "Type / for a heading, a list or a quote…",
          handle: editor,
          slashMenu: true,
          class: "w-full",
          contentClass: "min-h-24"
        },
        onEmit: (event) => (event._tag === "Slash" ? Message.Slashed() : undefined)
      }),
      Menu(h, {
        key: "slash-blocks",
        props: {
          open: model.open,
          align: "start",
          // A pick or Escape puts focus back in the text, by the command, not on the Insert button.
          finalFocus: false,
          items: blocks.map((block) => ({ value: block.value, label: block.label })),
          ...(model.fromSlash ? { openMethod: "keyboard" as const } : {})
        },
        onEmit: {
          RequestedOpen: () => Message.Opened({ open: true, escaped: false }),
          RequestedClose: ({ reason }) => Message.Opened({ open: false, escaped: reason === "escape-key" }),
          Picked: ({ value }) => Message.Picked({ value }),
          Highlighted: () => undefined,
          RequestedQuery: () => undefined,
          Settled: () => undefined
        },
        view: (menu) =>
          h.div.children(
            MenuTrigger(h, menu, { size: "sm" }).children("Insert", MenuChevron(h)),
            MenuPositioner(h, menu).children(
              MenuPopup(h, menu).children(
                ...blocks.map((block) => MenuItem(h, menu, { value: block.value }).children(Icon(h, { icon: block.icon }), block.label))
              )
            )
          )
      })
    )
})

export default <Msg>(h: Html.H<Msg>) => Demo(h, { key: "rich-text-slash-menu" })
