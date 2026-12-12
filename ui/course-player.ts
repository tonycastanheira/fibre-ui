import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import type { View } from "effect/ui"
import { Html, HtmlCommand, HtmlSubscription } from "effect/ui/html"
import { Drawer } from "effect/ui/kit"
import { ChevronLeft, ChevronRight, CircleCheck, ListChecks, LogOut, MessageCircleQuestion, PanelLeft, X } from "lucide"
import { cn } from "#lib/cn"
import { Button, buttonVariants } from "#ui/button"
import { CourseOutline, type CourseOutlineLabels, type OutlineSection } from "#ui/course-outline"
import { DrawerBackdrop, DrawerPopup, DrawerTitle, DrawerViewport } from "#ui/drawer"
import { Icon } from "#ui/icon"
import { TutorPanel, tutorPanelKeyShortcuts, tutorPanelOpenerRef, tutorPanelWideQuery } from "#ui/tutor-panel"

/** Every piece of text the course player shows or says to a screen reader. Pass any of them as `labels` to translate it. */
export type CoursePlayerLabels = {
  /** The top bar's button that shows and hides the outline, and the outline drawer's title. */
  readonly outline: string
  /** The top bar's button that opens and closes the tutor. */
  readonly tutor: string
  /** The top bar's button that leaves the course. */
  readonly exit: string
  /** Above the previous lesson's title, under the lesson. */
  readonly previous: string
  /** Above the next lesson's title, under the lesson. */
  readonly next: string
  /** The completion button, while the lesson isn't done. */
  readonly markDone: string
  /** The completion button, when the lesson ends with a quiz. */
  readonly takeQuiz: string
  /** Shown with a tick in place of the completion button once the lesson is done. */
  readonly done: string
  /** Names the outline drawer's close button. */
  readonly close: string
  /** The link at the very start that jumps past the top bar to the lesson. Shown only when focused. */
  readonly skip: string
}

/** The English defaults. */
export const coursePlayerLabels: CoursePlayerLabels = {
  outline: "Course outline",
  tutor: "Ask the tutor",
  exit: "Exit course",
  previous: "Previous",
  next: "Next",
  markDone: "Mark as done",
  takeQuiz: "Take the quiz",
  done: "Done",
  close: "Close",
  skip: "Skip to the lesson"
}

/** What the button under the lesson does: mark it done, open its quiz, or say it is done. */
export type CoursePlayerCompletion = "mark-done" | "quiz" | "done"

/** The lesson before or after this one: a link with `href`, a button with `onPress`, or a link whose click sends `onPress`. */
export type CoursePlayerLink<Msg> = {
  /** The lesson's title, shown under "Previous" or "Next". */
  readonly title: string
  readonly href?: string | undefined
  readonly onPress?: Msg | undefined
}

/** How the player lays itself out: by the screen's width (`auto`), or always one way. */
export type CoursePlayerLayout = "auto" | "wide" | "narrow"

// The outline column's width beside the lesson, in pixels.
const outlineWidth = 280

const Heading = Html.ref("CoursePlayerHeading", "h1")
const DoneMark = Html.ref("CoursePlayerDone", "p")
const OutlineToggle = Html.ref("CoursePlayerOutlineToggle", "button")

const focusOn = (ref: Parameters<typeof HtmlCommand.Focus.make>[0]["ref"]) => HtmlCommand.Focus.make({ ref }).pipe(Command.asNoop)

// Labels are plain strings, but are typed as the exported type.
const Labels = Schema.declare((input: unknown): input is CoursePlayerLabels => typeof input === "object" && input !== null)

const Message = UiSchema.TaggedEnum({
  Widened: { wide: Schema.Boolean },
  ToggledOutline: {},
  ClosedOutline: {},
  ToggledTutor: {},
  Completed: {},
  Changed: { lesson: Schema.Boolean, tutorClosed: Schema.Boolean, done: Schema.Boolean }
})

const Events = UiSchema.TaggedEnum({ ToggledTutor: {}, Completed: {} })

// The frame: the top bar, the outline as a column or a drawer, the lesson in
// `main` with its heading, and the tutor. It keeps what is only the frame's
// business: whether the screen is wide, whether the column is folded away,
// and whether the outline drawer is open. The lesson, the outline, the tutor
// and the buttons under the lesson are the app's, passed in as slots.
const Frame = Html.component({
  name: "CoursePlayer",
  props: Schema.Struct({
    id: Schema.String,
    lessonId: Schema.String,
    lessonTitle: Schema.String,
    courseTitle: Schema.String,
    tutorId: Schema.String,
    tutorOpen: Schema.Boolean,
    layout: Schema.Literals(["auto", "wide", "narrow"]),
    completion: Schema.Literals(["mark-done", "quiz", "done"]),
    canComplete: Schema.Boolean,
    role: Schema.Literals(["main", "region"]),
    headingLevel: Schema.Literals([1, 2, 3, 4, 5, 6]),
    labels: Labels,
    class: Schema.optionalKey(Schema.String)
  }),
  model: Schema.Struct({
    wide: Schema.Boolean,
    collapsed: Schema.Boolean,
    drawer: Schema.Boolean,
    // True when the drawer closed because a lesson was picked in it: focus
    // goes to the new lesson's heading, not back to the top bar's button.
    toHeading: Schema.Boolean,
    // True from a press on the completion button until the lesson is done:
    // then focus goes to "Done", which takes the button's place. A lesson the
    // app marks done by itself leaves focus where it is.
    completing: Schema.Boolean
  }),
  message: Message,
  events: Events,
  slots: ["outline", "lesson", "footer", "tutor", "exit"]
}).make({
  init: () => ({ wide: true, collapsed: false, drawer: false, toHeading: false, completing: false }),
  subscriptions: ({ props }) =>
    props.layout === "auto" ? [HtmlSubscription.onMediaQuery(tutorPanelWideQuery, (wide) => Message.Widened({ wide }))] : [],
  onPropsChange: (props, previous) => {
    const lesson = props.lessonId !== previous.lessonId
    const tutorClosed = previous.tutorOpen && !props.tutorOpen
    const done = props.completion === "done" && previous.completion !== "done"
    return lesson || tutorClosed || done ? Message.Changed({ lesson, tutorClosed, done }) : undefined
  },
  update: {
    Widened: ($, { wide }) => ({ ...$.model, wide, drawer: false }),
    ToggledOutline: ($) => {
      const wide = $.props.layout === "wide" || ($.props.layout === "auto" && $.model.wide)
      return wide
        ? { ...$.model, collapsed: !$.model.collapsed }
        : { ...$.model, drawer: !$.model.drawer, toHeading: false }
    },
    ClosedOutline: ($) => ({ ...$.model, drawer: false }),
    ToggledTutor: ($) => $.emit(Events.ToggledTutor()),
    Completed: ($) => $.set({ ...$.model, completing: true }).emit(Events.Completed()),
    // A new lesson moves focus to its heading, and closes the outline drawer
    // it was picked in. A closed tutor gives focus back to its button. A
    // lesson done from its button moves focus to "Done".
    Changed: ($, { done, lesson, tutorClosed }) => {
      const drawer = lesson && $.model.drawer ? { ...$.model, drawer: false, toHeading: true } : $.model
      const model = { ...drawer, completing: false }
      return lesson
        ? $.set(model).run(focusOn(Heading.at($.props.id)))
        : tutorClosed
        ? $.set(model).run(focusOn(tutorPanelOpenerRef($.props.tutorId)))
        : done && $.model.completing
        ? $.set(model).run(focusOn(DoneMark.at($.props.id)))
        : model
    }
  },
  view: (h, model) => {
    const props = h.props
    const { id, labels } = props
    const wide = props.layout === "wide" || (props.layout === "auto" && model.wide)
    const columnId = `${id}-outline`
    const lessonId = `${id}-lesson`
    const titleId = `${id}-title`
    const showColumn = wide && !model.collapsed
    const outlineOpen = wide ? showColumn : model.drawer

    // A top bar button: an icon, and words that hide on a phone but still name it.
    const barLabel = (text: string) => h.span.class("sr-only sm:not-sr-only").children(text)

    const topBar = h.header.class("flex h-14 shrink-0 items-center gap-1 border-b px-2 sm:gap-2 sm:px-3").children(
      h.button
        .ref(OutlineToggle.at(id))
        .class(buttonVariants({ variant: "ghost", class: "max-sm:size-8.5 max-sm:px-0" }))
        .attrs({
          type: "button",
          "aria-expanded": outlineOpen ? "true" : "false",
          ...(showColumn ? { "aria-controls": columnId } : {}),
          ...(wide ? {} : { "aria-haspopup": "dialog" }),
          "data-outline-toggle": ""
        })
        .on("click", Message.ToggledOutline())
        .children(Icon(h, { icon: PanelLeft }), barLabel(labels.outline)),
      h.p.class("m-0 min-w-0 flex-1 truncate px-1 text-[13px] font-medium text-foreground").children(props.courseTitle),
      h.button
        .ref(tutorPanelOpenerRef(props.tutorId))
        .class(buttonVariants({ variant: "ghost", class: "max-sm:size-8.5 max-sm:px-0" }))
        .attrs({
          type: "button",
          "aria-expanded": props.tutorOpen ? "true" : "false",
          "aria-keyshortcuts": tutorPanelKeyShortcuts,
          "data-tutor-toggle": ""
        })
        .on("click", Message.ToggledTutor())
        .children(Icon(h, { icon: MessageCircleQuestion }), barLabel(labels.tutor)),
      h.slots.exit
    )

    const blocked = !props.canComplete
    const completionButton = props.completion === "done"
      ? h.p
        .ref(DoneMark.at(id))
        .attr("tabindex", "-1")
        .class("m-0 inline-flex h-8.5 items-center gap-1.5 self-start rounded-md border px-3 font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")
        .attr("data-completion", "done")
        .children(Icon(h, { icon: CircleCheck, class: "text-success" }), labels.done)
      : Button(h, {
        variant: "brand",
        class: "self-start max-sm:w-full",
        props: { disabled: blocked, focusableWhenDisabled: true },
        ...(blocked ? {} : { onPress: Message.Completed() })
      })
        .attr("data-completion", props.completion)
        .children(
          Icon(h, { icon: props.completion === "quiz" ? ListChecks : CircleCheck }),
          props.completion === "quiz" ? labels.takeQuiz : labels.markDone
        )

    const lessonBody = h.div.class("mx-auto grid w-full max-w-[720px] min-w-0 gap-6 px-4 py-6 sm:px-6 sm:py-8").children(
      h[`h${props.headingLevel}`]
        .ref(Heading.at(id))
        .attrs({ id: titleId, tabindex: "-1", "data-lesson-heading": "" })
        .class("m-0 text-2xl font-semibold tracking-tight break-words text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")
        .children(props.lessonTitle),
      h.div.class("min-w-0").children(h.slots.lesson),
      h.div.class("grid gap-4 border-t pt-6").attr("data-lesson-footer", "").children(completionButton, h.slots.footer)
    )

    const lessonElement = props.role === "main" ? h.main : h.div.attr("role", "region")
    const lesson = lessonElement
      .attrs({ id: lessonId, "aria-labelledby": titleId, "data-lesson-id": props.lessonId })
      .class("min-h-0 min-w-0 flex-1 overflow-y-auto")
      .children(lessonBody)

    const column = showColumn
      ? h.div
        .attrs({ id: columnId, "data-outline-column": "" })
        .class("min-h-0 shrink-0 overflow-y-auto border-e p-4")
        .style({ width: `${outlineWidth}px` })
        .children(h.slots.outline)
      : ""

    const drawer = wide
      ? ""
      : Drawer(h, {
        key: `${id}-outline-drawer`,
        props: { open: model.drawer, swipeDirection: "left", finalFocus: !model.toHeading },
        onEmit: {
          RequestedOpen: () => undefined,
          RequestedClose: () => Message.ClosedOutline(),
          Settled: () => undefined,
          Snapped: () => undefined
        },
        view: (parts) =>
          h.div.children(parts.portal(h.div)?.children(
            DrawerBackdrop(h, parts),
            DrawerViewport(h, parts).children(
              DrawerPopup(h, parts, { class: "w-[min(20rem,85%)]" }).children(
                h.div.class("flex shrink-0 items-center gap-2 border-b px-4 py-2").children(
                  DrawerTitle(h, parts, { class: "min-w-0 flex-1 text-sm" }).children(labels.outline),
                  h.button
                    .class(buttonVariants({ variant: "ghost", size: "icon-sm", class: "shrink-0" }))
                    .attrs({ type: "button", "aria-label": labels.close, "data-close": "" })
                    .on("click", Message.ClosedOutline())
                    .children(Icon(h, { icon: X }))
                ),
                h.div.class("min-h-0 flex-1 overflow-y-auto p-4").attr("data-outline-drawer", "").children(h.slots.outline)
              )
            )
          ))
      })

    return h.div
      .class(cn("relative flex h-full min-h-0 flex-col bg-background text-[13px] text-foreground", props.class))
      .attrs({ "data-course-player": id, "data-layout": wide ? "wide" : "narrow" })
      .children(
        h.a.attr("href", `#${lessonId}`).class(
          "sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:rounded-md focus:border " +
            "focus:bg-background focus:px-3 focus:py-2 focus:text-sm"
        ).children(labels.skip),
        topBar,
        h.div.class("flex min-h-0 flex-1").children(column, lesson, h.slots.tutor),
        drawer
      )
  }
})

// The lesson before or after, as a link or a button, with its direction above its title.
const neighbour = <Msg>(h: Html.H<Msg>, options: {
  readonly link: CoursePlayerLink<Msg>
  readonly label: string
  readonly direction: "previous" | "next"
}) => {
  const { link } = options
  const next = options.direction === "next"
  const base = link.href !== undefined
    ? (link.onPress === undefined
      ? h.a.attr("href", link.href)
      : h.a.attr("href", link.href).on("click", link.onPress, { preventDefault: true }))
    : link.onPress !== undefined
    ? h.button.attr("type", "button").on("click", link.onPress)
    : h.button.attrs({ type: "button", disabled: "" })
  return base
    .attr("data-neighbour", options.direction)
    .class(cn(
      "flex min-h-11 min-w-0 flex-1 basis-0 flex-col gap-0.5 rounded-md border bg-background px-3 py-2 text-[13px] text-foreground no-underline",
      "hover:bg-accent transition-colors duration-(--duration-fast) motion-reduce:transition-none",
      next ? "items-end text-end" : "items-start text-start"
    ))
    .children(
      h.span.class("inline-flex items-center gap-1 text-xs text-muted-foreground").children(
        next ? "" : Icon(h, { icon: ChevronLeft, class: "size-3.5 rtl:rotate-180" }),
        options.label,
        next ? Icon(h, { icon: ChevronRight, class: "size-3.5 rtl:rotate-180" }) : ""
      ),
      h.span.class("max-w-full font-medium break-words").children(link.title)
    )
}

/**
 * A learner's course screen in one block: a top bar, the course's outline,
 * the lesson, and the tutor. Over 1024px the outline is a 280px column on the
 * start side, which the top bar's button folds away, the lesson sits in the
 * middle at most 720px wide for reading, and the tutor is beside it. Narrower,
 * the outline and the tutor are drawers opened from the top bar. The top bar
 * also holds "Exit course".
 *
 * Under the lesson: the completion button ("Mark as done", "Take the quiz",
 * or "Done" with a tick once it is), then Previous and Next. Next is never
 * blocked; `canComplete` blocks only completion.
 *
 * The lesson is in `main` and its `h1` is the lesson's title. Moving to
 * another lesson moves focus to that heading, and closes the outline drawer
 * it was picked in. The app holds the lesson, the outline's and the tutor's
 * state; the player keeps only whether the column is folded and the drawer
 * open. `id` must be unique on the page.
 */
export const CoursePlayer = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the player is mounted with it, and its ids and refs are made from it. */
    readonly id: string
    /** The lesson being shown. `id` changing moves focus to the heading; `title` is the page's `h1`; `content` is the lesson, drawn by the app. */
    readonly lesson: {
      readonly id: string
      readonly title: string
      readonly content: View.Input<Msg>
    }
    /** The course outline's options, as `CourseOutline` takes them. Its `id` defaults to the player's id with `-course` on the end. */
    readonly outline: {
      readonly id?: string | undefined
      readonly title: string
      readonly sections: ReadonlyArray<OutlineSection>
      readonly current?: string | undefined
      readonly open: ReadonlyArray<string>
      readonly onToggle: (sectionId: string) => Msg
      readonly href?: ((lessonId: string) => string) | undefined
      readonly onSelect?: ((lessonId: string) => Msg) | undefined
      readonly locale?: string | undefined
      readonly labels?: Partial<CourseOutlineLabels> | undefined
    }
    /** The tutor panel's options, as `TutorPanel` takes them. Its `layout` follows the player's, and its `role` is `region` when the player's is. */
    readonly tutor: Parameters<typeof TutorPanel<Msg>>[1]
    /** Sent by the top bar's tutor button. Flip the tutor's `open`. Closing it from anywhere gives focus back to this button. */
    readonly onToggleTutor: Msg
    /** The lesson before this one. Left out on the first lesson. */
    readonly previous?: CoursePlayerLink<Msg> | undefined
    /** The lesson after this one. Left out on the last lesson. It is never blocked. */
    readonly next?: CoursePlayerLink<Msg> | undefined
    /** What the button under the lesson does: `mark-done` sends `onMarkDone`, `quiz` sends `onTakeQuiz`, and `done` shows "Done" with a tick and no button. */
    readonly completion: CoursePlayerCompletion
    /** Sent by "Mark as done". */
    readonly onMarkDone?: Msg | undefined
    /** Sent by "Take the quiz". */
    readonly onTakeQuiz?: Msg | undefined
    /** `false` blocks the completion button, such as until the video has been watched: it stays focusable with `aria-disabled`. `true` by default. */
    readonly canComplete?: boolean | undefined
    /** Sent by "Exit course". With neither this nor `exitHref`, there is no "Exit course". */
    readonly onExit?: Msg | undefined
    /** Makes "Exit course" a link to this address. With `onExit` too, a click sends it instead of following the link. */
    readonly exitHref?: string | undefined
    /** `auto`, the default, follows the screen's width. `wide` and `narrow` always lay it out one way. */
    readonly layout?: CoursePlayerLayout | undefined
    /** `main`, the default, makes the lesson the page's `main`. Use `region` when the player sits inside another page's `main`. */
    readonly role?: "main" | "region" | undefined
    /** The lesson title's heading level: 1, the default, as the page's own title. Lower it when the player sits under other headings. */
    readonly headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined
    /** Your own wording, such as a translation. See `CoursePlayerLabels`. The outline and the tutor take theirs in their own options. */
    readonly labels?: Partial<CoursePlayerLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels: CoursePlayerLabels = { ...coursePlayerLabels, ...options.labels }
  const layout = options.layout ?? "auto"
  const role = options.role ?? "main"
  const { completion } = options

  const footer = options.previous === undefined && options.next === undefined
    ? ""
    : h.div.class("flex gap-3").children(
      options.previous === undefined
        ? h.span.class("flex-1 basis-0")
        : neighbour(h, { link: options.previous, label: labels.previous, direction: "previous" }),
      options.next === undefined
        ? h.span.class("flex-1 basis-0")
        : neighbour(h, { link: options.next, label: labels.next, direction: "next" })
    )

  const exitClass = buttonVariants({ variant: "ghost", class: "max-sm:size-8.5 max-sm:px-0" })
  const exitContent = [Icon(h, { icon: LogOut, class: "rtl:rotate-180" }), h.span.class("sr-only sm:not-sr-only").children(labels.exit)]
  const exit = options.exitHref !== undefined
    ? (options.onExit === undefined
      ? h.a.attr("href", options.exitHref)
      : h.a.attr("href", options.exitHref).on("click", options.onExit, { preventDefault: true }))
      .class(exitClass).attr("data-exit", "").children(...exitContent)
    : options.onExit === undefined
    // With nowhere to go, no button: one that does nothing would only mislead.
    ? ""
    : h.button.on("click", options.onExit)
      .attrs({ type: "button", "data-exit": "" })
      .class(exitClass)
      .children(...exitContent)

  const { id: outlineId, ...outline } = options.outline

  return Frame(h, {
    key: options.id,
    props: {
      id: options.id,
      lessonId: options.lesson.id,
      lessonTitle: options.lesson.title,
      courseTitle: options.outline.title,
      tutorId: options.tutor.id,
      tutorOpen: options.tutor.open,
      layout,
      completion,
      canComplete: options.canComplete !== false,
      role,
      headingLevel: options.headingLevel ?? 1,
      labels,
      ...(options.class === undefined ? {} : { class: options.class })
    },
    onEmit: {
      ToggledTutor: () => options.onToggleTutor,
      Completed: () => (completion === "quiz" ? options.onTakeQuiz : options.onMarkDone)
    },
    slots: {
      outline: CourseOutline(h, { ...outline, id: outlineId ?? `${options.id}-course` }),
      lesson: options.lesson.content,
      footer,
      exit,
      tutor: TutorPanel(h, {
        ...options.tutor,
        layout: options.tutor.layout ?? (layout === "wide" ? "side" : layout === "narrow" ? "drawer" : "auto"),
        role: options.tutor.role ?? (role === "region" ? "region" : "complementary")
      })
    }
  })
}
