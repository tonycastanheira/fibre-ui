import { Onboarding, onboardingLabels } from "../../ui/onboarding.ts"
import { type LabelFixture, noop } from "./fixture.ts"

const steps = (h: Parameters<LabelFixture["view"]>[0]) => [
  { id: "a", title: "Lorem", description: "Ipsum dolor.", content: h.p.children("Sit"), canContinue: true },
  { id: "b", title: "Amet", optional: true, content: h.p.children("Elit"), canContinue: false },
  { id: "c", title: "Sed", content: h.p.children("Tempor"), canContinue: true }
]

const common = { onGo: () => noop, onSkip: () => noop, onFinish: () => noop }

export default {
  component: "onboarding",
  english: onboardingLabels,
  view: (h, labels) =>
    h.div.children(
      // An optional step in the middle: Back, Skip, Continue, a done step and "Optional".
      Onboarding(h, { ...common, id: "middle", steps: steps(h), current: 1, labels }),
      // The last step: Finish.
      Onboarding(h, { ...common, id: "last", steps: steps(h), current: 2, labels })
    )
} satisfies LabelFixture
