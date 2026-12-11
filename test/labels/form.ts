import { Form } from "effect/ui/kit"
import { FormActions, FormRoot, FormStatus } from "../../ui/form.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// No text of its own: every word comes from the caller.
export default {
  component: "form",
  english: {},
  view: (h) =>
    Form(h, {
      onEmit: () => noop,
      view: (form) =>
        FormRoot(h, form).children(
          h.input.attr("aria-label", "Nome"),
          FormActions(h).children(h.button.attr("type", "submit").children("Guardar"), FormStatus(h).children("Guardado"))
        )
    })
} satisfies LabelFixture
