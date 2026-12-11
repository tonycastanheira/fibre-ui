// The Icon part draws a Lucide icon in the theme: decoration unless it's
// labelled, every Lucide shape drawn, and the stroke from the theme.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlServer } from "effect/ui/html"
import { Check, CircleCheck, icons } from "lucide"
import { describe, expect, test } from "vitest"
import { Icon } from "../ui/icon.ts"

const Page = Html.component({ name: "Page", model: Schema.Struct({}), message: UiSchema.TaggedEnum({}) }).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.div.children(
      h.p.attr("id", "plain").children(Icon(h, { icon: Check })),
      h.p.attr("id", "labelled").children(Icon(h, { icon: CircleCheck, label: "Done", class: "size-6" })),
      h.p.attr("id", "thick").children(Icon(h, { icon: Check, strokeWidth: 3, absoluteStroke: true }))
    )
})

const html = (await Effect.runPromise(HtmlServer.renderToHtml(Page, {}))).html
const part = (id: string) => html.slice(html.indexOf(`id="${id}"`), html.indexOf("</p>", html.indexOf(`id="${id}"`)))

describe("Icon", () => {
  test("is hidden from screen readers unless it has a label", () => {
    expect(part("plain")).toContain('aria-hidden="true"')
    expect(part("plain")).not.toContain('role="img"')
    expect(part("labelled")).toContain('role="img"')
    expect(part("labelled")).toContain('aria-label="Done"')
    expect(part("labelled")).not.toContain("aria-hidden")
  })

  test("draws Lucide's shapes on its 24 unit grid, in the text colour", () => {
    expect(part("plain")).toContain('viewBox="0 0 24 24"')
    expect(part("plain")).toContain('stroke="currentColor"')
    expect(part("plain")).toContain('fill="none"')
    expect(part("plain")).toContain(`d="${Check[0]![1]["d"]}"`)
    expect(part("labelled")).toContain("<circle")
  })

  test("takes the theme's stroke, unless one is given", () => {
    expect(part("plain")).toContain("[stroke-width:var(--icon-stroke,2)]")
    expect(part("thick")).toMatch(/style="stroke-width: ?3/)
    expect(part("thick")).toContain("[vector-effect:non-scaling-stroke]")
  })

  test("sizes from its class, 16px by default", () => {
    expect(part("plain")).toContain("size-4")
    expect(part("labelled")).toContain("size-6")
    expect(part("labelled")).not.toContain("size-4")
  })

  test("knows every shape Lucide draws with", () => {
    const tags = new Set(Object.values(icons).flatMap((node) => node.map(([tag]) => tag)))
    expect([...tags].filter((tag) => !["path", "circle", "rect", "line", "ellipse", "polyline"].includes(tag))).toEqual([])
  })
})
