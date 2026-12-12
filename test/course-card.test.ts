import { Effect, Schema } from "effect"
import { TestClock } from "effect/testing"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { CourseCard, courseInitials } from "../ui/course-card.ts"

const now = new Date("2026-06-15T12:00:00Z")
const hour = 3_600_000
const day = 24 * hour

const Page = Html.component({
  name: "CourseCardPage",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.main.children(
      h.ul.children(
        h.li.children(CourseCard(h, {
          title: "Sepsis triage",
          href: "/courses/sepsis",
          lessons: 1,
          progress: 0,
          state: "not-started",
          // 2 days 20 hours ahead: rounded to the nearest day, "in 3 days".
          due: new Date(now.getTime() + 2 * day + 20 * hour),
          now,
          locale: "en"
        })),
        h.li.children(CourseCard(h, {
          title: "Safe handover",
          href: "/courses/handover",
          cover: "/covers/handover.jpg",
          lessons: 8,
          minutes: 45,
          progress: 0.4,
          state: "in-progress",
          // 2 days 6 hours late: rounded to the nearest day, "2 days overdue".
          due: new Date(now.getTime() - 2 * day - 6 * hour),
          now,
          locale: "en"
        })),
        h.li.children(CourseCard(h, {
          title: "Medication safety",
          href: "/courses/medication",
          lessons: 6,
          progress: 1,
          state: "done",
          due: new Date(now.getTime() - 5 * day),
          now,
          locale: "en"
        })),
        h.li.children(CourseCard(h, {
          title: "Classificação de risco",
          href: "/cursos/risco",
          lessons: 8,
          minutes: 45,
          progress: 0.5,
          state: "in-progress",
          due: new Date(now.getTime() - 2 * day),
          now,
          locale: "pt-BR",
          labels: {
            lessons: ({ formatted, plural }) => `${formatted} ${plural === "one" ? "aula" : "aulas"}`,
            overdue: ({ distance }) => `${distance} de atraso`,
            continue: "Continuar"
          }
        }))
      )
    )
})

const mount = () => HtmlPlay.make(Page, {})

const play = (steps: (p: Effect.Success<ReturnType<typeof mount>>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(
    Effect.gen(function*() {
      const p = yield* mount()
      yield* steps(p)
    }).pipe(Effect.scoped, Effect.provide(TestHost.layer()), Effect.provide(TestClock.layer())) as Effect.Effect<void>
  )

const link = (name: string) => HtmlLocator.role("link", { name })
type Node = TestHost.TestNode
const attrsOf = (node: Node): Record<string, string> => (node._tag === "Element" ? node.attrs : {})
const all = (node: Node): ReadonlyArray<Node> => [node, ...(node._tag === "Element" ? node.children.flatMap(all) : [])]
const byId = (root: Node, id: string) => all(root).find((node) => attrsOf(node).id === id)
const textOf = (node: Node | undefined) => (node === undefined ? "" : Locator.textOf(node).replace(/\s+/g, " ").trim())

// What a Tab press can land on: links with an href, form controls and anything with a tabindex of 0 or more.
const tabStops = (root: Node) =>
  all(root).filter((node) =>
    node._tag === "Element" &&
    (node.attrs.tabindex === undefined
      ? (node.tag === "a" && node.attrs.href !== undefined) || ["button", "input", "select", "textarea"].includes(node.tag)
      : Number(node.attrs.tabindex) >= 0)
  )

// The text of every element the card's `aria-describedby` names, in order.
const description = (root: Node, card: Node) =>
  (attrsOf(card)["aria-describedby"] ?? "").split(" ").map((id) => textOf(byId(root, id))).join(" | ")

describe("CourseCard", () => {
  test("each card is one link named by its title, and the only Tab stop in it", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(link("Sepsis triage")).toHaveCount(1)
        yield* p.expect(link("Safe handover")).toHaveAttribute("href", "/courses/handover")
        yield* p.expect(link("Medication safety")).toHaveCount(1)
        const root = p.root.container as unknown as Node
        expect(tabStops(root)).toHaveLength(4)
        expect(tabStops(p.root.get(link("Safe handover")) as Node)).toHaveLength(1)
      })
    ))

  test("each state has its word: Start, Continue, Review", () =>
    play((p) =>
      Effect.sync(() => {
        const root = p.root.container as unknown as Node
        expect(description(root, p.root.get(link("Sepsis triage")) as Node)).toBe(
          "1 lesson | 0% complete | Due in 3 days | Start"
        )
        expect(description(root, p.root.get(link("Safe handover")) as Node)).toBe(
          "8 lessons · 45 min | 40% complete | 2 days overdue | Continue"
        )
        // Done: no due date, however late.
        expect(description(root, p.root.get(link("Medication safety")) as Node)).toBe("6 lessons | 100% complete | Review")
      })
    ))

  test("overdue is in words and has an icon, in the destructive colour", () =>
    play((p) =>
      Effect.sync(() => {
        const root = p.root.container as unknown as Node
        const late = byId(root, "course-card--courses-handover-due")!
        expect(textOf(late)).toBe("2 days overdue")
        expect(attrsOf(late).class).toContain("text-destructive")
        expect(all(late).some((node) => node._tag === "Element" && node.tag === "svg")).toBe(true)
        const time = all(late).find((node) => node._tag === "Element" && node.tag === "time")!
        expect(attrsOf(time).datetime).toBe(new Date(now.getTime() - 2 * day - 6 * hour).toISOString())
        // A due date still ahead is muted, not destructive.
        expect(attrsOf(byId(root, "course-card--courses-sepsis-due")!).class).not.toContain("text-destructive")
      })
    ))

  test("an unreadable due date or progress is left out instead of breaking the card", () =>
    Effect.runPromise(
      Effect.gen(function*() {
        const Odd = Html.component({ name: "OddCourse", model: Schema.Struct({}), message: Schema.Never }).make({
          init: () => ({}),
          update: ($) => $.model,
          view: (h) =>
            CourseCard(h, {
              title: "Odd data",
              href: "/courses/odd",
              state: "in-progress",
              lessons: 3,
              progress: Number.NaN,
              due: new Date("not a date")
            })
        })
        const p = yield* HtmlPlay.make(Odd, {})
        const root = p.root.container as unknown as Node
        expect(byId(root, "course-card--courses-odd-due")).toBeUndefined()
        expect(all(root).some((node) => node._tag === "Element" && node.tag === "time")).toBe(false)
        expect(all(root).some((node) => textOf(node).includes("NaN"))).toBe(false)
      }).pipe(Effect.scoped, Effect.provide(TestHost.layer()), Effect.provide(TestClock.layer())) as Effect.Effect<void>
    ))

  test("without a cover, the initials show on a theme colour, hidden from screen readers", () =>
    play((p) =>
      Effect.sync(() => {
        const card = p.root.get(link("Sepsis triage")) as Node
        const placeholder = all(card).find((node) => attrsOf(node)["aria-hidden"] === "true" && textOf(node) === "ST")
        expect(placeholder).toBeDefined()
        expect(attrsOf(placeholder!).class).toMatch(/bg-(brand|secondary|accent|muted)/)
        // With a cover, the image decorates.
        const img = all(p.root.get(link("Safe handover")) as Node).find((node) => node._tag === "Element" && node.tag === "img")!
        expect(attrsOf(img)).toMatchObject({ src: "/covers/handover.jpg", alt: "" })
      })
    ))

  test("in Portuguese, the numbers, percentage and distance come from Intl", () =>
    play((p) =>
      Effect.sync(() => {
        const root = p.root.container as unknown as Node
        expect(description(root, p.root.get(link("Classificação de risco")) as Node)).toBe(
          "8 aulas · 45 min | 50% complete | 2 dias de atraso | Continuar"
        )
      })
    ))
})

describe("courseInitials", () => {
  test("takes the first letter of the first two words, skipping marks", () => {
    expect(courseInitials({ title: "Sepsis triage basics" })).toBe("ST")
    expect(courseInitials({ title: "& écrire bien" })).toBe("ÉB")
    expect(courseInitials({ title: "Handover" })).toBe("H")
  })
})
