import { Run } from "fibre-ui"
import { ToolCall, toolCallLabels } from "../../ui/tool-call.ts"
import type { LabelFixture } from "./fixture.ts"

// The states' words come through `labels`; the two headings through
// `argumentsLabel` and `resultLabel`, whose English defaults are added here.
const english = { states: toolCallLabels, arguments: "Arguments", result: "Result" }

const states: ReadonlyArray<Run.ToolCallState> = ["calling", "running", "waiting", "done", "failed", "denied"]

export default {
  component: "tool-call",
  english,
  view: (h, labels: typeof english) =>
    h.div.children(
      ...states.map((state) =>
        ToolCall(h, {
          call: Run.ToolCall.make({ id: state, name: "buscar", state, args: "{\"q\":1}", result: "{\"ok\":1}" }),
          labels: labels.states,
          argumentsLabel: labels.arguments,
          resultLabel: labels.result,
          open: true
        })
      )
    )
} satisfies LabelFixture
