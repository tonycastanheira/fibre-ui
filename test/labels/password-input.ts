import { PasswordInput, passwordInputLabels } from "../../ui/password-input.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "password-input",
  english: passwordInputLabels,
  view: (h, labels) =>
    PasswordInput(h, { value: "", onUpdate: () => noop, visible: false, onToggle: () => noop, id: "fixture", labels })
} satisfies LabelFixture
