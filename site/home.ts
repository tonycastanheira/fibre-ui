// The home page: what Fibre UI is, a live agent, and how to install it.
import { Effect, Layer, Schema } from "effect"
import type { View } from "effect/ui"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { buttonVariants } from "#ui/button"
import { CodeBlock } from "#ui/code-block"
import { Chat } from "./chat.ts"
import { page, repository } from "./shell.ts"

const registries = `{
  "registries": {
    "@effectcn": "https://www.effectcn.com/r/{name}.json",
    "@fibre": "https://raw.githubusercontent.com/tonycastanheira/fibre-ui/main/public/r/{name}.json"
  }
}`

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

const Home = Html.component({
  name: "Home",
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({})
}).make({
  init: () => ({}),
  update: {},
  view: (h) => {
    const feature = (title: string, body: string, href: string, more: string) =>
      h.article.class("grid content-start gap-2 rounded-lg border bg-card p-5").children(
        h.h3.class("m-0 text-sm font-semibold").children(title),
        h.p.class("m-0 text-[13px] leading-relaxed text-muted-foreground").children(body),
        h.a.class("mt-1 text-[13px] font-medium text-brand hover:underline").attr("href", href).children(more)
      )
    const step = (title: string, ...body: ReadonlyArray<View.Content<never>>) =>
      h.li.class("grid gap-2").children(h.h3.class("m-0 text-sm font-semibold").children(title), ...body)
    return page(h, {
      page: "home",
      content: [
        h.section.class("grid justify-items-start gap-5 pt-16 pb-12 md:pt-24").children(
          h.p.class("m-0 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground").children(
            "Effect UI · AG-UI · a shadcn registry"
          ),
          h.h1.class("m-0 max-w-3xl text-4xl leading-tight font-semibold tracking-tight md:text-5xl").children(
            "The design system for Effect UI, with the agent built in."
          ),
          h.p.class("m-0 max-w-2xl text-base leading-relaxed text-muted-foreground").children(
            "Themes you own, checked by Schema and tested for contrast. Agent blocks that read the AG-UI events " +
              "effect/ai streams. And 30 components that install as source with the shadcn CLI, on top of effectcn's 66."
          ),
          h.div.class("flex flex-wrap gap-2").children(
            h.a.class(buttonVariants({ size: "lg" })).attr("href", "./components.html").children("Browse components"),
            h.a.class(buttonVariants({ size: "lg", variant: "outline" })).attr("href", "#install").children("Install"),
            h.a.class(buttonVariants({ size: "lg", variant: "ghost" })).attr("href", repository).children("GitHub")
          )
        ),
        h.section.class("grid gap-3").attr("aria-labelledby", "demo").children(
          h.div.class("flex flex-wrap items-baseline justify-between gap-2").children(
            h.h2.class("m-0 text-xl font-semibold tracking-tight").attr("id", "demo").children("Try an agent"),
            h.p.class("m-0 text-[13px] text-muted-foreground").children(
              "Send the message. It thinks, searches, then asks before it emails anyone."
            )
          ),
          h.div.class("rounded-xl border bg-card p-4 shadow-sm").children(Chat(h, { key: "chat" }))
        ),
        h.section.class("grid gap-4 pt-16 md:grid-cols-3").attr("aria-label", "What's in it").children(
          feature(
            "Themes you own",
            "A theme is a Schema: every colour role, the shape, the motion and the density. Make one from another, " +
              "write it as CSS, and every starter theme is tested for WCAG contrast, agent colours included.",
            "#themes",
            "See the colours"
          ),
          feature(
            "Agent UI from AG-UI",
            "Run folds effect/ai's AG-UI events into one model: messages, reasoning, tool calls, steps and approvals. " +
              "The blocks draw it, and say what matters to a screen reader once, never word by word.",
            "./components.html#agent",
            "The agent blocks"
          ),
          feature(
            "Components as source",
            "Each one installs into your project with the shadcn CLI, as code you own. Fibre UI builds what effectcn " +
              "doesn't have, from the Effect UI kit, and leans on effectcn for the rest.",
            "./components.html",
            "All 30 components"
          )
        ),
        h.section.class("grid gap-4 pt-16").attr("aria-labelledby", "themes").children(
          h.h2.class("m-0 text-xl font-semibold tracking-tight").attr("id", "themes").children("The theme's colours"),
          h.p.class("m-0 max-w-2xl text-[13px] text-muted-foreground").children(
            "Switch the theme or dark mode at the top of the page: every colour here, and on the whole site, follows."
          ),
          h.ul.class("m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-4 lg:grid-cols-8").children(
            ...swatches.map(([token, label]) =>
              h.li.class("grid gap-1.5 text-xs").children(
                h.span.class("h-12 rounded-md border").style({ background: `var(--${token})` }),
                h.span.class("font-medium").children(label),
                h.code.class("text-muted-foreground").children(`--${token}`)
              )
            )
          )
        ),
        h.section.class("grid gap-4 pt-16").attr("aria-labelledby", "install").children(
          h.h2.class("m-0 text-xl font-semibold tracking-tight").attr("id", "install").children("Install"),
          h.ol.class("m-0 grid list-none gap-6 p-0 md:grid-cols-2").children(
            step(
              "1. Name both registries in components.json",
              CodeBlock(h, { key: "registries", code: registries, title: "components.json", language: "json" })
            ),
            step(
              "2. Add what you need",
              CodeBlock(h, { key: "add", code: "bunx shadcn@latest add @fibre/message-list @fibre/chat-composer", title: "Terminal", wrap: true }),
              h.p.class("m-0 text-[13px] text-muted-foreground").children(
                "Each component brings the effectcn pieces it builds on. The agent blocks also add the fibre-ui package, for Run."
              )
            )
          )
        )
      ]
    })
  }
})

Effect.runFork(Layer.launch(BrowserHost.mount(Home, {}, document.getElementById("app")!)))
