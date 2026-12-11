import { Meter } from "effect/ui/kit"
import { MeterIndicator, MeterLabel, MeterRing, MeterRoot, MeterTrack, MeterValue } from "../../ui/meter.ts"
import type { LabelFixture } from "./fixture.ts"

// The meter has no words of its own: its name is the caller's, and its value
// a percentage written for `locale`.
export default {
  component: "meter",
  english: {},
  view: (h) =>
    h.div.children(
      Meter(h, {
        key: "bar",
        props: { value: 40 },
        view: (meter) =>
          MeterRoot(h, meter, { locale: "tr" }).children(
            MeterLabel(h, meter).children("Lorem"),
            MeterValue(h, meter, { locale: "tr" }),
            MeterTrack(h, meter).children(MeterIndicator(h, meter))
          )
      }),
      Meter(h, {
        key: "ring",
        props: { value: 40 },
        view: (meter) =>
          MeterRing(h, meter, { locale: "tr" }).children(MeterValue(h, meter, { locale: "tr" }), MeterLabel(h, meter).children("Ipsum"))
      })
    )
} satisfies LabelFixture
