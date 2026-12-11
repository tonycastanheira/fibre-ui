import {
  Timeline,
  type TimelineAlign,
  TimelineBody,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  type TimelineDotVariant,
  TimelineHeader,
  TimelineItem,
  TimelineOpposite,
  type TimelineOrientation,
  TimelineSeparator,
  TimelineTime,
  TimelineTitle
} from "#ui/timeline"
import { options, playground } from "../playground.ts"

const orientations: ReadonlyArray<TimelineOrientation> = ["vertical", "horizontal"]
const aligns: ReadonlyArray<TimelineAlign> = ["start", "alternate"]
const markers: ReadonlyArray<TimelineDotVariant> = ["dot", "icon"]

const events = [
  { id: "admitted", title: "Admitted", time: "2026-12-08T09:05", when: "8 Dec", body: "Through the emergency department.", tone: "default" as const },
  { id: "surgery", title: "Surgery", time: "2026-12-09T11:20", when: "9 Dec", body: "Went as planned.", tone: "brand" as const },
  { id: "discharged", title: "Discharged", time: "2026-12-11T16:00", when: "11 Dec", body: "Home with a follow-up booked.", tone: "success" as const }
]

export default playground({
  name: "timeline",
  controls: [
    { kind: "choice", name: "orientation", label: "Orientation", options: orientations, initial: "vertical" },
    { kind: "choice", name: "align", label: "Align", options: aligns, initial: "start" },
    { kind: "choice", name: "marker", label: "Marker", options: markers, initial: "dot" },
    { kind: "text", name: "title", label: "First title", initial: "Admitted" }
  ],
  render: (h, values) => {
    const variant = markers.find((each) => each === values.text("marker")) ?? "dot"
    return Timeline(h, {
      orientation: orientations.find((each) => each === values.text("orientation")) ?? "vertical",
      align: aligns.find((each) => each === values.text("align")) ?? "start",
      class: "w-md max-w-full"
    }).attr("aria-label", "Stay in hospital").children(
      events.map((event, index) =>
        TimelineItem(h).key(event.id).children(
          TimelineOpposite(h).children(event.when),
          TimelineSeparator(h).children(
            TimelineDot(h, { variant, tone: event.tone }).children(
              variant === "icon"
                ? h.svg.attrs({ viewBox: "0 0 16 16", "aria-hidden": "true" }).children(
                  h.path.attrs({ d: "M3.5 8.5l3 3 6-7", fill: "none", stroke: "currentColor", "stroke-width": "1.5" })
                )
                : ""
            ),
            TimelineConnector(h)
          ),
          TimelineContent(h).children(
            TimelineHeader(h).children(
              TimelineTitle(h).children(index === 0 ? values.text("title") : event.title),
              TimelineTime(h).attr("datetime", event.time).children(event.when)
            ),
            TimelineBody(h).children(event.body)
          )
        )
      )
    )
  },
  code: (values) => {
    const timeline = options(
      { orientation: values.text("orientation"), align: values.text("align") },
      { orientation: "vertical", align: "start" }
    )
    const dot = options({ variant: values.text("marker"), tone: "__tone__" }, { variant: "dot" }).replace(`"__tone__"`, "event.tone")
    return `Timeline(h${timeline === "" ? "" : `, ${timeline}`}).attr("aria-label", "Stay in hospital").children(
  events.map((event) =>
    TimelineItem(h).key(event.id).children(${values.text("align") === "alternate" ? "\n      TimelineOpposite(h).children(event.when)," : ""}
      TimelineSeparator(h).children(TimelineDot(h, ${dot}), TimelineConnector(h)),
      TimelineContent(h).children(
        TimelineHeader(h).children(
          TimelineTitle(h).children(event.title),
          TimelineTime(h).attr("datetime", event.time).children(event.when)
        ),
        TimelineBody(h).children(event.body)
      )
    )
  )
)`
  }
})
