import { Kbd, KbdGroup, type KbdSize } from "#ui/kbd"
import { options, playground } from "../playground.ts"

const sizes: ReadonlyArray<KbdSize> = ["sm", "default", "lg"]

const keysOf = (text: string) => text.split("+").map((key) => key.trim()).filter((key) => key !== "")

export default playground({
  name: "kbd",
  controls: [
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "default" },
    { kind: "text", name: "keys", label: "Keys, joined with +", initial: "Ctrl + K" },
    { kind: "toggle", name: "sentence", label: "In a sentence", initial: true }
  ],
  render: (h, values) => {
    const size = sizes.find((each) => each === values.text("size")) ?? "default"
    const keys = keysOf(values.text("keys"))
    const drawn = keys.length === 1 ? Kbd(h, { size }).children(keys[0] ?? "") : KbdGroup(h, { keys, size })
    return values.on("sentence")
      ? h.p.class("m-0 text-[13px]").children("Press ", drawn, " to open the command palette.")
      : drawn
  },
  code: (values) => {
    const given = options({ size: values.text("size") }, { size: "default" })
    const keys = keysOf(values.text("keys"))
    const drawn = keys.length === 1
      ? `Kbd(h${given === "" ? "" : `, ${given}`}).children(${JSON.stringify(keys[0] ?? "")})`
      : `KbdGroup(h, { keys: ${JSON.stringify(keys).replaceAll(",", ", ")}${given === "" ? "" : `, ${given.slice(2, -2)}`} })`
    return values.on("sentence")
      ? `h.p.children("Press ", ${drawn}, " to open the command palette.")`
      : drawn
  }
})
