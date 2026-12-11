import type { Html } from "effect/ui/html"
import { Reasoning } from "#ui/reasoning"

export const meta = { title: "While it thinks", about: "`streaming: true` turns the icon and says Thinking; the text so far opens under it." }

export default <Msg>(h: Html.H<Msg>) =>
  Reasoning(h, {
    reasoning: {
      _tag: "Reasoning",
      id: "example-thinking",
      streaming: true,
      text: "The question is about weekend cover. I should read Saturday's and Sunday's rotas first, then"
    }
  })
