// The dev page for the components effectcn lacks: /components.html.
import "./app.css"
import { Effect, Layer, Schema } from "effect"
import { Command, UiSchema, type View } from "effect/ui"
import { BrowserHost, Html, HtmlCommand } from "effect/ui/html"
import { Theme } from "fibre-ui"
import { InlineEdit, inlineEditRefs } from "#ui/inline-edit"
import { ShortcutList } from "#ui/shortcut-list"
import { SortableList } from "#ui/sortable-list"
import { StatCard } from "#ui/stat-card"
import { TagInput } from "#ui/tag-input"

const style = document.createElement("style")
style.textContent = Theme.toCss({ theme: Theme.fibre, isDefault: true })
document.head.append(style)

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

const Row = Schema.Struct({ id: Schema.String, label: Schema.String })

const Page = Html.component({
  name: "Components",
  model: Schema.Struct({
    rows: Schema.Array(Row),
    tags: Schema.Array(Schema.String),
    draft: Schema.String,
    title: Schema.String,
    editing: Schema.Boolean,
    titleDraft: Schema.String
  }),
  message: Msg
}).make({
  init: () => ({
    rows: ["Theme builder", "Command palette", "Docs site", "First release", "Charts"].map((label, index) => ({ id: `r${index}`, label })),
    tags: ["effect", "design-system"],
    draft: "",
    title: "Fibre UI roadmap",
    editing: false,
    titleDraft: ""
  }),
  update: {
    Reordered: ($, { from, to }) => {
      const rows = [...$.model.rows]
      rows.splice(to, 0, ...rows.splice(from, 1))
      return { ...$.model, rows }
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
      !$.model.editing ? $.model : $.set({
        ...$.model,
        editing: false,
        title: $.model.titleDraft.trim() === "" ? $.model.title : $.model.titleDraft.trim()
      }).run(HtmlCommand.Focus.make({ ref: inlineEditRefs("title").trigger }).pipe(Command.asNoop)),
    Cancel: ($) =>
      $.set({ ...$.model, editing: false })
        .run(HtmlCommand.Focus.make({ ref: inlineEditRefs("title").trigger }).pipe(Command.asNoop))
  },
  view: (h, model) => {
    const section = (title: string, ...children: ReadonlyArray<View.Content<typeof Msg.Type>>) =>
      h.section.class("grid content-start gap-3 rounded-lg border bg-card p-5").children(
        h.h2.class("m-0 text-sm font-semibold").children(title),
        ...children
      )
    return h.div.class("mx-auto grid max-w-5xl gap-4 p-6 font-sans md:grid-cols-2").children(
      h.div.class("md:col-span-2").children(
        InlineEdit(h, {
          key: "title",
          label: "Title",
          value: model.title,
          editing: model.editing,
          draft: model.titleDraft,
          onEdit: Msg.Edit(),
          onDraft: (value) => Msg.TitleDrafted({ value }),
          onSave: Msg.Save(),
          onCancel: Msg.Cancel(),
          class: "text-2xl font-semibold"
        })
      ),
      h.div.class("grid grid-cols-3 gap-3 md:col-span-2").children(
        StatCard(h, { label: "Components", value: "16", change: "+5", trend: "up", period: "this week" }),
        StatCard(h, { label: "Open issues", value: "4", change: "-2", trend: "down", good: "down", period: "this week" }),
        StatCard(h, { label: "Bundle", value: "38 kB", change: "0", trend: "flat" })
      ),
      section("Priorities", SortableList(h, {
        key: "priorities",
        label: "Priorities",
        rows: model.rows,
        onReorder: ({ from, to }) => Msg.Reordered({ from, to })
      })),
      section(
        "Tags",
        TagInput(h, {
          label: "Tags",
          tags: model.tags,
          draft: model.draft,
          onDraft: (value) => Msg.Drafted({ value }),
          onAdd: (tag) => Msg.Added({ tag }),
          onRemove: (tag) => Msg.Removed({ tag })
        }),
        ShortcutList(h, {
          groups: [
            { title: "General", shortcuts: [{ action: "Search", keys: ["Mod", "K"] }, { action: "Shortcuts", keys: ["?"] }] },
            { title: "Chat", shortcuts: [{ action: "New line", keys: ["Shift", "Enter"] }, { action: "Stop", keys: ["Esc"] }] }
          ]
        })
      )
    )
  }
})

Effect.runFork(Layer.launch(BrowserHost.mount(Page, {}, document.getElementById("app")!)))
