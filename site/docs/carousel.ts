import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A few screenshots or images where only one fits at a time and the order matters little.",
    "Short items that people browse at their own pace, such as a product's photos."
  ],
  whenNotToUse: [
    { text: "Content everyone must read: anything after the first slide is easy to miss. Show it as a list or a grid." },
    { text: "Several quotes from customers.", instead: "testimonials" },
    { text: "Sections of content that each have a heading.", instead: "tabs" },
    { text: "Pages of results.", instead: "pagination" }
  ],
  usage: `
import { Carousel } from "#ui/carousel"

// In the model: \`slide: Schema.Number\`, starting at 0.
// In the messages: \`Slid: { index: Schema.Number }\`.
Carousel(h, {
  label: "Screenshots",
  count: shots.length,
  index: model.slide,
  onIndex: (index) => Msg.Slid({ index }),
  slide: (index) => h.img.attrs({ src: shots[index]!.src, alt: shots[index]!.alt })
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves through the previous button, each dot, then the next button. It has no arrow-key handling of its own." },
    { keys: ["Enter"], action: "Presses the focused button: the previous or next slide, or the dot's slide. `Space` does the same." }
  ],
  accessibility: [
    "It follows the WAI-ARIA carousel pattern: a `section` with `aria-roledescription=\"carousel\"`, named by `label`, so a screen reader says \"Screenshots, carousel\".",
    "The slide is a `group` with `aria-roledescription=\"slide\"`, named \"Slide 2 of 4\".",
    "It never moves by itself, so nothing changes while someone reads, and it needs no pause button.",
    "After each move, a polite live region says the new position, such as \"Slide 3 of 4\". Focus stays on the button that was pressed.",
    "At either end without `loop`, the previous or next button gets `aria-disabled=\"true\"` and dims, but stays focusable so focus isn't lost.",
    "The dots are a group named \"Choose a slide\". Each is named for its slide, and the current one has `aria-current=\"true\"` and is wider, not only darker.",
    "In a right-to-left page the previous button is on the right and the next on the left, and their arrows point outwards, the way each one goes.",
    "Only the current slide is drawn. Give each slide's images real `alt` text; the slide's own content is what's read."
  ],
  motion: "The slides change without sliding. The current dot widens and darkens over 150ms. With `prefers-reduced-motion: reduce`, that change is instant.",
  responsive: "It fills its container's width. The previous and next buttons are 32px round. Each dot is drawn 8px tall but sits in a 24px button, so every target is at least 24px across, and the dots wrap onto new lines if there are many. It doesn't respond to swiping.",
  aiNotes: [
    "Pass `labels` to translate every word it shows or says, starting from `carouselLabels`, including `carousel` and `slideRole`, what a screen reader calls the carousel and its slide.",
    "`label`, `count`, `slide`, `index` and `onIndex` are all required. It holds no state: keep `index` in the model and set it from `onIndex`.",
    "`index` starts at 0. `slide` is called only for the current index.",
    "Keep `count` in step with the content `slide` draws.",
    "Don't add autoplay with a timer: content that moves by itself must have a pause control, and this has none.",
    "Pass `labels` to translate the button names and \"Slide 2 of 4\"."
  ],
  related: ["tabs", "pagination", "testimonials"]
} satisfies Doc
