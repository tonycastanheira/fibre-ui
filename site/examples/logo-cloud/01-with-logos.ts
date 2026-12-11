import type { Html } from "effect/ui/html"
import { LogoCloud } from "#ui/logo-cloud"

export const meta = { title: "With pictures", about: "Pass an SVG or `img` as `logo`. Its `name` is what a screen reader hears, so the picture itself needs no `alt`." }

const mark = <Msg>(h: Html.H<Msg>, d: string, word: string) =>
  h.span.class("inline-flex h-full items-center gap-2 text-base font-semibold").children(
    h.svg.class("h-6").attrs({ viewBox: "0 0 28 28", "aria-hidden": "true" }).children(h.path.attrs({ d, fill: "currentColor" })),
    word
  )

export default <Msg>(h: Html.H<Msg>) =>
  LogoCloud(h, {
    label: "Run on wards at",
    logos: [
      { name: "Riverside Clinic", logo: mark(h, "M4 4h20v20H4z", "Riverside") },
      { name: "Hillcrest Care", logo: mark(h, "M14 3l11 22H3z", "Hillcrest") },
      { name: "Northgate Health", logo: mark(h, "M14 3a11 11 0 1 1 0 22 11 11 0 0 1 0-22z", "Northgate") }
    ]
  })
