import { Meter } from "effect/ui/kit"
import { MeterIndicator, MeterLabel, type MeterLevel, MeterRing, MeterRoot, type MeterSize, MeterTrack, MeterValue } from "#ui/meter"
import { options, playground } from "../playground.ts"

const shapes = ["bar", "ring"] as const
const sizes: ReadonlyArray<MeterSize> = ["sm", "md", "lg"]
const levels: ReadonlyArray<MeterLevel> = ["low", "medium", "high"]
const values = ["10", "45", "70", "95"] as const

export default playground({
  name: "meter",
  controls: [
    { kind: "choice", name: "shape", label: "Shape", options: shapes, initial: "bar" },
    { kind: "choice", name: "size", label: "Size (bar)", options: sizes, initial: "md" },
    { kind: "choice", name: "level", label: "Level", options: ["brand", ...levels], initial: "brand" },
    { kind: "choice", name: "value", label: "Value", options: values, initial: "70" },
    { kind: "text", name: "label", label: "Label", initial: "Storage" }
  ],
  render: (h, controls) => {
    const level = levels.find((each) => each === controls.text("level"))
    return Meter(h, {
      key: "meter-playground",
      props: { value: Number(controls.text("value")) },
      view: (meter) =>
        controls.text("shape") === "ring"
          ? MeterRing(h, meter, { level }).children(
            MeterValue(h, meter, { class: "text-lg font-semibold text-foreground" }),
            MeterLabel(h, meter, { class: "text-xs font-normal text-muted-foreground" }).children(controls.text("label"))
          )
          : h.div.class("w-72 max-w-full").children(
            MeterRoot(h, meter, { level, size: sizes.find((each) => each === controls.text("size")) ?? "md" }).children(
              MeterLabel(h, meter).children(controls.text("label")),
              MeterValue(h, meter),
              MeterTrack(h, meter).children(MeterIndicator(h, meter))
            )
          )
    })
  },
  code: (controls) => {
    const level = controls.text("level") === "brand" ? undefined : controls.text("level")
    const label = JSON.stringify(controls.text("label"))
    const view = controls.text("shape") === "ring"
      ? `MeterRing(h, meter${level === undefined ? "" : `, { level: "${level}" }`}).children(
      MeterValue(h, meter, { class: "text-lg font-semibold text-foreground" }),
      MeterLabel(h, meter, { class: "text-xs font-normal text-muted-foreground" }).children(${label})
    )`
      : `MeterRoot(h, meter${(() => {
        const given = options({ size: controls.text("size"), level }, { size: "md" })
        return given === "" ? "" : `, ${given}`
      })()}).children(
      MeterLabel(h, meter).children(${label}),
      MeterValue(h, meter),
      MeterTrack(h, meter).children(MeterIndicator(h, meter))
    )`
    return `Meter(h, {
  props: { value: ${controls.text("value")} },
  view: (meter) =>
    ${view}
})`
  }
})
