import { Alert, AlertActions, AlertClose, AlertDescription, AlertTitle } from "../../ui/alert.ts"
import type { LabelFixture } from "./fixture.ts"

// The alert's only text of its own is the close button's name, taken as `label`.
export default {
  component: "alert",
  english: { dismiss: "Dismiss" },
  view: (h, labels) =>
    Alert(h, { variant: "warning" }).children(
      AlertTitle(h).children("Aviso"),
      AlertDescription(h).children("O teste acaba amanhã."),
      AlertActions(h).children(h.button.children("Ver")),
      AlertClose(h, { label: labels.dismiss })
    )
} satisfies LabelFixture
