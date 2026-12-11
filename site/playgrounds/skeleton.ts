import { Skeleton, type SkeletonShape } from "#ui/skeleton"
import { options, playground } from "../playground.ts"

const shapes = ["default", "text", "circle"] as const satisfies ReadonlyArray<SkeletonShape>
const sizes = ["small", "medium", "large"] as const

// The class each size gives each shape: `text` is a line, so only its width changes.
const classes: Record<SkeletonShape, Record<(typeof sizes)[number], string>> = {
  default: { small: "h-12 w-24", medium: "h-24 w-48", large: "h-36 w-72" },
  text: { small: "w-24", medium: "w-48", large: "w-72" },
  circle: { small: "size-8", medium: "size-12", large: "size-20" }
}

export default playground({
  name: "skeleton",
  controls: [
    { kind: "choice", name: "shape", label: "Shape", options: shapes, initial: "default" },
    { kind: "choice", name: "size", label: "Size", options: sizes, initial: "medium" }
  ],
  render: (h, values) => {
    const shape = shapes.find((each) => each === values.text("shape")) ?? "default"
    const size = sizes.find((each) => each === values.text("size")) ?? "medium"
    return Skeleton(h, { shape, class: classes[shape][size] })
  },
  code: (values) => {
    const shape = shapes.find((each) => each === values.text("shape")) ?? "default"
    const size = sizes.find((each) => each === values.text("size")) ?? "medium"
    return `Skeleton(h, ${options({ shape, class: classes[shape][size] }, { shape: "default" })})`
  }
})
