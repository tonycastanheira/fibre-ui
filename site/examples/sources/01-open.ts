import type { Html } from "effect/ui/html"
import { Sources } from "#ui/sources"

export const meta = { title: "Open, with your own summary", about: "`open` shows the cards from the start; `label` writes the summary. Relative links open in the same tab." }

export default <Msg>(h: Html.H<Msg>) =>
  Sources(h, {
    open: true,
    label: (count) => `Based on ${count} policies`,
    sources: [
      { id: "leave", title: "Annual leave policy", url: "/policies/annual-leave", site: "Staff handbook", snippet: "Requests for December need four weeks' notice." },
      { id: "swap", title: "Swapping shifts", url: "/policies/shift-swaps", site: "Staff handbook", snippet: "Both nurses and the ward manager must agree to a swap." }
    ],
    class: "w-full max-w-2xl"
  })
