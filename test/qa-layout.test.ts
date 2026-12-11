// Regressions found by driving the layout batch in a browser: accordion,
// scroll area, swipe, avatar and the playgrounds and examples around them.
// Layout-only fixes (the scroll area's fade while focused, the swipe
// underlay's order in a right-to-left page) are checked here by their
// classes; the browser runs proved how they look.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Accordion, AccordionItem, ScrollArea } from "effect/ui/kit"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import oneWayCard from "../site/examples/swipe/01-one-way-card.ts"
import twoActions from "../site/examples/swipe/02-two-actions.ts"
import { AccordionHeader, AccordionItemRoot, AccordionRoot, AccordionTrigger } from "../ui/accordion.ts"
import { AvatarCount } from "../ui/avatar.ts"
import { ScrollAreaContent, ScrollAreaRoot, ScrollAreaViewport } from "../ui/scroll-area.ts"
import { swipeUnderlayVariants, swipeVariants } from "../ui/swipe.ts"

const Msg = UiSchema.TaggedEnum({ Toggled: { open: Schema.Array(Schema.String) } })

const Page = Html.component({ name: "QaLayoutPage", model: Schema.Struct({ open: Schema.Array(Schema.String) }), message: Msg }).make({
  init: () => ({ open: [] }),
  update: { Toggled: (_, { open }) => ({ open }) },
  view: (h, model) =>
    h.main.children(
      Accordion(h, {
        key: "separated",
        props: { value: model.open },
        onEmit: { Toggled: ({ value }) => Msg.Toggled({ open: value }) },
        view: (accordion) =>
          AccordionRoot(h, accordion, { variant: "separated" }).children(
            AccordionItem(h, {
              key: "one",
              props: { value: "one", index: 0 },
              view: (item) =>
                AccordionItemRoot(h, item).attr("data-testid", "item").children(
                  AccordionHeader(h, item).children(AccordionTrigger(h, item).children("One"))
                )
            })
          )
      }),
      ScrollArea(h, {
        key: "faded",
        view: (scrollArea) =>
          ScrollAreaRoot(h, scrollArea, { class: "h-40" }).children(
            ScrollAreaViewport(h, scrollArea, { fade: "x", label: "Faded" }).children(ScrollAreaContent(h, scrollArea).children("Days"))
          )
      }),
      ScrollArea(h, {
        key: "plain",
        view: (scrollArea) =>
          ScrollAreaRoot(h, scrollArea, { class: "h-40" }).children(
            ScrollAreaViewport(h, scrollArea, { label: "Plain" }).children(ScrollAreaContent(h, scrollArea).children("Tags"))
          )
      }),
      AvatarCount(h, { count: 4 }),
      h.div.children(oneWayCard(h)),
      h.div.children(twoActions(h))
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

const button = (name: string) => HtmlLocator.role("button", { name })

describe("accordion", () => {
  test("the separated item's colour change is switched off under reduced motion", () =>
    play((p) =>
      Effect.gen(function*() {
        const item = Locator.attr("data-testid", "item")
        yield* p.expect(item).toHaveAttribute("class", /group-data-\[variant=separated\]\/accordion:motion-safe:transition-colors/)
        // A bare `motion-reduce:transition-none` loses to the group variant's `transition-colors`.
        yield* p.expect(item).toHaveAttribute("class", /^(?!.*accordion:transition-colors)/)
      })
    ))
})

describe("scroll area", () => {
  test("a faded viewport drops its fade while focused, so the focus outline isn't masked", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("region", { name: "Faded" })).toHaveAttribute("class", /focus-visible:\[mask-image:none\]/)
        yield* p.expect(HtmlLocator.role("region", { name: "Faded" })).toHaveAttribute("class", /rtl:focus-visible:\[mask-image:none\]/)
        yield* p.expect(HtmlLocator.role("region", { name: "Plain" })).toHaveAttribute("class", /^(?!.*mask-image)/)
      })
    ))
})

describe("swipe", () => {
  test("a gone element is hidden, so its buttons leave the Tab order, and the exit respects reduced motion", () => {
    const classes = swipeVariants()
    expect(classes).toContain("data-[swipe-direction]:invisible")
    expect(classes).toContain("data-[swipe-direction]:transition-[translate,opacity,box-shadow,visibility]")
    // The data variant's transition outranks a bare motion-reduce one, so it needs its own.
    expect(classes).toContain("motion-reduce:data-[swipe-direction]:transition-none")
    // Visibility only waits for the exit on the way out, so a restored element can take focus at once.
    expect(classes).not.toMatch(/(^| )transition-\[[^\]]*visibility/)
  })

  test("the underlay keeps its labels on their physical sides in a right-to-left page", () => {
    expect(swipeUnderlayVariants()).toContain("rtl:flex-row-reverse")
  })

  test("pressing a button that sends a card away moves focus to Undo, and back", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.focus(button("Mark as done"))
        yield* p.click(button("Mark as done"))
        yield* p.expect(button("Undo")).toBeFocused()
        yield* p.click(button("Undo"))
        yield* p.expect(button("Mark as done")).toBeFocused()
      })
    ))

  test("snoozing a row moves focus to the next row still there, then to Show all again", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.click(button("Snooze: Hand hygiene audit results"))
        yield* p.expect(button("Mark as read: Fire safety training booked")).toBeFocused()
        yield* p.click(button("Snooze: Fire safety training booked"))
        yield* p.expect(button("Show all again")).toBeFocused()
        yield* p.click(button("Show all again"))
        yield* p.expect(button("Mark as read: Next week's rota is out")).toBeFocused()
      })
    ))
})

describe("avatar", () => {
  test("the count's visible text is left to right, so a right-to-left page still shows +4", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.text("+4"), Locator.attr("aria-hidden", "true"))).toHaveAttribute("dir", "ltr")
        yield* p.expect(Locator.text("4 more")).toHaveCount(1)
      })
    ))
})
