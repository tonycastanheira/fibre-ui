import { Image, Type } from "lucide"
import { BlockEditor, blockEditorLabels } from "../../ui/block-editor.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// A lesson with a generating block, so the shimmer shows, and an empty one.
// The menus' and the toast's words show only once opened, and are drawn by
// the same labels.
export default {
  component: "block-editor",
  english: blockEditorLabels,
  view: (h, labels) => {
    const types = {
      text: { name: "Texto", icon: Type, view: (id: string) => h.p.children(`Parágrafo ${id}`) },
      image: { name: "Imagem", icon: Image, view: (id: string) => h.p.children(`Figura ${id}`) }
    }
    return h.div.children(
      BlockEditor(h, {
        key: "fixture",
        label: "Higiene",
        blocks: [
          { id: "a", type: "text", label: "Boas-vindas" },
          { id: "b", type: "image", label: "Mapa", generating: true }
        ],
        types,
        actions: [{ id: "shorten", label: "Encurtar" }],
        onAction: () => noop,
        onOperation: () => noop,
        onUndo: () => noop,
        labels
      }),
      BlockEditor(h, { key: "fixture-empty", label: "Vazio", blocks: [], types, onOperation: () => noop, labels })
    )
  }
} satisfies LabelFixture
