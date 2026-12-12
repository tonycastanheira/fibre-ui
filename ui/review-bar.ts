import { Clock, Effect, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu, Tooltip } from "effect/ui/kit"
import { CircleAlert, Ellipsis } from "lucide"
import { cn } from "#lib/cn"
import { Badge, BadgeDot, type BadgeVariant } from "#ui/badge"
import { Button, type ButtonVariant } from "#ui/button"
import { ChatAnnouncer } from "#ui/chat-announcer"
import { Icon } from "#ui/icon"
import { MenuItem, MenuPopup, MenuPositioner, MenuTrigger } from "#ui/menu"
import { RelativeTime, relativeTime } from "#ui/relative-time"
import { TooltipArrow, TooltipPopup, TooltipPositioner } from "#ui/tooltip"

/** Where the course is: a draft, waiting for review, live, or live with changes not yet published. */
export type ReviewBarState = "draft" | "in-review" | "published" | "published-with-changes"

/** One of the bar's actions, such as Save draft, Request review, Approve or Publish. The app decides which to show. */
export type ReviewBarAction = {
  /** What `onAction` reports, such as `"publish"`. */
  readonly id: string
  /** The button's text, in the app's language, such as "Publish". */
  readonly label: string
  /** The button's look. `default` for the main action, the last one, and `outline` for the others, when left out. */
  readonly variant?: ButtonVariant | undefined
  /** Turns the action off. Give a `reason` too, so the person knows why. */
  readonly disabled?: boolean | undefined
  /** Why the action is off, such as "Fix the 3 problems first". Shown in a tooltip on the button, and under the item in the menu. */
  readonly reason?: string | undefined
}

/** Every piece of text the review bar shows or says to a screen reader. Pass your own to translate them. */
export type ReviewBarLabels = {
  /** Names the bar's region for screen readers. Give each bar on a page its own. */
  readonly region: string
  /** The badge's word for each state. */
  readonly states: { readonly [State in ReviewBarState]: string }
  /** Shown while the course is being saved. */
  readonly saving: string
  /**
   * Shown after a save, and said to a screen reader when a save finishes, at
   * most once a minute. `time` is already written for the locale, such as
   * "2 minutes ago" or "now". On screen it is a `RelativeTime` that keeps
   * itself current, put where `time` is in the text.
   */
  readonly saved: (options: { readonly time: string }) => string
  /**
   * The problems button. `plural` is `count`'s plural form in the locale,
   * from `Intl.PluralRules` (`"one"`, `"other"`…), for choosing the words.
   */
  readonly problems: (options: { readonly count: number; readonly plural: Intl.LDMLPluralRule }) => string
  /** Names the button that opens the menu of the other actions, on a narrow bar. */
  readonly more: string
}

/** The English defaults. */
export const reviewBarLabels: ReviewBarLabels = {
  region: "Course status",
  states: {
    draft: "Draft",
    "in-review": "In review",
    published: "Published",
    "published-with-changes": "Unpublished changes"
  },
  saving: "Saving…",
  saved: ({ time }) => `Saved ${time}`,
  problems: ({ count, plural }) => (plural === "one" ? `${count} problem to fix` : `${count} problems to fix`),
  more: "More actions"
}

const badgeVariant: Record<ReviewBarState, BadgeVariant> = {
  draft: "outline",
  "in-review": "warning",
  published: "success",
  "published-with-changes": "brand"
}

// Stands where the time goes in `labels.saved`, so the time can be drawn as an element.
const marker = "\u0000"

// A save is said at most this often.
const announceEvery = 60_000
// How long "Saved" stays in the live region, so the next one is a change.
const announceFor = "10 seconds"

// Labels hold functions, which a Schema can't describe: this checks only their shape.
const Labels = Schema.declare((input: unknown): input is ReviewBarLabels => typeof input === "object" && input !== null)

const Action = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  variant: Schema.optional(Schema.Literals(["default", "secondary", "outline", "ghost", "brand", "destructive", "link"])),
  disabled: Schema.optional(Schema.Boolean),
  reason: Schema.optional(Schema.String)
})

const Message = UiSchema.TaggedEnum({
  MenuOpened: { open: Schema.Boolean },
  TipOpened: { id: Schema.String, open: Schema.Boolean },
  Acted: { id: Schema.String },
  ShowedProblems: {},
  Finished: {},
  Clocked: { at: Schema.Number },
  Cleared: { at: Schema.Number }
})

const Events = UiSchema.TaggedEnum({
  Acted: { id: Schema.String },
  ShowedProblems: {}
})

// Reads the clock, so `TestClock` drives the throttle in tests.
const Now = Command.make("fibre/ReviewBarNow", {}, () => Clock.currentTimeMillis.pipe(Effect.map((at) => Message.Clocked({ at }))))

// Empties the live region a while after it spoke. `at` drops a clear that a
// later announcement has made stale.
const ClearLater = Command.make("fibre/ReviewBarClearLater", { args: { at: Schema.Number } }, ({ at }) =>
  Effect.sleep(announceFor).pipe(Effect.as(Message.Cleared({ at }))))

// The bar keeps what is the component's business: whether its menu and
// tooltips are open, and when it last said "Saved".
const Component = Html.component({
  name: "ReviewBar",
  props: Schema.Struct({
    state: Schema.Literals(["draft", "in-review", "published", "published-with-changes"]),
    savedAt: Schema.optionalKey(Schema.Number),
    now: Schema.optionalKey(Schema.Number),
    saving: Schema.Boolean,
    actions: Schema.Array(Action),
    problems: Schema.Number,
    showsProblems: Schema.Boolean,
    labels: Labels,
    locale: Schema.optionalKey(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    menu: Schema.Boolean,
    tip: Schema.String,
    announced: Schema.String,
    lastAt: Schema.NullOr(Schema.Number)
  }),
  message: Message,
  events: Events
}).make({
  init: () => ({ menu: false, tip: "", announced: "", lastAt: null }),
  // Only the end of a save is said: "Saving…" to "Saved".
  onPropsChange: (props, previous) =>
    previous.saving && !props.saving && props.savedAt !== undefined ? Message.Finished() : undefined,
  update: {
    MenuOpened: ($, { open }) => ({ ...$.model, menu: open }),
    TipOpened: ($, { id, open }) => ({ ...$.model, tip: open ? id : $.model.tip === id ? "" : $.model.tip }),
    Acted: ($, { id }) => $.set({ ...$.model, menu: false }).emit(Events.Acted({ id })),
    ShowedProblems: ($) => $.emit(Events.ShowedProblems()),
    Finished: ($) => $.set($.model).run(Now.make({})),
    Clocked: ($, { at }) =>
      $.model.lastAt !== null && at - $.model.lastAt < announceEvery
        ? $.model
        : $.set({
          ...$.model,
          announced: $.props.savedAt === undefined ? "" : $.props.labels.saved({
            time: relativeTime({
              date: new Date($.props.savedAt),
              now: new Date($.props.now ?? at),
              locale: $.props.locale
            })
          }),
          lastAt: at
        }).run(ClearLater.make({ at })),
    Cleared: ($, { at }) => (at === $.model.lastAt ? { ...$.model, announced: "" } : $.model)
  },
  view: (h, model) => {
    const props = h.props
    const { actions, labels } = props
    const main = actions[actions.length - 1]
    const others = actions.slice(0, -1)
    const variantOf = (action: typeof Action.Type) => action.variant ?? (action === main ? "default" : "outline")

    // "Saved 2 minutes ago" with the time as a `RelativeTime`, which keeps
    // itself current: the label is written once with a marker where the time
    // goes, so a translation can put it anywhere.
    const savedStatus = (savedAt: number) => {
      const [before = "", after] = labels.saved({ time: marker }).split(marker)
      const time = RelativeTime(h, {
        key: "saved",
        date: new Date(savedAt),
        refresh: true,
        ...(props.now === undefined ? {} : { now: new Date(props.now) }),
        ...(props.locale === undefined ? {} : { locale: props.locale })
      })
      return after === undefined ? [before] : [before, time, after]
    }
    const status = props.saving ? [labels.saving] : props.savedAt === undefined ? [] : savedStatus(props.savedAt)

    // An action button. A disabled one with a reason stays focusable, and
    // its tooltip, the button's description, says why.
    const actionButton = (action: typeof Action.Type) => {
      const variant = variantOf(action)
      const marked = (element: ReturnType<typeof Button<typeof Message.Type>>) => element.attr("data-action", action.id)
      if (action.disabled !== true) {
        return marked(Button(h, { variant, onPress: Message.Acted({ id: action.id }) })).children(action.label)
      }
      if (action.reason === undefined) {
        return marked(Button(h, { variant, props: { disabled: true } })).children(action.label)
      }
      return Tooltip(h, {
        key: `tip-${action.id}`,
        props: { open: model.tip === action.id, describesTrigger: true, closeOnClick: false, sideOffset: 8 },
        onEmit: {
          RequestedOpen: () => Message.TipOpened({ id: action.id, open: true }),
          RequestedClose: () => Message.TipOpened({ id: action.id, open: false })
        },
        view: (tooltip) =>
          h.span.class("contents").children(
            marked(Button(h, {
              variant,
              element: tooltip.trigger(h.button),
              props: { disabled: true, focusableWhenDisabled: true }
            })).children(action.label),
            TooltipPositioner(h, tooltip).children(
              TooltipPopup(h, tooltip).children(TooltipArrow(h, tooltip), action.reason)
            )
          )
      })
    }

    // Under 640px the other actions fold into this menu. A disabled item
    // shows its reason under its label.
    const menu = Menu(h, {
      key: "more",
      props: {
        open: model.menu,
        align: "end",
        side: "top",
        sideOffset: 6,
        items: others.map((action) => ({ value: action.id, label: action.label, disabled: action.disabled === true }))
      },
      onEmit: {
        RequestedOpen: () => Message.MenuOpened({ open: true }),
        RequestedClose: () => Message.MenuOpened({ open: false }),
        Picked: ({ value }) => Message.Acted({ id: value }),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (parts) =>
        h.div.class("@min-[40rem]/review-bar:hidden").attr("data-review-bar-menu", "").children(
          MenuTrigger(h, parts, { variant: "outline", size: "icon" })
            .attr("aria-label", labels.more)
            .children(Icon(h, { icon: Ellipsis })),
          MenuPositioner(h, parts).children(
            MenuPopup(h, parts).children(
              ...others.map((action) =>
                MenuItem(h, parts, { value: action.id }).children(
                  h.span.class("grid gap-0.5").children(
                    action.label,
                    action.disabled === true && action.reason !== undefined
                      ? h.span.class("text-xs text-muted-foreground").children(action.reason)
                      : ""
                  )
                )
              )
            )
          )
        )
    })

    const problems = props.problems > 0
      ? (() => {
        const text = labels.problems({ count: props.problems, plural: new Intl.PluralRules(props.locale).select(props.problems) })
        const icon = Icon(h, { icon: CircleAlert, class: "text-destructive" })
        return props.showsProblems
          ? Button(h, { variant: "ghost", size: "sm", onPress: Message.ShowedProblems() })
            .attr("data-review-bar-problems", "")
            .children(icon, text)
          : h.span.class("inline-flex items-center gap-1.5 text-xs font-medium").attr("data-review-bar-problems", "").children(icon, text)
      })()
      : ""

    return h.section
      .class(cn(
        "@container/review-bar sticky bottom-0 z-20 border-t bg-background/95 text-foreground backdrop-blur-sm",
        props.class
      ))
      .attrs({ "aria-label": labels.region, "data-review-bar": "", "data-state": props.state })
      .children(
        h.div.class("flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5").children(
          h.div.class("flex min-w-0 items-center gap-2").children(
            Badge(h, { variant: badgeVariant[props.state], size: "lg" }).children(BadgeDot(h), labels.states[props.state]),
            h.span.class("truncate text-xs text-muted-foreground").attr("data-review-bar-saved", "").children(...status)
          ),
          h.div.class("flex flex-1 items-center").children(problems),
          h.div.class("ms-auto flex items-center gap-2").children(
            others.length === 0
              ? ""
              : h.div.class("hidden items-center gap-2 @min-[40rem]/review-bar:flex").attr("data-review-bar-inline", "").children(
                ...others.map(actionButton)
              ),
            others.length === 0 ? "" : menu,
            main === undefined ? "" : actionButton(main)
          )
        ),
        ChatAnnouncer(h, { text: model.announced })
      )
  }
})

/**
 * The bar at the bottom of a course editor: the course's state and its main
 * actions, stuck to the bottom of its container while the editor scrolls.
 *
 * On the left, a badge with the state's name and the save status ("Saving…",
 * "Saved 2 minutes ago"). In the middle, "3 problems to fix" as a button,
 * when there are any. On the right, the actions the app passes; the last is
 * the main one. A disabled action with a `reason` says why in a tooltip.
 * Under 640px wide the other actions fold into a menu, and only the main one
 * stays a button.
 *
 * A screen reader hears it as a region named "Course status". When a save
 * finishes, it says "Saved now" politely, at most once a minute.
 */
export const ReviewBar = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the bar keeps its menu, tooltips and announcements under it. */
    readonly key: string
    /** Where the course is: `"draft"`, `"in-review"`, `"published"` or `"published-with-changes"`. */
    readonly state: ReviewBarState
    /** When the course was last saved. Shows "Saved 2 minutes ago". Nothing shows when left out and not `saving`. */
    readonly savedAt?: Date | undefined
    /** The time "Saved 2 minutes ago" counts from, for tests and server rendering. The time of drawing when left out. */
    readonly now?: Date | undefined
    /** True while a save is in flight: shows "Saving…". When it turns false with `savedAt` set, "Saved now" is announced. */
    readonly saving?: boolean | undefined
    /** The actions, in order, such as Save draft, Request review and Publish. The last is the main one. */
    readonly actions: ReadonlyArray<ReviewBarAction>
    /** The message to send with an action's `id` when it is pressed or picked from the menu. */
    readonly onAction: (id: string) => Msg
    /** How many problems block publishing. Shows "3 problems to fix" when above 0. */
    readonly problems?: number | undefined
    /** The message to send when the problems button is pressed, such as one that opens the list. Without it, the count is plain text. */
    readonly onShowProblems?: (() => Msg) | undefined
    /** Your own wording, such as a translation. See `ReviewBarLabels`. */
    readonly labels?: Partial<ReviewBarLabels> | undefined
    /** A BCP 47 tag such as `"pt-BR"`, for "Saved 2 minutes ago" and the plural of the problem count. The browser's when left out. */
    readonly locale?: string | undefined
    readonly class?: string | undefined
  }
) =>
  Component(h, {
    key: options.key,
    props: {
      state: options.state,
      ...(options.savedAt === undefined ? {} : { savedAt: options.savedAt.getTime() }),
      ...(options.now === undefined ? {} : { now: options.now.getTime() }),
      saving: options.saving === true,
      actions: options.actions,
      problems: options.problems ?? 0,
      showsProblems: options.onShowProblems !== undefined,
      labels: { ...reviewBarLabels, ...options.labels },
      ...(options.locale === undefined ? {} : { locale: options.locale }),
      ...(options.class === undefined ? {} : { class: options.class })
    },
    onEmit: {
      Acted: ({ id }) => options.onAction(id),
      ShowedProblems: () => options.onShowProblems?.()
    }
  })
