import { Carousel, carouselLabels } from "../../ui/carousel.ts"
import { type LabelFixture, noop } from "./fixture.ts"

export default {
  component: "carousel",
  english: carouselLabels,
  view: (h, labels) =>
    Carousel(h, {
      label: "Imagens",
      count: 3,
      index: 1,
      slide: () => h.p.children("Imagem"),
      onIndex: () => noop,
      labels
    })
} satisfies LabelFixture
