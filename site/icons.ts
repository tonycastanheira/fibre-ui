// The site's icons, drawn as strokes on a 24 by 24 grid. Each is decoration:
// the button or link around it carries the name.
import type { Html } from "effect/ui/html"

const paths = {
  sun: [
    "M12 3v2", "M12 19v2", "M3 12h2", "M19 12h2", "M5.6 5.6l1.4 1.4", "M17 17l1.4 1.4", "M5.6 18.4L7 17", "M17 7l1.4-1.4",
    "M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8z"
  ],
  moon: ["M20 14.5A8 8 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5z"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  arrowRight: ["M5 12h14", "M13 6l6 6l-6 6"],
  arrowDown: ["M12 5v14", "M6 13l6 6l6-6"],
  arrowUpRight: ["M7 17L17 7", "M9 7h8v8"],
  palette: ["M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5s1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z", "M7.5 11h.01", "M10 7.5h.01", "M14.5 7.5h.01"],
  sparkles: ["M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z", "M19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"],
  speaker: ["M4 9h4l5-4v14l-5-4H4z", "M16.5 8.5a5 5 0 0 1 0 7", "M19 6a8.5 8.5 0 0 1 0 12"],
  code: ["M9 7l-5 5l5 5", "M15 7l5 5l-5 5"],
  keyboard: ["M3 7h18v10H3z", "M7 11h.01", "M11 11h.01", "M15 11h.01", "M8 14h8"],
  layers: ["M12 3l9 5l-9 5l-9-5z", "M3 13l9 5l9-5"],
  chat: ["M4 5h16v11H9l-5 4z", "M8 9.5h8", "M8 12.5h5"]
} as const

export type IconName = keyof typeof paths

/** An icon, hidden from assistive technology. Size it with a class such as `size-4`. */
export const Icon = <Msg>(h: Html.H<Msg>, options: { readonly name: IconName; readonly class?: string }) =>
  h.svg
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.75",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    })
    .class(options.class ?? "size-4")
    .children(paths[options.name].map((d, index) => h.path.key(String(index)).attr("d", d)))
