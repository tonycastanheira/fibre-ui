import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "Saying when something happened or is due, where the distance matters more than the date: \"Saved 2 minutes ago\", \"Due in 3 days\".",
    "Lists of recent activity, reports and comments, where the full date is still a hover away.",
    "Inside another component's text, with `relativeTime`, which returns the words alone."
  ],
  whenNotToUse: [
    { text: "Dates people compare or plan around, such as a schedule or a deadline far ahead. Show the date itself, formatted with `Intl.DateTimeFormat`." },
    { text: "Picking a date.", instead: "date-picker" },
    { text: "A time that counts down by the second, such as a quiz timer. It moves once a minute at most." }
  ],
  usage: `
import { RelativeTime, relativeTime } from "#ui/relative-time"

// In a view: the words in a <time> element, with the full date on hover.
RelativeTime(h, { date: model.savedAt, locale: "pt-BR" })

// Kept up to date every minute while it is on the page.
RelativeTime(h, { date: model.savedAt, refresh: true })

// The words alone, for a sentence of your own.
labels.saved({ when: relativeTime({ date: model.savedAt, locale }) })`,
  keyboard: [],
  accessibility: [
    "It is a `<time>` element: a screen reader reads its words, such as \"3 days ago\", and its `datetime` attribute holds the exact moment for machines.",
    "The full date and time is its `title`, the browser's own tooltip, so it adds no Tab stop. That keeps it safe inside a link or a button, but keyboard and touch users can't open the tooltip. Where the exact date matters, show it in the text as well.",
    "With `refresh`, the words change once a minute without being announced. That is deliberate: a screen reader saying the time every minute would be noise.",
    "It takes no keys of its own.",
    "It has no labels: `Intl.RelativeTimeFormat` writes the words in `locale`, so \"3 days ago\" is \"há 3 dias\" in `pt-BR`. Set `lang` on the page or a parent so a screen reader reads them in the right voice."
  ],
  motion: "Nothing moves. With `refresh`, the words change in place once a minute.",
  responsive: "It is inline text and wraps with the words around it. The short style (`style: \"short\"`) suits narrow columns and table cells.",
  aiNotes: [
    "Pass `date` as a `Date`. Pass `now` only in tests and server rendering; otherwise leave it out so it uses the current time.",
    "The unit follows the distance: seconds under a minute, minutes under an hour, hours under a day, days under four weeks, weeks under a year, then years. Counts are rounded to the nearest whole unit, so 2 days 20 hours is \"in 3 days\" and 2 days 6 hours is \"in 2 days\". A count that would round up to the next unit's size moves up instead: 59 minutes 40 seconds is \"in 1 hour\", never \"in 60 minutes\".",
    "Use `refresh: true` for times close to now that people watch, such as a save status. Give each refreshing one a different `key` when two in the same parent show the same date.",
    "Never join words to the result, such as `\"Saved \" + relativeTime(...)`. Put it in a label function, `({ when }) => \\`Saved ${when}\\``, so a translation can reorder it.",
    "Don't format the words yourself or add labels for them: pass `locale` and `Intl` does it."
  ],
  related: ["date-picker", "tooltip", "activity-feed", "badge"]
} satisfies Doc
