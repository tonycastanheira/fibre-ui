import type { Html } from "effect/ui/html"
import { Meter } from "effect/ui/kit"
import { MeterIndicator, MeterLabel, type MeterLevel, MeterRoot, MeterTrack, MeterValue } from "#ui/meter"

export const meta = { title: "Colour from the value", about: "Work out `level` from the value in your view, and say the state in words too: the colour isn't announced." }

const beds = [
  { ward: "Cardiology", used: 9 },
  { ward: "Maternity", used: 17 },
  { ward: "Respiratory", used: 23 }
] as const

const levelOf = (share: number): MeterLevel => share >= 0.9 ? "high" : share >= 0.6 ? "medium" : "low"

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("grid w-full max-w-xs gap-4").children(
    ...beds.map(({ ward, used }) =>
      Meter(h, {
        key: `meter-level-${ward}`,
        props: { value: used, max: 24, valueText: `${used} of 24 beds${used / 24 >= 0.9 ? ", nearly full" : ""}` },
        view: (meter) =>
          MeterRoot(h, meter, { level: levelOf(used / 24) }).children(
            MeterLabel(h, meter).children(ward),
            MeterValue(h, meter),
            MeterTrack(h, meter).children(MeterIndicator(h, meter))
          )
      })
    )
  )
