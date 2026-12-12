import { RelativeTime, type RelativeTimeStyle } from "#ui/relative-time"
import { options, playground } from "../playground.ts"

const distances = ["30 seconds", "5 minutes", "2 hours", "3 days", "2 weeks", "1 year"] as const
const seconds: Record<(typeof distances)[number], number> = {
  "30 seconds": 30,
  "5 minutes": 5 * 60,
  "2 hours": 2 * 3600,
  "3 days": 3 * 86_400,
  "2 weeks": 14 * 86_400,
  "1 year": 365 * 86_400
}
const directions = ["past", "future"] as const
const locales = ["en", "pt-BR"] as const
const styles: ReadonlyArray<RelativeTimeStyle> = ["long", "short"]

// The date sits the chosen distance from the moment the controls were set.
const dateFor = (values: { readonly distance: string; readonly direction: string; readonly now: number }) => {
  const distance = distances.find((each) => each === values.distance) ?? "3 days"
  const sign = values.direction === "future" ? 1 : -1
  return new Date(values.now + sign * seconds[distance] * 1000)
}

export default playground({
  name: "relative-time",
  controls: [
    { kind: "choice", name: "distance", label: "Distance", options: distances, initial: "5 minutes" },
    { kind: "choice", name: "direction", label: "Direction", options: directions, initial: "past" },
    { kind: "choice", name: "locale", label: "Locale", options: locales, initial: "en" },
    { kind: "choice", name: "style", label: "Style", options: styles, initial: "long" },
    { kind: "toggle", name: "refresh", label: "Refresh", initial: true }
  ],
  render: (h, values) => {
    // The date and the words count from the same moment, so "in 3 days" isn't cut to 2.
    const now = Date.now()
    return h.p.class("text-sm text-foreground").attr("lang", values.text("locale")).children(
      RelativeTime(h, {
        key: "relative-time-playground",
        date: dateFor({ distance: values.text("distance"), direction: values.text("direction"), now }),
        now: new Date(now),
        locale: values.text("locale"),
        style: styles.find((each) => each === values.text("style")) ?? "long",
        refresh: values.on("refresh")
      })
    )
  },
  code: (values) => {
    const sign = values.text("direction") === "future" ? "+" : "-"
    const distance = distances.find((each) => each === values.text("distance")) ?? "3 days"
    const given = options(
      { locale: values.text("locale"), style: values.text("style"), refresh: values.on("refresh") },
      { style: "long" }
    )
    return `// ${distance} ${values.text("direction") === "future" ? "from now" : "ago"}
const date = new Date(Date.now() ${sign} ${seconds[distance] * 1000})

RelativeTime(h, ${given === "" ? "{ date }" : `{ date, ${given.slice(2)}`})`
  }
})
