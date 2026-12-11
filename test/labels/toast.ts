import type { ToastItem } from "effect/ui/kit"
import { ToastProvider } from "effect/ui/kit"
import { ToastClose, Toaster, toastLabels } from "../../ui/toast.ts"
import type { LabelFixture } from "./fixture.ts"

// The provider starts empty, so the close button is drawn on its own for a
// toast made here.
const toast: ToastItem = { id: "saved", title: "Guardado", type: "success", transitionStatus: undefined, limited: false }

export default {
  component: "toast",
  english: toastLabels,
  view: (h, labels) =>
    ToastProvider(h, {
      key: "fixture",
      view: (toastProvider) => h.div.children(Toaster(h, toastProvider, { labels }), ToastClose(h, toastProvider, toast, { labels }))
    })
} satisfies LabelFixture
