// The icons page: every Lucide icon on one board, drawn with Fibre's `Icon`
// part, so the board shows them as an app will. Search matches names and
// Lucide's own tags. The board is one Tab stop: the arrow keys move across
// and down, and the icon in focus is the one shown in detail.
import { Effect, Layer, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { BrowserHost, Html, HtmlCommand, HtmlSubscription } from "effect/ui/html"
import { type IconNode, icons } from "lucide"
import { CopyButton } from "#ui/copy-button"
import { Icon } from "#ui/icon"
import { SearchInput, searchInputRef } from "#ui/search-input"
import { SegmentedControl } from "#ui/segmented-control"
import { cn } from "#lib/cn"
import { Eyebrow, page } from "./shell.ts"

// Lucide's search words, from its own `tags.json`, loaded only on this page.
const tags: Readonly<Record<string, ReadonlyArray<string>>> = (await import("lucide-static/tags.json")).default

/** `chevron-down` is `ChevronDown` in `lucide`. */
const pascal = (name: string) => name.split("-").map((word) => word[0]!.toUpperCase() + word.slice(1)).join("")

/** Every current icon, by its file name. Lucide's old aliases are left out: each has a current name. */
const all: ReadonlyArray<{ readonly name: string; readonly component: string; readonly node: IconNode; readonly tags: ReadonlyArray<string> }> =
  Object.entries(tags).flatMap(([name, words]) => {
    const node = icons[pascal(name) as keyof typeof icons] as IconNode | undefined
    return node === undefined ? [] : [{ name, component: pascal(name), node, tags: words }]
  })

/**
 * The icons that match every word of the query, in a name or a tag, best
 * first: every word in the name, then the icons that have the words among
 * their first tags (Lucide lists an icon's closest meanings first, so
 * "delete" finds the bins before every icon with a minus), then the rest.
 */
const search = (query: string) => {
  const words = query.toLowerCase().split(/\s+/).filter((word) => word !== "")
  if (words.length === 0) return all
  const score = (icon: (typeof all)[number]) =>
    words.every((word) => icon.name.includes(word))
      ? 0
      : 1 + Math.max(...words.map((word) => {
        const at = icon.tags.findIndex((tag) => tag.includes(word))
        return icon.name.includes(word) ? 0 : at === -1 ? icon.tags.length : at
      }))
  return all
    .filter((icon) => words.every((word) => icon.name.includes(word) || icon.tags.some((tag) => tag.includes(word))))
    .map((icon) => ({ icon, score: score(icon) }))
    .sort((a, b) => a.score - b.score)
    .map(({ icon }) => icon)
}

const Tile = Html.ref("IconTile", "li")

const strokes = ["1.5", "1.75", "2", "2.5"] as const
const sizes = [{ value: "16", class: "size-4" }, { value: "20", class: "size-5" }, { value: "24", class: "size-6" }] as const

const Message = UiSchema.TaggedEnum({
  Searched: { query: Schema.String },
  Cleared: {},
  Picked: { name: Schema.String },
  Pressed: { name: Schema.String, key: Schema.String },
  Stroked: { value: Schema.String },
  Sized: { value: Schema.String },
  Widened: { sm: Schema.Boolean },
  Widest: { xl: Schema.Boolean }
})

/** Columns on the board at each width: kept in step with the grid's classes below. */
const columnsOf = (model: { readonly sm: boolean; readonly xl: boolean }) => (model.xl ? 8 : model.sm ? 6 : 4)

const Board = Html.component({
  name: "IconBoard",
  model: Schema.Struct({
    query: Schema.String,
    picked: Schema.String,
    stroke: Schema.String,
    size: Schema.String,
    sm: Schema.Boolean,
    xl: Schema.Boolean
  }),
  message: Message
}).make({
  init: () => ({
    query: "",
    picked: all[0]?.name ?? "",
    stroke: "1.75",
    size: "24",
    sm: matchMedia("(min-width: 640px)").matches,
    xl: matchMedia("(min-width: 1280px)").matches
  }),
  update: {
    Searched: ($, { query }) => ({ ...$.model, query }),
    Cleared: ($) =>
      $.set({ ...$.model, query: "" }).run(HtmlCommand.Focus.make({ ref: searchInputRef("icon-search") }).pipe(Command.asNoop)),
    Picked: ($, { name }) => ({ ...$.model, picked: name }),
    Pressed: ($, { key, name }) => {
      const shown = search($.model.query)
      const at = shown.findIndex((icon) => icon.name === name)
      const columns = columnsOf($.model)
      const to = key === "ArrowRight"
        ? at + 1
        : key === "ArrowLeft"
        ? at - 1
        : key === "ArrowDown"
        ? at + columns
        : key === "ArrowUp"
        ? at - columns
        : key === "Home"
        ? 0
        : key === "End"
        ? shown.length - 1
        : at
      const next = shown[Math.min(Math.max(to, 0), shown.length - 1)]
      return next === undefined || next.name === name
        ? $.model
        : $.set({ ...$.model, picked: next.name }).run(HtmlCommand.Focus.make({ ref: Tile.at(next.name) }).pipe(Command.asNoop))
    },
    Stroked: ($, { value }) => ({ ...$.model, stroke: value }),
    Sized: ($, { value }) => ({ ...$.model, size: value }),
    Widened: ($, { sm }) => ({ ...$.model, sm }),
    Widest: ($, { xl }) => ({ ...$.model, xl })
  },
  subscriptions: () => [
    HtmlSubscription.onMediaQuery("(min-width: 640px)", (sm) => Message.Widened({ sm })),
    HtmlSubscription.onMediaQuery("(min-width: 1280px)", (xl) => Message.Widest({ xl }))
  ],
  view: (h, model) => {
    const shown = search(model.query)
    // The picked icon if it's still shown, else the first shown: the board's one Tab stop.
    const current = shown.find((icon) => icon.name === model.picked) ?? shown[0]
    const sizeClass = sizes.find((each) => each.value === model.size)?.class ?? "size-6"
    const usage = current === undefined
      ? ""
      : `import { ${current.component} } from "lucide"\nimport { Icon } from "#ui/icon"\n\nIcon(h, { icon: ${current.component} })`
    const detail = current === undefined
      ? h.p.class("m-0 text-sm text-muted-foreground").children("Pick an icon to see how to use it.")
      : h.div.class("grid gap-4").children(
        h.div.class("grid aspect-[4/3] place-items-center rounded-lg border bg-background").children(
          Icon(h, { icon: current.node, class: "size-16" })
        ),
        h.div.class("grid gap-1").children(
          h.h2.class("m-0 font-mono text-base font-semibold break-all").attr("id", "picked-icon").children(current.name),
          h.p.class("m-0 font-mono text-[12px] text-muted-foreground").children(current.component)
        ),
        h.div.class("flex flex-wrap gap-2").children(
          CopyButton(h, {
            key: "copy-name",
            props: { text: current.component, label: `Copy ${current.component}`, showLabel: true, variant: "outline", size: "sm" }
          }),
          CopyButton(h, {
            key: "copy-usage",
            props: { text: usage, label: "Copy the code", showLabel: true, variant: "outline", size: "sm" }
          })
        ),
        h.pre.class("m-0 overflow-x-auto rounded-md border bg-muted p-3 font-mono text-[12px] leading-relaxed").attrs({
          tabindex: "0",
          "aria-label": `Code for ${current.name}`
        }).children(h.code.children(usage)),
        ...(current.tags.length === 0 ? [] : [
          h.div.class("grid gap-1.5").children(
            h.h3.class("m-0 font-mono text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase").children("Found by"),
            h.ul.attr("role", "list").class("m-0 flex list-none flex-wrap gap-1 p-0").children(
              ...current.tags.slice(0, 16).map((tag) =>
                h.li.key(tag).class("rounded-sm bg-secondary px-1.5 py-0.5 text-[12px] text-secondary-foreground").children(tag)
              )
            )
          )
        ]),
        h.a.attrs({ href: `https://lucide.dev/icons/${current.name}` }).class(
          "text-[13px] text-brand underline underline-offset-4"
        ).children(`${current.name} on lucide.dev`)
      )
    return page(h, {
      page: "icons",
      content: [
        h.section.class("relative border-b px-5 pt-16 pb-12 sm:px-10 lg:pt-20").children(
          h.div.class("grid-lines pointer-events-none absolute inset-0").attr("aria-hidden", "true"),
          h.div.class("relative").children(
            Eyebrow(h).children("// Icons"),
            h.h1.class("m-0 mt-4 max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-[48px] sm:leading-[1.1]").children(
              `${all.length.toLocaleString("en-GB")} icons`
            ),
            h.p.class("m-0 mt-5 max-w-2xl text-lg text-pretty text-muted-foreground").children(
              "Every icon from ",
              h.a.attr("href", "https://lucide.dev").class("text-foreground underline underline-offset-4").children("Lucide"),
              ", drawn with Fibre's Icon part: they take the text colour and the theme's stroke, so they change with it. " +
                "Lucide is ISC licensed."
            ),
            h.div.class("mt-6 flex max-w-xl items-center gap-1 rounded-md border bg-card py-1 pr-1 pl-3").children(
              h.code.class("truncate font-mono text-xs").children("bunx shadcn@latest add @fibre/icon"),
              CopyButton(h, {
                key: "copy-install",
                props: { text: "bunx shadcn@latest add @fibre/icon", label: "Copy the command that adds Icon", size: "icon-sm", variant: "ghost" }
              })
            )
          )
        ),
        // Sticky from tablet width; a phone's header is two rows, so there it scrolls away.
        h.div.class("z-10 flex flex-wrap items-center gap-3 border-b sm:sticky sm:top-16 bg-background/90 px-5 py-3 backdrop-blur sm:px-10").children(
          SearchInput(h, {
            key: "icon-search",
            label: "Search the icons",
            value: model.query,
            placeholder: "Search by name or meaning: delete, arrow, warning…",
            onUpdate: (query) => Message.Searched({ query }),
            onClear: () => Message.Cleared(),
            class: "min-w-56 flex-1"
          }),
          h.div.class("flex flex-wrap items-center gap-3").children(
            h.span.class("flex items-center gap-2 text-[13px] text-muted-foreground").children(
              h.span.attr("aria-hidden", "true").children("Stroke"),
              SegmentedControl(h, {
                key: "stroke",
                label: "Stroke width",
                size: "sm",
                value: model.stroke,
                items: strokes.map((value) => ({ value, label: value })),
                onPick: (value) => Message.Stroked({ value })
              })
            ),
            h.span.class("flex items-center gap-2 text-[13px] text-muted-foreground").children(
              h.span.attr("aria-hidden", "true").children("Size"),
              SegmentedControl(h, {
                key: "size",
                label: "Icon size in pixels",
                size: "sm",
                value: model.size,
                items: sizes.map((each) => ({ value: each.value, label: each.value })),
                onPick: (value) => Message.Sized({ value })
              })
            )
          ),
          h.p.attr("role", "status").class("m-0 w-full font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase tabular-nums").children(
            model.query.trim() === ""
              ? `${shown.length.toLocaleString("en-GB")} icons`
              : `${shown.length.toLocaleString("en-GB")} ${shown.length === 1 ? "icon matches" : "icons match"} “${model.query.trim()}”`
          )
        ),
        h.div.class("lg:grid lg:grid-cols-[minmax(0,1fr)_20rem]").style({ "--icon-stroke": model.stroke }).children(
          h.div.class("min-w-0 px-5 py-8 sm:px-10").children(
            shown.length === 0
              ? h.div.class("grid justify-items-start gap-3 py-16").children(
                h.p.class("m-0 text-lg font-medium").children(`No icons match “${model.query.trim()}”.`),
                h.p.class("m-0 text-sm text-muted-foreground").children("Try a broader word, such as “arrow” or “file”, or search for what it means, such as “delete”.")
              )
              : h.ul
                .attrs({ role: "listbox", "aria-label": "Icons", "aria-describedby": "icon-help" })
                .class("m-0 grid list-none grid-cols-4 gap-2 p-0 sm:grid-cols-6 xl:grid-cols-8")
                .children(
                  ...shown.map((icon) => {
                    const on = icon.name === current?.name
                    return h.li
                      .key(icon.name)
                      .ref(Tile.at(icon.name))
                      .attrs({ role: "option", "aria-selected": on ? "true" : "false", tabindex: on ? "0" : "-1", title: icon.name })
                      .class(cn(
                        "grid cursor-pointer content-start justify-items-center gap-2 rounded-md border px-1 pt-4 pb-2 text-muted-foreground " +
                          "[contain-intrinsic-size:auto_6rem] [content-visibility:auto] hover:bg-accent hover:text-foreground",
                        on ? "border-foreground/40 bg-accent text-foreground" : "border-transparent"
                      ))
                      .on("click", Message.Picked({ name: icon.name }))
                      .on("keydown", ({ key }) =>
                        ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(key)
                          ? Message.Pressed({ name: icon.name, key })
                          : undefined, { preventDefault: true })
                      .children(
                        Icon(h, { icon: icon.node, class: sizeClass }),
                        h.span.class("w-full truncate text-center font-mono text-[10px]").children(icon.name)
                      )
                  })
                ),
            h.p.attr("id", "icon-help").class("sr-only").children(
              "Arrow keys move between icons, and Home and End go to the first and last. The icon in focus is shown in the icon detail, after the board."
            )
          ),
          h.aside.attr("aria-label", "Icon detail").class(
            "sticky bottom-0 z-10 border-t bg-background/95 px-5 py-3 backdrop-blur sm:px-10 " +
              "lg:static lg:border-t-0 lg:border-l lg:bg-transparent lg:px-6 lg:py-8 lg:backdrop-blur-none"
          ).children(
            // A phone gets the essentials in a bar along the bottom; a wide screen gets the whole panel beside the board.
            current === undefined ? "" : h.div.class("flex items-center gap-3 lg:hidden").children(
              Icon(h, { icon: current.node, class: "size-6" }),
              h.span.class("min-w-0 flex-1 truncate font-mono text-[13px] font-medium").children(current.component),
              CopyButton(h, { key: "copy-name-bar", props: { text: current.component, label: `Copy ${current.component}`, variant: "outline", size: "icon-sm", title: `Copy ${current.component}` } }),
              CopyButton(h, { key: "copy-usage-bar", props: { text: usage, label: "Copy the code", showLabel: true, variant: "outline", size: "sm" } })
            ),
            h.div.class("hidden lg:sticky lg:top-40 lg:block").children(detail)
          )
        )
      ]
    })
  }
})

Effect.runFork(Layer.launch(BrowserHost.mount(Board, {}, document.getElementById("app")!)))
