import type { Html } from "effect/ui/html"
import { Markdown } from "#ui/markdown"

export const meta = { title: "Tables and task lists", about: "GitHub-style tables scroll sideways in a named region; task lists show their ticks, read-only." }

const source = `Weekend cover, as of Friday:

| Ward | Saturday | Sunday |
| - | :-: | :-: |
| 2 | 1 short | Full |
| 7 | 2 short | 1 short |

- [x] Post the open shifts
- [ ] Ask the bank list
- [ ] Confirm with ward managers`

export default <Msg>(h: Html.H<Msg>) => Markdown(h, { key: "example-md-table", source, class: "w-full max-w-lg text-[14px]" })
