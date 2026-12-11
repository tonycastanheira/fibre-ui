# Research: Tiptap as Fibre's rich-text editor

Status: research, nothing built. Question: what is the Tiptap Editor
(tiptap.dev/product/editor), and could it back a rich-text editor component
in Fibre UI?

## Short answer

Yes, for the open-source part. Use these packages:
- `@tiptap/core`
- `@tiptap/pm`
- `@tiptap/starter-kit`
- `@tiptap/markdown` if Markdown is wanted

All four are MIT and on the public npm registry, at 3.35.2.

Tiptap has no UI of its own and runs in plain JavaScript. The Effect UI kit
already has the hook to attach it: `Mount.makeStream`. The kit's own example
for `Mount.makeStream` is a third-party editor attached to a node, and Fibre's
`ui/pdf-viewer.ts` wraps pdf.js the same way. Fibre would draw the toolbar,
menus and states itself, with its own components.

Leave out these parts, because they need a paid plan or are React-only:
- **Paid Pro extensions:** comments, history, AI, DOCX import and export, and
  hosted collaboration. They need a paid plan and a private npm registry. A
  public shadcn registry item can't depend on them.
- **Tiptap's own UI Components and templates:** they're React only. Most are
  MIT, but some templates are paid.

## What it is

| | |
| --- | --- |
| What | A rich-text editor framework on ProseMirror. Tiptap calls it headless: it ships no toolbar or menus. |
| Version | 3.35.2 on npm (v3). The repository already has a codemod for a v4 migration. |
| Licence | MIT for the editor and the open-source extensions. |
| Frameworks | React, Vue and Svelte bindings. Plain JavaScript is supported on its own, with a bundler or a CDN. |
| Repository | github.com/ueberdosis/tiptap: about 39k stars, 780 open issues when read. |
| Collaboration | Based on Yjs. `@tiptap/extension-collaboration` is MIT, and so is the Hocuspocus server, now at version 4. Tiptap Cloud hosting is paid. |

### Plain JavaScript use

```ts
import { Editor } from "@tiptap/core"
import StarterKit from "@tiptap/starter-kit"

const editor = new Editor({
  element,                       // the node it takes over
  extensions: [StarterKit],
  content: "<p>Hello</p>",       // HTML or JSON; Markdown with @tiptap/markdown and contentType: "markdown"
  editorProps: { attributes: { class: "…" } }  // attributes on the editable element
})
editor.on("update", () => editor.getJSON())     // also getHTML(), getText()
editor.on("selectionUpdate", () => editor.isActive("bold"))
editor.chain().focus().toggleBold().run()       // commands; editor.can()… to disable a button
editor.setEditable(false)
editor.destroy()
```

Other settings that matter here:
- `textDirection` (`ltr`, `rtl` or `auto`)
- `autofocus`
- `injectCSS` and `injectNonce`, for content security policy
- `coreExtensionOptions.tabindex`
- `enableInputRules`, which turns Markdown-style typing such as `## ` on or off

### StarterKit (v3)

- **Nodes:** document, paragraph, text, heading, blockquote, bullet list,
  ordered list, list item, code block, horizontal rule, hard break.
- **Marks:** bold, italic, strike, code, underline and link. Underline and
  link are new in v3.
- **Behaviour:** undo and redo, drop cursor, gap cursor, list keys and a
  trailing node.
- **Separate packages:** table, image, task list, highlight, placeholder and
  character count. Each is a free, separate install.

Each part can be configured or turned off:
`StarterKit.configure({ heading: { levels: [2, 3] }, link: false })`.

### Writing extensions

`Extension.create`, `Node.create` and `Mark.create` each take a name and
hooks. These hooks matter for Fibre:
- **Behaviour:** `addCommands`, `addKeyboardShortcuts`, `addInputRules`,
  `addPasteRules` and `addProseMirrorPlugins`.
- **Rendering:** `parseHTML` and `renderHTML`.
- **State:** `addAttributes`, `addOptions` and `addStorage`.

Commands are typed by extending the `Commands` interface in `@tiptap/core`.
Typed commands would let a Fibre toolbar stay fully typed.

## Free and paid

| | Licence or price |
| --- | --- |
| Editor, StarterKit, 100+ extensions, Markdown (beta), Yjs collaboration extension | MIT, public npm |
| Hocuspocus (collaboration server) | Open source |
| UI Components and the Simple Editor template (React) | MIT, installed with a shadcn-style CLI (`@tiptap/cli add …`) |
| Notion-like template, Comments template (React) | Paid |
| Pro extensions (`@tiptap-pro/*`: comments, snapshots, AI, conversion and more) | Paid plan plus a private registry, `registry.tiptap.dev`, with a personal token |
| Plans | Start $59 a month ($49 a month annually), Team $179 ($149), Business $1,199 ($999), Enterprise custom. Extra developers $49 ($39). Add-ons such as the AI Toolkit and tracked changes are priced by sales. |

The paid plans add real-time collaboration in Tiptap Cloud, comments, history,
inline AI, import and export (DOCX, PDF, ODT, EPUB, Markdown), hosting in the
US or EU, and webhook and REST APIs. SOC 2 Type II is Enterprise only.

## How it would fit Fibre

- **Mount:** a `Mount.makeStream` creates the `Editor` on an empty element,
  which the view must never give children. It streams `update` and
  `selectionUpdate` back as messages: the content as JSON, and the active
  marks. Its finalizer calls `editor.destroy()`. When the mount's arguments
  change, the mount calls `setContent` or `setEditable` instead of building a
  new editor.
- **Lazy loading:** like pdf.js, Tiptap loads with a dynamic `import()`
  inside the mount, so it never runs on the server or in the test host. Tests
  drive it with `HtmlScene.mounted(...)`, as the PDF viewer's tests do.
- **Controlled or not:** the model holds the last JSON and the active marks.
  Content doesn't flow back into the editor on each keystroke, because that
  would fight the cursor. Only an explicit "set content" message does.
- **Toolbar:** Fibre's `Toolbar` with `Toggle`s, which already rove focus
  with the arrow keys. Each toggle shows `aria-pressed` from `isActive`, is
  disabled from `can()`, and keeps its Lucide icon (Bold, Italic, List,
  Heading2…). A link popover uses Fibre's `Popover` and `Input`.
- **Bubble and floating menus:** Tiptap's menu extensions position elements
  themselves. Fibre has its own positioning, so it would place them from the
  selection's coordinates rather than use those extensions.
- **Registry:** the item depends on `@tiptap/core`, `@tiptap/pm` and
  `@tiptap/starter-kit`. `scripts/registry.mjs` would need those added to its
  list of known packages, as it has for `lucide`.

## Accessibility: Fibre's to provide

Tiptap's docs say nothing about accessibility; `/docs/editor/accessibility`
returns 404. ProseMirror gives a `contenteditable` region, and Fibre would add
the rest:
- **Name:** `role="textbox"`, `aria-multiline="true"`, and `aria-label` or
  `aria-labelledby` from a `Field`, all set through
  `editorProps.attributes`. `aria-describedby` and `aria-invalid` come from
  the field.
- **Toolbar:** a named toolbar with `aria-controls` pointing to the editor.
  Pressed states come from the selection.
- **Keyboard:** Tiptap binds Tab to list indentation by default. Fibre must
  keep a way out of the editor, for example Escape then Tab, and document it.
  This is WCAG 2.1.2, no keyboard trap.
- **Announcements:** formatting changes made with shortcuts have no visible
  focus change, so a polite live region says them ("Bold on").
- **Text input:** right-to-left text (`textDirection`), and IME and phone
  keyboards. ProseMirror handles composition, but none of this is documented
  by Tiptap and all of it needs testing.

## Not checked

- **Bundle size:** not measured. ProseMirror plus StarterKit is the main cost;
  measure it with the site build before deciding.
- **Markdown limits:** `@tiptap/markdown` is marked beta. Its documented
  limits are no comments, and one node per table cell.
- **Node views:** the vanilla JavaScript node-view API, for custom blocks
  drawn by Effect UI, wasn't read.
- **Screen readers:** how screen readers handle ProseMirror in practice;
  Tiptap publishes nothing on it.

## Sources

- **Tiptap's site:**
  - tiptap.dev/product/editor
  - tiptap.dev/pricing
  - tiptap.dev/product/ui-components
- **Docs:** pages under tiptap.dev/docs on installing with plain JavaScript,
  the overview, the editor API, StarterKit, custom extensions, node views,
  Markdown, Pro extensions and the UI Components overview.
- **Code:** github.com/ueberdosis/tiptap, and `npm view` for each package's
  version and licence.
- **Fibre:** `node_modules/effect/src/ui/Mount.ts` (the `Mount.makeStream`
  editor example) and `ui/pdf-viewer.ts`.
