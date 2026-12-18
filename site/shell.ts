// What every page of the site shares: the themes' CSS, the strip above the
// header, the header with its theme picker and dark-mode switch, and the footer.
import "./app.css"
import { Effect, Schema } from "effect"
import type { View } from "effect/ui"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Theme } from "fibre-ui"
import { version } from "../package.json"
import { cn } from "#lib/cn"
import { Icon } from "./icons.ts"

const style = document.createElement("style")
style.textContent = [Theme.toCss({ theme: Theme.fibre, isDefault: true }), Theme.toCss({ theme: Theme.effect })].join("\n")
document.head.append(style)

export const repository = "https://github.com/tonycastanheira/fibre-ui"

/**
 * The way back to the site's top folder: "./" on the home and overview
 * pages, "../" on a component's own page, which its HTML says with
 * `<body data-root="../">`. Every link between pages starts with it, so the
 * built site works from any folder.
 */
export const root = document.body.dataset["root"] ?? "./"
const roadmap = `${repository}/blob/main/ROADMAP.md`

/** The width the page's frame and the header's content share. */
export const container = "mx-auto w-full max-w-[1216px]"

/** The small mono line above a heading, such as `// WHAT IT SOLVES`. */
export const Eyebrow = <Msg>(h: Html.H<Msg>, options: { readonly class?: string } = {}) =>
  h.p.class(cn("m-0 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase", options.class))

/** A link drawn as a button: filled for the main action, outlined for the other. */
export const buttonLink = (variant: "primary" | "secondary" = "secondary"): string =>
  cn(
    "inline-flex h-10 items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium no-underline transition-colors",
    variant === "primary"
      ? "border-foreground bg-foreground text-background hover:bg-foreground/85"
      : "bg-card text-foreground hover:bg-accent"
  )

/** A section's heading, in the size every section of the site uses. */
export const sectionTitle = "m-0 mt-3 max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-[39px] sm:leading-[1.15]"

const ThemeName = Schema.Literals(["fibre", "effect"])

// The colour scheme and theme go on the root element, and are remembered.
// Each page's head reads them back before the first paint.
const Apply = Command.make("site/Apply", { args: { theme: ThemeName, dark: Schema.Boolean } }, ({ dark, theme }) =>
  Effect.sync(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.classList.toggle("dark", dark)
    try {
      localStorage.setItem("fibre-site", JSON.stringify({ theme, dark }))
    } catch {
      // Private browsing can refuse storage; the choice lasts the visit.
    }
  }))

const Message = UiSchema.TaggedEnum({ PickedTheme: { theme: ThemeName }, ToggledDark: {} })

/** The mark: three strands twisted into one. */
export const Logo = <Msg>(h: Html.H<Msg>) =>
  h.svg.class("size-6 text-brand").attrs({ viewBox: "0 0 24 24", "aria-hidden": "true" }).children(
    ...["M4 18C8 18 9 6 13 6s5 12 7 12", "M4 12c4 0 6-6 9-6", "M4 6c5 0 6 12 10 12s4-6 6-6"].map((d) =>
      h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
    )
  )

type PageName = "home" | "docs" | "components" | "icons" | "design" | "agent"

const links: ReadonlyArray<{ readonly page: PageName; readonly label: string; readonly href: string }> = [
  { page: "home", label: "Home", href: `${root}index.html` },
  { page: "docs", label: "Docs", href: `${root}guides/index.html` },
  { page: "components", label: "Components", href: `${root}components.html` },
  { page: "icons", label: "Icons", href: `${root}icons.html` },
  { page: "design", label: "Design", href: `${root}design.html` }
]

const iconButton = "inline-flex size-9 items-center justify-center rounded-md text-muted-foreground " +
  "hover:bg-accent hover:text-foreground"

const Header = Html.component({
  name: "SiteHeader",
  props: Schema.Struct({ page: Schema.Literals(["home", "docs", "components", "icons", "design", "agent"]) }),
  model: Schema.Struct({ theme: ThemeName, dark: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({
    theme: document.documentElement.dataset.theme === "effect" ? "effect" as const : "fibre" as const,
    dark: document.documentElement.classList.contains("dark")
  }),
  update: {
    PickedTheme: ($, { theme }) => $.set({ ...$.model, theme }).run(Apply.make({ theme, dark: $.model.dark }).pipe(Command.asNoop)),
    ToggledDark: ($) =>
      $.set({ ...$.model, dark: !$.model.dark }).run(Apply.make({ theme: $.model.theme, dark: !$.model.dark }).pipe(Command.asNoop))
  },
  view: (h, model) =>
    h.header.class("sticky top-0 z-40 border-b bg-background/85 backdrop-blur").children(
      h.div.class("flex min-h-16 flex-wrap items-center gap-x-2 px-4 py-2 sm:h-16 sm:flex-nowrap sm:px-6 sm:py-0").children(
        h.a.attr("href", `${root}index.html`).class(
          "mr-4 flex items-center gap-2 text-[17px] font-semibold tracking-tight whitespace-nowrap text-foreground no-underline"
        ).children(Logo(h), "Fibre UI"),
        // On a phone the links take a row of their own, under the logo.
        h.nav.attr("aria-label", "Site").class("order-last -mx-2 w-full overflow-x-auto sm:order-none sm:mx-0 sm:w-auto").children(
          h.ul.class("m-0 flex list-none items-center gap-1 p-0").children(
            ...links.map((link) =>
              h.li.key(link.page).children(
                h.a.attrs({ href: link.href, ...(h.props.page === link.page ? { "aria-current": "page" } : {}) }).class(cn(
                  "rounded-md px-2 py-1.5 text-sm whitespace-nowrap sm:px-3 no-underline hover:text-foreground",
                  h.props.page === link.page ? "font-medium text-foreground" : "text-muted-foreground"
                )).children(link.label)
              )
            )
          )
        ),
        h.div.class("ml-auto flex items-center gap-1").children(
          h.select
            .class(
              "mr-1 h-7 rounded-md border bg-background px-1.5 font-mono text-[11px] tracking-[0.08em] text-muted-foreground " +
                "uppercase hover:text-foreground"
            )
            .attr("aria-label", "Theme")
            .on("change", ({ value }) => Message.PickedTheme({ theme: value === "effect" ? "effect" : "fibre" }))
            .children(
              h.option.attrs({ value: "fibre" }).selected(model.theme === "fibre").children("Fibre"),
              h.option.attrs({ value: "effect" }).selected(model.theme === "effect").children("Effect")
            ),
          h.a.attr("href", repository).class(
            "hidden items-center gap-1 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground no-underline hover:text-foreground md:inline-flex"
          ).children("GitHub", Icon(h, { name: "arrowUpRight", class: "size-3.5" })),
          h.button
            .attrs({ type: "button", "aria-label": "Dark colour scheme", "aria-pressed": model.dark ? "true" : "false" })
            .class(iconButton)
            .on("click", Message.ToggledDark())
            .children(Icon(h, { name: model.dark ? "moon" : "sun", class: "size-[18px]" }))
        )
      )
    )
})

const footerColumns: ReadonlyArray<{
  readonly title: string
  readonly links: ReadonlyArray<{ readonly label: string; readonly href: string; readonly external?: true }>
}> = [
  {
    title: "Components",
    links: [
      { label: "All components", href: `${root}components.html` },
      { label: "Forms and editing", href: `${root}components.html#editing` },
      { label: "Data display", href: `${root}components.html#data` },
      { label: "Charts", href: `${root}components.html#charts` },
      { label: "Agent apps", href: `${root}components.html#agent` }
    ]
  },
  {
    title: "Start",
    links: [
      { label: "Docs", href: `${root}guides/index.html` },
      { label: "Installation", href: `${root}guides/installation.html` },
      { label: "Try an agent", href: `${root}index.html#try` },
      { label: "Design", href: `${root}design.html` },
      { label: "Icons", href: `${root}icons.html` },
      { label: "Themes", href: `${root}index.html#themes` },
      { label: "Install", href: `${root}index.html#install` }
    ]
  },
  {
    title: "Project",
    links: [
      { label: "Roadmap", href: roadmap, external: true },
      { label: "GitHub", href: repository, external: true },
      { label: "Licence", href: `${repository}/blob/main/LICENSE`, external: true }
    ]
  },
  {
    title: "Built on",
    links: [
      { label: "Effect", href: "https://effect.website", external: true },
      { label: "Tailwind CSS", href: "https://tailwindcss.com", external: true },
      { label: "Lucide icons", href: "https://lucide.dev", external: true },
      { label: "AG-UI", href: "https://docs.ag-ui.com", external: true }
    ]
  }
]

const Footer = <Msg>(h: Html.H<Msg>) =>
  h.footer.class("border-t").children(
    h.div.class(cn(container, "px-5 py-14 sm:px-8")).children(
      h.div.class("grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4").children(
        ...footerColumns.map((column) =>
          h.nav.key(column.title).attr("aria-label", column.title).class(
            "md:border-l md:border-dashed md:pl-6 md:first:border-l-0 md:first:pl-0"
          ).children(
            h.h2.class("m-0 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase").children(column.title),
            h.ul.class("m-0 mt-4 grid list-none gap-2.5 p-0 text-sm text-muted-foreground").children(
              ...column.links.map((link) =>
                h.li.key(link.label).children(
                  h.a.attr("href", link.href).class("inline-flex items-center gap-1.5 no-underline hover:text-foreground").children(
                    link.label,
                    link.external === true ? Icon(h, { name: "arrowUpRight", class: "size-3.5" }) : undefined
                  )
                )
              )
            )
          )
        )
      ),
      h.div.class("mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-8").children(
        h.a.attr("href", `${root}index.html`).class("flex items-center gap-2 text-[17px] font-semibold tracking-tight text-foreground no-underline")
          .children(Logo(h), "Fibre UI"),
        h.p.class("m-0 text-[13px] text-muted-foreground").children("MIT licensed")
      ),
      h.p.class("m-0 mt-6 max-w-2xl text-[13px] text-muted-foreground").children(
        "Fibre UI is a community project. It is not affiliated with or endorsed by Effectful Technologies."
      )
    )
  )

/**
 * A page: the skip link, the strip, the header, the page's own content in a
 * framed `main`, and the footer. Each section of `content` draws its own
 * padding and the line under it.
 */
export const page = <Msg>(
  h: Html.H<Msg>,
  options: { readonly page: PageName; readonly content: ReadonlyArray<View.Content<Msg>> }
) =>
  h.div.class("min-h-dvh bg-background font-sans text-foreground").children(
    h.a.attr("href", "#main").class(
      "sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:border " +
        "focus:bg-background focus:px-3 focus:py-2 focus:text-sm"
    ).children("Skip to content"),
    h.aside.attr("aria-label", "Project status").class("border-b bg-card/50").children(
      h.a.attr("href", roadmap).class(
        "flex h-9 items-center justify-center gap-2 px-4 font-mono text-[11px] tracking-[0.14em] text-muted-foreground " +
          "uppercase no-underline hover:text-foreground"
      ).children(
        h.span.children("// Early days", h.span.class("hidden sm:inline").children(` · v${version}`), " · see the roadmap"),
        Icon(h, { name: "arrowRight", class: "size-3.5" })
      )
    ),
    Header(h, { key: "header", props: { page: options.page } }),
    h.main.attr("id", "main").class(cn(container, "border-x")).children(...options.content),
    Footer(h)
  )
