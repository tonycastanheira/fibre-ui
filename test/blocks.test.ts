// Page and app blocks: the structure a screen reader relies on, and the app's messages.
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, test } from "vitest"
import { Changelog } from "../ui/changelog.ts"
import { ComparisonTable } from "../ui/comparison-table.ts"
import { CtaBand } from "../ui/cta-band.ts"
import { ErrorPage } from "../ui/error-page.ts"
import { Faq } from "../ui/faq.ts"
import { Hero } from "../ui/hero.ts"
import { LogoCloud } from "../ui/logo-cloud.ts"
import { MembersList } from "../ui/members-list.ts"
import { NewsletterForm } from "../ui/newsletter-form.ts"
import { NotificationSettings } from "../ui/notification-settings.ts"
import { SettingsSection } from "../ui/settings-section.ts"
import { SignInForm } from "../ui/sign-in-form.ts"
import { StatsBand } from "../ui/stats-band.ts"
import { TeamGrid } from "../ui/team-grid.ts"
import { Testimonials } from "../ui/testimonials.ts"

const Msg = UiSchema.TaggedEnum({
  Email: { value: Schema.String },
  Password: { value: Schema.String },
  Toggle: {},
  Submit: {},
  Role: { id: Schema.String, role: Schema.String },
  Remove: { id: Schema.String },
  Notify: { topic: Schema.String, channel: Schema.String, on: Schema.Boolean },
  Typed: { value: Schema.String },
  Subscribe: {}
})

const Page = Html.component({
  name: "Page",
  model: Schema.Struct({
    email: Schema.String,
    error: Schema.optionalKey(Schema.String),
    members: Schema.Array(Schema.Struct({ id: Schema.String, role: Schema.String })),
    notify: Schema.Array(Schema.String),
    subscribed: Schema.Boolean
  }),
  message: Msg
}).make({
  init: () => ({ email: "", members: [{ id: "a", role: "admin" }, { id: "b", role: "member" }], notify: ["email"], subscribed: false }),
  update: {
    Email: ($, { value }) => ({ ...$.model, email: value }),
    Password: ($) => $.model,
    Toggle: ($) => $.model,
    Submit: ($) => ({ ...$.model, error: "That email and password don't match." }),
    Role: ($, { id, role }) => ({ ...$.model, members: $.model.members.map((m) => (m.id === id ? { ...m, role } : m)) }),
    Remove: ($, { id }) => ({ ...$.model, members: $.model.members.filter((m) => m.id !== id) }),
    Notify: ($, { channel, on }) => ({ ...$.model, notify: on ? [...$.model.notify, channel] : $.model.notify.filter((c) => c !== channel) }),
    Typed: ($) => $.model,
    Subscribe: ($) => ({ ...$.model, subscribed: true })
  },
  view: (h, model) =>
    h.main.children(
      Hero(h, { title: "Build it all", description: "Every screen." }),
      LogoCloud(h, { label: "Used by", logos: [{ name: "Harbour" }, { name: "Lumen", logo: h.svg.attr("viewBox", "0 0 10 10") }] }),
      StatsBand(h, { stats: [{ value: "60", label: "Components" }] }),
      Testimonials(h, { label: "Quotes", items: [{ quote: "Great.", name: "Ana Lima", role: "CTO" }] }),
      Faq(h, { exclusive: true, open: "q1", items: [{ id: "q1", question: "Own it?", answer: "Yes." }, { id: "q2", question: "Version?", answer: "4.2" }] }),
      NewsletterForm(h, { id: "news", label: "Newsletter", value: "", state: model.subscribed ? { _tag: "Subscribed" } : { _tag: "Idle" }, onUpdate: (value) => Msg.Typed({ value }), onSubmit: () => Msg.Subscribe() }),
      ComparisonTable(h, { caption: "Plans", plans: ["Free", "Team"], highlight: 1, sections: [{ title: "Basics", rows: [{ feature: "SSO", values: [false, true] }, { feature: "Storage", values: ["1 GB", "1 TB"] }] }] }),
      TeamGrid(h, { label: "Team", people: [{ name: "Ana Lima", role: "CTO", links: [{ label: "GitHub", href: "#" }] }] }),
      Changelog(h, { releases: [{ version: "1.2.0", date: "2026-12-11", changes: [{ kind: "fixed", text: "A bug." }] }] }),
      CtaBand(h, { id: "cta", title: "Start now", actions: h.a.attr("href", "#").children("Go") }),
      ErrorPage(h, { level: 2, code: "404", title: "Not found" }),
      SignInForm(h, {
        id: "in",
        level: 2,
        model: { email: model.email, password: "", passwordVisible: false, sending: false, ...(model.error === undefined ? {} : { error: model.error }) },
        onEmail: (value) => Msg.Email({ value }),
        onPassword: (value) => Msg.Password({ value }),
        onTogglePassword: () => Msg.Toggle(),
        onSubmit: () => Msg.Submit()
      }),
      MembersList(h, {
        label: "Members",
        you: "a",
        members: model.members.map((m) => ({ ...m, name: m.id === "a" ? "Ada Lee" : "Bo Chan", email: `${m.id}@example.com`, ...(m.id === "b" ? { invited: true } : {}) })),
        roles: [{ value: "admin", label: "Admin" }, { value: "member", label: "Member" }],
        onRole: (change) => Msg.Role(change),
        onRemove: (id) => Msg.Remove({ id })
      }),
      SettingsSection(h, {
        id: "notify",
        title: "Notifications",
        children: NotificationSettings(h, {
          caption: "By channel",
          topics: [{ id: "comments", label: "Comments" }],
          channels: [{ id: "email", label: "Email", by: "by email" }, { id: "push", label: "Push", by: "by push" }],
          value: { comments: model.notify },
          onToggle: (change) => Msg.Notify(change)
        })
      })
    )
})

const mount = HtmlPlay.make(Page, {})
const play = (steps: (p: Effect.Success<typeof mount>) => Effect.Effect<void, unknown>) =>
  Effect.runPromise(mount.pipe(Effect.flatMap(steps), Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>)

describe("page blocks", () => {
  test("the structure is there for a screen reader", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("heading", { name: "Build it all", level: 1 })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("img", { name: "Lumen" })).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("dt"), Locator.text("Components"))).toHaveCount(1)
        yield* p.expect(Locator.tag("blockquote")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("region", { name: "Start now" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("heading", { name: "Not found", level: 2 })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("link", { name: "Ana Lima on GitHub" })).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("time"), Locator.attr("datetime", "2026-12-11"))).toHaveCount(1)
        yield* p.expect(Locator.attr("id", "v1-2-0")).toHaveCount(1)
      })
    ))

  test("lists without bullets keep their list role, for Safari", () =>
    play((p) =>
      Effect.gen(function*() {
        for (const name of ["Quotes", "Team", "Members"]) {
          yield* p.expect(Locator.and(Locator.attr("role", "list"), Locator.attr("aria-label", name))).toHaveCount(1)
        }
        // The logo cloud's and the changelog's lists have no name of their own.
        yield* p.expect(Locator.and(Locator.tag("ul"), Locator.attr("role", "list"), Locator.className("justify-center"))).toHaveCount(1)
        yield* p.expect(Locator.and(Locator.tag("ul"), Locator.attr("role", "list"), Locator.className("gap-2"))).toHaveCount(1)
      })
    ))

  test("the FAQ is native details, one name, the chosen one open", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.and(Locator.tag("details"), Locator.attr("name", "faq"))).toHaveCount(2)
        yield* p.expect(Locator.and(Locator.attr("id", "q1"), Locator.attr("open", ""))).toHaveCount(1)
      })
    ))

  test("the comparison table reads ticks as words", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("table", { name: "Plans" })).toHaveCount(1)
        yield* p.expect(Locator.text("Included")).toHaveCount(1)
        yield* p.expect(Locator.text("Not included")).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("rowheader", { name: "SSO" })).toHaveCount(1)
      })
    ))

  test("the comparison table names its highlighted plan and scrolls in a focusable region", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("columnheader", { name: "Team, Recommended" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("columnheader", { name: "Free" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("region", { name: "Plans" })).toHaveAttribute("tabindex", "0")
      })
    ))

  test("the newsletter form announces it subscribed", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("textbox", { name: "Newsletter" })).toHaveAttribute("autocomplete", "email")
        yield* p.click(HtmlLocator.role("button", { name: "Subscribe" }))
        yield* p.expect(HtmlLocator.role("status")).toHaveText("Subscribed. Check your inbox to confirm.")
      })
    ))

  test("the newsletter form keeps both live regions mounted, so their text is announced", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(Locator.attr("id", "news-status")).toHaveAttribute("role", "status")
        yield* p.expect(Locator.attr("id", "news-error")).toHaveAttribute("role", "alert")
        yield* p.expect(HtmlLocator.role("textbox", { name: "Newsletter" })).toHaveAttribute("aria-describedby", "news-status news-error")
        yield* p.click(HtmlLocator.role("button", { name: "Subscribe" }))
        yield* p.expect(Locator.attr("id", "news-status")).toHaveAttribute("role", "status")
        yield* p.expect(Locator.attr("id", "news-error")).toHaveAttribute("role", "alert")
      })
    ))
})

describe("app blocks", () => {
  test("a failed sign-in shows an alert and marks both fields", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("textbox", { name: "Email" })).toHaveAttribute("autocomplete", "username")
        yield* p.click(HtmlLocator.role("button", { name: "Sign in" }))
        // The newsletter form's empty alert region is on the page too.
        yield* p.expect(Locator.and(HtmlLocator.role("alert"), Locator.text("That email and password don't match."))).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("textbox", { name: "Email" })).toHaveAttribute("aria-invalid", "true")
        yield* p.expect(Locator.attr("id", "in-password")).toHaveAttribute("aria-invalid", "true")
      })
    ))

  test("members: you can't change yourself; others' controls are named", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("combobox", { name: "Role for Ada Lee" })).toHaveCount(0)
        yield* p.expect(HtmlLocator.role("combobox", { name: "Role for Bo Chan" })).toHaveCount(1)
        yield* p.expect(Locator.text("Invited")).toHaveCount(1)
        yield* p.click(HtmlLocator.role("button", { name: "Remove Bo Chan" }))
        yield* p.expect(HtmlLocator.role("button", { name: "Remove Bo Chan" })).toHaveCount(0)
      })
    ))

  test("notification checkboxes are named by topic and channel", () =>
    play((p) =>
      Effect.gen(function*() {
        yield* p.expect(HtmlLocator.role("region", { name: "Notifications" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("checkbox", { name: "Comments by email" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("checkbox", { name: "Comments by push" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("columnheader", { name: "Notify me about" })).toHaveCount(1)
      })
    ))

  test("each notification checkbox sits in a label that widens its hit area", () =>
    play((p) =>
      Effect.gen(function*() {
        // A press on the label's 32px area ticks the 16px box inside it.
        yield* p.expect(Locator.inside(Locator.tag("label"), HtmlLocator.role("checkbox"))).toHaveCount(2)
      })
    ))
})
