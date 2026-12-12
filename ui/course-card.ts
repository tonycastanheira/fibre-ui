import type { Html } from "effect/ui/html"
import { Progress } from "effect/ui/kit"
import { ArrowRight, CalendarClock, CircleAlert } from "lucide"
import { cn } from "#lib/cn"
import { cardVariants, CardTitle } from "#ui/card"
import { Icon } from "#ui/icon"
import { ProgressIndicator, ProgressRoot, ProgressTrack } from "#ui/progress"
import { relativeTime, relativeTimeFull, relativeTimeParts } from "#ui/relative-time"

/** Where the learner is with the course, which picks the call to action: Start, Continue or Review. */
export type CourseCardState = "not-started" | "in-progress" | "done"

/** Every piece of text the course card shows or says to a screen reader. Pass your own to translate them. */
export type CourseCardLabels = {
  /**
   * The number of lessons. `formatted` is `count` written by
   * `Intl.NumberFormat` in `locale`, and `plural` is its plural form from
   * `Intl.PluralRules` (`"one"`, `"other"`…), for choosing the words.
   */
  readonly lessons: (options: {
    readonly count: number
    readonly formatted: string
    readonly plural: Intl.LDMLPluralRule
  }) => string
  /**
   * The line under the title. `lessons` is the `lessons` label's text, and
   * `duration` the minutes written by `Intl.NumberFormat`, such as "45 min",
   * or `undefined` when the course has no `minutes`.
   */
  readonly summary: (options: { readonly lessons: string; readonly duration: string | undefined }) => string
  /** Beside the bar. `percent` is already written for the locale, such as "40%". */
  readonly progress: (options: { readonly percent: string }) => string
  /** A due date still ahead. `when` is from `relativeTime`, such as "in 3 days". */
  readonly due: (options: { readonly when: string }) => string
  /** A due date that has passed. `distance` is how long ago, written by `Intl.NumberFormat`, such as "2 days". */
  readonly overdue: (options: { readonly distance: string }) => string
  /** The call to action on a course not started. */
  readonly start: string
  /** The call to action on a course in progress. */
  readonly continue: string
  /** The call to action on a course that is done. */
  readonly review: string
}

/** The English defaults. */
export const courseCardLabels: CourseCardLabels = {
  lessons: ({ formatted, plural }) => (plural === "one" ? `${formatted} lesson` : `${formatted} lessons`),
  summary: ({ duration, lessons }) => (duration === undefined ? lessons : `${lessons} · ${duration}`),
  progress: ({ percent }) => `${percent} complete`,
  due: ({ when }) => `Due ${when}`,
  overdue: ({ distance }) => `${distance} overdue`,
  start: "Start",
  continue: "Continue",
  review: "Review"
}

// Pairs of theme roles whose text is checked against their background, so
// the initials stay readable in every theme.
const placeholderTones = [
  "bg-brand-soft text-brand-soft-foreground",
  "bg-secondary text-secondary-foreground",
  "bg-accent text-accent-foreground",
  "bg-muted text-muted-foreground",
  "bg-brand text-brand-foreground"
] as const

/**
 * The first letter of the title's first two words, such as "ST" for "Sepsis
 * triage". Words that start with a mark rather than a letter or a digit are
 * skipped.
 */
export const courseInitials = (options: { readonly title: string; readonly locale?: string | undefined }): string =>
  options.title
    .split(/\s+/)
    .filter((word) => /^[\p{L}\p{N}]/u.test(word))
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "")
    .join("")
    .toLocaleUpperCase(options.locale)

// The same title always gets the same colour.
const toneOf = (title: string) =>
  placeholderTones[Array.from(title).reduce((sum, char) => sum + (char.codePointAt(0) ?? 0), 0) % placeholderTones.length]

const callToAction = (options: { readonly labels: CourseCardLabels; readonly state: CourseCardState }) =>
  options.state === "not-started"
    ? options.labels.start
    : options.state === "in-progress"
    ? options.labels.continue
    : options.labels.review

/**
 * One course on a learner's "My courses" page. The whole card is one link
 * to `href` and one Tab stop: its name is the title, and the lessons, the
 * progress, the due date and the call to action are its description. It
 * shows the cover, or the course's initials on a theme colour, the title
 * on two lines at most, "8 lessons · 45 min", a bar, when the course is due
 * ("Due in 3 days", or "2 days overdue" in the destructive colour with an
 * icon; nothing once done), and Start, Continue or Review.
 */
export const CourseCard = <Msg>(
  h: Html.H<Msg>,
  options: {
    /** The course's name: the link's accessible name. */
    readonly title: string
    /** Where the card goes: the course's page. */
    readonly href: string
    /** The cover image's URL. It decorates, so it has empty `alt`. Without one, the course's initials show on a theme colour. */
    readonly cover?: string | undefined
    /** How many lessons the course has. */
    readonly lessons: number
    /** How long the course takes, in minutes. Shown after the lessons when given. */
    readonly minutes?: number | undefined
    /** How far the learner has got, from 0 to 1. */
    readonly progress: number
    /** When the course is due. Shown until the course is done; in the destructive colour, with an icon, once it has passed. */
    readonly due?: Date | undefined
    /** Where the learner is with it, which picks the call to action. */
    readonly state: CourseCardState
    /** The moment the due date is measured from, for tests and server rendering. The current time when left out. */
    readonly now?: Date | undefined
    /** Starts every element id inside the card. Made from `href` when left out; give one when two cards on a page share an `href`. */
    readonly id?: string | undefined
    /** The title's heading level, 2 to 6, to fit the page's outline. 3 when left out. */
    readonly headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined
    /** A BCP 47 tag such as `"pt-BR"`, for the numbers, the percentage and the due date. The browser's when left out. */
    readonly locale?: string | undefined
    /** Your own text, to translate the card. The English defaults fill any you leave out. */
    readonly labels?: Partial<CourseCardLabels> | undefined
    readonly class?: string | undefined
  }
) => {
  const labels: CourseCardLabels = { ...courseCardLabels, ...options.labels }
  const { locale, state } = options
  const base = options.id ?? `course-card-${options.href.replace(/[^\w-]/g, "-")}`
  const ids = {
    title: `${base}-title`,
    summary: `${base}-summary`,
    progress: `${base}-progress`,
    due: `${base}-due`,
    action: `${base}-action`
  }

  const lessons = labels.lessons({
    count: options.lessons,
    formatted: new Intl.NumberFormat(locale).format(options.lessons),
    plural: new Intl.PluralRules(locale).select(options.lessons)
  })
  const duration = options.minutes === undefined
    ? undefined
    : new Intl.NumberFormat(locale, { style: "unit", unit: "minute", unitDisplay: "short" }).format(options.minutes)
  // Progress that isn't a number counts as none.
  const share = Number.isFinite(options.progress) ? Math.min(1, Math.max(0, options.progress)) : 0
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(share)

  // An unreadable date, such as one parsed from bad API data, counts as none.
  const due = options.due === undefined || state === "done" || Number.isNaN(options.due.getTime()) ? undefined : options.due
  const parts = due === undefined ? undefined : relativeTimeParts({ date: due, now: options.now ?? new Date() })
  const overdue = parts !== undefined && parts.value < 0
  const dueLine = due === undefined || parts === undefined
    ? null
    : h.span
      .attr("id", ids.due)
      .class(cn("inline-flex min-w-0 items-center gap-1.5", overdue ? "font-medium text-destructive" : "text-muted-foreground"))
      .children(
        Icon(h, { icon: overdue ? CircleAlert : CalendarClock, class: "size-3.5" }),
        h.time.attrs({ datetime: due.toISOString(), title: relativeTimeFull({ date: due, locale }) }).children(
          overdue
            ? labels.overdue({
              distance: new Intl.NumberFormat(locale, { style: "unit", unit: parts.unit, unitDisplay: "long" })
                .format(Math.abs(parts.value))
            })
            : labels.due({ when: relativeTime({ date: due, now: options.now, locale }) })
        )
      )

  const cover = options.cover === undefined
    ? h.div
      .class(cn("grid size-full place-items-center text-2xl font-semibold tracking-wide", toneOf(options.title)))
      .attr("aria-hidden", "true")
      .children(courseInitials({ title: options.title, locale }))
    : h.img.class("block size-full object-cover").attrs({ src: options.cover, alt: "" })

  return h.a
    .attrs({
      href: options.href,
      "aria-labelledby": ids.title,
      "aria-describedby": [ids.summary, ids.progress, ...(dueLine === null ? [] : [ids.due]), ids.action].join(" "),
      "data-state": state
    })
    .class(cardVariants({
      class: cn(
        "h-full gap-3 overflow-hidden pt-0 pb-4 no-underline transition-colors duration-(--duration-fast) motion-reduce:transition-none",
        "hover:border-muted-foreground/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        options.class
      )
    }))
    .children(
      h.div.class("aspect-video w-full overflow-hidden rounded-t-[calc(var(--radius)-1px)]").children(cover),
      h.div.class("grid gap-1 px-4").children(
        CardTitle(h, { headingLevel: options.headingLevel, class: "line-clamp-2 break-words" })
          .attr("id", ids.title)
          .children(options.title),
        h.p.attr("id", ids.summary).class("m-0 text-muted-foreground").children(
          labels.summary({ lessons, duration })
        )
      ),
      h.div.class("grid gap-1.5 px-4").children(
        h.span.attr("id", ids.progress).class("text-muted-foreground tabular-nums").children(labels.progress({ percent })),
        // The bar repeats the words above it, which already reach a screen reader as the link's description.
        Progress(h, {
          key: `${base}-bar`,
          props: { value: share * 100 },
          view: (progress) =>
            ProgressRoot(h, progress, { size: "sm", locale, variant: state === "done" ? "success" : "default" })
              .attr("aria-hidden", "true")
              .children(ProgressTrack(h, progress).children(ProgressIndicator(h, progress)))
        })
      ),
      h.div.class("mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4").children(
        dueLine,
        h.span.attr("id", ids.action).class("ms-auto inline-flex items-center gap-1 font-medium text-brand").children(
          callToAction({ labels, state }),
          Icon(h, {
            icon: ArrowRight,
            class: "size-3.5 transition-transform duration-(--duration-fast) motion-reduce:transition-none rtl:-scale-x-100 group-hover/card:translate-x-0.5 rtl:group-hover/card:-translate-x-0.5"
          })
        )
      )
    )
}
