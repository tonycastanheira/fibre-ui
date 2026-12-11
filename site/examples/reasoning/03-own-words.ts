import type { Html } from "effect/ui/html"
import { Reasoning } from "#ui/reasoning"

export const meta = { title: "Your own words", about: "`thoughtLabel` and `thinkingLabel` replace the line, such as to say how long it took." }

export default <Msg>(h: Html.H<Msg>) =>
  Reasoning(h, {
    thoughtLabel: "Thought for 6 seconds",
    reasoning: {
      _tag: "Reasoning",
      id: "example-own-words",
      streaming: false,
      text: "Ward 7 is short on days and ward 2 on nights. Moving one day nurse from ward 3 covers ward 7 without leaving ward 3 short."
    }
  })
