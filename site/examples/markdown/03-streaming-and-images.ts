import type { Html } from "effect/ui/html"
import { Markdown } from "#ui/markdown"

export const meta = { title: "Half-written, with an image", about: "Markdown cut off mid-stream renders as far as it goes. An image shows as a link unless you pass `images: \"show\"`." }

const source = `Here is the floor plan: ![Ward 4 floor plan](https://example.com/ward-4.png)

The free beds are **12, 15 and`

export default <Msg>(h: Html.H<Msg>) => Markdown(h, { key: "example-md-stream", source, class: "w-full max-w-lg text-[14px]" })
