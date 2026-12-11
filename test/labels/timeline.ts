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
} from "../../ui/timeline.ts"
import type { LabelFixture } from "./fixture.ts"

// Every word, and every time, is the caller's: `TimelineTime` formats nothing.
export default {
  component: "timeline",
  english: {},
  view: (h) =>
    Timeline(h).attr("aria-label", "Histórico").children(
      TimelineItem(h).children(
        TimelineSeparator(h).children(TimelineDot(h, { tone: "success" }), TimelineConnector(h)),
        TimelineContent(h).children(
          TimelineHeader(h).children(TimelineTitle(h).children("Aula concluída"), TimelineTime(h).children("10/12")),
          TimelineBody(h).children("Módulo 1")
        )
      )
    )
} satisfies LabelFixture
