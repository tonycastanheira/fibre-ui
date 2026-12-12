import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, Markdown } from "effect/ui/html"
import { PreviewCard } from "effect/ui/kit"
import { ChevronRight } from "lucide"
import { cn } from "#lib/cn"
import { buttonVariants } from "#ui/button"
import { Icon } from "#ui/icon"
import { PreviewCardArrow, PreviewCardMeta, PreviewCardPopup, PreviewCardPositioner } from "#ui/preview-card"

/**
 * One source an answer draws on. `url` must be relative or `http(s):`,
 * `mailto:` or `tel:`; any other link is shown as text, not followed.
 */
export const Source = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  url: Schema.String,
  /** Where it's from, such as the site's name. Defaults to the URL's host. */
  site: Schema.optionalKey(Schema.String),
  /** A line or two from it, as quoted to the model. */
  snippet: Schema.optionalKey(Schema.String),
  /** The page the passage is on, from 1, for a document such as a PDF. */
  page: Schema.optionalKey(Schema.Number),
  /** The words the answer rests on, a few sentences. A citation of a source with a passage previews it. */
  passage: Schema.optionalKey(Schema.String)
})

export type Source = typeof Source.Type

/** Every piece of text the sources and their citations show or say to a screen reader. */
export type SourcesLabels = {
  /** The summary the list is folded under, given how many sources there are, such as "Used 3 sources". */
  readonly summary: (options: { readonly count: number }) => string
  /** A source card's name: its number, title and site, such as "1. Annual report, example.com". */
  readonly source: (options: { readonly number: string; readonly title: string; readonly site: string }) => string
  /** Added in brackets to the name of a link that opens in a new tab. */
  readonly newTab: string
  /** A citation's name, such as "Source 1: Annual report". */
  readonly citation: (options: { readonly number: string; readonly title: string }) => string
  /** The page a passage is on, in the preview, such as "Page 4". `page` is already formatted. */
  readonly page: (options: { readonly page: string }) => string
  /** The preview's button that opens the source. */
  readonly open: string
}

/** The English defaults. */
export const sourcesLabels: SourcesLabels = {
  summary: ({ count }) => (count === 1 ? "Used 1 source" : `Used ${count} sources`),
  source: ({ number, site, title }) => `${number}. ${title}, ${site}`,
  newTab: "opens in a new tab",
  citation: ({ number, title }) => `Source ${number}: ${title}`,
  page: ({ page }) => `Page ${page}`,
  open: "Open source"
}

// Labels hold functions, which a Schema can't describe: this checks only that
// it's an object, and types it.
const Labels = Schema.declare((input: unknown): input is SourcesLabels => typeof input === "object" && input !== null)

const host = (url: string) => {
  try {
    return new URL(url).host || url
  } catch {
    return url
  }
}

const external = (url: string) => /^https?:/i.test(url.trim())

const formatNumber = (options: { readonly value: number; readonly locale: string | undefined }) =>
  new Intl.NumberFormat(options.locale, { useGrouping: false }).format(options.value)

/** A link that only goes somewhere a reply is allowed to send someone. */
const sourceLink = <Msg>(h: Html.H<Msg>, source: Source) =>
  Markdown.isAllowedUrl(source.url)
    ? h.a.attrs({
      href: source.url,
      ...(external(source.url) ? { target: "_blank", rel: "noopener noreferrer" } : {})
    })
    : h.span

const markerClass =
  "inline-grid min-w-[1.5em] place-items-center rounded-full bg-muted px-1 py-0.5 font-medium text-muted-foreground " +
  "no-underline hover:bg-brand-wash hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"

const supClass = "mx-0.5 align-super text-[0.7em] leading-none"

// The events the previewing citation sends its parent: the person asked to open the source.
const CitationEvents = UiSchema.TaggedEnum({ Opened: { source: Source } })

const CitationMessage = UiSchema.TaggedEnum({
  RequestedOpen: {},
  RequestedClose: {},
  Opened: {}
})

// A citation whose source has a passage: the marker, with a preview card that
// opens on hover and keyboard focus. The card's open state is its own, so a
// citation stays a one-line call in the app's text.
const CitationPreview = Html.component({
  name: "Citation",
  props: Schema.Struct({
    index: Schema.Number,
    source: Source,
    labels: Labels,
    locale: Schema.optionalKey(Schema.String),
    // The app passed `onOpen`, so opening sends `Opened` rather than following the URL.
    opens: Schema.Boolean
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: CitationMessage,
  events: CitationEvents
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpen: () => ({ open: true }),
    RequestedClose: () => ({ open: false }),
    Opened: ($) => $.set({ open: false }).emit(CitationEvents.Opened({ source: $.props.source }))
  },
  view: (h, model) => {
    const { index, labels, locale, opens, source } = h.props
    const number = formatNumber({ value: index, locale })
    const allowed = Markdown.isAllowedUrl(source.url)
    // Every citation of one source shares the passage, so they can share its id.
    const descriptionId = `citation-passage-${source.id.replace(/[^\w-]/g, "-")}`
    // Not a link when the URL can't be followed: the marker then acts as a
    // button that sends `onOpen`.
    const base = allowed
      ? h.a.attrs({
        href: source.url,
        ...(external(source.url) && !opens ? { target: "_blank", rel: "noopener noreferrer" } : {})
      })
      : h.a.attrs({ role: "button", tabindex: "0" })
          .on("keydown", ({ key }) => (key === "Enter" || key === " " ? CitationMessage.Opened() : undefined), { preventDefault: true })
    const opensTab = !opens && allowed && external(source.url)
    const name = labels.citation({ number, title: source.title })
    const marker = (opens ? base.on("click", CitationMessage.Opened(), { preventDefault: true }) : base)
      .class(markerClass)
      .attrs({ "aria-label": opensTab ? `${name} (${labels.newTab})` : name, "aria-describedby": descriptionId })
      .children(number)
    const openButton = opens
      ? h.button.attrs({ type: "button" }).on("click", CitationMessage.Opened())
      : h.a.attrs({
        href: source.url,
        ...(opensTab ? { target: "_blank", rel: "noopener noreferrer", "aria-label": `${labels.open} (${labels.newTab})` } : {})
      })
    return PreviewCard(h, {
      props: { open: model.open, sideOffset: 10 },
      onEmit: {
        RequestedOpen: () => CitationMessage.RequestedOpen(),
        RequestedClose: () => CitationMessage.RequestedClose(),
        Settled: () => undefined
      },
      view: (card) =>
        h.sup.class(supClass).children(
          card.trigger({ element: marker }),
          // The passage, as the marker's description. Hidden, so it's said once.
          h.span.attrs({ id: descriptionId, hidden: "" }).children(source.passage ?? ""),
          // Drawn right after the marker, so Tab goes from it to "Open source".
          card.portal(h.div)?.children(
            PreviewCardPositioner(h, card).children(
              PreviewCardPopup(h, card, { class: "grid gap-2 text-[13px] font-normal" }).children(
                PreviewCardArrow(h, card),
                h.strong.class("font-medium").children(source.title),
                source.page === undefined
                  ? ""
                  : PreviewCardMeta(h).children(labels.page({ page: formatNumber({ value: source.page, locale }) })),
                h.blockquote
                  .class("m-0 border-s-2 border-brand ps-3 text-foreground italic")
                  .children(source.passage ?? ""),
                allowed || opens
                  ? openButton.class(buttonVariants({ variant: "outline", size: "sm", class: "justify-self-start" })).children(labels.open)
                  : ""
              )
            )
          )
        )
    })
  }
})

/**
 * A numbered marker in the text, such as ¹, linking to the source it cites.
 * A screen reader hears "Source 1: the source's title". `index` counts from 1.
 *
 * When the source has a `passage`, resting the pointer on the marker or
 * focusing it with the keyboard opens a card with the source's title, its
 * page, the passage as a quotation and "Open source". Escape closes it. The
 * marker is then a small component of its own, keyed by the source's `id`
 * and `index`: give it a `key` when one view cites the same source with the
 * same number more than once, such as in two answers.
 *
 * A citation that opens an external link in a new tab says so in its name.
 */
export const Citation = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The number shown, counting from 1. Match the source's place in `Sources`. */
    readonly index: number
    /** The source it cites. */
    readonly source: Source
    /**
     * Opens the source in the app, such as in a PDF viewer at its page. When
     * given, clicking the citation and "Open source" send this instead of
     * following the URL.
     */
    readonly onOpen?: ((source: Source) => Msg) | undefined
    /** Words, for another language. See `SourcesLabels`. */
    readonly labels?: Partial<SourcesLabels> | undefined
    /** Formats the numbers, as a BCP 47 tag such as "pt-BR". The browser's language when left out. */
    readonly locale?: string | undefined
    /**
     * Tells citations with a passage apart. `citation-<source id>-<index>` by default, so it is needed only
     * when one view cites the same source with the same number more than once.
     */
    readonly key?: string | undefined
  }
) => {
  const labels: SourcesLabels = { ...sourcesLabels, ...options.labels }
  const { onOpen, source } = options
  if (source.passage !== undefined && (Markdown.isAllowedUrl(source.url) || onOpen !== undefined)) {
    return CitationPreview(h, {
      key: options.key ?? `citation-${source.id}-${options.index}`,
      props: {
        index: options.index,
        source,
        labels,
        opens: onOpen !== undefined,
        ...(options.locale === undefined ? {} : { locale: options.locale })
      },
      onEmit: { Opened: (event) => onOpen?.(event.source) }
    })
  }
  const number = formatNumber({ value: options.index, locale: options.locale })
  const allowed = Markdown.isAllowedUrl(source.url)
  const cited = labels.citation({ number, title: source.title })
  // `sourceLink` opens an external URL in a new tab when there is no `onOpen`; the name says so.
  const name = onOpen === undefined && allowed && external(source.url) ? `${cited} (${labels.newTab})` : cited
  const link = onOpen === undefined
    ? sourceLink(h, source)
    : allowed
    ? h.a.attr("href", source.url).on("click", onOpen(source), { preventDefault: true })
    : h.button.attrs({ type: "button" }).on("click", onOpen(source))
  const marker = link.class(markerClass).attr("title", source.title)
  return h.sup.class(supClass).children(
    allowed || onOpen !== undefined
      ? marker.attr("aria-label", name).children(number)
      // Not a link, so a plain `span`, where an `aria-label` is ignored: the
      // name is real text for a screen reader, and the number is for the eye.
      : marker.children(
        h.span.attr("aria-hidden", "true").children(number),
        h.span.class("sr-only").children(name)
      )
  )
}

/**
 * The sources an answer used, folded under "Used 3 sources". Each is a
 * numbered card with its title, where it's from and a snippet. The numbers
 * match the citations in the text. External links open in a new tab. A
 * screen reader hears each card's link as its number, title and site, and
 * the snippet after it as plain text.
 */
export const Sources = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The sources, in the order their citations number them. */
    readonly sources: ReadonlyArray<Source>
    /** Starts open. */
    readonly open?: boolean | undefined
    /**
     * Opens a source in the app, such as in a PDF viewer at its page. When
     * given, clicking a card sends this instead of following the URL.
     */
    readonly onOpen?: ((source: Source) => Msg) | undefined
    /** Words, for another language. See `SourcesLabels`. */
    readonly labels?: Partial<SourcesLabels> | undefined
    /** Formats the numbers, as a BCP 47 tag such as "pt-BR". The browser's language when left out. */
    readonly locale?: string | undefined
    /** The summary, given how many sources there are. The older form of `labels.summary`, which wins over it. */
    readonly label?: ((count: number) => string) | undefined
    /** Added to an external link's name. The older form of `labels.newTab`, which wins over it. */
    readonly newTabLabel?: string | undefined
    readonly class?: string | undefined
  }
) => {
  const count = options.sources.length
  const legacy = options.label
  const labels: SourcesLabels = {
    ...sourcesLabels,
    ...(legacy === undefined ? {} : { summary: ({ count }) => legacy(count) }),
    ...(options.newTabLabel === undefined ? {} : { newTab: options.newTabLabel }),
    ...options.labels
  }
  const { onOpen } = options
  // With `onOpen`, a card opens the source in the app: no new tab, and a
  // source whose URL can't be followed is a button.
  const cardLink = (source: Source) =>
    onOpen === undefined
      ? sourceLink(h, source)
      : Markdown.isAllowedUrl(source.url)
      ? h.a.attr("href", source.url).on("click", onOpen(source), { preventDefault: true })
      : h.button.attrs({ type: "button" }).on("click", onOpen(source))
  const named = (source: Source) => Markdown.isAllowedUrl(source.url) || onOpen !== undefined
  return h.details
    .class(cn("group/sources text-[13px]", options.class))
    .attrs({ "data-sources": String(count), ...(options.open === true ? { open: "" } : {}) })
    .children(
      h.summary
        .class(
          "inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md px-1.5 py-1 text-muted-foreground " +
            "hover:bg-accent hover:text-accent-foreground [&::-webkit-details-marker]:hidden"
        )
        .children(
          Icon(h, {
            icon: ChevronRight,
            class: "size-3.5 transition-transform motion-reduce:transition-none rtl:-scale-x-100 group-open/sources:rotate-90 rtl:group-open/sources:-rotate-90"
          }),
          labels.summary({ count })
        ),
      h.ol.attr("role", "list").class("m-0 mt-2 grid list-none gap-2 p-0 sm:grid-cols-2").children(
        ...options.sources.map((source, index) => {
          const number = formatNumber({ value: index + 1, locale: options.locale })
          const name = labels.source({ number, title: source.title, site: source.site ?? host(source.url) })
          const newTab = onOpen === undefined && Markdown.isAllowedUrl(source.url) && external(source.url)
          // The card is the list item; the link inside it is stretched over
          // the whole card, so the card is one target. The snippet sits
          // outside the link, so the link's visible words are all in its
          // name, in the same order: the number, the title, the site.
          return h.li
            .class(
              "relative grid min-w-0 content-start gap-1 rounded-md border bg-card p-3 has-[:is(a,button):hover]:bg-accent/60 " +
                "has-[:is(a,button):focus-visible]:outline-2 has-[:is(a,button):focus-visible]:outline-offset-2 has-[:is(a,button):focus-visible]:outline-ring"
            )
            .children(
              cardLink(source)
                .class(
                  "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1 text-start text-foreground no-underline " +
                    "focus-visible:outline-none after:absolute after:inset-0 after:rounded-md"
                )
                .attrs(named(source) ? { "aria-label": newTab ? `${name} (${labels.newTab})` : name } : {})
                .children(
                  h.span
                    .class("col-start-1 row-start-1 grid size-5 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium text-muted-foreground")
                    .attr("aria-hidden", "true")
                    .children(number),
                  // Grid items run together as text; the spaces keep the words apart.
                  " ",
                  // Drawn under the site, but first in the source after the number.
                  h.span.class("col-span-2 row-start-2 line-clamp-2 font-medium").children(source.title),
                  " ",
                  h.span.class("col-start-2 row-start-1 truncate text-xs text-muted-foreground").children(source.site ?? host(source.url))
                ),
              source.snippet === undefined ? "" : h.span.class("line-clamp-2 text-muted-foreground").children(source.snippet)
            )
        })
      )
    )
}
