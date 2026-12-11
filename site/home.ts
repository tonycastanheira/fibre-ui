// The home page: what Fibre UI is, a live agent, the theme's colours, and how
// to install it.
import { Effect, Layer, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { CodeBlock } from "#ui/code-block"
import { CopyButton } from "#ui/copy-button"
import { cn } from "#lib/cn"
import { Chat } from "./chat.ts"
import { componentCount } from "./count.ts"
import { Icon, type IconName } from "./icons.ts"
import { buttonLink, Eyebrow, page, sectionTitle } from "./shell.ts"

const registries = `{
  "registries": {
    "@effectcn": "https://www.effectcn.com/r/{name}.json",
    "@fibre": "https://tonycastanheira.github.io/fibre-ui/r/{name}.json"
  }
}`

// The command in the hero, which a visitor copies to add the chat blocks.
const one = "bunx shadcn@latest add @fibre/message-list @fibre/chat-composer"

const swatches = [
  ["background", "Background"],
  ["card", "Card"],
  ["primary", "Primary"],
  ["brand", "Brand"],
  ["brand-wash", "Brand wash"],
  ["muted", "Muted"],
  ["destructive", "Destructive"],
  ["agent-working", "Working"],
  ["agent-waiting", "Waiting"],
  ["agent-done", "Done"],
  ["agent-failed", "Failed"],
  ["chart-1", "Chart 1"],
  ["chart-2", "Chart 2"],
  ["chart-3", "Chart 3"],
  ["chart-4", "Chart 4"],
  ["chart-5", "Chart 5"]
] as const

const solves: ReadonlyArray<{
  readonly problem: string
  readonly icon: IconName
  readonly title: string
  readonly points: ReadonlyArray<string>
}> = [
  {
    problem: "Brand colours that fail contrast the day someone picks them.",
    icon: "palette",
    title: "Themes as a Schema",
    points: ["Every colour role, the shape, motion and density", "Starter themes tested for WCAG contrast", "Written out as CSS variables"]
  },
  {
    problem: "A component library you can't change without forking it.",
    icon: "code",
    title: "Source you own",
    points: ["Installed with the shadcn CLI", "The code lands in your project", "effectcn's pieces come with it"]
  },
  {
    problem: "Keyboard support left for later, then never done.",
    icon: "keyboard",
    title: "Keyboard first",
    points: ["Every control works from the keyboard", "Focus goes back where it was", "Scanned for accessibility in every theme"]
  },
  {
    problem: "A screen that's a pile of parts with no frame around them.",
    icon: "layers",
    title: "Whole screens",
    points: ["App shell, page header and sidebar", "Pricing tables and page blocks", "Layouts that fold up on a phone"]
  },
  {
    problem: "Numbers that only make sense to someone who can see the colours.",
    icon: "sparkles",
    title: "Data you can read",
    points: ["Charts with their numbers as a table", "Sparklines and progress rings with words", "Trends with an arrow and a word, not just a colour"]
  },
  {
    problem: "An agent's event stream pieced together by hand.",
    icon: "chat",
    title: "Agent apps too",
    points: ["Run folds the AG-UI events effect/ai streams", "Plans, sources, approvals and attachments", "Announced once, never word by word"]
  }
]

const steps = [
  ["Name both registries", "Add effectcn's and Fibre UI's to components.json, as on the right."],
  ["Add a component", "The shadcn CLI copies it into your project, with the effectcn pieces it builds on."],
  ["Pick a theme", "Start from Fibre or Effect, or make your own from either and write it out as CSS."],
  ["Build the screens", "Forms, data, navigation and layout come as source; an agent app adds the fibre-ui package for Run."]
] as const

const check = "mt-0.5 size-4 shrink-0 text-agent-done"

const Home = Html.component({
  name: "Home",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  view: (h) => {
    const section = "border-b px-5 py-20 sm:px-10 lg:py-28"
    return page(h, {
      page: "home",
      content: [
        // Hero
        h.section.class("relative border-b px-5 pt-20 pb-16 text-center sm:px-10 lg:pt-28").children(
          h.div.class("grid-lines pointer-events-none absolute inset-0").attr("aria-hidden", "true"),
          h.div.class("relative").children(
            h.a.attr("href", "./components.html").class(
              "inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase " +
                "no-underline hover:text-foreground"
            ).children("// The design system for Effect UI", Icon(h, { name: "arrowRight", class: "size-3.5" })),
            h.h1.class("mx-auto mt-5 mb-0 max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-[54px] sm:leading-[1.1]")
              .children("The design system for Effect UI apps"),
            h.p.class("mx-auto mt-5 mb-0 max-w-xl text-lg text-pretty text-muted-foreground").children(
              "Themes you own, checked by Schema, and ",
              `${componentCount} components that install as source: forms, data, navigation, layout, page blocks and agent UI, `,
              "on top of effectcn's."
            ),
            h.div.class("mx-auto mt-8 flex max-w-2xl items-center rounded-lg border bg-card text-left").children(
              h.span.class("border-r px-3 py-3 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase").children("sh"),
              h.code.class("min-w-0 flex-1 overflow-x-auto px-3 font-mono text-[13px] whitespace-nowrap").children(one),
              h.span.class("mr-1.5").children(
                CopyButton(h, {
                  key: "copy-install",
                  props: { text: one, label: "Copy the install command", size: "icon-sm", variant: "ghost" }
                })
              )
            ),
            h.div.class("mt-5 flex flex-wrap justify-center gap-2").children(
              h.a.attr("href", "./components.html").class(buttonLink("primary")).children(
                Icon(h, { name: "arrowRight" }),
                "Browse components"
              ),
              h.a.attr("href", "#try").class(buttonLink()).children("Try the agent")
            ),
            Eyebrow(h, { class: "mt-14" }).children("// Built on"),
            h.ul.class("m-0 mt-4 flex list-none flex-wrap items-center justify-center gap-x-8 gap-y-2 p-0 text-[15px] font-semibold")
              .attr("aria-label", "Built on")
              .children(
                ...["Effect", "Effect UI", "effect/ai", "AG-UI", "effectcn", "The shadcn CLI"].map((name) => h.li.key(name).children(name))
              )
          )
        ),
        // The agent to try
        h.section.attr("aria-labelledby", "try").class("border-b").children(
          h.div.class("border-b bg-card px-4 py-3.5 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase").children(
            h.h2.attr("id", "try").class("m-0 text-[11px] font-semibold").children("Try an agent")
          ),
          h.div.class("p-3 sm:p-5").children(
            h.div.class("flex flex-wrap items-center gap-3 rounded-md border bg-card px-4 py-3").children(
              h.span.class("inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-wash text-brand")
                .children(Icon(h, { name: "chat" })),
              h.div.class("min-w-0 flex-1").children(
                h.p.class("m-0 font-mono text-[13px] font-semibold").children("MessageList · ChatComposer · Run"),
                h.p.class("m-0 text-[13px] text-muted-foreground").children(
                  "A mock agent, no API key. It thinks, searches, then asks before it emails anyone."
                )
              ),
              h.a.attr("href", "./components.html#agent").class(
                "inline-flex items-center gap-1.5 text-[13px] font-medium text-foreground no-underline hover:underline"
              ).children("The agent blocks", Icon(h, { name: "arrowRight", class: "size-3.5" }))
            ),
            h.div.class("mt-4 rounded-lg border bg-card p-4").children(Chat(h, { key: "chat" }))
          )
        ),
        // What it solves
        h.section.attr("aria-labelledby", "solves").class(section).children(
          Eyebrow(h).children("// What it solves"),
          h.h2.attr("id", "solves").class(cn(sectionTitle, "max-w-md")).children("The parts every product needs, done properly"),
          h.ul.class("m-0 mt-12 grid list-none gap-3 p-0 md:grid-cols-2 lg:grid-cols-3").children(
            ...solves.map((item) =>
              h.li.key(item.title).class("border bg-background p-5").children(
                h.p.class("m-0 min-h-10 text-sm text-pretty text-muted-foreground").children(item.problem),
                h.div.class("my-4 flex items-center gap-3 text-muted-foreground").attr("aria-hidden", "true").children(
                  h.span.class("h-px flex-1 bg-border"),
                  Icon(h, { name: "arrowDown", class: "size-3.5" }),
                  h.span.class("h-px flex-1 bg-border")
                ),
                h.h3.class("m-0 flex items-center gap-2 font-mono text-[13px] font-semibold tracking-[0.08em] uppercase").children(
                  Icon(h, { name: item.icon }),
                  item.title
                ),
                h.ul.class("m-0 mt-3 grid list-none gap-2 p-0 text-[13px] text-muted-foreground").children(
                  ...item.points.map((point) =>
                    h.li.key(point).class("flex gap-2.5").children(Icon(h, { name: "check", class: check }), point)
                  )
                )
              )
            )
          )
        ),
        // The theme's colours
        h.section.attr("aria-labelledby", "themes").class(section).children(
          Eyebrow(h).children("// Your theme"),
          h.h2.attr("id", "themes").class(sectionTitle).children("Every colour is a token"),
          h.p.class("m-0 mt-4 max-w-xl text-lg text-pretty text-muted-foreground").children(
            "Switch the theme or the colour scheme at the top of the page: every colour here, and on the whole site, follows."
          ),
          h.ul.class("m-0 mt-12 grid list-none grid-cols-2 border-t border-l p-0 sm:grid-cols-4 lg:grid-cols-8").children(
            ...swatches.map(([token, label]) =>
              h.li.key(token).class("grid gap-2 border-r border-b p-3 text-xs").children(
                h.span.class("h-12 rounded-md border").style({ background: `var(--${token})` }),
                h.span.class("font-medium").children(label),
                h.code.class("font-mono text-[11px] text-muted-foreground").children(`--${token}`)
              )
            )
          )
        ),
        // Install
        h.section.attr("aria-labelledby", "install").class(cn(section, "grid items-start gap-12 lg:grid-cols-[2fr_3fr]")).children(
          h.div.class("lg:sticky lg:top-28").children(
            Eyebrow(h).children("// Install"),
            h.h2.attr("id", "install").class(sectionTitle).children("Two registries, one command"),
            h.ol.class("m-0 mt-8 grid list-none gap-6 p-0").children(
              ...steps.map(([title, text], index) =>
                h.li.key(title).class("flex gap-4").children(
                  h.span.class("font-mono text-[11px] tracking-[0.14em] text-muted-foreground").attr("aria-hidden", "true")
                    .children(String(index + 1).padStart(2, "0")),
                  h.p.class("m-0 text-[15px] text-pretty text-muted-foreground").children(
                    h.strong.class("font-semibold text-foreground").children(title + ": "),
                    text
                  )
                )
              )
            )
          ),
          h.div.class("grid gap-4").children(
            CodeBlock(h, { key: "registries", code: registries, title: "components.json", language: "json" }),
            CodeBlock(h, { key: "add", code: one, title: "Terminal", wrap: true })
          )
        ),
        // The last word
        h.section.attr("aria-labelledby", "start").class("relative px-5 py-24 text-center sm:px-10").children(
          h.div.class("grid-lines pointer-events-none absolute inset-0 rotate-180").attr("aria-hidden", "true"),
          h.div.class("relative").children(
            h.h2.attr("id", "start").class("mx-auto my-0 max-w-xl text-3xl font-bold tracking-tight text-balance sm:text-[44px] sm:leading-[1.1]")
              .children("Build the whole product from parts you own"),
            h.div.class("mt-8 flex flex-wrap justify-center gap-2").children(
              h.a.attr("href", "./components.html").class(buttonLink("primary")).children(
                Icon(h, { name: "arrowRight" }),
                "Browse components"
              ),
              h.a.attr("href", "https://github.com/tonycastanheira/fibre-ui/blob/main/ROADMAP.md").class(buttonLink()).children("Read the roadmap")
            )
          )
        )
      ]
    })
  }
})

Effect.runFork(Layer.launch(BrowserHost.mount(Home, {}, document.getElementById("app")!)))
