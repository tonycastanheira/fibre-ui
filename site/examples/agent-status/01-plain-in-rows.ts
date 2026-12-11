import type { Html } from "effect/ui/html"
import { type AgentState, AgentStatus } from "#ui/agent-status"

export const meta = { title: "Plain, in rows", about: "`variant: \"plain\"` drops the wash, for a status at the end of a row." }

const jobs: ReadonlyArray<{ readonly name: string; readonly state: AgentState }> = [
  { name: "Import patient lists", state: "done" },
  { name: "Match discharge notes", state: "working" },
  { name: "Send summaries to wards", state: "waiting" },
  { name: "Archive last month", state: "failed" }
]

export default <Msg>(h: Html.H<Msg>) =>
  h.ul.attr("role", "list").class("m-0 grid w-full max-w-sm list-none divide-y rounded-lg border p-0 text-[13px]").children(
    ...jobs.map((job) =>
      h.li.class("flex items-center justify-between gap-3 px-3 py-2").children(
        h.span.children(job.name),
        AgentStatus(h, { state: job.state, variant: "plain" })
      )
    )
  )
