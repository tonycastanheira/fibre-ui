import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Showing where an agent's run stands: working, waiting for the person, done or failed.",
    "Marking the state of one tool call or one step in a row or a card.",
    "A heading that says a run's state next to its title, with `variant: \"plain\"`."
  ],
  whenNotToUse: [
    { text: "A status that isn't an agent's, such as a server being online.", instead: "status-dot" },
    { text: "A category or count with no state behind it.", instead: "badge" },
    { text: "A run that failed or stopped and needs a retry button.", instead: "run-notice" },
    { text: "The list of steps in a plan, each with its own state.", instead: "plan" }
  ],
  usage: `
import { AgentStatus } from "#ui/agent-status"

// In the model: \`runState: Schema.Literals(["working", "waiting", "done", "failed"])\`.
AgentStatus(h, { state: model.runState, live: true })

// In a row, with your own words:
AgentStatus(h, { state: "waiting", label: "Needs approval", variant: "plain" })`,
  keyboard: [],
  accessibility: [
    "It takes no keyboard input and is not a Tab stop. A screen reader reads its word, such as \"Waiting for you\", as plain text.",
    "The icon is `aria-hidden`, and each state has its own shape: a turning arc, a pause, a tick and a cross. With the word, the state never rests on colour alone.",
    "`live: true` gives it `role=\"status\"`, so a screen reader says the new word each time the state changes. Use it on one status per page at most, such as the run's own, never on every row: many live regions talking at once are noise.",
    "A live region is only read if it is on the page before it changes. Render the status from the start of the run, rather than adding it when the state changes.",
    "`label` replaces the word. Keep it true to the state, since the icon and colour still say the state.",
    "It sets `data-state` to the state, for tests and styling."
  ],
  motion: "While `working`, the arc turns once a second. It turns only with `motion-safe`, so with `prefers-reduced-motion: reduce` it stays still. Nothing else moves.",
  responsive: "It never wraps and is as wide as its word. The pill is 24px tall. Keep `label` short on narrow screens; it is not a touch target.",
  aiNotes: [
    "`state` is required and must be one of `working`, `waiting`, `done` or `failed`. Map other states, such as a run's `cancelled`, to one of these yourself.",
    "Use `agentStateLabels` as the base when translating, and pass the translated word as `label`.",
    "Don't set `live: true` on statuses in a list or table.",
    "Don't wrap it in a button or make it clickable: it is a label, not a control.",
    "`AgentStateIcon` draws the icon alone, for places that already say the state in words."
  ],
  related: ["status-dot", "badge", "plan", "tool-call", "run-notice", "chat-announcer"]
} satisfies Doc
