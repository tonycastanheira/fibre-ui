// What every page of the site shares: the themes' CSS, the header with its
// theme picker and dark-mode switch, and the footer.
import "./app.css"
import { Effect, Schema } from "effect"
import type { View } from "effect/ui"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Theme } from "fibre-ui"
import { cn } from "#lib/cn"

const style = document.createElement("style")
style.textContent = [Theme.toCss({ theme: Theme.fibre, isDefault: true }), Theme.toCss({ theme: Theme.effect })].join("\n")
document.head.append(style)

export const repository = "https://github.com/tonycastanheira/fibre-ui"

const ThemeName = Schema.Literals(["fibre", "effect"])

// The colour scheme and theme go on the root element, and are remembered.
// `index.html` reads them back before the first paint.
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

const icon = <Msg>(h: Html.H<Msg>, d: string) =>
  h.svg.class("size-4").attrs({ viewBox: "0 0 24 24", "aria-hidden": "true" }).children(
    h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" })
  )

/** The mark: three strands twisted into one. */
export const Logo = <Msg>(h: Html.H<Msg>) =>
  h.svg.class("size-6 text-brand").attrs({ viewBox: "0 0 24 24", "aria-hidden": "true" }).children(
    ...["M4 18C8 18 9 6 13 6s5 12 7 12", "M4 12c4 0 6-6 9-6", "M4 6c5 0 6 12 10 12s4-6 6-6"].map((d) =>
      h.path.attrs({ d, fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" })
    )
  )

const Header = Html.component({
  name: "SiteHeader",
  props: Schema.Struct({ page: Schema.Literals(["home", "components"]) }),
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
  view: (h, model) => {
    const link = (page: "home" | "components", href: string, label: string) =>
      h.a
        .class(cn(
          "rounded-md px-2.5 py-1.5 text-[13px] no-underline hover:bg-accent hover:text-accent-foreground",
          h.props.page === page ? "font-medium text-foreground" : "text-muted-foreground"
        ))
        .attrs({ href, ...(h.props.page === page ? { "aria-current": "page" } : {}) })
        .children(label)
    return h.header.class("sticky top-0 z-30 border-b bg-background/85 backdrop-blur").children(
      h.div.class("mx-auto flex h-14 max-w-6xl items-center gap-3 px-4").children(
        h.a.class("mr-2 flex items-center gap-2 font-semibold no-underline").attr("href", "./index.html").children(Logo(h), "Fibre UI"),
        h.nav.class("flex items-center gap-1").attr("aria-label", "Site").children(
          link("home", "./index.html", "Home"),
          link("components", "./components.html", "Components")
        ),
        h.div.class("ml-auto flex items-center gap-2").children(
          h.label.class("flex items-center gap-2 text-[13px] text-muted-foreground").children(
            h.span.class("max-sm:hidden").attr("aria-hidden", "true").children("Theme"),
            h.select
              .class("h-8 rounded-md border border-input bg-background px-2 text-[13px] text-foreground")
              .attr("aria-label", "Theme")
              .on("change", ({ value }) => Message.PickedTheme({ theme: value === "effect" ? "effect" : "fibre" }))
              .children(
                h.option.attrs({ value: "fibre" }).selected(model.theme === "fibre").children("Fibre"),
                h.option.attrs({ value: "effect" }).selected(model.theme === "effect").children("Effect")
              )
          ),
          h.button
            .class("grid size-8 place-items-center rounded-md border bg-background hover:bg-accent")
            .attrs({ type: "button", "aria-label": "Dark mode", "aria-pressed": model.dark ? "true" : "false" })
            .on("click", Message.ToggledDark())
            .children(icon(h, model.dark ? "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" : "M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z")),
          h.a
            .class("grid size-8 place-items-center rounded-md border bg-background hover:bg-accent")
            .attrs({ href: repository, "aria-label": "Fibre UI on GitHub" })
            .children(
              h.svg.class("size-4").attrs({ viewBox: "0 0 24 24", "aria-hidden": "true" }).children(
                h.path.attrs({
                  fill: "currentColor",
                  d: "M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z"
                })
              )
            )
        )
      )
    )
  }
})

/** A page: the header, the page's own content in `main`, and the footer. */
export const page = <Msg>(
  h: Html.H<Msg>,
  options: { readonly page: "home" | "components"; readonly content: ReadonlyArray<View.Content<Msg>> }
) =>
  h.div.class("min-h-dvh bg-background font-sans text-foreground").children(
    h.a
      .class("sr-only z-50 rounded-md bg-background px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2")
      .attr("href", "#main")
      .children("Skip to content"),
    Header(h, { key: "header", props: { page: options.page } }),
    h.main.attr("id", "main").class("mx-auto max-w-6xl px-4 pb-24").children(...options.content),
    h.footer.class("border-t").children(
      h.div.class("mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground").children(
        h.span.children("Fibre UI, MIT licence. Built with Effect UI, on effectcn."),
        h.a.class("hover:text-foreground").attr("href", repository).children("Source on GitHub")
      )
    )
  )
