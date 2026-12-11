import { ScrollArea } from "effect/ui/kit"
import {
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaRoot,
  ScrollAreaScrollbar,
  type ScrollAreaFade,
  ScrollAreaViewport,
  type ScrollAreaScrollbarVisibility
} from "#ui/scroll-area"
import { options, playground } from "../playground.ts"

const directions = ["vertical", "horizontal", "both"] as const
const fades: ReadonlyArray<ScrollAreaFade> = ["none", "x", "y", "both"]
const visibilities: ReadonlyArray<ScrollAreaScrollbarVisibility> = ["hover", "always"]

const files = Array.from({ length: 30 }, (_, index) => `shift-report-${String(index + 1).padStart(2, "0")}.pdf`)

export default playground({
  name: "scroll-area",
  controls: [
    { kind: "choice", name: "direction", label: "Scrolls", options: directions, initial: "vertical" },
    { kind: "choice", name: "fade", label: "Fade", options: fades, initial: "y" },
    { kind: "choice", name: "visibility", label: "Scrollbar", options: visibilities, initial: "hover" }
  ],
  render: (h, values) => {
    const direction = directions.find((each) => each === values.text("direction")) ?? "vertical"
    const visibility = visibilities.find((each) => each === values.text("visibility")) ?? "hover"
    return ScrollArea(h, {
      key: "playground-scroll-area",
      view: (scrollArea) =>
        ScrollAreaRoot(h, scrollArea, { class: "h-56 w-64 rounded-md border bg-card" }).children(
          ScrollAreaViewport(h, scrollArea, {
            fade: fades.find((each) => each === values.text("fade")) ?? "none",
            label: "Shift reports"
          }).children(
            ScrollAreaContent(h, scrollArea, { class: "p-3" }).children(
              h.ul.class(direction === "horizontal" ? "m-0 flex list-none gap-2 p-0" : "m-0 grid list-none p-0").children(
                files.map((file) =>
                  h.li.key(file).class(
                    direction === "horizontal"
                      ? "shrink-0 rounded-md border px-3 py-1.5 font-mono text-[12px]"
                      : `border-b py-1.5 font-mono text-[12px] last:border-b-0 ${direction === "both" ? "w-max pe-40" : ""}`
                  ).children(file)
                )
              )
            )
          ),
          direction === "horizontal" ? "" : ScrollAreaScrollbar(h, scrollArea, { visibility }),
          direction === "vertical" ? "" : ScrollAreaScrollbar(h, scrollArea, { orientation: "horizontal", visibility }),
          direction === "both" ? ScrollAreaCorner(h, scrollArea) : ""
        )
    })
  },
  code: (values) => {
    const direction = values.text("direction")
    const bar = options({ visibility: values.text("visibility") }, { visibility: "hover" })
    const bars = [
      direction === "horizontal" ? "" : `ScrollAreaScrollbar(h, scrollArea${bar === "" ? "" : `, ${bar}`})`,
      direction === "vertical" ? "" : `ScrollAreaScrollbar(h, scrollArea, ${options({ orientation: "horizontal", visibility: values.text("visibility") }, { visibility: "hover" })})`,
      direction === "both" ? "ScrollAreaCorner(h, scrollArea)" : ""
    ].filter((each) => each !== "")
    const viewport = options({ fade: values.text("fade"), label: "Shift reports" }, { fade: "none" })
    return `ScrollArea(h, {
  key: "reports",
  view: (scrollArea) =>
    ScrollAreaRoot(h, scrollArea, { class: "h-56 w-64" }).children(
      ScrollAreaViewport(h, scrollArea, ${viewport}).children(
        ScrollAreaContent(h, scrollArea, { class: "p-3" }).children(list)
      ),
      ${bars.join(",\n      ")}
    )
})`
  }
})
