// The design page: what Fibre UI's look stands for, and its tokens, drawn from
// the live theme. The contrast table is measured from the themes themselves
// with `Theme.audit`, so it can't drift from what ships.
import { Effect, Layer, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { Theme } from "fibre-ui"
import { Kbd } from "#ui/kbd"
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from "#ui/table"
import { cn } from "#lib/cn"
import { prose } from "./doc-page.ts"
import { Eyebrow, page, sectionTitle } from "./shell.ts"

const principles = [
  {
    title: "Accessible first",
    text: "Text keeps 4.5:1 against what it sits on, and focus rings, status and chart colours keep 3:1, in light and dark, measured below. Everything works by keyboard, and nothing moves when the system asks for reduced motion."
  },
  {
    title: "Precise, not decorated",
    text: "Hairline borders draw the structure. Shadows are kept for things that float above the page: menus, popovers, dialogs. Corners are small and the same everywhere."
  },
  {
    title: "Figures line up",
    text: "Numbers in tables, meters and fields use tabular figures, so columns read down. Code, keys and small labels are set in a monospaced face."
  },
  {
    title: "Calm colour",
    text: "Neutrals carry the page, and the brand colour marks the one thing to do next. Status is never colour alone: it always has a word or an icon too."
  },
  {
    title: "Quick, small motion",
    text: "State changes take a fast step; things that open and close take a slow one; both share one curve. Only progress loops."
  },
  {
    title: "Your theme, checked",
    text: "Make a theme from Fibre's, change what differs, and check it with `Theme.audit` in a test, so a colour that breaks contrast fails the build."
  }
] as const

const roleGroups: ReadonlyArray<{ readonly title: string; readonly roles: ReadonlyArray<keyof Theme.Roles> }> = [
  { title: "Surfaces", roles: ["background", "card", "popover", "muted", "accent", "secondary"] },
  { title: "Text and lines", roles: ["foreground", "cardForeground", "popoverForeground", "mutedForeground", "border", "input", "ring"] },
  { title: "Action and brand", roles: ["primary", "brand", "brandSoft", "brandWash", "destructive"] },
  { title: "Status", roles: ["success", "warning", "agentWorking", "agentWaiting", "agentDone", "agentFailed"] },
  { title: "Charts", roles: ["chart1", "chart2", "chart3", "chart4", "chart5"] }
]

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`).replace(/(?<=[a-z])(\d)/g, "-$1")
const words = (name: string) => kebab(name).replaceAll("-", " ")

const typeScale = [
  { label: "Display", sample: "Components for agent apps", class: "text-[48px] leading-[1.1] font-bold tracking-tight", spec: "48 / 1.1 · bold · tight" },
  { label: "Title", sample: "Settings", class: "text-3xl font-bold tracking-tight", spec: "30 / 1.2 · bold · tight" },
  { label: "Section", sample: "Notifications", class: "text-lg font-semibold tracking-tight", spec: "18 / 1.5 · semibold" },
  { label: "Body", sample: "Each change is saved as you make it.", class: "text-[15px] leading-relaxed", spec: "15 / 1.6 · regular" },
  { label: "Small", sample: "Last saved 2 minutes ago", class: "text-[13px] text-muted-foreground", spec: "13 / 1.5 · muted" },
  {
    label: "Label",
    sample: "// Revenue",
    class: "font-mono text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase",
    spec: "11 · mono · semibold · 0.14em · upper"
  },
  { label: "Figures", sample: "€48,210.00  1,204  98.6%", class: "font-mono text-[15px] tabular-nums", spec: "mono · tabular" }
] as const

const ratioCell = <Msg>(h: Html.H<Msg>, check: ReturnType<typeof Theme.audit>[number] | undefined) =>
  TableCell(h, { class: "font-mono text-[13px] tabular-nums whitespace-nowrap" }).children(
    check?.ratio === undefined ? "Not hex" : `${check.ratio.toFixed(1)}:1`,
    h.span.class(cn("ml-2 font-sans text-[12px]", check?.passes === true ? "text-success" : "font-semibold text-destructive")).children(
      check?.passes === true ? "Passes" : "Fails"
    )
  )

const audits = [Theme.fibre, Theme.effect].map((theme) => ({ theme, checks: Theme.audit(theme) }))
const find = (options: { readonly checks: ReturnType<typeof Theme.audit>; readonly mode: "light" | "dark"; readonly at: number }) =>
  options.checks.filter((check) => check.mode === options.mode)[options.at]

const Design = Html.component({
  name: "Design",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  view: (h) => {
    const section = "border-b px-5 py-16 sm:px-10 lg:py-20"
    const shape = Theme.fibre.shape
    return page(h, {
      page: "design",
      content: [
        h.section.class("relative border-b px-5 pt-16 pb-12 sm:px-10 lg:pt-20").children(
          h.div.class("grid-lines pointer-events-none absolute inset-0").attr("aria-hidden", "true"),
          h.div.class("relative").children(
            Eyebrow(h).children("// Design"),
            h.h1.class("m-0 mt-4 max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-[48px] sm:leading-[1.1]").children(
              "A touch of design, on purpose"
            ),
            h.p.class("m-0 mt-5 max-w-2xl text-lg text-pretty text-muted-foreground").children(
              "The Effect UI kit gives behaviour and accessibility with no look at all. Fibre adds one, with a point of view: technical and " +
                "calm, made for apps and dashboards, and accessible by default. Every component is written in it, from the button up."
            )
          )
        ),
        h.section.class(section).attr("aria-labelledby", "principles").children(
          Eyebrow(h).children("// 01"),
          h.h2.class(sectionTitle).attr("id", "principles").children("Principles"),
          h.ul.class("m-0 mt-10 grid list-none gap-px overflow-hidden rounded-lg border bg-border p-0 sm:grid-cols-2 lg:grid-cols-3").children(
            ...principles.map((item, index) =>
              h.li.key(item.title).class("grid content-start gap-2 bg-card p-6").children(
                h.span.class("font-mono text-[11px] text-muted-foreground tabular-nums").children(String(index + 1).padStart(2, "0")),
                h.h3.class("m-0 text-base font-semibold").children(item.title),
                h.p.class("m-0 text-[14px] leading-relaxed text-muted-foreground").children(...prose(h, item.text))
              )
            )
          )
        ),
        h.section.class(section).attr("aria-labelledby", "colour").children(
          Eyebrow(h).children("// 02"),
          h.h2.class(sectionTitle).attr("id", "colour").children("Colour"),
          h.p.class("m-0 mt-4 max-w-2xl text-[15px] text-pretty text-muted-foreground").children(
            ...prose(h, "Roles, not raw colours: a component asks for `muted-foreground`, and the theme decides what that is. These swatches follow " +
              "the theme and colour scheme picked in the header."
          )),
          h.div.class("mt-10 grid gap-10").children(
            ...roleGroups.map((group) =>
              h.div.key(group.title).children(
                h.h3.class("m-0 font-mono text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase").children(group.title),
                h.ul.class("m-0 mt-4 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-6").children(
                  ...group.roles.map((role) =>
                    h.li.key(role).class("grid gap-2").children(
                      h.span.class("h-14 rounded-md border").attr("style", `background: var(--${kebab(role)})`).attr("aria-hidden", "true"),
                      h.span.class("grid text-[12px]").children(
                        h.span.class("font-medium text-foreground first-letter:uppercase").children(words(role)),
                        h.code.class("text-[11px] text-muted-foreground").children(`--${kebab(role)}`)
                      )
                    )
                  )
                )
              )
            )
          )
        ),
        h.section.class(section).attr("aria-labelledby", "contrast").children(
          Eyebrow(h).children("// 03"),
          h.h2.class(sectionTitle).attr("id", "contrast").children("Contrast, measured"),
          h.p.class("m-0 mt-4 max-w-2xl text-[15px] text-pretty text-muted-foreground").children(
            ...prose(h, "Every pair a component relies on, worked out from the themes with `Theme.audit`. Text needs 4.5:1 (WCAG 1.4.3); focus rings, " +
              "status and chart colours need 3:1 against the background (WCAG 1.4.11). The same check runs in the test suite."
          )),
          TableContainer(h, { class: "mt-8 rounded-lg border" }).children(
            Table(h).children(
              h.caption.class("sr-only").children("Contrast of each pair, by theme and colour scheme"),
              TableHeader(h).children(
                TableRow(h).children(
                  TableHead(h).attr("scope", "col").children("Pair"),
                  TableHead(h).attr("scope", "col").children("Needs"),
                  ...audits.flatMap(({ theme }) => (["light", "dark"] as const).map((mode) =>
                    TableHead(h).key(`${theme.name}-${mode}`).attr("scope", "col").class("first-letter:uppercase").children(`${theme.name} ${mode}`)
                  ))
                )
              ),
              TableBody(h).children(
                ...Theme.checks.map((check, at) =>
                  TableRow(h).key(`${check.foreground}-${check.background}`).children(
                    TableCell(h, { class: "text-[13px] whitespace-nowrap" }).children(
                      h.span.class("first-letter:uppercase inline-block").children(words(check.foreground)),
                      h.span.class("text-muted-foreground").children(` on ${words(check.background)}`)
                    ),
                    TableCell(h, { class: "font-mono text-[13px] tabular-nums" }).children(`${check.needs}:1`),
                    ...audits.flatMap(({ checks, theme }) => (["light", "dark"] as const).map((mode) =>
                      ratioCell(h, find({ checks, mode, at })).key(`${theme.name}-${mode}`)
                    ))
                  )
                )
              )
            )
          )
        ),
        h.section.class(section).attr("aria-labelledby", "type").children(
          Eyebrow(h).children("// 04"),
          h.h2.class(sectionTitle).attr("id", "type").children("Type"),
          h.p.class("m-0 mt-4 max-w-2xl text-[15px] text-pretty text-muted-foreground").children(
            "Inter for words, JetBrains Mono for code, keys, labels and figures. Headings balance their lines; paragraphs avoid a lone last word."
          ),
          h.dl.class("m-0 mt-10 grid divide-y rounded-lg border").children(
            ...typeScale.map((item) =>
              h.div.key(item.label).class("grid gap-2 p-5 sm:grid-cols-[9rem_minmax(0,1fr)_14rem] sm:items-baseline").children(
                h.dt.class("font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase").children(item.label),
                h.dd.class(cn("m-0 min-w-0 truncate", item.class)).children(item.sample),
                h.dd.class("m-0 font-mono text-[11px] text-muted-foreground").children(item.spec)
              )
            )
          )
        ),
        h.section.class(section).attr("aria-labelledby", "shape").children(
          Eyebrow(h).children("// 05"),
          h.h2.class(sectionTitle).attr("id", "shape").children("Shape and depth"),
          h.p.class("m-0 mt-4 max-w-2xl text-[15px] text-pretty text-muted-foreground").children(
            `One radius, ${shape.radius} in Fibre's theme, and three worked out from it. One hairline colour for every border. ` +
              "Two shadows: a faint one for raised controls, and a float for anything above the page."
          ),
          h.div.class("mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4").children(
            ...([["xs", "rounded-xs", "radius − 4px"], ["sm", "rounded-sm", "radius − 2px"], ["md", "rounded-md", "radius"], ["lg", "rounded-lg", "radius + 4px"]] as const)
              .map(([name, radius, rule]) =>
                h.figure.key(name).class("m-0 grid gap-2").children(
                  h.div.class(cn("h-20 border bg-card", radius)).attr("aria-hidden", "true"),
                  h.figcaption.class("text-[12px]").children(h.code.children(radius), h.span.class("text-muted-foreground").children(` · ${rule}`))
                )
              ),
            ...([["shadow-sm", "Raised: buttons, inputs, cards"], ["shadow-float", "Floating: menus, popovers, dialogs"]] as const).map(([shadow, use]) =>
              h.figure.key(shadow).class("m-0 grid gap-2").children(
                h.div.class(cn("h-20 rounded-lg border bg-card", shadow)).attr("aria-hidden", "true"),
                h.figcaption.class("text-[12px]").children(h.code.children(shadow), h.span.class("text-muted-foreground").children(` · ${use}`))
              )
            )
          )
        ),
        h.section.class(section).attr("aria-labelledby", "space").children(
          Eyebrow(h).children("// 06"),
          h.h2.class(sectionTitle).attr("id", "space").children("Spacing and density"),
          h.p.class("m-0 mt-4 max-w-2xl text-[15px] text-pretty text-muted-foreground").children(
            ...prose(h, "Every padding, gap and height is a multiple of one value, `--spacing`, so one change makes the whole interface tighter or roomier. " +
              "At compact, keep controls at `h-7` or taller: anything smaller drops under the 24 pixel target WCAG 2.5.8 asks for."
          )),
          h.dl.class("m-0 mt-10 grid gap-4 sm:grid-cols-3").children(
            ...(Object.entries(Theme.density) as ReadonlyArray<readonly [string, string]>).map(([name, value]) =>
              h.div.key(name).class("grid gap-1 rounded-lg border bg-card p-5").children(
                h.dt.class("font-medium first-letter:uppercase").children(name),
                h.dd.class("m-0 font-mono text-[13px] text-muted-foreground").children(`--spacing: ${value}`)
              )
            )
          )
        ),
        h.section.class(section).attr("aria-labelledby", "motion").children(
          Eyebrow(h).children("// 07"),
          h.h2.class(sectionTitle).attr("id", "motion").children("Motion"),
          h.p.class("m-0 mt-4 max-w-2xl text-[15px] text-pretty text-muted-foreground").children(
            "With reduced motion turned on in the system, every animation and transition finishes at once, and smooth scrolling stops. " +
              "Nothing moves on its own except progress."
          ),
          h.dl.class("m-0 mt-10 grid gap-4 sm:grid-cols-3").children(
            ...([
              ["Fast", shape.durationFast, "Hovers, presses, colour changes. Also any transition that names no duration."],
              ["Slow", shape.durationSlow, "Things that open, close and move: menus, dialogs, drawers."],
              ["Easing", shape.easing, "One curve for both: quick to start, gentle to land."]
            ] as const).map(([name, value, use]) =>
              h.div.key(name).class("grid content-start gap-1 rounded-lg border bg-card p-5").children(
                h.dt.class("font-medium").children(name),
                h.dd.class("m-0 font-mono text-[13px] break-words").children(value),
                h.dd.class("m-0 mt-1 text-[13px] text-muted-foreground").children(use)
              )
            )
          )
        ),
        h.section.class(section).attr("aria-labelledby", "focus").children(
          Eyebrow(h).children("// 08"),
          h.h2.class(sectionTitle).attr("id", "focus").children("Focus"),
          h.p.class("m-0 mt-4 max-w-2xl text-[15px] text-pretty text-muted-foreground").children(
            "A 2 pixel outline in the ring colour, 2 pixels clear of the control, on everything reached by keyboard, and only then: " +
              "a mouse click doesn't draw it. In Windows high contrast it takes the system's highlight colour."
          ),
          h.div.class("mt-8 flex flex-wrap items-center gap-3 rounded-lg border bg-card p-6 text-[14px]").children(
            "Press",
            Kbd(h).children("Tab"),
            "to see it:",
            h.button.attr("type", "button").class("rounded-md border bg-background px-3 py-1.5 font-medium hover:bg-accent").children("A button"),
            h.a.attr("href", "#focus").children("a link")
          )
        )
      ]
    })
  }
})

Effect.runFork(Layer.launch(BrowserHost.mount(Design, {}, document.getElementById("app")!)))
