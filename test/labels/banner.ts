import { Banner } from "../../ui/banner.ts"
import { type LabelFixture, noop } from "./fixture.ts"

// The banner's only text of its own is the close button's name, taken as `dismissLabel`.
export default {
  component: "banner",
  english: { dismiss: "Dismiss" },
  view: (h, labels) =>
    Banner(h, {
      title: "Manutenção hoje",
      children: "Das 22h às 23h.",
      onDismiss: () => noop,
      dismissLabel: labels.dismiss
    })
} satisfies LabelFixture
