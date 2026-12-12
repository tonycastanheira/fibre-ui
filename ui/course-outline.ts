import { Effect, Schema, Stream } from "effect"
import { Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Accordion, AccordionItem, Progress, Tooltip } from "effect/ui/kit"
import type { IconNode } from "lucide"
import { BookOpen, Circle, CircleCheck, CircleDot, CirclePlay, ListChecks, Lock } from "lucide"
import { cn } from "#lib/cn"
import { AccordionHeader, AccordionItemRoot, AccordionPanel, AccordionRoot, AccordionTrigger } from "#ui/accordion"
import { Icon } from "#ui/icon"
import { ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack } from "#ui/progress"
import { TooltipArrow, TooltipPopup, TooltipPositioner } from "#ui/tooltip"

/** Where a learner is with a lesson. A `locked` lesson can't be opened yet. */
export type LessonState = "not-started" | "in-progress" | "done" | "locked"

/** What a lesson is, which picks its icon. */
export type LessonKind = "lesson" | "video" | "quiz"

/** One lesson in a section. */
export type OutlineLesson = {
  /** Unique in the course: `current`, `href` and `onSelect` name lessons by it. */
  readonly id: string
  readonly title: string
  /** What it is, which picks its icon. */
  readonly kind: LessonKind
  /** Where the learner is with it. */
  readonly state: LessonState
  /** How long it takes, in minutes. Shown when given. */
  readonly minutes?: number | undefined
  /** Why a `locked` lesson is locked, in the app's words, such as "Pass the quiz in section 1 first". Shown in a tooltip. */
  readonly lockedReason?: string | undefined
}

/** One section of a course: a heading that folds over its lessons. */
export type OutlineSection = {
  /** Unique in the course: `open` and `onToggle` name sections by it. */
  readonly id: string
  readonly title: string
  /** The lessons, in order. */
  readonly lessons: ReadonlyArray<OutlineLesson>
}

/** Every piece of text the outline shows or says to a screen reader. Pass your own to translate it. */
export type CourseOutlineLabels = {
  /** How many lessons are done, under the course's title and for each section's screen-reader name, such as "4 of 11 lessons done". */
  readonly done: (options: { readonly done: number; readonly count: number }) => string
  /** A lesson's state, for screen readers. */
  readonly notStarted: string
  readonly inProgress: string
  readonly doneState: string
  readonly locked: string
  /** A lesson's length. `formatted` is `minutes` already written by `Intl.NumberFormat` in `locale`, such as "12 min". */
  readonly minutes: (options: { readonly minutes: number; readonly formatted: string }) => string
  /** The short count beside a section's title, such as "2/3". Screen readers hear `done` instead. */
  readonly sectionProgress: (options: { readonly done: number; readonly count: number }) => string
  /** The name of each kind's icon. */
  readonly kinds: { readonly [Kind in LessonKind]: string }
  /** A section's heading as a screen reader says it, from its title and its `done` text: "Clean hands, 2 of 3 lessons done". */
  readonly section: (options: { readonly title: string; readonly progress: string }) => string
}

/** The English defaults. */
export const courseOutlineLabels: CourseOutlineLabels = {
  done: ({ count, done }) => `${done} of ${count} ${count === 1 ? "lesson" : "lessons"} done`,
  notStarted: "Not started",
  inProgress: "In progress",
  doneState: "Done",
  locked: "Locked",
  minutes: ({ formatted }) => formatted,
  sectionProgress: ({ count, done }) => `${done}/${count}`,
  kinds: { lesson: "Lesson", video: "Video", quiz: "Quiz" },
  section: ({ progress, title }) => `${title}, ${progress}`
}

const kindIcons: { readonly [Kind in LessonKind]: IconNode } = {
  lesson: BookOpen,
  video: CirclePlay,
  quiz: ListChecks
}

const stateIcons: { readonly [State in LessonState]: IconNode } = {
  "not-started": Circle,
  "in-progress": CircleDot,
  done: CircleCheck,
  locked: Lock
}

const stateText = (options: { readonly labels: CourseOutlineLabels; readonly state: LessonState }) =>
  options.state === "not-started"
    ? options.labels.notStarted
    : options.state === "in-progress"
    ? options.labels.inProgress
    : options.state === "done"
    ? options.labels.doneState
    : options.labels.locked

const doneIn = (lessons: ReadonlyArray<OutlineLesson>) => lessons.filter((lesson) => lesson.state === "done").length

// The closest box around `element` that scrolls up and down, below the page itself.
const scrollerOf = (element: HTMLElement | null): HTMLElement | undefined => {
  if (element === null || element === document.body || element === document.documentElement) return undefined
  const { overflowY } = getComputedStyle(element)
  return /auto|scroll|overlay/.test(overflowY) && element.scrollHeight > element.clientHeight ? element : scrollerOf(element.parentElement)
}

// Moves the scroller the least that shows the whole lesson, or its top when it is taller.
// Only that box moves: `scrollIntoView` would scroll every box around it, the page too.
const reveal = (lesson: HTMLElement) => {
  const scroller = scrollerOf(lesson.parentElement)
  if (scroller === undefined) return
  const box = scroller.getBoundingClientRect()
  const row = lesson.getBoundingClientRect()
  const top = box.top + scroller.clientTop
  const bottom = top + scroller.clientHeight
  const by = row.top < top ? row.top - top : row.bottom > bottom ? Math.min(row.bottom - bottom, row.top - top) : 0
  if (by !== 0) scroller.scrollTop += by
}

// Scrolls the current lesson into view: once the outline is drawn, and again
// whenever `current` changes. It leaves it alone when it already shows, and
// moves only the box the outline scrolls in, never the page.
const ScrollToCurrent = Mount.makeStream(
  "fibre/CourseOutlineScrollToCurrent",
  { args: { current: Schema.String } },
  (node: HTMLElement, _initial, changes) =>
    changes.pipe(
      Stream.tap(() =>
        Effect.sync(() => {
          const lesson = node.querySelector<HTMLElement>("[aria-current=\"page\"]")
          if (lesson !== null) reveal(lesson)
        })
      ),
      Stream.drain
    )
)

/** The outline's moving parts, for tests: the mount that scrolls the current lesson into view. */
export const CourseOutlineParts = { ScrollToCurrent }

const rowClass =
  "relative flex min-h-11 w-full min-w-0 items-start gap-2.5 rounded-md px-2 py-2 text-start text-[13px] text-foreground no-underline " +
  "transition-colors duration-(--duration-fast) motion-reduce:transition-none focus-visible:-outline-offset-2"

// The current lesson has a bar at its start as well as a tint, so it shows without colour.
const currentClass = "bg-brand-wash font-medium before:absolute before:inset-y-1.5 before:start-0 before:w-0.5 before:rounded-full before:bg-brand"

// A lesson's icon, title, minutes and state: the same inside a link, a button or a locked row.
const rowContent = <M>(h: Html.H<M>, options: {
  readonly kind: LessonKind
  readonly kindLabel: string
  readonly title: string
  readonly minutes: string | undefined
  readonly state: LessonState
  readonly stateLabel: string
}) => [
  h.span.class("mt-px text-muted-foreground").children(Icon(h, { icon: kindIcons[options.kind], label: options.kindLabel })),
  h.span.class("grid min-w-0 flex-1 gap-0.5").children(
    h.span.class("break-words").attr("data-lesson-title", "").children(options.title),
    options.minutes === undefined
      ? null
      : h.span.class("text-xs font-normal text-muted-foreground tabular-nums").attr("data-minutes", "").children(options.minutes)
  ),
  h.span.class("mt-px flex shrink-0").attr("data-lesson-state", options.state).children(
    Icon(h, {
      icon: stateIcons[options.state],
      class: cn(options.state === "done" ? "text-success" : "text-muted-foreground")
    }),
    h.span.class("sr-only").children(options.stateLabel)
  )
]

const LockedMessage = UiSchema.TaggedEnum({ RequestedOpen: {}, RequestedClose: {} })

// A locked lesson with a reason: a button that does nothing, so the reason's
// tooltip opens on hover and keyboard focus. The reason is also the button's
// description, for screen readers. The tooltip's open state is its own.
const LockedLesson = Html.component({
  name: "CourseOutlineLockedLesson",
  props: Schema.Struct({
    kind: Schema.Literals(["lesson", "video", "quiz"]),
    kindLabel: Schema.String,
    title: Schema.String,
    minutes: Schema.optionalKey(Schema.String),
    stateLabel: Schema.String,
    reason: Schema.String,
    current: Schema.Boolean
  }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: LockedMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpen: () => ({ open: true }),
    RequestedClose: () => ({ open: false })
  },
  view: (h, model) => {
    const props = h.props
    return Tooltip(h, {
      props: { open: model.open, describesTrigger: true, closeOnClick: false, sideOffset: 8 },
      onEmit: {
        RequestedOpen: () => LockedMessage.RequestedOpen(),
        RequestedClose: () => LockedMessage.RequestedClose()
      },
      view: (tooltip) =>
        h.div.class("grid").children(
          tooltip.trigger(
            h.button
              .attrs({ type: "button", "aria-disabled": "true", ...(props.current ? { "aria-current": "page" as const } : {}) })
              .class(cn(rowClass, "cursor-not-allowed text-muted-foreground", props.current && currentClass))
          ).children(
            ...rowContent(h, { ...props, minutes: props.minutes, state: "locked" })
          ),
          TooltipPositioner(h, tooltip).children(
            TooltipPopup(h, tooltip).children(TooltipArrow(h, tooltip), props.reason)
          )
        )
    })
  }
})

/**
 * A course's sections and lessons, where the learner is and what they've
 * finished. At the top, the course's title and "4 of 11 lessons done" with a
 * bar. Each section is a heading that folds over its lessons, with "2/3"
 * beside it. Each lesson shows an icon for its kind, its title, its minutes
 * and its state as an icon, with the state in words for screen readers.
 *
 * Lessons are links with `href`, or buttons with `onSelect`. A `locked` lesson
 * is neither: it shows a lock, and its `lockedReason` in a tooltip. The
 * current lesson is tinted, marked with a bar, has `aria-current="page"` and is
 * scrolled into view inside the box the outline scrolls in (never the page).
 * It keeps no state: the app owns `open` and `current`.
 * It fits any width, so it works in a column or in a drawer on phones.
 */
export const CourseOutline = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** Unique on the page: the outline's element id, and the start of its parts' keys. */
    readonly id: string
    /** The course's title. It heads the outline and names its `nav`. */
    readonly title: string
    /** The sections, in order. */
    readonly sections: ReadonlyArray<OutlineSection>
    /** The id of the lesson being viewed. Open its section in `open` too, so it shows. */
    readonly current?: string | undefined
    /** The ids of the sections that are unfolded. */
    readonly open: ReadonlyArray<string>
    /** Sent with a section's id when its heading's button is pressed. Add or remove it from `open`. */
    readonly onToggle: (sectionId: string) => Msg
    /** Makes each lesson that isn't locked a link to this address. */
    readonly href?: ((lessonId: string) => string) | undefined
    /** Makes each lesson that isn't locked a button that sends this. With `href` too, a click sends it instead of following the link. */
    readonly onSelect?: ((lessonId: string) => Msg) | undefined
    /** A BCP 47 tag such as "pt-BR", for minutes and the bar's percentage. The browser's when left out. */
    readonly locale?: string | undefined
    /** Your own wording, such as a translation. English when left out. */
    readonly labels?: Partial<CourseOutlineLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels: CourseOutlineLabels = { ...courseOutlineLabels, ...options.labels }
  const { href, onSelect } = options
  const minutesFormat = new Intl.NumberFormat(options.locale, { style: "unit", unit: "minute", unitDisplay: "short" })
  const lessons = options.sections.flatMap((section) => section.lessons)
  const count = lessons.length
  const done = doneIn(lessons)
  const titleId = `${options.id}-title`

  const lesson = (item: OutlineLesson) => {
    const current = item.id === options.current
    const content = {
      kind: item.kind,
      kindLabel: labels.kinds[item.kind],
      title: item.title,
      minutes: item.minutes === undefined
        ? undefined
        : labels.minutes({ minutes: item.minutes, formatted: minutesFormat.format(item.minutes) }),
      state: item.state,
      stateLabel: stateText({ labels, state: item.state })
    }
    const marks = current ? { "aria-current": "page" as const } : {}
    if (item.state === "locked") {
      return h.li.key(item.id).attr("data-lesson", item.id).children(
        item.lockedReason === undefined
          ? h.div.attrs(marks).class(cn(rowClass, "text-muted-foreground", current && currentClass)).children(...rowContent(h, content))
          : LockedLesson(h, {
            key: `${options.id}-${item.id}`,
            props: {
              kind: content.kind,
              kindLabel: content.kindLabel,
              title: content.title,
              ...(content.minutes === undefined ? {} : { minutes: content.minutes }),
              stateLabel: content.stateLabel,
              reason: item.lockedReason,
              current
            }
          })
      )
    }
    const base = href !== undefined
      ? (onSelect === undefined
        ? h.a.attr("href", href(item.id))
        : h.a.attr("href", href(item.id)).on("click", onSelect(item.id), { preventDefault: true }))
      : onSelect !== undefined
      ? h.button.attr("type", "button").on("click", onSelect(item.id))
      : h.div
    const interactive = href !== undefined || onSelect !== undefined
    return h.li.key(item.id).attr("data-lesson", item.id).children(
      base
        .attrs(marks)
        .class(cn(rowClass, interactive && "cursor-pointer hover:bg-accent", current && currentClass))
        .children(...rowContent(h, content))
    )
  }

  return h.nav
    .attrs({ id: options.id, "aria-labelledby": titleId })
    .class(cn("grid w-full min-w-0 gap-3 text-[13px]", options.class))
    .onMount(ScrollToCurrent({ current: options.current ?? "" }))
    .children(
      h.div.class("grid gap-2").children(
        h.h2.attr("id", titleId).class("m-0 text-base font-semibold text-foreground break-words").children(options.title),
        Progress(h, {
          key: `${options.id}-progress`,
          props: { value: count === 0 ? 0 : (done / count) * 100 },
          view: (progress) =>
            ProgressRoot(h, progress, { size: "sm", locale: options.locale, class: "grid-cols-1" }).children(
              ProgressLabel(h, progress, { class: "font-normal text-muted-foreground" }).children(labels.done({ done, count })),
              ProgressTrack(h, progress).children(ProgressIndicator(h, progress))
            )
        })
      ),
      Accordion(h, {
        key: `${options.id}-sections`,
        props: { value: options.open, multiple: true },
        onEmit: {
          Toggled: ({ value }) => {
            const changed = options.sections.find((section) => value.includes(section.id) !== options.open.includes(section.id))
            return changed === undefined ? undefined : options.onToggle(changed.id)
          }
        },
        view: (accordion) =>
          AccordionRoot(h, accordion).children(
            options.sections.map((section, index) => {
              const sectionDone = doneIn(section.lessons)
              return AccordionItem(h, {
                key: section.id,
                props: { value: section.id, index },
                view: (item) =>
                  AccordionItemRoot(h, item).attr("data-section", section.id).children(
                    AccordionHeader(h, item).children(
                      // Named in full, as "Clean hands, 2 of 3 lessons done": built from its
                      // parts, the name would get a space before the comma, since the button
                      // lays them out as a row.
                      AccordionTrigger(h, item, { class: "gap-3" })
                        .attr(
                          "aria-label",
                          labels.section({ title: section.title, progress: labels.done({ done: sectionDone, count: section.lessons.length }) })
                        )
                        .children(
                          h.span.class("min-w-0 flex-1 break-words").children(section.title),
                          h.span
                            .class("shrink-0 text-xs font-normal text-muted-foreground tabular-nums")
                            .attrs({ "aria-hidden": "true", "data-section-progress": "" })
                            .children(labels.sectionProgress({ done: sectionDone, count: section.lessons.length }))
                        )
                    ),
                    AccordionPanel(h, item)?.children(
                      h.ol.class("m-0 grid list-none gap-0.5 p-0 pb-2").attr("role", "list").children(...section.lessons.map(lesson))
                    )
                  )
              })
            })
          )
      })
    )
}
