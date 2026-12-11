import { Input, InputAction, InputAddon, InputGroup, InputIcon } from "../../ui/input.ts"
import type { LabelFixture } from "./fixture.ts"

// No text of its own: every word comes from the caller.
export default {
  component: "input",
  english: {},
  view: (h) =>
    InputGroup(h).children(
      InputIcon(h).children("⌕"),
      InputAddon(h).children("https://"),
      Input(h, { props: { value: "exemplo" } }).attr("aria-label", "Endereço"),
      InputAction(h).attr("aria-label", "Limpar").children("×")
    )
} satisfies LabelFixture
