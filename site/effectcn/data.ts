// effectcn's layout, feedback and data-display components, one live demo each.
// Demos that keep state (a toast to show, a bar to advance, rows to swipe
// away) are small components of their own, so the gallery holds none of it.
import { Effect, Schema } from "effect"
import { Command, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  Accordion,
  AccordionItem,
  Avatar,
  Collapsible,
  Meter,
  Progress,
  ScrollArea,
  Swipe,
  ToastProvider,
  VirtualGrid,
  VirtualList
} from "effect/ui/kit"
import {
  AccordionContent,
  AccordionHeader,
  AccordionItemRoot,
  AccordionPanel,
  AccordionRoot,
  AccordionTrigger
} from "#ui/accordion"
import { Alert, AlertActions, AlertDescription, AlertTitle } from "#ui/alert"
import { AvatarCount, AvatarFallback, AvatarGroup, AvatarImage, AvatarRoot, AvatarStatus } from "#ui/avatar"
import { Badge, BadgeDot } from "#ui/badge"
import { buttonVariants } from "#ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "#ui/card"
import { CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger } from "#ui/collapsible"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "#ui/empty"
import { MeterIndicator, MeterLabel, MeterRing, MeterRoot, MeterTrack, MeterValue } from "#ui/meter"
import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue } from "#ui/progress"
import { ScrollAreaContent, ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaViewport } from "#ui/scroll-area"
import { Separator } from "#ui/separator"
import { Skeleton } from "#ui/skeleton"
import { Spinner } from "#ui/spinner"
import { swipeActionVariants, swipeCollapseVariants, swipeTrackVariants, swipeUnderlayVariants, swipeVariants } from "#ui/swipe"
import { Table, TableBody, TableCaption, TableCell, TableContainer, TableFooter, TableHead, TableHeader, TableRow } from "#ui/table"
import {
  Timeline,
  TimelineBody,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineHeader,
  TimelineItem,
  TimelineSeparator,
  TimelineTime,
  TimelineTitle
} from "#ui/timeline"
import { Toaster } from "#ui/toast"
import { VirtualGridBody, VirtualGridCell, VirtualGridHeader, VirtualGridHeaderCell, VirtualGridRow, VirtualGridTable, VirtualGridViewport } from "#ui/virtual-grid"
import { VirtualListItem, VirtualListItems, VirtualListViewport } from "#ui/virtual-list"
import type { Entry } from "../catalogue.ts"

const icon = <Msg>(h: Html.H<Msg>, d: string) =>
  h.svg.attrs({ viewBox: "0 0 24 24", "aria-hidden": "true" }).children(
    h.path.attrs({
      d,
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    })
  )

const paths = {
  info: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM12 16v-4.5M12 8h.01",
  warning: "M10.3 3.9 2.4 17.5a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0ZM12 9v4M12 16.5h.01",
  error: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM15 9l-6 6M9 9l6 6",
  check: "M5 12.5 10 17l9-10",
  folder: "M3 6.5A1.5 1.5 0 0 1 4.5 5h4l2 2.5h9A1.5 1.5 0 0 1 21 9v8.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5Z",
  rocket: "M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M14.5 4.5c3-1.5 5-1 5-1s.5 2-1 5L12 15l-3-3ZM9 12l-3-.5L8 9h3M12 15l.5 3L15 16v-3",
  commit: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM2 12h6M16 12h6"
} as const

const button = <Msg>(
  h: Html.H<Msg>,
  options: { readonly variant?: "default" | "secondary" | "outline" | "ghost"; readonly size?: "default" | "sm" } = {}
) =>
  h.button
    .class(buttonVariants({ variant: options.variant ?? "outline", size: options.size ?? "sm" }))
    .attr("type", "button")

// ---------------------------------------------------------------------------
// Toast: a button below the provider asks it for a toast.

const ToastMessage = UiSchema.TaggedEnum({ ClickedSave: {}, ClickedFail: {} })

const ToastButtons = Html.component({
  name: "EcToastButtons",
  model: Schema.Struct({ count: Schema.Number }),
  message: ToastMessage
}).make({
  init: () => ({ count: 0 }),
  update: {
    ClickedSave: ($) =>
      $.set({ count: $.model.count + 1 }).send(ToastProvider, {
        _tag: "RequestedAdd",
        toast: {
          id: `ec-toast-saved-${$.model.count}`,
          title: "Draft saved",
          description: "Your changes are safe. Nobody else can see them yet.",
          type: "success"
        }
      }),
    ClickedFail: ($) =>
      $.set({ count: $.model.count + 1 }).send(ToastProvider, {
        _tag: "RequestedAdd",
        toast: {
          id: `ec-toast-failed-${$.model.count}`,
          title: "Couldn't publish",
          description: "The connection dropped. Try again in a moment.",
          type: "error",
          priority: "high"
        }
      })
  },
  view: (h) =>
    h.div.class("flex flex-wrap gap-2").children(
      button(h, { variant: "default" }).on("click", ToastMessage.ClickedSave()).children("Save draft"),
      button(h).on("click", ToastMessage.ClickedFail()).children("Publish (fails)")
    )
})

// ---------------------------------------------------------------------------
// Progress: a bar the reader can advance.

const ProgressMessage = UiSchema.TaggedEnum({ Advanced: {}, Reset: {} })

const ProgressDemo = Html.component({
  name: "EcProgressDemo",
  model: Schema.Struct({ value: Schema.Number }),
  message: ProgressMessage
}).make({
  init: () => ({ value: 40 }),
  update: {
    Advanced: ($) => ({ value: Math.min(100, $.model.value + 20) }),
    Reset: () => ({ value: 0 })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-sm gap-6").children(
      Progress(h, {
        key: "ec-progress-upload",
        props: { value: model.value },
        view: (progress) =>
          ProgressRoot(h, progress, { variant: model.value >= 100 ? "success" : "default" }).children(
            ProgressLabel(h, progress).children(model.value >= 100 ? "Uploaded report.pdf" : "Uploading report.pdf"),
            ProgressValue(h, progress),
            ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
          )
      }),
      h.div.class("flex gap-2").children(
        button(h).attr("disabled", model.value >= 100 ? "" : undefined).on("click", ProgressMessage.Advanced()).children("Add 20%"),
        button(h, { variant: "ghost" }).on("click", ProgressMessage.Reset()).children("Reset")
      ),
      Progress(h, {
        key: "ec-progress-indeterminate",
        props: { value: null },
        view: (progress) =>
          ProgressRoot(h, progress, { size: "sm" }).children(
            ProgressLabel(h, progress).children("Checking links"),
            ProgressValue(h, progress),
            ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
          )
      })
    )
})

// ---------------------------------------------------------------------------
// Accordion: which questions are open lives in the demo's model.

const questions = [
  { id: "install", question: "How do I install a component?", answer: "Run the shadcn CLI with its name. The source lands in your project, so you can change it." },
  { id: "themes", question: "Does it follow my theme?", answer: "Yes. Every colour is a theme token, in light and dark." },
  { id: "keyboard", question: "Can I use it with a keyboard?", answer: "Tab moves between the questions, and Enter or Space opens one." }
] as const

const AccordionMessage = UiSchema.TaggedEnum({ Toggled: { open: Schema.Array(Schema.String) } })

const AccordionDemo = Html.component({
  name: "EcAccordionDemo",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: AccordionMessage
}).make({
  init: () => ({ open: ["install"] }),
  update: { Toggled: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Accordion(h, {
      key: "ec-accordion-faq",
      props: { value: model.open },
      onEmit: { Toggled: ({ value }) => AccordionMessage.Toggled({ open: value }) },
      view: (accordion) =>
        AccordionRoot(h, accordion, { variant: "card", class: "max-w-md" }).children(
          questions.map((entry, index) =>
            AccordionItem(h, {
              key: `ec-accordion-${entry.id}`,
              props: { value: entry.id, index },
              view: (item) =>
                AccordionItemRoot(h, item).children(
                  AccordionHeader(h, item).children(AccordionTrigger(h, item).children(entry.question)),
                  AccordionPanel(h, item)?.children(AccordionContent(h).children(h.p.children(entry.answer)))
                )
            })
          )
        )
    })
})

// ---------------------------------------------------------------------------
// Collapsible: a list that shows its last few items on request.

const CollapsibleMessage = UiSchema.TaggedEnum({ Toggled: { open: Schema.Boolean } })

const files = ["tailwind.css", "theme.ts", "button.ts", "card.ts", "dialog.ts"] as const

const CollapsibleDemo = Html.component({
  name: "EcCollapsibleDemo",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: CollapsibleMessage
}).make({
  init: () => ({ open: false }),
  update: { Toggled: (_, { open }) => ({ open }) },
  view: (h, model) =>
    Collapsible(h, {
      key: "ec-collapsible-files",
      props: { open: model.open },
      onEmit: { Toggled: ({ open }) => CollapsibleMessage.Toggled({ open }), Settled: () => undefined },
      view: (collapsible) =>
        CollapsibleRoot(h, collapsible, { class: "max-w-xs rounded-lg border bg-card p-1.5" }).children(
          h.ul.class("m-0 grid list-none gap-0.5 p-0 text-[13px]").children(
            files.slice(0, 2).map((file) => h.li.key(file).class("px-2.5 py-1.5 font-mono").children(file))
          ),
          CollapsiblePanel(h, collapsible)?.children(
            h.ul.class("m-0 grid list-none gap-0.5 p-0 text-[13px]").children(
              files.slice(2).map((file) => h.li.key(file).class("px-2.5 py-1.5 font-mono").children(file))
            )
          ),
          CollapsibleTrigger(h, collapsible).children(model.open ? "Show fewer files" : `Show ${files.length - 2} more files`)
        )
    })
})

// ---------------------------------------------------------------------------
// Swipe: notifications that swipe away, or leave from a button.

const initialNotices = [
  { id: "invoice", title: "Invoice #2041 was paid", from: "Billing" },
  { id: "review", title: "Sam asked you to review a change", from: "Code review" },
  { id: "deploy", title: "The site deployed to production", from: "Deploys" }
] as const

const Notice = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  from: Schema.String,
  leaving: Schema.NullOr(Swipe.Direction),
  swiping: Schema.Boolean
})

const fresh = () => initialNotices.map((notice) => ({ ...notice, leaving: null, swiping: false }))

const SwipeMessage = UiSchema.TaggedEnum({
  Swiped: { id: Schema.String, event: Swipe.Event },
  Pressed: { id: Schema.String, direction: Swipe.Direction },
  Removed: { id: Schema.String },
  Restored: {}
})

// The row's exit and the fold below it take 340ms; then it leaves the list.
const RemoveLater = Command.make("ec/RemoveLater", { args: { id: Schema.String } }, ({ id }) =>
  Effect.sleep("340 millis").pipe(Effect.as(SwipeMessage.Removed({ id }))))

const SwipeDemo = Html.component({
  name: "EcSwipeDemo",
  model: Schema.Struct({ notices: Schema.Array(Notice) }),
  message: SwipeMessage
}).make({
  init: () => ({ notices: fresh() }),
  update: {
    Swiped: ($, { id, event }) => {
      const notices = $.model.notices.map((notice) =>
        notice.id !== id
          ? notice
          : event._tag === "Started"
          ? { ...notice, swiping: true }
          : event._tag === "Cancelled"
          ? { ...notice, swiping: false }
          : { ...notice, swiping: false, leaving: event.direction }
      )
      return event._tag === "Dismissed" ? $.set({ notices }).run(RemoveLater.make({ id })) : { notices }
    },
    Pressed: ($, { id, direction }) =>
      $.set({
        notices: $.model.notices.map((notice) => notice.id === id ? { ...notice, leaving: direction } : notice)
      }).run(RemoveLater.make({ id })),
    Removed: ($, { id }) => ({ notices: $.model.notices.filter((notice) => notice.id !== id) }),
    Restored: () => ({ notices: fresh() })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-md gap-3").children(
      model.notices.length === 0
        ? h.p.class("m-0 rounded-md border border-dashed px-3.5 py-6 text-center text-[13px] text-muted-foreground")
          .children("All caught up.")
        : h.ul.class("m-0 list-none p-0").attr("aria-label", "Notifications").children(
          model.notices.map((notice) =>
            h.li.key(notice.id).class(swipeCollapseVariants({ class: "pb-2" })).children(
              h.div.class(swipeTrackVariants()).children(
                h.div.class(swipeUnderlayVariants()).attr("aria-hidden", "true").children(
                  h.span.class(swipeActionVariants({ tone: "success" })).children(icon(h, paths.check), "Archive"),
                  h.span.class(swipeActionVariants({ tone: "destructive" })).children("Delete", icon(h, paths.error))
                ),
                h.div
                  .class(swipeVariants({ variant: "row", class: "rounded-md border" }))
                  .attrs({
                    "data-swiping": notice.swiping ? "" : undefined,
                    "data-swipe-direction": notice.leaving ?? undefined
                  })
                  .onMount(
                    Swipe.TrackSwipe({ directions: notice.leaving === null ? ["left", "right"] : [] }).pipe(
                      Mount.map((event) => SwipeMessage.Swiped({ id: notice.id, event }))
                    )
                  )
                  .children(
                    h.div.class("grid min-w-0 flex-1 gap-0.5").children(
                      h.span.class("truncate font-medium").children(notice.title),
                      h.span.class("text-xs text-muted-foreground").children(notice.from)
                    ),
                    button(h, { variant: "ghost" })
                      .attr("aria-label", `Archive: ${notice.title}`)
                      .on("click", SwipeMessage.Pressed({ id: notice.id, direction: "right" }))
                      .children("Archive"),
                    button(h, { variant: "ghost" })
                      .attr("aria-label", `Delete: ${notice.title}`)
                      .on("click", SwipeMessage.Pressed({ id: notice.id, direction: "left" }))
                      .children("Delete")
                  )
              )
            )
          )
        ),
      model.notices.length < initialNotices.length
        ? button(h, { variant: "ghost" }).class("justify-self-start").on("click", SwipeMessage.Restored()).children(
          "Bring them back"
        )
        : ""
    )
})

// ---------------------------------------------------------------------------
// Data for the long lists, made once.

const invoices = Array.from({ length: 10_000 }, (_, index) => ({
  id: `ec-virtual-list-${index}`,
  number: `INV-${String(index + 1).padStart(5, "0")}`,
  amount: `£${(((index * 7919) % 90_000) / 100 + 20).toFixed(2)}`,
  status: index % 7 === 0 ? "Overdue" : index % 3 === 0 ? "Draft" : "Paid"
}))

const columnName = (index: number): string =>
  index < 26 ? String.fromCharCode(65 + index) : columnName(Math.floor(index / 26) - 1) + String.fromCharCode(65 + (index % 26))

const avatarImage = "data:image/svg+xml;utf8," + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
    "<stop offset='0' stop-color='#7c3aed'/><stop offset='1' stop-color='#0ea5e9'/></linearGradient></defs>" +
    "<rect width='64' height='64' fill='url(#g)'/><circle cx='32' cy='26' r='11' fill='#fff' fill-opacity='.9'/>" +
    "<path d='M12 60c3-12 11-17 20-17s17 5 20 17' fill='#fff' fill-opacity='.9'/></svg>"
)

const people = [
  { id: "ada", name: "Ada Lovelace", initials: "AL", src: avatarImage, status: "online" as const },
  { id: "grace", name: "Grace Hopper", initials: "GH", src: undefined, status: "away" as const },
  { id: "alan", name: "Alan Turing", initials: "AT", src: undefined, status: "offline" as const }
]

export const dataEntries = <Msg>(h: Html.H<Msg>): ReadonlyArray<Entry<Msg>> => [
  {
    name: "alert",
    title: "Alert",
    about: "A callout in the flow of the page. It is plain text to a screen reader, so add role=\"alert\" only when it appears in response to something.",
    group: "layout",
    source: "effectcn",
    children: [
      h.div.class("grid w-full max-w-lg gap-3").children(
        Alert(h, { variant: "info" }).children(
          icon(h, paths.info),
          AlertTitle(h).children("A new version is out"),
          AlertDescription(h).children("Version 4.2 adds swipe gestures and virtual grids.")
        ),
        Alert(h, { variant: "warning" }).children(
          icon(h, paths.warning),
          AlertTitle(h).children("Your trial ends in 3 days"),
          AlertDescription(h).children("Add a payment method to keep your projects."),
          AlertActions(h).children(button(h, { variant: "default" }).children("Add a card"), button(h, { variant: "ghost" }).children("Not now"))
        ),
        Alert(h, { variant: "destructive" }).children(
          icon(h, paths.error),
          AlertTitle(h).children("The import failed"),
          AlertDescription(h).children("Row 12 has no email address. Fix it and import again.")
        )
      )
    ]
  },
  {
    name: "toast",
    title: "Toast",
    about: "A short notice in the corner that leaves on its own. Screen readers announce it, F6 moves focus into the stack, and Escape closes the focused toast.",
    group: "layout",
    source: "effectcn",
    children: [
      ToastProvider(h, {
        key: "ec-toast-provider",
        view: (toastProvider) =>
          h.div.children(ToastButtons(h, { key: "ec-toast-buttons" }), Toaster(h, toastProvider))
      })
    ]
  },
  {
    name: "skeleton",
    title: "Skeleton",
    about: "A pulsing placeholder in the shape of content that is still loading. It is hidden from screen readers, so the region that loads says it is busy.",
    group: "layout",
    source: "effectcn",
    children: [
      h.div.class("grid w-full max-w-sm gap-4 rounded-lg border bg-card p-4").attrs({ "aria-busy": "true" }).children(
        h.span.class("sr-only").attr("role", "status").children("Loading the profile"),
        h.div.class("flex items-center gap-3").children(
          Skeleton(h, { shape: "circle", class: "size-10" }),
          h.div.class("grid flex-1 gap-2").children(Skeleton(h, { shape: "text", class: "w-2/5" }), Skeleton(h, { shape: "text", class: "w-1/4" }))
        ),
        Skeleton(h, { class: "h-28 w-full" }),
        h.div.class("grid gap-2").children(Skeleton(h, { shape: "text" }), Skeleton(h, { shape: "text", class: "w-4/5" }))
      )
    ]
  },
  {
    name: "spinner",
    title: "Spinner",
    about: "A turning ring that says something is loading. It is a status with a name, or hidden when the text beside it already says so.",
    group: "layout",
    source: "effectcn",
    children: [
      h.div.class("flex flex-wrap items-center gap-6").children(
        Spinner(h, { size: "sm", label: "Loading" }),
        Spinner(h, { label: "Loading" }),
        Spinner(h, { size: "lg", variant: "brand", label: "Loading invoices" }),
        Spinner(h, { size: "xl", variant: "muted", label: "Loading the report" }),
        h.button
          .class(buttonVariants({ variant: "default", size: "sm" }))
          .attrs({ type: "button", disabled: "" })
          .children(Spinner(h, { size: "xs", decorative: true }), "Saving")
      )
    ]
  },
  {
    name: "progress",
    title: "Progress",
    about: "A bar for how far a task has got. Screen readers hear its label and value, and an unknown value reads as busy.",
    group: "layout",
    source: "effectcn",
    children: [ProgressDemo(h, { key: "ec-progress-demo" })]
  },
  {
    name: "empty",
    title: "Empty",
    about: "What a list or page shows when there is nothing in it yet: a title, a sentence on why, and what to do next.",
    group: "layout",
    source: "effectcn",
    children: [
      Empty(h, { variant: "outline", class: "max-w-lg" }).children(
        EmptyHeader(h).children(
          EmptyMedia(h, { variant: "icon" }).children(icon(h, paths.folder)),
          EmptyTitle(h).children("No projects yet"),
          EmptyDescription(h).children("Projects keep your pages and settings together. Start one from scratch or from a template.")
        ),
        EmptyContent(h).children(
          button(h, { variant: "default" }).children("New project"),
          button(h).children("Browse templates")
        )
      )
    ]
  },
  {
    name: "separator",
    title: "Separator",
    about: "A thin rule between groups of content. Screen readers hear it as a separator, with its orientation.",
    group: "layout",
    source: "effectcn",
    children: [
      h.div.class("grid w-full max-w-sm gap-4 text-[13px]").children(
        h.div.class("grid gap-1").children(
          h.p.class("m-0 font-medium").children("Effect UI"),
          h.p.class("m-0 text-muted-foreground").children("Components built on Effect.")
        ),
        Separator(h),
        h.nav.attr("aria-label", "Project links").class("flex h-5 items-center gap-3").children(
          h.a.attr("href", "#docs").class("text-foreground underline-offset-4 hover:underline").children("Docs"),
          Separator(h, { props: { orientation: "vertical" } }),
          h.a.attr("href", "#source").class("text-foreground underline-offset-4 hover:underline").children("Source"),
          Separator(h, { props: { orientation: "vertical" } }),
          h.a.attr("href", "#changelog").class("text-foreground underline-offset-4 hover:underline").children("Changelog")
        ),
        Separator(h, { variant: "label" }).children("or"),
        Separator(h, { variant: "dashed" })
      )
    ]
  },
  {
    name: "scroll-area",
    title: "Scroll area",
    about: "A box that scrolls its content with a slim scrollbar. Once its content overflows it takes focus, so the arrow and page keys scroll it.",
    group: "layout",
    source: "effectcn",
    children: [
      ScrollArea(h, {
        key: "ec-scroll-area-tags",
        view: (scrollArea) =>
          ScrollAreaRoot(h, scrollArea, { class: "h-64 w-60" }).children(
            ScrollAreaViewport(h, scrollArea, { fade: "y" }).attrs({ role: "region", "aria-label": "Release tags" }).children(
              ScrollAreaContent(h, scrollArea, { class: "p-3" }).children(
                h.h3.class("m-0 mb-2 text-[13px] font-medium").children("Tags"),
                h.ul.class("m-0 grid list-none p-0 text-[13px]").children(
                  Array.from({ length: 40 }, (_, index) => `v4.${Math.floor((40 - index) / 10)}.${(40 - index) % 10}`).map((tag) =>
                    h.li.key(tag).class("border-b py-1.5 font-mono last:border-b-0").children(tag)
                  )
                )
              )
            ),
            ScrollAreaScrollbar(h, scrollArea)
          )
      })
    ]
  },
  {
    name: "accordion",
    title: "Accordion",
    about: "Stacked headings that each open a panel. Each heading is a button that says whether it is expanded; Tab moves between them and Enter or Space opens one.",
    group: "layout",
    source: "effectcn",
    children: [AccordionDemo(h, { key: "ec-accordion-demo" })]
  },
  {
    name: "collapsible",
    title: "Collapsible",
    about: "A button that shows and hides a panel. The button says whether the panel is expanded, and Enter or Space toggles it.",
    group: "layout",
    source: "effectcn",
    children: [CollapsibleDemo(h, { key: "ec-collapsible-demo" })]
  },
  {
    name: "card",
    title: "Card",
    about: "A box that groups a heading, content and actions. Its title is a heading, so screen-reader users can jump between cards.",
    group: "layout",
    source: "effectcn",
    children: [
      Card(h, { class: "w-full max-w-sm" }).children(
        CardHeader(h).children(
          CardTitle(h).children("Team plan"),
          CardDescription(h).children("Billed monthly. Change or cancel at any time."),
          CardAction(h).children(Badge(h, { variant: "brand" }).children("Current"))
        ),
        CardContent(h).children(
          h.p.class("m-0 text-2xl font-semibold tabular-nums").children("£24", h.span.class("text-[13px] font-normal text-muted-foreground").children(" per seat")),
          h.ul.class("m-0 mt-3 grid list-none gap-1.5 p-0 text-muted-foreground").children(
            h.li.children("Unlimited projects"),
            h.li.children("Shared themes"),
            h.li.children("Priority support")
          )
        ),
        CardFooter(h, { border: true }).children(
          button(h, { variant: "default" }).children("Manage seats"),
          button(h, { variant: "ghost" }).children("See invoices")
        )
      )
    ]
  },
  {
    name: "swipe",
    title: "Swipe",
    about: "Rows that a finger or mouse drags away to dismiss. Each row also has buttons, so keyboard and screen-reader users get the same actions.",
    group: "layout",
    source: "effectcn",
    children: [SwipeDemo(h, { key: "ec-swipe-demo" })]
  },
  {
    name: "avatar",
    title: "Avatar",
    about: "A person's picture, with their initials until it loads. The picture has the person's name as its text, and a status dot says its status.",
    group: "data",
    source: "effectcn",
    children: [
      h.div.class("flex flex-wrap items-center gap-8").children(
        h.div.class("flex items-center gap-3").children(
          people.map((person) =>
            Avatar(h, {
              key: `ec-avatar-${person.id}`,
              props: person.src === undefined ? {} : { src: person.src },
              view: (avatar) =>
                AvatarRoot(h, avatar, { size: "lg" }).children(
                  AvatarImage(h, avatar, { alt: person.name }),
                  AvatarFallback(h, avatar)?.children(
                    h.span.attr("aria-hidden", "true").children(person.initials),
                    h.span.class("sr-only").children(person.name)
                  ),
                  AvatarStatus(h, { status: person.status })
                )
            })
          )
        ),
        AvatarGroup(h).attrs({ role: "group", "aria-label": "Project members" }).children(
          people.map((person) =>
            Avatar(h, {
              key: `ec-avatar-group-${person.id}`,
              view: (avatar) =>
                AvatarRoot(h, avatar, { variant: "brand" }).children(
                  AvatarFallback(h, avatar)?.children(
                    h.span.attr("aria-hidden", "true").children(person.initials),
                    h.span.class("sr-only").children(person.name)
                  )
                )
            })
          ),
          AvatarCount(h, { count: 4 })
        )
      )
    ]
  },
  {
    name: "badge",
    title: "Badge",
    about: "A short label for a status or a count. It is plain text, so its words carry the meaning, not only its colour.",
    group: "data",
    source: "effectcn",
    children: [
      h.div.class("grid gap-4").children(
        h.div.class("flex flex-wrap items-center gap-2").children(
          Badge(h).children("Default"),
          Badge(h, { variant: "secondary" }).children("Secondary"),
          Badge(h, { variant: "outline" }).children("Outline"),
          Badge(h, { variant: "brand" }).children("New")
        ),
        h.div.class("flex flex-wrap items-center gap-2").children(
          Badge(h, { variant: "success" }).children(BadgeDot(h), "Paid"),
          Badge(h, { variant: "warning" }).children(BadgeDot(h), "Pending"),
          Badge(h, { variant: "destructive" }).children(BadgeDot(h), "Overdue")
        ),
        h.div.class("flex flex-wrap items-center gap-2").children(
          Badge(h, { size: "sm", variant: "secondary" }).children("Small"),
          Badge(h, { variant: "secondary" }).children("Default"),
          Badge(h, { size: "lg", variant: "secondary" }).children("Large")
        )
      )
    ]
  },
  {
    name: "meter",
    title: "Meter",
    about: "A measure within a known range, such as storage used. Screen readers hear it as a meter with its label and value.",
    group: "data",
    source: "effectcn",
    children: [
      h.div.class("flex w-full flex-wrap items-center gap-8").children(
        h.div.class("grid w-full max-w-xs gap-5").children(
          Meter(h, {
            key: "ec-meter-storage",
            props: { value: 12, max: 16, valueText: "12 of 16 GB" },
            view: (meter) =>
              MeterRoot(h, meter, { level: "medium" }).children(
                MeterLabel(h, meter).children("Storage"),
                MeterValue(h, meter),
                MeterTrack(h, meter).children(MeterIndicator(h, meter))
              )
          }),
          Meter(h, {
            key: "ec-meter-cpu",
            props: { value: 24 },
            view: (meter) =>
              MeterRoot(h, meter, { level: "low", size: "sm" }).children(
                MeterLabel(h, meter).children("CPU"),
                MeterValue(h, meter),
                MeterTrack(h, meter).children(MeterIndicator(h, meter))
              )
          }),
          Meter(h, {
            key: "ec-meter-seats",
            props: { value: 47, max: 50, valueText: "47 of 50 seats" },
            view: (meter) =>
              MeterRoot(h, meter, { level: "high", size: "lg" }).children(
                MeterLabel(h, meter).children("Seats"),
                MeterValue(h, meter),
                MeterTrack(h, meter).children(MeterIndicator(h, meter))
              )
          })
        ),
        Meter(h, {
          key: "ec-meter-ring",
          props: { value: 68 },
          view: (meter) =>
            MeterRing(h, meter).children(
              MeterValue(h, meter, { class: "text-lg font-semibold text-foreground" }),
              MeterLabel(h, meter, { class: "text-xs font-normal text-muted-foreground" }).children("Quota")
            )
        })
      )
    ]
  },
  {
    name: "table",
    title: "Table",
    about: "Rows and columns of records in a real HTML table, with a caption, so screen readers announce each cell with its column.",
    group: "data",
    source: "effectcn",
    wide: true,
    children: [
      TableContainer(h, { class: "rounded-lg border" }).children(
        Table(h).children(
          TableCaption(h, { class: "mb-3" }).children("Invoices sent this month"),
          TableHeader(h).children(
            TableRow(h).children(
              TableHead(h).attr("scope", "col").children("Invoice"),
              TableHead(h).attr("scope", "col").children("Client"),
              TableHead(h).attr("scope", "col").children("Status"),
              TableHead(h, { class: "text-right" }).attr("scope", "col").children("Amount")
            )
          ),
          TableBody(h).children(
            [
              { id: "INV-0041", client: "Northwind", status: "Paid", amount: "£1,200.00" },
              { id: "INV-0042", client: "Contoso", status: "Pending", amount: "£860.00" },
              { id: "INV-0043", client: "Fabrikam", status: "Overdue", amount: "£2,340.00" },
              { id: "INV-0044", client: "Tailspin", status: "Paid", amount: "£415.50" }
            ].map((row) =>
              TableRow(h).key(row.id).children(
                TableCell(h, { class: "font-medium" }).children(row.id),
                TableCell(h).children(row.client),
                TableCell(h).children(
                  Badge(h, { variant: row.status === "Paid" ? "success" : row.status === "Pending" ? "warning" : "destructive" })
                    .children(row.status)
                ),
                TableCell(h, { class: "text-right tabular-nums" }).children(row.amount)
              )
            )
          ),
          TableFooter(h).children(
            TableRow(h).children(
              TableCell(h).attr("colspan", "3").children("Total"),
              TableCell(h, { class: "text-right tabular-nums" }).children("£4,815.50")
            )
          )
        )
      )
    ]
  },
  {
    name: "timeline",
    title: "Timeline",
    about: "Events in order along a line. It is an ordered list, so screen readers count the entries, and each time is machine-readable.",
    group: "data",
    source: "effectcn",
    children: [
      Timeline(h, { class: "max-w-md" }).attr("aria-label", "Release history").children(
        [
          { id: "shipped", title: "Released to everyone", time: "2026-12-10T16:00", when: "10 Dec, 16:00", body: "Version 4.2 is live.", tone: "success" as const, path: paths.rocket },
          { id: "approved", title: "Review approved", time: "2026-12-09T11:20", when: "9 Dec, 11:20", body: "Two approvals, no changes asked for.", tone: "brand" as const, path: paths.check },
          { id: "flaky", title: "A test failed once", time: "2026-12-08T17:45", when: "8 Dec, 17:45", body: "It passed on the second run.", tone: "warning" as const, path: paths.warning },
          { id: "opened", title: "Change opened", time: "2026-12-08T09:05", when: "8 Dec, 09:05", body: "Swipe gestures for lists.", tone: "default" as const, path: paths.commit }
        ].map((event) =>
          TimelineItem(h).key(event.id).children(
            TimelineSeparator(h).children(
              TimelineDot(h, { variant: "icon", tone: event.tone }).children(icon(h, event.path)),
              TimelineConnector(h)
            ),
            TimelineContent(h).children(
              TimelineHeader(h).children(
                TimelineTitle(h).children(event.title),
                TimelineTime(h).attr("datetime", event.time).children(event.when)
              ),
              TimelineBody(h).children(event.body)
            )
          )
        )
      )
    ]
  },
  {
    name: "virtual-list",
    title: "Virtual list",
    about: "A list of any length that draws only the rows in view. Each row tells screen readers its place in the whole list, and the box scrolls from the keyboard.",
    group: "data",
    source: "effectcn",
    children: [
      VirtualList(h, {
        key: "ec-virtual-list-invoices",
        props: { count: invoices.length, itemSize: 36, initialCount: 20 },
        view: (virtualList) =>
          VirtualListViewport(h, virtualList, { class: "h-72 w-full max-w-md" })
            .attrs({ role: "region", "aria-label": "10,000 invoices" })
            .children(
              VirtualListItems(h, virtualList).children(
                virtualList.items.map((index) => {
                  const invoice = invoices[index]
                  return invoice === undefined ? "" : VirtualListItem(h, virtualList, { index, key: invoice.id }).children(
                    h.span.class("w-24 font-mono").children(invoice.number),
                    h.span.class("flex-1 text-muted-foreground").children(invoice.status),
                    h.span.class("tabular-nums").children(invoice.amount)
                  )
                })
              )
            )
      })
    ]
  },
  {
    name: "virtual-grid",
    title: "Virtual grid",
    about: "A table of any size that draws only the rows and columns in view. Cells tell screen readers their row and column, and the box scrolls from the keyboard.",
    group: "data",
    source: "effectcn",
    wide: true,
    children: [
      VirtualGrid(h, {
        key: "ec-virtual-grid-sheet",
        props: {
          rows: { count: 10_000, size: 32, initialCount: 20, firstPosition: 2 },
          columns: { count: 100, size: 96, initialCount: 8 }
        },
        view: (virtualGrid) =>
          VirtualGridViewport(h, virtualGrid)
            .attrs({ role: "region", "aria-label": "Sheet of 10,000 rows by 100 columns" })
            .children(
              VirtualGridTable(h, virtualGrid).attr("aria-label", "Sheet").children(
                VirtualGridHeader(h).children(
                  virtualGrid.columns.map((column) =>
                    VirtualGridHeaderCell(h, virtualGrid, { index: column }).children(columnName(column))
                  )
                ),
                VirtualGridBody(h, virtualGrid).children(
                  virtualGrid.rows.map((row) =>
                    VirtualGridRow(h, virtualGrid, { index: row }).children(
                      virtualGrid.columns.map((column) =>
                        VirtualGridCell(h, virtualGrid, { index: column, class: "tabular-nums" }).children(
                          `${columnName(column)}${row + 1}`
                        )
                      )
                    )
                  )
                )
              )
            )
      })
    ]
  }
]
