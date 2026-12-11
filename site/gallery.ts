// The components gallery: every Fibre UI component, live, with the command
// that installs it.
import { Effect, Layer, Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { BrowserHost, Html, HtmlCommand } from "effect/ui/html"
import { CircleCheck, Code, Download, Folder, House, Image, Keyboard, ListChecks, Palette, Scissors, Sparkles, Type } from "lucide"
import { AgentStatus } from "#ui/agent-status"
import { ActivityLog } from "#ui/activity-log"
import { CopyButton } from "#ui/copy-button"
import { PdfViewer } from "#ui/pdf-viewer"
import { RichTextEditor } from "#ui/rich-text-editor"
import handbook from "./assets/ward-handbook.pdf?url&no-inline"
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url"
import { Chat } from "./chat.ts"
import { Changelog } from "#ui/changelog"
import { ComparisonTable } from "#ui/comparison-table"
import { CtaBand } from "#ui/cta-band"
import { ErrorPage } from "#ui/error-page"
import { Faq } from "#ui/faq"
import { Hero } from "#ui/hero"
import { Icon } from "#ui/icon"
import { LogoCloud } from "#ui/logo-cloud"
import { MembersList } from "#ui/members-list"
import { NewsletterForm } from "#ui/newsletter-form"
import { NotificationSettings } from "#ui/notification-settings"
import { SettingsSection } from "#ui/settings-section"
import { SignInForm } from "#ui/sign-in-form"
import { StatsBand } from "#ui/stats-band"
import { TeamGrid } from "#ui/team-grid"
import { Testimonials } from "#ui/testimonials"
import { ActivityFeed } from "#ui/activity-feed"
import { AreaChart } from "#ui/area-chart"
import { BulletChart } from "#ui/bullet-chart"
import { CalendarHeatmap } from "#ui/calendar-heatmap"
import { DiffViewer } from "#ui/diff-viewer"
import { DonutChart } from "#ui/donut-chart"
import { FunnelChart } from "#ui/funnel-chart"
import { Gauge } from "#ui/gauge"
import { Heatmap } from "#ui/heatmap"
import { JsonViewer } from "#ui/json-viewer"
import { Leaderboard } from "#ui/leaderboard"
import { LogViewer } from "#ui/log-viewer"
import { RadarChart } from "#ui/radar-chart"
import { ScatterChart } from "#ui/scatter-chart"
import { UserCard } from "#ui/user-card"
import { AppShell } from "#ui/app-shell"
import { Banner } from "#ui/banner"
import { ChoiceCards } from "#ui/choice-cards"
import { ColorPicker } from "#ui/color-picker"
import { DescriptionList } from "#ui/description-list"
import { FeatureGrid } from "#ui/feature-grid"
import { PageHeader } from "#ui/page-header"
import { PasswordInput } from "#ui/password-input"
import { PricingTable } from "#ui/pricing-table"
import { ProgressRing } from "#ui/progress-ring"
import { SearchInput, searchInputRef } from "#ui/search-input"
import { SegmentedControl } from "#ui/segmented-control"
import { Sparkline } from "#ui/sparkline"
import { StatusDot } from "#ui/status-dot"
import { TableOfContents } from "#ui/table-of-contents"
import { Attachments } from "#ui/attachments"
import { Markdown } from "#ui/markdown"
import { MessageActions } from "#ui/message-actions"
import { Plan } from "#ui/plan"
import { RunNotice } from "#ui/run-notice"
import { Shimmer } from "#ui/shimmer"
import { Sources } from "#ui/sources"
import { Suggestions } from "#ui/suggestions"
import { ApprovalRequest } from "#ui/approval-request"
import { buttonVariants } from "#ui/button"
import { Carousel } from "#ui/carousel"
import { Chart } from "#ui/chart"
import { CodeBlock } from "#ui/code-block"
import { CommandPalette } from "#ui/command-palette"
import { InlineEdit, inlineEditRefs } from "#ui/inline-edit"
import { Reasoning } from "#ui/reasoning"
import { ResizablePanels } from "#ui/resizable-panels"
import { ShortcutList } from "#ui/shortcut-list"
import { Sidebar } from "#ui/sidebar"
import { SortableList } from "#ui/sortable-list"
import { StatCard } from "#ui/stat-card"
import { TagInput, tagInputRef } from "#ui/tag-input"
import { ToolCall } from "#ui/tool-call"
import { TreeView } from "#ui/tree-view"
import { FileList, fileListFocusAfterRemove, type FileListItem } from "#ui/file-list"
import { type FlashcardData, FlashcardDeck } from "#ui/flashcard"
import { QuizQuestion, QuizQuestionData, QuizQuestionEditor } from "#ui/quiz-question"
import { BlockEditor, BlockEditorAddMenu, type EditorBlock } from "#ui/block-editor"
import { Input } from "#ui/input"
import { Quiz, QuizResult } from "#ui/quiz"
import { componentCount } from "./count.ts"
import { type Entry as CatalogueEntry, type GroupId, render } from "./catalogue.ts"


const Msg = UiSchema.TaggedEnum({
  Reordered: { from: Schema.Number, to: Schema.Number },
  Drafted: { value: Schema.String },
  Added: { tag: Schema.String },
  Removed: { tag: Schema.String },
  Edit: {},
  TitleDrafted: { value: Schema.String },
  Save: {},
  Leave: {},
  Cancel: {},
  Opened: { open: Schema.Boolean },
  Queried: { query: Schema.String },
  Ran: { value: Schema.String },
  Collapsed: {},
  TreeToggled: { id: Schema.String, expanded: Schema.Boolean },
  TreeSelected: { id: Schema.String },
  Resized: { size: Schema.Number },
  Slid: { index: Schema.Number },
  Rated: { feedback: Schema.optionalKey(Schema.Literals(["good", "bad"])) },
  ViewPicked: { value: Schema.String },
  ShippingPicked: { value: Schema.String },
  PasswordTyped: { value: Schema.String },
  PasswordToggled: {},
  Searched: { value: Schema.String },
  SearchCleared: {},
  ColourPicked: { value: Schema.String },
  BannerDismissed: {},
  BannerRestored: {},
  Emailed: { value: Schema.String },
  SignInPassword: { value: Schema.String },
  SignInPasswordToggled: {},
  SignedIn: {},
  Subscribing: { value: Schema.String },
  Subscribed: {},
  RoleChanged: { id: Schema.String, role: Schema.String },
  MemberRemoved: { id: Schema.String },
  NotificationToggled: { topic: Schema.String, channel: Schema.String, on: Schema.Boolean },
  UploadRemoved: { id: Schema.String },
  UploadRetried: { id: Schema.String },
  CardFlipped: {},
  CardWent: { index: Schema.Number },
  PracticeSelected: { selected: Schema.Array(Schema.String) },
  PracticeChecked: {},
  PracticeRetried: {},
  QuizAnswered: { question: Schema.String, selected: Schema.Array(Schema.String) },
  QuizWent: { index: Schema.Number },
  QuizSubmitted: {},
  QuizRetried: {},
  QuizContinued: {},
  BlockOperated: { operation: Schema.Union([
    Schema.Struct({ op: Schema.Literal("insert"), type: Schema.String, index: Schema.Number }),
    Schema.Struct({ op: Schema.Literal("delete"), id: Schema.String }),
    Schema.Struct({ op: Schema.Literal("move"), id: Schema.String, from: Schema.Number, to: Schema.Number })
  ]) },
  BlockWrote: { id: Schema.String, text: Schema.String },
  BlockQuestioned: { id: Schema.String, question: QuizQuestionData },
  BlockAsked: { id: Schema.String },
  BlockShorten: { id: Schema.String },
  BlockShortened: { id: Schema.String },
  BlockUndone: {}
})

const LessonBlock = Schema.Struct({
  id: Schema.String,
  type: Schema.String,
  text: Schema.String,
  question: Schema.optionalKey(QuizQuestionData),
  generating: Schema.Boolean,
  // Goes up when the AI replaces the text, so the rich text editor takes it in.
  revision: Schema.Number
})
type LessonBlock = typeof LessonBlock.Type

// The AI's stand-in: two seconds, then the shorter text.
const PretendShorten = Command.make("gallery/BlockEditorShorten", { args: { id: Schema.String } }, ({ id }) =>
  Effect.sleep("2 seconds").pipe(Effect.as(Msg.BlockShortened({ id }))))

const lessonQuestion = (id: string): QuizQuestionData => ({
  id,
  kind: "single",
  prompt: "When do you clean your hands?",
  options: [{ id: `${id}-before`, text: "Before and after touching a patient" }, { id: `${id}-end`, text: "At the end of a shift" }],
  correct: [`${id}-before`]
})

// Counts the options the quiz editors add, so no id is used twice.
let lessonOptions = 0

const firstWords = (text: string) => {
  const words = text.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter((word) => word !== "")
  return words.length === 0 ? "Empty" : words.slice(0, 4).join(" ") + (words.length > 4 ? "…" : "")
}

const lessonLabel = (block: LessonBlock) =>
  block.type === "text"
    ? `Text: ${firstWords(block.text)}`
    : block.type === "image"
    ? `Image: ${firstWords(block.text)}`
    : `Quiz question: ${firstWords(block.question?.prompt ?? "")}`

const Upload = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  kind: Schema.Literals(["pdf", "docx", "pptx", "image", "video", "url", "other"]),
  size: Schema.optionalKey(Schema.Number),
  state: Schema.Literals(["queued", "uploading", "processing", "ready", "failed"]),
  progress: Schema.optionalKey(Schema.Number),
  detail: Schema.optionalKey(Schema.String),
  error: Schema.optionalKey(Schema.String)
})

const uploads: ReadonlyArray<FileListItem & typeof Upload.Type> = [
  { id: "handbook", name: "Onboarding handbook.pdf", kind: "pdf", size: 2_400_000, state: "uploading", progress: 0.4 },
  { id: "rota", name: "Ward rota.docx", kind: "docx", size: 48_000, state: "processing", detail: "Reading page 12 of 30" },
  { id: "slides", name: "Induction slides.pptx", kind: "pptx", size: 9_100_000, state: "queued" },
  { id: "page", name: "Hand hygiene guidance", kind: "url", state: "ready" },
  { id: "scan", name: "Scanned consent form.png", kind: "image", size: 812_000, state: "failed", error: "The picture has no text we can read." }
]

const flashcards: ReadonlyArray<FlashcardData> = [
  { id: "handover", front: "Handover", back: "Passing the care of a patient to the next shift, with what they need to know." },
  { id: "triage", front: "Triage", back: "Sorting patients by how urgently they need care." },
  { id: "escalation", front: "Escalation", back: "Asking a more senior colleague for help when a patient gets worse." },
  { id: "news2", front: "NEWS2", back: "A score from six vital signs that shows when a patient is getting worse." }
]

const handoverQuestion: QuizQuestionData = {
  id: "handover",
  kind: "single",
  prompt: "When should a handover note be written?",
  options: [
    { id: "start", text: "At the start of the next shift" },
    { id: "end", text: "Before the end of your shift" },
    { id: "week", text: "Once a week, for every patient" }
  ],
  correct: ["end"],
  explanation: "The next team needs it before they start, while you are still there to answer questions.",
  citation: { title: "Ward handbook", page: 12 }
}

const quizQuestions: ReadonlyArray<QuizQuestionData> = [
  handoverQuestion,
  {
    id: "checks",
    kind: "multiple",
    prompt: "Which of these need a second person to check them?",
    options: [
      { id: "controlled", text: "Controlled drugs" },
      { id: "water", text: "A jug of water" },
      { id: "blood", text: "Blood products" }
    ],
    correct: ["controlled", "blood"],
    explanation: "Both are checked by two people at the bedside before they are given."
  },
  {
    id: "doors",
    kind: "true-false",
    prompt: "A fire door may be propped open on a busy shift.",
    options: [{ id: "t", text: "" }, { id: "f", text: "" }],
    correct: ["f"],
    explanation: "Fire doors must stay shut, or smoke spreads through the ward."
  }
]

// The demo has no server: this scores the answers in its place.
const scoreQuiz = (answers: Readonly<Record<string, ReadonlyArray<string>>>): QuizResult => {
  const wrong = quizQuestions
    .filter((question) => {
      const given = answers[question.id] ?? []
      return given.length !== question.correct.length || given.some((id) => !question.correct.includes(id))
    })
    .map((question) => question.id)
  return { score: (quizQuestions.length - wrong.length) / quizQuestions.length, passMark: 0.6, wrong }
}

const quizStart = { answers: {}, current: 0, result: null, done: false }

const Member = Schema.Struct({ id: Schema.String, name: Schema.String, email: Schema.String, role: Schema.String, invited: Schema.optionalKey(Schema.Boolean) })

const gallerySources = [
  { id: "md", title: "Markdown and MarkdownParser", url: "https://effect.website", site: "Effect UI", snippet: "CommonMark without raw HTML, plus GFM tables, strikethrough and task lists." },
  { id: "gfm", title: "GitHub Flavored Markdown", url: "https://github.github.com/gfm/", site: "GitHub", snippet: "Tables, task list items and strikethrough." }
]

const files = [
  { id: "src", label: "src" },
  { id: "ui", label: "ui", parent: "src" },
  { id: "button", label: "button.ts", parent: "ui" },
  { id: "tree", label: "tree-view.ts", parent: "ui" },
  { id: "index", label: "index.ts", parent: "src" },
  { id: "test", label: "test" },
  { id: "tree-test", label: "tree.test.ts", parent: "test" },
  { id: "readme", label: "README.md" }
]

const Row = Schema.Struct({ id: Schema.String, label: Schema.String })

const Page = Html.component({
  name: "Components",
  model: Schema.Struct({
    rows: Schema.Array(Row),
    tags: Schema.Array(Schema.String),
    draft: Schema.String,
    title: Schema.String,
    editing: Schema.Boolean,
    titleDraft: Schema.String,
    open: Schema.Boolean,
    query: Schema.String,
    ran: Schema.String,
    collapsed: Schema.Boolean,
    expanded: Schema.Array(Schema.String),
    selected: Schema.optionalKey(Schema.String),
    size: Schema.Number,
    slide: Schema.Number,
    feedback: Schema.optionalKey(Schema.Literals(["good", "bad"])),
    view: Schema.String,
    shipping: Schema.NullOr(Schema.String),
    password: Schema.String,
    passwordVisible: Schema.Boolean,
    search: Schema.String,
    colour: Schema.String,
    bannerShown: Schema.Boolean,
    signIn: Schema.Struct({ email: Schema.String, password: Schema.String, passwordVisible: Schema.Boolean, sending: Schema.Boolean, error: Schema.optionalKey(Schema.String) }),
    newsletter: Schema.String,
    subscribed: Schema.Boolean,
    members: Schema.Array(Member),
    notifications: Schema.Record(Schema.String, Schema.Array(Schema.String)),
    uploads: Schema.Array(Upload),
    deck: Schema.Struct({ current: Schema.Number, flipped: Schema.Boolean }),
    practice: Schema.Struct({ selected: Schema.Array(Schema.String), checked: Schema.Boolean }),
    quiz: Schema.Struct({
      answers: Schema.Record(Schema.String, Schema.Array(Schema.String)),
      current: Schema.Number,
      result: Schema.NullOr(QuizResult),
      done: Schema.Boolean
    }),
    lesson: Schema.Struct({
      blocks: Schema.Array(LessonBlock),
      made: Schema.Number,
      // The last deleted block and where it was, for Undo.
      deleted: Schema.NullOr(Schema.Struct({ block: LessonBlock, index: Schema.Number }))
    })
  }),
  message: Msg
}).make({
  init: () => ({
    rows: ["Theme builder", "Command palette", "Docs site", "First release", "Charts"].map((label, index) => ({ id: `r${index}`, label })),
    tags: ["effect", "design-system"],
    draft: "",
    title: "Fibre UI roadmap",
    editing: false,
    titleDraft: "",
    open: false,
    query: "",
    ran: "",
    collapsed: false,
    expanded: ["src"],
    size: 50,
    slide: 0,
    view: "board",
    shipping: "express",
    password: "",
    passwordVisible: false,
    search: "",
    colour: "#7c3aed",
    bannerShown: true,
    signIn: { email: "", password: "", passwordVisible: false, sending: false },
    newsletter: "",
    subscribed: false,
    members: [
      { id: "u1", name: "Ines Duarte", email: "ines@example.com", role: "owner" },
      { id: "u2", name: "Rui Costa", email: "rui@example.com", role: "admin" },
      { id: "u3", name: "Ana Lima", email: "ana@example.com", role: "member" },
      { id: "u4", name: "Tomás Reis", email: "tomas@example.com", role: "member", invited: true }
    ],
    notifications: { comments: ["email", "app"], mentions: ["email", "push", "app"], billing: ["email"] },
    uploads,
    deck: { current: 0, flipped: false },
    practice: { selected: [], checked: false },
    quiz: quizStart,
    lesson: {
      blocks: [
        { id: "intro", type: "text", text: "<p>Clean hands stop infections spreading between patients.</p>", generating: false, revision: 0 },
        { id: "poster", type: "image", text: "The five moments for hand hygiene", generating: false, revision: 0 },
        { id: "check", type: "quiz", text: "", question: lessonQuestion("check"), generating: false, revision: 0 }
      ],
      made: 0,
      deleted: null
    }
  }),
  update: {
    Opened: ($, { open }) => ({ ...$.model, open }),
    ViewPicked: ($, { value }) => ({ ...$.model, view: value }),
    ShippingPicked: ($, { value }) => ({ ...$.model, shipping: value }),
    PasswordTyped: ($, { value }) => ({ ...$.model, password: value }),
    PasswordToggled: ($) => ({ ...$.model, passwordVisible: !$.model.passwordVisible }),
    Searched: ($, { value }) => ({ ...$.model, search: value }),
    SearchCleared: ($) =>
      $.set({ ...$.model, search: "" }).run(HtmlCommand.Focus.make({ ref: searchInputRef("demo-search") }).pipe(Command.asNoop)),
    ColourPicked: ($, { value }) => ({ ...$.model, colour: value }),
    BannerDismissed: ($) => ({ ...$.model, bannerShown: false }),
    BannerRestored: ($) => ({ ...$.model, bannerShown: true }),
    Emailed: ($, { value }) => ({ ...$.model, signIn: { ...$.model.signIn, email: value } }),
    SignInPassword: ($, { value }) => ({ ...$.model, signIn: { ...$.model.signIn, password: value } }),
    SignInPasswordToggled: ($) => ({ ...$.model, signIn: { ...$.model.signIn, passwordVisible: !$.model.signIn.passwordVisible } }),
    // The demo has no server: any sign-in fails, to show the error state.
    SignedIn: ($) => ({ ...$.model, signIn: { ...$.model.signIn, password: "", error: "That email and password don't match. Try again, or reset your password." } }),
    Subscribing: ($, { value }) => ({ ...$.model, newsletter: value, subscribed: false }),
    Subscribed: ($) => ({ ...$.model, subscribed: $.model.newsletter.includes("@") }),
    RoleChanged: ($, { id, role }) => ({ ...$.model, members: $.model.members.map((member) => (member.id === id ? { ...member, role } : member)) }),
    MemberRemoved: ($, { id }) => ({ ...$.model, members: $.model.members.filter((member) => member.id !== id) }),
    NotificationToggled: ($, { channel, on, topic }) => {
      const current = $.model.notifications[topic] ?? []
      return { ...$.model, notifications: { ...$.model.notifications, [topic]: on ? [...current, channel] : current.filter((each) => each !== channel) } }
    },
    UploadRemoved: ($, { id }) => {
      const next = fileListFocusAfterRemove({ key: "demo-uploads", items: $.model.uploads, id })
      const model = { ...$.model, uploads: $.model.uploads.filter((item) => item.id !== id) }
      return next === undefined ? model : $.set(model).run(HtmlCommand.Focus.make({ ref: next }).pipe(Command.asNoop))
    },
    // A retried file waits its turn again.
    UploadRetried: ($, { id }) => ({
      ...$.model,
      uploads: $.model.uploads.map((item) => {
        if (item.id !== id) return item
        const { error: _, ...rest } = item
        return { ...rest, state: "queued" as const }
      })
    }),
    CardFlipped: ($) => ({ ...$.model, deck: { ...$.model.deck, flipped: !$.model.deck.flipped } }),
    CardWent: ($, { index }) => ({ ...$.model, deck: { current: index, flipped: false } }),
    PracticeSelected: ($, { selected }) => ({ ...$.model, practice: { ...$.model.practice, selected } }),
    PracticeChecked: ($) => ({ ...$.model, practice: { ...$.model.practice, checked: true } }),
    PracticeRetried: ($) => ({ ...$.model, practice: { selected: [], checked: false } }),
    QuizAnswered: ($, { question, selected }) => ({ ...$.model, quiz: { ...$.model.quiz, answers: { ...$.model.quiz.answers, [question]: selected } } }),
    QuizWent: ($, { index }) => ({ ...$.model, quiz: { ...$.model.quiz, current: index } }),
    QuizSubmitted: ($) => ({ ...$.model, quiz: { ...$.model.quiz, result: scoreQuiz($.model.quiz.answers) } }),
    QuizRetried: ($) => ({ ...$.model, quiz: quizStart }),
    QuizContinued: ($) => ({ ...$.model, quiz: { ...$.model.quiz, done: true } }),
    // One operation at a time, as the editor sends them.
    BlockOperated: ($, { operation }) => {
      const lesson = $.model.lesson
      const { blocks } = lesson
      if (operation.op === "insert") {
        const id = `block-${lesson.made + 1}`
        const block: LessonBlock = {
          id,
          type: operation.type,
          text: "",
          generating: false,
          revision: 0,
          ...(operation.type === "quiz" ? { question: lessonQuestion(id) } : {})
        }
        return { ...$.model, lesson: { ...lesson, made: lesson.made + 1, blocks: [...blocks.slice(0, operation.index), block, ...blocks.slice(operation.index)] } }
      }
      if (operation.op === "delete") {
        const index = blocks.findIndex((block) => block.id === operation.id)
        const block = blocks[index]
        return block === undefined
          ? $.model
          : { ...$.model, lesson: { ...lesson, blocks: blocks.filter((each) => each.id !== operation.id), deleted: { block, index } } }
      }
      const moving = blocks[operation.from]
      const rest = blocks.filter((_, index) => index !== operation.from)
      return moving === undefined
        ? $.model
        : { ...$.model, lesson: { ...lesson, blocks: [...rest.slice(0, operation.to), moving, ...rest.slice(operation.to)] } }
    },
    BlockWrote: ($, { id, text }) => ({
      ...$.model,
      lesson: { ...$.model.lesson, blocks: $.model.lesson.blocks.map((block) => (block.id === id ? { ...block, text } : block)) }
    }),
    BlockQuestioned: ($, { id, question }) => ({
      ...$.model,
      lesson: { ...$.model.lesson, blocks: $.model.lesson.blocks.map((block) => (block.id === id ? { ...block, question } : block)) }
    }),
    BlockAsked: ($, { id }) => $.set($.model).run(BlockEditorAddMenu.make({ editor: "demo-lesson", after: id })),
    BlockShorten: ($, { id }) =>
      $.set({
        ...$.model,
        lesson: { ...$.model.lesson, blocks: $.model.lesson.blocks.map((block) => (block.id === id ? { ...block, generating: true } : block)) }
      }).run(PretendShorten.make({ id })),
    BlockShortened: ($, { id }) => ({
      ...$.model,
      lesson: {
        ...$.model.lesson,
        blocks: $.model.lesson.blocks.map((block) =>
          block.id === id ? { ...block, generating: false, revision: block.revision + 1, text: "<p>Clean hands stop infections.</p>" } : block
        )
      }
    }),
    BlockUndone: ($) => {
      const { blocks, deleted } = $.model.lesson
      return deleted === null
        ? $.model
        : { ...$.model, lesson: { ...$.model.lesson, deleted: null, blocks: [...blocks.slice(0, deleted.index), deleted.block, ...blocks.slice(deleted.index)] } }
    },
    Queried: ($, { query }) => ({ ...$.model, query }),
    Ran: ($, { value }) => ({ ...$.model, ran: value, open: false }),
    Collapsed: ($) => ({ ...$.model, collapsed: !$.model.collapsed }),
    TreeToggled: ($, { expanded, id }) => ({
      ...$.model,
      expanded: expanded ? [...$.model.expanded, id] : $.model.expanded.filter((each) => each !== id)
    }),
    TreeSelected: ($, { id }) => ({ ...$.model, selected: id }),
    Resized: ($, { size }) => ({ ...$.model, size }),
    Slid: ($, { index }) => ({ ...$.model, slide: index }),
    Rated: ($, { feedback }) => {
      const { feedback: _, ...rest } = $.model
      return feedback === undefined ? rest : { ...rest, feedback }
    },
    Reordered: ($, { from, to }) => {
      const rows = [...$.model.rows]
      rows.splice(to, 0, ...rows.splice(from, 1))
      return { ...$.model, rows }
    },
    Drafted: ($, { value }) => ({ ...$.model, draft: value }),
    Added: ($, { tag }) => ({ ...$.model, tags: [...$.model.tags, tag], draft: "" }),
    // Removing by a tag's button takes that button away, so focus goes back to the field.
    Removed: ($, { tag }) =>
      $.set({ ...$.model, tags: $.model.tags.filter((each) => each !== tag) })
        .run(HtmlCommand.Focus.make({ ref: tagInputRef("demo-tags") }).pipe(Command.asNoop)),
    Edit: ($) =>
      $.set({ ...$.model, editing: true, titleDraft: $.model.title })
        .run(HtmlCommand.Focus.make({ ref: inlineEditRefs("title").field }).pipe(Command.asNoop))
        .run(HtmlCommand.Select.make({ ref: inlineEditRefs("title").field }).pipe(Command.asNoop)),
    TitleDrafted: ($, { value }) => ({ ...$.model, titleDraft: value }),
    Save: ($) =>
      !$.model.editing ? $.model : $.set({
        ...$.model,
        editing: false,
        title: $.model.titleDraft.trim() === "" ? $.model.title : $.model.titleDraft.trim()
      }).run(HtmlCommand.Focus.make({ ref: inlineEditRefs("title").trigger }).pipe(Command.asNoop)),
    // Focus has already gone where Tab or a click sent it: save, don't pull it back.
    Leave: ($) =>
      !$.model.editing ? $.model : {
        ...$.model,
        editing: false,
        title: $.model.titleDraft.trim() === "" ? $.model.title : $.model.titleDraft.trim()
      },
    Cancel: ($) =>
      $.set({ ...$.model, editing: false })
        .run(HtmlCommand.Focus.make({ ref: inlineEditRefs("title").trigger }).pipe(Command.asNoop))
  },
  view: (h, model) => {
    type Entry = CatalogueEntry<typeof Msg.Type>
    const demo = (entry: Omit<Entry, "group" | "source">): Omit<Entry, "group" | "source"> => entry
    const group = (id: GroupId, about: string, ...entries: ReadonlyArray<Omit<Entry, "group" | "source">>) => ({
      id,
      about,
      entries: entries.map((entry): Entry => ({ ...entry, group: id, source: "fibre" }))
    })
    const call = (state: "running" | "done" | "denied", result?: unknown) => ({
      _tag: "ToolCall" as const,
      id: `call-${state}`,
      name: state === "denied" ? "send_email" : "search_docs",
      args: state === "denied" ? '{"to":"team@example.com","subject":"Scrolling notes"}' : '{"query":"virtual scrolling"}',
      state,
      ...(result === undefined ? {} : { result })
    })
    const fibre = [
          group(
            "editing",
            "Fields, choices and pickers, and changing things in place.",
            demo({
              name: "copy-button",
              title: "Copy button",
              about: "Copies text and says so: the label changes to Copied, and a screen reader hears it.",
              children: [
                h.div.class("flex flex-wrap items-center gap-3").children(
                  CopyButton(h, { key: "copy-demo-label", props: { text: "bunx shadcn@latest add @fibre/copy-button", label: "Copy the command", showLabel: true, variant: "outline" } }),
                  CopyButton(h, { key: "copy-demo-icon", props: { text: "#7c3aed", label: "Copy the colour", size: "icon", variant: "ghost" } })
                )
              ]
            }),
            demo({
              name: "segmented-control",
              title: "Segmented control",
              about: "One option on at a time, such as a view. The arrow keys move and pick.",
              children: [
                SegmentedControl(h, {
                  key: "view",
                  label: "View",
                  value: model.view,
                  items: [{ value: "list", label: "List" }, { value: "board", label: "Board" }, { value: "calendar", label: "Calendar" }],
                  onPick: (value) => Msg.ViewPicked({ value })
                }),
                h.p.class("m-0 text-[13px] text-muted-foreground").children(`Showing the ${model.view}.`)
              ]
            }),
            demo({
              name: "choice-cards",
              title: "Choice cards",
              about: "Radio buttons as cards, for a choice that needs a sentence each.",
              wide: true,
              children: [
                ChoiceCards(h, {
                  key: "shipping",
                  label: "Delivery",
                  value: model.shipping,
                  columns: 3,
                  items: [
                    { value: "standard", title: "Standard", description: "4 to 6 working days", meta: "Free" },
                    { value: "express", title: "Express", description: "1 to 2 working days", meta: "€9" },
                    { value: "pickup", title: "Pick up", description: "From a store near you, tomorrow", meta: "Free" }
                  ],
                  onPick: (value) => Msg.ShippingPicked({ value })
                })
              ]
            }),
            demo({
              name: "password-input",
              title: "Password input",
              about: "Shows what was typed on request. The button is a toggle with a name.",
              children: [
                h.label.class("grid gap-1.5 text-[13px] font-medium").attr("for", "demo-password").children("Password"),
                PasswordInput(h, {
                  id: "demo-password",
                  value: model.password,
                  visible: model.passwordVisible,
                  autocomplete: "new-password",
                  onUpdate: (value) => Msg.PasswordTyped({ value }),
                  onToggle: () => Msg.PasswordToggled()
                })
              ]
            }),
            demo({
              name: "search-input",
              title: "Search input",
              about: "A shortcut hint while it's empty, then a clear button that hands focus back.",
              children: [
                SearchInput(h, {
                  key: "demo-search",
                  label: "Search the components",
                  placeholder: "Search…",
                  value: model.search,
                  shortcut: ["⌘", "K"],
                  onUpdate: (value) => Msg.Searched({ value }),
                  onClear: () => Msg.SearchCleared()
                })
              ]
            }),
            demo({
              name: "color-picker",
              title: "Colour picker",
              about: "Swatches named in words, or any colour from the browser's own picker.",
              children: [
                ColorPicker(h, {
                  key: "accent",
                  label: "Accent colour",
                  value: model.colour,
                  swatches: [
                    { value: "#7c3aed", name: "Violet" },
                    { value: "#2563eb", name: "Blue" },
                    { value: "#0d9488", name: "Teal" },
                    { value: "#16a34a", name: "Green" },
                    { value: "#ea580c", name: "Orange" },
                    { value: "#e11d48", name: "Rose" }
                  ],
                  onPick: (value) => Msg.ColourPicked({ value })
                })
              ]
            }),
            demo({
              name: "inline-edit",
              title: "Inline edit",
              about: "A value that turns into a field. Enter saves, Escape puts it back.",
              children: [
                InlineEdit(h, {
                  key: "title",
                  label: "Title",
                  value: model.title,
                  editing: model.editing,
                  draft: model.titleDraft,
                  onEdit: Msg.Edit(),
                  onDraft: (value) => Msg.TitleDrafted({ value }),
                  onSave: Msg.Save(),
                  onLeave: Msg.Leave(),
                  onCancel: Msg.Cancel(),
                  class: "text-lg font-semibold"
                })
              ]
            }),
            demo({
              name: "rich-text-editor",
              title: "Rich text editor",
              about: "Formatted text from a toolbar or the keyboard. Escape leaves the text for the toolbar.",
              children: [
                RichTextEditor(h, {
                  key: "rich-text-demo",
                  props: {
                    label: "Handover notes",
                    placeholder: "Write the handover…",
                    content:
                      "<h2>Night handover</h2><p>Bed 4 is <strong>nil by mouth</strong> from midnight. Check the <a href=\"https://example.com/protocol\">fluids protocol</a>.</p><ul><li><p>Obs every 2 hours</p></li><li><p>Family visiting at 9</p></li></ul>",
                    class: "w-full"
                  }
                })
              ]
            }),
            demo({
              name: "tag-input",
              title: "Tag input",
              about: "Type a tag and press Enter or a comma. Backspace removes the last.",
              children: [
                TagInput(h, {
                  key: "demo-tags",
                  label: "Tags",
                  tags: model.tags,
                  draft: model.draft,
                  onDraft: (value) => Msg.Drafted({ value }),
                  onAdd: (tag) => Msg.Added({ tag }),
                  onRemove: (tag) => Msg.Removed({ tag })
                })
              ]
            }),
            demo({
              name: "sortable-list",
              title: "Sortable list",
              about: "Drag a row, or press Space on its handle and use the arrows. A line shows where it lands.",
              wide: true,
              children: [
                SortableList(h, {
                  key: "priorities",
                  label: "Priorities",
                  rows: model.rows,
                  onReorder: ({ from, to }) => Msg.Reordered({ from, to })
                })
              ]
            }),
            demo({
              name: "block-editor",
              title: "Block editor",
              about: "A lesson built from text, image and quiz blocks that you can add, move, delete and undo, with an AI action to shorten the text.",
              wide: true,
              children: [
                BlockEditor(h, {
                  key: "demo-lesson",
                  label: "Hand hygiene basics",
                  class: "w-full",
                  blocks: model.lesson.blocks.map((block): EditorBlock => ({
                    id: block.id,
                    type: block.type,
                    label: lessonLabel(block),
                    generating: block.generating
                  })),
                  types: {
                    text: {
                      name: "Text",
                      icon: Type,
                      view: (id) => {
                        const block = model.lesson.blocks.find((each) => each.id === id)
                        return RichTextEditor(h, {
                          key: `demo-lesson-text-${id}`,
                          props: {
                            label: "Text",
                            content: block?.text ?? "",
                            revision: block?.revision ?? 0,
                            tools: ["bold", "italic", "bulletList", "link"],
                            placeholder: "Type, or press / to add a block",
                            slashMenu: true,
                            contentClass: "min-h-16"
                          },
                          onEmit: (event) =>
                            event._tag === "Changed"
                              ? Msg.BlockWrote({ id, text: event.content.html })
                              : event._tag === "Slash"
                              ? Msg.BlockAsked({ id })
                              : undefined
                        })
                      }
                    },
                    image: {
                      name: "Image",
                      icon: Image,
                      view: (id) => {
                        const text = model.lesson.blocks.find((each) => each.id === id)?.text ?? ""
                        return h.div.class("grid gap-2").children(
                          h.div
                            .class("grid aspect-[3/1] place-items-center rounded-md border border-dashed bg-muted text-muted-foreground")
                            .attrs({ role: "img", "aria-label": text === "" ? "No picture yet" : text })
                            .children(h.span.attr("aria-hidden", "true").children("Picture")),
                          Input(h, {
                            size: "sm",
                            props: { value: text },
                            onUpdate: ({ value }) => Msg.BlockWrote({ id, text: value })
                          }).attrs({ "aria-label": "Description", placeholder: "Describe the picture" })
                        )
                      }
                    },
                    quiz: {
                      name: "Quiz question",
                      icon: ListChecks,
                      view: (id) =>
                        QuizQuestionEditor(h, {
                          id: `demo-lesson-quiz-${id}`,
                          question: model.lesson.blocks.find((each) => each.id === id)?.question ?? lessonQuestion(id),
                          onChange: (question) => Msg.BlockQuestioned({ id, question }),
                          onNewOptionId: () => `${id}-option-${++lessonOptions}`
                        })
                    }
                  },
                  onOperation: (operation) => Msg.BlockOperated({ operation }),
                  actions: [{ id: "shorten", label: "Shorten", icon: Scissors, for: ["text"] }],
                  onAction: (id) => Msg.BlockShorten({ id }),
                  onUndo: () => Msg.BlockUndone()
                })
              ]
            }),
            demo({
              name: "file-list",
              title: "File list",
              about: "Files on their way in, each with its state in words, and buttons to remove any file or retry one that failed.",
              wide: true,
              children: [
                h.div.class("grid w-full gap-2").children(
                  FileList(h, {
                    key: "demo-uploads",
                    label: "Sources",
                    items: model.uploads,
                    onRemove: (id) => Msg.UploadRemoved({ id }),
                    onRetry: (id) => Msg.UploadRetried({ id })
                  }),
                  model.uploads.length === 0
                    ? h.p.class("m-0 text-[13px] text-muted-foreground").children("Every file was removed.")
                    : ""
                )
              ]
            }),
            demo({
              name: "quiz-question",
              title: "Quiz question",
              about: "Pick an answer and press Check to see whether it was right, why, and where it comes from.",
              children: [
                h.div.class("grid w-full gap-3").children(
                  QuizQuestion(h, {
                    id: "demo-quiz-question",
                    question: handoverQuestion,
                    selected: model.practice.selected,
                    checked: model.practice.checked,
                    onSelect: (selected) => Msg.PracticeSelected({ selected }),
                    onCheck: () => Msg.PracticeChecked()
                  }),
                  model.practice.checked
                    ? h.button.class(buttonVariants({ variant: "outline", size: "sm", class: "w-fit" })).attr("type", "button").on("click", Msg.PracticeRetried()).children("Try again")
                    : null
                )
              ]
            })
          ),
          group(
            "data",
            "Numbers people can read at a glance, and check in a table.",
            demo({
              name: "pdf-viewer",
              title: "PDF viewer",
              about: "A PDF's pages, drawn as you scroll to them. Find text, zoom, rotate, follow its links and open its contents.",
              children: [
                PdfViewer(h, {
                  key: "pdf-demo",
                  props: { src: handbook, workerSrc: pdfWorker, downloadName: "ward-handbook.pdf", class: "h-[32rem] w-full" }
                })
              ]
            }),
            demo({
              name: "description-list",
              title: "Description list",
              about: "Facts about one thing: terms beside their details, under them on a phone.",
              children: [
                DescriptionList(h, {
                  items: [
                    { term: "Order", details: "#10294" },
                    { term: "Status", details: StatusDot(h, { tone: "online", label: "Shipped" }) },
                    { term: "Delivery", details: "Thursday, 14 January" },
                    { term: "Address", details: "12 Harbour Street, Lisbon" }
                  ]
                })
              ]
            }),
            demo({
              name: "status-dot",
              title: "Status dot",
              about: "A dot that always comes with its word.",
              children: [
                h.div.class("flex flex-wrap gap-x-5 gap-y-2").children(
                  StatusDot(h, { tone: "online", label: "Online" }),
                  StatusDot(h, { tone: "away", label: "Away" }),
                  StatusDot(h, { tone: "busy", label: "Busy" }),
                  StatusDot(h, { tone: "offline", label: "Offline" }),
                  StatusDot(h, { tone: "brand", label: "Deploying", pulse: true })
                )
              ]
            }),
            demo({
              name: "progress-ring",
              title: "Progress ring",
              about: "Progress as a ring, read out as a number.",
              children: [
                h.div.class("flex flex-wrap items-center gap-5").children(
                  ProgressRing(h, { label: "Profile complete", value: 40, size: "sm" }),
                  ProgressRing(h, { label: "Storage used", value: 72 }),
                  ProgressRing(h, { label: "Tasks done", value: 7, max: 10, valueText: "7 of 10", size: "lg", tone: "success" })
                )
              ]
            }),
            demo({
              name: "sparkline",
              title: "Sparkline",
              about: "A tiny chart beside a number, named with what it shows in words.",
              children: [
                h.div.class("grid gap-3 text-[13px]").children(
                  h.div.class("flex items-center justify-between gap-4").children(
                    h.span.children("Signups ", h.strong.children("1,284")),
                    Sparkline(h, { label: "Signups this week", values: [140, 162, 158, 190, 210, 205, 219] })
                  ),
                  h.div.class("flex items-center justify-between gap-4").children(
                    h.span.children("Errors ", h.strong.children("12")),
                    Sparkline(h, { label: "Errors this week", values: [30, 22, 25, 18, 14, 15, 12], kind: "bars", color: "var(--chart-4)" })
                  )
                )
              ]
            }),
            demo({
              name: "stat-card",
              title: "Stat card",
              about: "One number, what it changed by, and whether that's good.",
              wide: true,
              children: [
                h.div.class("grid gap-3 sm:grid-cols-3").children(
                  StatCard(h, { label: "Components", value: "30", change: "+8", trend: "up", period: "this week" }),
                  StatCard(h, { label: "Open issues", value: "4", change: "-2", trend: "down", good: "down", period: "this week" }),
                  StatCard(h, { label: "Bundle", value: "38 kB", change: "0", trend: "flat" })
                )
              ]
            }),
            demo({
              name: "bullet-chart",
              title: "Bullet chart",
              about: "A number against its target, with ranges behind it.",
              children: [
                BulletChart(h, { label: "Sales this quarter", value: 72, target: 80, max: 100, ranges: [50, 75], format: (v) => `€${v}k` }),
                BulletChart(h, { label: "Tickets closed", value: 312, target: 280, max: 400, ranges: [200, 300] })
              ]
            }),
            demo({
              name: "leaderboard",
              title: "Leaderboard",
              about: "A ranked list; ties share a rank, and each bar is against the top.",
              children: [
                Leaderboard(h, {
                  label: "Top customers this month",
                  format: (v) => `€${v.toLocaleString()}`,
                  entries: [
                    { id: "a", name: "Harbour & Co.", value: 12400, detail: "Lisbon" },
                    { id: "b", name: "North Mill", value: 9800, detail: "Porto" },
                    { id: "c", name: "Blue Finch", value: 7300, detail: "Faro" },
                    { id: "d", name: "Oak Studio", value: 7300, detail: "Braga" }
                  ]
                })
              ]
            }),
            demo({
              name: "user-card",
              title: "User card",
              about: "A person at a glance, headed by their name.",
              children: [
                UserCard(h, {
                  name: "Ines Duarte",
                  role: "Design lead",
                  status: StatusDot(h, { tone: "online", label: "Online" }),
                  facts: [{ label: "Team", value: "Product" }, { label: "Local time", value: "14:20 in Lisbon" }],
                  actions: [
                    h.a.class(buttonVariants({ size: "sm" })).attr("href", "#demo").children("Message"),
                    h.a.class(buttonVariants({ variant: "outline", size: "sm" })).attr("href", "#demo").children("Profile")
                  ]
                })
              ]
            }),
            demo({
              name: "activity-feed",
              title: "Activity feed",
              about: "What people have done, newest first, with the comment itself.",
              children: [
                ActivityFeed(h, {
                  label: "Recent activity",
                  items: [
                    { id: "1", actor: "Ines Duarte", action: "commented on Invoice #10294", time: "10 minutes ago", content: "Sent the reminder; they'll pay on Friday." },
                    { id: "2", actor: "Rui Costa", action: "marked Invoice #10288 paid", time: "2 hours ago" },
                    { id: "3", actor: "Ines Duarte", action: "created Invoice #10294", time: "yesterday" }
                  ]
                })
              ]
            }),
            demo({
              name: "json-viewer",
              title: "JSON viewer",
              about: "A response as a tree; Enter or Space opens and closes each level.",
              children: [
                JsonViewer(h, {
                  label: "The order, as the API returned it",
                  value: { id: 10294, status: "shipped", paid: true, total: 129.5, customer: { name: "Harbour & Co.", city: "Lisbon" }, lines: [{ sku: "FB-01", qty: 2 }, { sku: "FB-07", qty: 1 }], note: null }
                })
              ]
            }),
            demo({
              name: "diff-viewer",
              title: "Diff viewer",
              about: "What changed, by line: colour, symbol and words.",
              children: [
                DiffViewer(h, {
                  title: "theme.ts",
                  before: 'export const theme = {\n  radius: "0.5rem",\n  brand: "teal"\n}',
                  after: 'export const theme = {\n  radius: "0.75rem",\n  brand: "teal",\n  font: "Inter"\n}'
                })
              ]
            }),
            demo({
              name: "log-viewer",
              title: "Log viewer",
              about: "A scrolling, focusable log; the level is a word, not just a colour.",
              wide: true,
              children: [
                LogViewer(h, {
                  label: "Deploy log",
                  lines: [
                    { time: "14:02:11", level: "info", message: "Building site with Vite 7" },
                    { time: "14:02:14", level: "debug", message: "45 entries in public/r/registry.json" },
                    { time: "14:02:19", level: "warn", message: "Chunk index.js is larger than 500 kB after minification" },
                    { time: "14:02:20", level: "error", message: "Upload failed: 503 from the Pages API; retrying in 5 s" },
                    { time: "14:02:26", level: "info", message: "Deployed to https://example.github.io/fibre-ui/" }
                  ]
                })
              ]
            }),
            demo({
              name: "flashcard",
              title: "Flashcard",
              about: "Press the card to turn it over, and use Previous and Next, or a swipe, to move through the deck.",
              children: [
                FlashcardDeck(h, {
                  id: "demo-flashcards",
                  label: "Ward vocabulary",
                  class: "max-w-sm",
                  cards: flashcards,
                  current: model.deck.current,
                  flipped: model.deck.flipped,
                  onFlip: () => Msg.CardFlipped(),
                  onGo: (index) => Msg.CardWent({ index })
                })
              ]
            })
          ),
          group(
            "charts",
            "Every chart is a figure with a title and a summary in words, draws series with shapes as well as colours, and opens its numbers as a table.",
            demo({
              name: "chart",
              title: "Chart",
              about: "Bars or lines in the theme's chart colours, with a legend and the numbers behind it.",
              children: [
                Chart(h, {
                  title: "Weekly downloads",
                  summary: "npm downloads rose every week; JSR grew more slowly.",
                  kind: "bar",
                  series: [{ key: "npm", label: "npm" }, { key: "jsr", label: "JSR" }],
                  data: ["W1", "W2", "W3", "W4", "W5"].map((label, index) => ({ label, values: { npm: 120 + index * 45, jsr: 30 + index * 12 } }))
                }),
                Chart(h, {
                  title: "Components",
                  summary: "Fibre UI components grew fastest; agent blocks levelled off from Wednesday.",
                  kind: "line",
                  series: [{ key: "fibre", label: "Fibre UI" }, { key: "agent", label: "Agent blocks" }, { key: "tests", label: "Tests ÷ 10" }],
                  data: [
                    { label: "Mon", values: { fibre: 3, agent: 0, tests: 1.9 } },
                    { label: "Tue", values: { fibre: 5, agent: 0, tests: 6.3 } },
                    { label: "Wed", values: { fibre: 11, agent: 6, tests: 8.8 } },
                    { label: "Thu", values: { fibre: 16, agent: 6, tests: 10.2 } },
                    { label: "Fri", values: { fibre: 22, agent: 6, tests: 12.2 } }
                  ]
                })
              ]
            }),
            demo({
              name: "area-chart",
              title: "Area chart",
              about: "Stacked, so the top edge is the total; the table adds it up.",
              children: [
                AreaChart(h, {
                  title: "Sessions by device",
                  summary: "Phones passed desktops in April.",
                  stacked: true,
                  series: [{ key: "desktop", label: "Desktop" }, { key: "phone", label: "Phone" }, { key: "tablet", label: "Tablet" }],
                  data: [
                    { label: "Jan", values: { desktop: 420, phone: 310, tablet: 60 } },
                    { label: "Feb", values: { desktop: 430, phone: 360, tablet: 62 } },
                    { label: "Mar", values: { desktop: 410, phone: 400, tablet: 58 } },
                    { label: "Apr", values: { desktop: 400, phone: 470, tablet: 64 } },
                    { label: "May", values: { desktop: 395, phone: 520, tablet: 70 } },
                    { label: "Jun", values: { desktop: 380, phone: 560, tablet: 66 } }
                  ]
                })
              ]
            }),
            demo({
              name: "donut-chart",
              title: "Donut chart",
              about: "Parts of a whole, each with its number and share written out.",
              children: [
                DonutChart(h, {
                  title: "Customers by plan",
                  summary: "Over half are on Team.",
                  totalLabel: "Customers",
                  slices: [{ label: "Team", value: 540 }, { label: "Hobby", value: 310 }, { label: "Company", value: 120 }, { label: "Trial", value: 70 }]
                })
              ]
            }),
            demo({
              name: "scatter-chart",
              title: "Scatter chart",
              about: "Two numbers per point, a shape per group.",
              children: [
                ScatterChart(h, {
                  title: "Page weight and load time",
                  summary: "Heavier pages load slower; the docs are lightest.",
                  xLabel: "Weight (kB)",
                  yLabel: "Load (ms)",
                  points: [
                    { label: "Home", x: 180, y: 900, group: "Marketing" },
                    { label: "Pricing", x: 140, y: 760, group: "Marketing" },
                    { label: "Blog", x: 260, y: 1250, group: "Marketing" },
                    { label: "Install", x: 60, y: 380, group: "Docs" },
                    { label: "Theming", x: 75, y: 420, group: "Docs" },
                    { label: "API", x: 95, y: 510, group: "Docs" },
                    { label: "Dashboard", x: 320, y: 1600, group: "App" },
                    { label: "Settings", x: 210, y: 980, group: "App" }
                  ]
                })
              ]
            }),
            demo({
              name: "radar-chart",
              title: "Radar chart",
              about: "Two profiles compared on the same measures.",
              children: [
                RadarChart(h, {
                  title: "Plan ratings",
                  summary: "Team leads on support; Hobby on price.",
                  max: 5,
                  axes: ["Price", "Speed", "Support", "Features", "Security"],
                  series: [{ key: "hobby", label: "Hobby", values: [5, 3, 2, 2, 3] }, { key: "team", label: "Team", values: [3, 4, 5, 4, 4] }]
                })
              ]
            }),
            demo({
              name: "funnel-chart",
              title: "Funnel chart",
              about: "Each step's number, and how many made it from the one before.",
              children: [
                FunnelChart(h, {
                  title: "From visit to paid",
                  summary: "Most drop off before signing up.",
                  steps: [{ label: "Visited", value: 12000 }, { label: "Signed up", value: 1800 }, { label: "Started a trial", value: 900 }, { label: "Paid", value: 240 }]
                })
              ]
            }),
            demo({
              name: "gauge",
              title: "Gauge",
              about: "One number on a scale, with the band named in words.",
              children: [
                h.div.class("flex flex-wrap justify-around gap-4").children(
                  Gauge(h, {
                    label: "Response time",
                    value: 180,
                    max: 600,
                    format: (v) => `${v} ms`,
                    bands: [{ to: 200, label: "Good", color: "var(--chart-2)" }, { to: 400, label: "Fair", color: "var(--chart-3)" }, { to: 600, label: "Slow", color: "var(--chart-5)" }]
                  }),
                  Gauge(h, { label: "Disk used", value: 64, max: 100, format: (v) => `${v}%` })
                )
              ]
            }),
            demo({
              name: "heatmap",
              title: "Heatmap",
              about: "A real table, shaded: every cell keeps its number.",
              children: [
                Heatmap(h, {
                  title: "Sign-ups by day and time",
                  summary: "Busiest on weekday mornings.",
                  rows: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
                  columns: ["6", "9", "12", "15", "18", "21"],
                  values: [[2, 14, 9, 8, 6, 3], [3, 16, 11, 9, 7, 2], [2, 15, 10, 9, 6, 3], [3, 13, 12, 8, 7, 4], [2, 11, 9, 6, 5, 5], [1, 4, 6, 6, 5, 6], [1, 3, 5, 5, 6, 5]]
                })
              ]
            }),
            demo({
              name: "calendar-heatmap",
              title: "Calendar heatmap",
              about: "A day per square; the table gives each month's total.",
              wide: true,
              children: [
                CalendarHeatmap(h, {
                  title: "Commits",
                  summary: "Steady through the spring, quiet in August.",
                  from: "2026-01-05",
                  to: "2026-12-06",
                  days: Array.from({ length: 336 }, (_, index) => {
                    const date = new Date(Date.UTC(2026, 0, 5 + index))
                    const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6
                    const august = date.getUTCMonth() === 7
                    return { date: date.toISOString().slice(0, 10), value: weekend || august ? (index * 7) % 3 === 0 ? 1 : 0 : (index * 13) % 9 }
                  })
                })
              ]
            })
          ),
          group(
            "navigation",
            "Moving around an app: by keyboard, by search, and down the side.",
            demo({
              name: "table-of-contents",
              title: "Table of contents",
              about: "Links to a page's headings, the one being read marked as current.",
              children: [
                TableOfContents(h, {
                  label: "Contents of an example page",
                  active: "toc-install",
                  items: [
                    { id: "toc-intro", label: "Introduction" },
                    { id: "toc-install", label: "Installation" },
                    { id: "toc-registry", label: "Name the registries", level: 3 },
                    { id: "toc-add", label: "Add a component", level: 3 },
                    { id: "toc-theme", label: "Theming" }
                  ]
                })
              ]
            }),
            demo({
              name: "command-palette",
              title: "Command palette",
              about: "Search the app's commands in a dialog. Type, use the arrows, press Enter.",
              children: [
                h.div.class("flex items-center gap-3").children(
                  h.button.class(buttonVariants({ variant: "outline" })).attr("type", "button").on("click", Msg.Opened({ open: true }))
                    .children("Open the palette"),
                  h.span.class("text-[13px] text-muted-foreground").attr("data-ran", model.ran).children(model.ran === "" ? "" : `Ran: ${model.ran}`)
                ),
                CommandPalette(h, {
                  key: "palette",
                  open: model.open,
                  query: model.query,
                  commands: [
                    { value: "new", label: "New file", group: "File", keys: ["⌘", "N"] },
                    { value: "open", label: "Open file", group: "File", keys: ["⌘", "O"] },
                    { value: "save", label: "Save", group: "File", keys: ["⌘", "S"] },
                    { value: "theme", label: "Toggle dark mode", group: "View" },
                    { value: "sidebar", label: "Collapse the sidebar", group: "View" }
                  ],
                  onOpenChange: (open) => Msg.Opened({ open }),
                  onQuery: (query) => Msg.Queried({ query }),
                  onRun: (value) => Msg.Ran({ value })
                })
              ]
            }),
            demo({
              name: "shortcut-list",
              title: "Shortcut list",
              about: "An app's shortcuts in groups: ⌘ on a Mac, Ctrl elsewhere.",
              children: [
                ShortcutList(h, {
                  groups: [
                    { title: "General", shortcuts: [{ action: "Search", keys: ["Mod", "K"] }, { action: "Shortcuts", keys: ["?"] }] },
                    { title: "Chat", shortcuts: [{ action: "New line", keys: ["Shift", "Enter"] }, { action: "Stop", keys: ["Escape"] }] }
                  ]
                })
              ]
            }),
            demo({
              name: "sidebar",
              title: "Sidebar",
              about: "The app's navigation down the side. It collapses to icons and keeps each link's name.",
              children: [
                h.div.class("flex h-56 overflow-hidden rounded-md border").children(
                  Sidebar(h, {
                    label: "Main",
                    collapsed: model.collapsed,
                    onToggle: Msg.Collapsed(),
                    current: "files",
                    header: h.span.children("Workspace"),
                    groups: [{
                      title: "Project",
                      items: [
                        { id: "home", label: "Home", href: "#demo", icon: Icon(h, { icon: House }) },
                        { id: "files", label: "Files", href: "#demo", badge: "8", icon: Icon(h, { icon: Folder }) }
                      ]
                    }]
                  }),
                  h.div.class("flex-1 p-4 text-[13px] text-muted-foreground").children("Page content")
                )
              ]
            }),
            demo({
              name: "tree-view",
              title: "Tree view",
              about: "Nested nodes such as files. Arrows move, Right opens, Left closes, Enter selects.",
              children: [
                TreeView(h, {
                  key: "files",
                  props: { id: "files", label: "Files", nodes: files, expanded: model.expanded, ...(model.selected === undefined ? {} : { selected: model.selected }) },
                  onEmit: {
                    Toggled: ({ expanded, id }) => Msg.TreeToggled({ id, expanded }),
                    Selected: ({ id }) => Msg.TreeSelected({ id })
                  }
                }),
                h.p.class("m-0 text-[13px] text-muted-foreground").children(
                  model.selected === undefined ? "Nothing selected." : `Selected: ${files.find((file) => file.id === model.selected)?.label}`
                )
              ]
            })
          ),
          group(
            "layout",
            "The frame of an app and its pages, the messages across them, and arranging what is on them.",
            demo({
              name: "icon",
              title: "Icon",
              about: "Any Lucide icon, in the text colour and the theme's stroke. Decoration unless it's given a label.",
              children: [
                h.div.class("flex flex-wrap items-end gap-6 text-foreground").children(
                  ...([["size-4", "16"], ["size-5", "20"], ["size-6", "24"], ["size-8", "32"]] as const).map(([size, label]) =>
                    h.div.key(label).class("grid justify-items-center gap-2").children(
                      Icon(h, { icon: Sparkles, class: size }),
                      h.span.class("font-mono text-[11px] text-muted-foreground").children(label)
                    )
                  )
                ),
                h.div.class("flex flex-wrap items-center gap-4 text-[13px]").children(
                  h.button.attr("type", "button").class("inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-medium hover:bg-accent").children(
                    Icon(h, { icon: Download }),
                    "Download"
                  ),
                  h.span.class("inline-flex items-center gap-1.5 text-success").children(
                    Icon(h, { icon: CircleCheck, label: "Done" }),
                    h.span.class("text-foreground").children("Deployed to production")
                  )
                )
              ]
            }),
            demo({
              name: "app-shell",
              title: "App shell",
              about: "An app's frame: sidebar, top bar and a page that scrolls on its own.",
              wide: true,
              children: [
                h.div.class("h-72 overflow-hidden rounded-lg border").children(
                  AppShell(h, {
                    mainElement: "div",
                    mainId: "shell-demo-content",
                    sidebar: h.div.class("grid w-44 content-start gap-1 p-3 text-[13px]").children(
                      h.p.class("m-0 mb-2 px-2 font-semibold").children("Acme"),
                      ...["Overview", "Projects", "Team", "Settings"].map((label) =>
                        h.a.attr("href", "#demo").class("rounded-md px-2 py-1.5 text-muted-foreground no-underline hover:bg-accent hover:text-foreground").children(label)
                      )
                    ),
                    header: [h.span.class("text-[13px] font-medium").children("Projects"), h.span.class("ms-auto").children(StatusDot(h, { tone: "online", label: "All systems normal" }))],
                    children: PageHeader(h, {
                      level: 2,
                      title: "Projects",
                      description: "Everything your team is building, in one list.",
                      actions: h.button.class(buttonVariants({ size: "sm" })).attr("type", "button").children("New project")
                    })
                  })
                )
              ]
            }),
            demo({
              name: "page-header",
              title: "Page header",
              about: "Where you are, the title, facts about the page and its actions.",
              children: [
                PageHeader(h, {
                  level: 2,
                  title: "Invoice #10294",
                  description: "Sent to Harbour & Co. on 2 January.",
                  meta: [StatusDot(h, { tone: "away", label: "Awaiting payment" }), h.span.children("Due in 12 days")],
                  actions: [
                    h.button.class(buttonVariants({ variant: "outline", size: "sm" })).attr("type", "button").children("Download"),
                    h.button.class(buttonVariants({ size: "sm" })).attr("type", "button").children("Send reminder")
                  ]
                })
              ]
            }),
            demo({
              name: "banner",
              title: "Banner",
              about: "A message across a page or section, in four tones. It can be dismissed.",
              wide: true,
              children: [
                model.bannerShown
                  ? Banner(h, {
                    tone: "warning",
                    title: "Your trial ends in 3 days",
                    children: "Pick a plan to keep your projects and your team's access.",
                    action: h.a.class(buttonVariants({ variant: "outline", size: "sm" })).attr("href", "#demo").children("See the plans"),
                    onDismiss: () => Msg.BannerDismissed()
                  })
                  : h.button.class(buttonVariants({ variant: "outline", size: "sm" })).attr("type", "button").on("click", Msg.BannerRestored()).children("Show the banner again"),
                Banner(h, { tone: "info", title: "Maintenance on Sunday, 02:00 to 03:00 UTC", children: "Sign-in may be slow for a few minutes." }),
                Banner(h, { tone: "success", title: "Payment received" }),
                Banner(h, { tone: "danger", title: "Your card was declined", children: "Update it to keep your subscription." })
              ]
            }),
            demo({
              name: "resizable-panels",
              title: "Resizable panels",
              about: "Drag the bar, or focus it and use the arrow keys. Home and End go to the limits.",
              wide: true,
              children: [
                h.div.class("h-48 overflow-hidden rounded-md border").children(
                  ResizablePanels(h, {
                    key: "split",
                    label: "Resize the panels",
                    size: model.size,
                    onResize: (size) => Msg.Resized({ size }),
                    first: h.div.class("p-4 text-[13px] text-muted-foreground").children(`First panel: ${Math.round(model.size)}%`),
                    second: h.div.class("p-4 text-[13px] text-muted-foreground").children(`Second panel: ${100 - Math.round(model.size)}%`)
                  })
                )
              ]
            }),
            demo({
              name: "carousel",
              title: "Carousel",
              about: "One slide at a time. It never moves by itself, and says which slide it's on.",
              children: [
                Carousel(h, {
                  label: "Screenshots",
                  count: 4,
                  index: model.slide,
                  onIndex: (index) => Msg.Slid({ index }),
                  slide: (index) =>
                    h.div.class("grid h-32 place-items-center text-lg font-semibold text-background").style({ background: `var(--chart-${index + 1})` })
                      .children(`Slide ${index + 1}`)
                })
              ]
            })
          ),
          group(
            "blocks",
            "Whole sections of a landing page: the hero, proof, prices, questions and the close.",
            demo({
              name: "pricing-table",
              title: "Pricing table",
              about: "Plans side by side; one featured, with its badge in words.",
              wide: true,
              children: [
                PricingTable(h, {
                  label: "Plans",
                  plans: [
                    { id: "hobby", name: "Hobby", price: "€0", period: "for ever", description: "For a side project.", features: ["One project", "Community support"], action: h.a.class(buttonVariants({ variant: "outline" })).attr("href", "#demo").children("Start free") },
                    { id: "team", name: "Team", price: "€12", period: "a person a month", description: "For a team shipping every week.", features: ["Unlimited projects", "Roles and permissions", "Priority support"], action: h.a.class(buttonVariants({})).attr("href", "#demo").children("Start a trial"), featured: true, badge: "Most popular" },
                    { id: "company", name: "Company", price: "Talk to us", description: "For many teams.", features: ["Single sign-on", "Audit log", "A named contact"], action: h.a.class(buttonVariants({ variant: "outline" })).attr("href", "#demo").children("Contact sales") }
                  ]
                })
              ]
            }),
            demo({
              name: "feature-grid",
              title: "Feature grid",
              about: "What a product does, as short cards.",
              wide: true,
              children: [
                FeatureGrid(h, {
                  headingLevel: 3,
                  items: [
                    { title: "Themes as a Schema", description: "Every colour role, the shape and the motion, checked when the theme is made.", icon: Icon(h, { icon: Palette }) },
                    { title: "Source you own", description: "Each component lands in your project with the shadcn CLI.", icon: Icon(h, { icon: Code }) },
                    { title: "Keyboard first", description: "Every control works from the keyboard and is scanned in every theme.", icon: Icon(h, { icon: Keyboard }) }
                  ]
                })
              ]
            }),
            demo({
              name: "hero",
              title: "Hero",
              about: "The top of a landing page: eyebrow, heading, sentence and actions.",
              wide: true,
              children: [
                Hero(h, {
                  level: 2,
                  class: "py-8 sm:py-10",
                  eyebrow: ["New", h.span.class("text-muted-foreground").children("Charts are here")],
                  title: "Ship the whole product, not just the chat box",
                  description: "Components you own, themed by a Schema, checked in every theme.",
                  actions: [
                    h.a.class(buttonVariants({ size: "lg" })).attr("href", "#demo").children("Get started"),
                    h.a.class(buttonVariants({ variant: "outline", size: "lg" })).attr("href", "#demo").children("See the components")
                  ]
                })
              ]
            }),
            demo({
              name: "logo-cloud",
              title: "Logo cloud",
              about: "Customers' logos, each named for a screen reader.",
              wide: true,
              children: [
                LogoCloud(h, { label: "Used by teams at", logos: ["Harbour", "North Mill", "Blue Finch", "Oak Studio", "Lumen"].map((name) => ({ name })) })
              ]
            }),
            demo({
              name: "stats-band",
              title: "Stats band",
              about: "Headline numbers, each read with what it counts.",
              wide: true,
              children: [
                StatsBand(h, { stats: [{ value: String(componentCount), label: "Components" }, { value: "4", label: "Themes to start from" }, { value: "0", label: "Accessibility findings" }, { value: "MIT", label: "Licence" }] })
              ]
            }),
            demo({
              name: "testimonials",
              title: "Testimonials",
              about: "Quotes as figures with a caption naming who said them.",
              wide: true,
              children: [
                Testimonials(h, {
                  label: "What people say",
                  items: [
                    { quote: "We replaced three component libraries with one, and the dark mode finally matches.", name: "Ines Duarte", role: "Design lead, Harbour" },
                    { quote: "The charts open their numbers as a table. Our accessibility audit had nothing to say.", name: "Rui Costa", role: "Engineer, North Mill" },
                    { quote: "It's source in our repo, so we changed what we needed and kept going.", name: "Ana Lima", role: "CTO, Blue Finch" }
                  ]
                })
              ]
            }),
            demo({
              name: "faq",
              title: "FAQ",
              about: "Native details: opening one closes the others.",
              children: [
                Faq(h, {
                  exclusive: true,
                  open: "faq-own",
                  headingLevel: 3,
                  items: [
                    { id: "faq-own", question: "Do I own the code?", answer: "Yes. Each component is copied into your project by the shadcn CLI." },
                    { id: "faq-effect", question: "Which Effect version?", answer: "Effect 4.2 and up, with Effect UI." },
                    { id: "faq-theme", question: "Can I use my own colours?", answer: "Yes: a theme is a Schema, so a wrong value fails when the theme is made." }
                  ]
                })
              ]
            }),
            demo({
              name: "newsletter-form",
              title: "Newsletter form",
              about: "An email field that says how it went, in words.",
              children: [
                NewsletterForm(h, {
                  id: "demo-newsletter",
                  label: "Get the monthly release notes",
                  value: model.newsletter,
                  state: model.subscribed ? { _tag: "Subscribed" } : { _tag: "Idle" },
                  onUpdate: (value) => Msg.Subscribing({ value }),
                  onSubmit: () => Msg.Subscribed(),
                  note: "One email a month. Unsubscribe from any of them."
                })
              ]
            }),
            demo({
              name: "comparison-table",
              title: "Comparison table",
              about: "Plans feature by feature; the ticks are read as Included.",
              wide: true,
              children: [
                ComparisonTable(h, {
                  caption: "What each plan includes",
                  plans: ["Hobby", "Team", "Company"],
                  highlight: 1,
                  sections: [
                    { title: "Basics", rows: [{ feature: "Projects", values: ["1", "Unlimited", "Unlimited"] }, { feature: "Storage", values: ["1 GB", "100 GB", "1 TB"] }] },
                    { title: "Security", rows: [{ feature: "Two-factor sign-in", values: [true, true, true] }, { feature: "Single sign-on", values: [false, false, true] }, { feature: "Audit log", values: [false, true, true] }] }
                  ]
                })
              ]
            }),
            demo({
              name: "team-grid",
              title: "Team grid",
              about: "The people behind a product; links say whose they are.",
              wide: true,
              children: [
                TeamGrid(h, {
                  label: "The team",
                  headingLevel: 3,
                  people: [
                    { name: "Ines Duarte", role: "Design", links: [{ label: "GitHub", href: "#demo" }] },
                    { name: "Rui Costa", role: "Engineering", links: [{ label: "GitHub", href: "#demo" }] },
                    { name: "Ana Lima", role: "Product" },
                    { name: "Tomás Reis", role: "Support" }
                  ]
                })
              ]
            }),
            demo({
              name: "changelog",
              title: "Changelog",
              about: "Releases down a timeline, each change tagged in words.",
              wide: true,
              children: [
                Changelog(h, {
                  headingLevel: 3,
                  releases: [
                    { version: "0.2.0", date: "2026-12-11", dateLabel: "11 December 2026", title: "Charts and data", changes: [{ kind: "added", text: "Area, donut, scatter, radar and funnel charts." }, { kind: "changed", text: "Charts share one frame, ChartFigure." }, { kind: "fixed", text: "The heatmap's numbers read in every theme." }] },
                    { version: "0.1.0", date: "2026-12-01", dateLabel: "1 December 2026", changes: [{ kind: "added", text: "The first 30 components." }] }
                  ]
                })
              ]
            }),
            demo({
              name: "cta-band",
              title: "CTA band",
              about: "A closing call to action across the page.",
              wide: true,
              children: [
                CtaBand(h, {
                  id: "demo-cta",
                  headingLevel: 3,
                  title: "Start with the parts you need",
                  description: "Add one component, or all of them. They're yours either way.",
                  actions: [
                    h.a.class(buttonVariants({ variant: "secondary", size: "lg" })).attr("href", "#demo").children("Install Fibre UI"),
                    h.a.class(buttonVariants({ variant: "ghost", size: "lg", class: "text-brand-foreground hover:bg-brand-foreground/10 hover:text-brand-foreground" })).attr("href", "#demo").children("Read the docs")
                  ]
                })
              ]
            }),
            demo({
              name: "error-page",
              title: "Error page",
              about: "Says what happened in words; the code is decoration.",
              wide: true,
              children: [
                ErrorPage(h, {
                  level: 2,
                  class: "min-h-0 py-8",
                  code: "404",
                  title: "We can't find that page",
                  description: "It may have moved, or the link may be wrong.",
                  actions: [
                    h.a.class(buttonVariants({})).attr("href", "#demo").children("Go home"),
                    h.a.class(buttonVariants({ variant: "outline" })).attr("href", "#demo").children("Search the docs")
                  ],
                  details: "Reference: req_8f2a91"
                })
              ]
            })
          ),
          group(
            "app",
            "The screens every app has: signing in, settings, the team.",
            demo({
              name: "sign-in-form",
              title: "Sign-in form",
              about: "Autocomplete for password managers; a failure says so without saying which field.",
              children: [
                SignInForm(h, {
                  id: "demo-sign-in",
                  level: 2,
                  model: model.signIn,
                  description: "Welcome back.",
                  forgotHref: "#demo",
                  providers: h.a.class(buttonVariants({ variant: "outline", class: "w-full" })).attr("href", "#demo").children("Continue with GitHub"),
                  footer: ["No account? ", h.a.class("text-brand underline underline-offset-4").attr("href", "#demo").children("Sign up")],
                  onEmail: (value) => Msg.Emailed({ value }),
                  onPassword: (value) => Msg.SignInPassword({ value }),
                  onTogglePassword: () => Msg.SignInPasswordToggled(),
                  onSubmit: () => Msg.SignedIn()
                })
              ]
            }),
            demo({
              name: "members-list",
              title: "Members list",
              about: "Roles and removal, each named for the person.",
              children: [
                MembersList(h, {
                  label: "Team members",
                  you: "u1",
                  members: model.members,
                  roles: [{ value: "owner", label: "Owner" }, { value: "admin", label: "Admin" }, { value: "member", label: "Member" }],
                  onRole: (change) => Msg.RoleChanged(change),
                  onRemove: (id) => Msg.MemberRemoved({ id })
                })
              ]
            }),
            demo({
              name: "notification-settings",
              title: "Notification settings",
              about: "Topics by channels; each checkbox is named by both.",
              wide: true,
              children: [
                NotificationSettings(h, {
                  caption: "Notifications by channel",
                  topics: [
                    { id: "comments", label: "Comments", description: "On things you made or follow" },
                    { id: "mentions", label: "Mentions", description: "When someone names you" },
                    { id: "billing", label: "Billing", description: "Invoices and failed payments" }
                  ],
                  channels: [{ id: "email", label: "Email", by: "by email" }, { id: "push", label: "Push", by: "by push" }, { id: "app", label: "In app", by: "in the app" }],
                  value: model.notifications,
                  onToggle: (change) => Msg.NotificationToggled(change)
                })
              ]
            }),
            demo({
              name: "settings-section",
              title: "Settings section",
              about: "Heading on the left, fields on the right, its own Save.",
              wide: true,
              children: [
                SettingsSection(h, {
                  id: "demo-notifications",
                  headingLevel: 3,
                  title: "Notifications",
                  description: "Choose what reaches you, and where.",
                  children: NotificationSettings(h, {
                    caption: "Notifications by channel",
                    topics: [
                      { id: "comments", label: "Comments", description: "On things you made or follow" },
                      { id: "mentions", label: "Mentions", description: "When someone names you" },
                      { id: "billing", label: "Billing", description: "Invoices and failed payments" }
                    ],
                    channels: [{ id: "email", label: "Email", by: "by email" }, { id: "push", label: "Push", by: "by push" }, { id: "app", label: "In app", by: "in the app" }],
                    value: model.notifications,
                    onToggle: (change) => Msg.NotificationToggled(change)
                  }),
                  footer: [
                    h.span.class("mr-auto text-muted-foreground").children("Saved as you change them."),
                    h.a.class(buttonVariants({ variant: "outline", size: "sm" })).attr("href", "#demo").children("Reset to defaults")
                  ]
                }),
                SettingsSection(h, {
                  id: "demo-danger",
                  headingLevel: 3,
                  danger: true,
                  title: "Delete the workspace",
                  description: "Deletes every project and file. This can't be undone.",
                  children: h.p.class("m-0").children("Export your data first if you'll want it later."),
                  footer: h.button.class(buttonVariants({ variant: "destructive" })).attr("type", "button").children("Delete the workspace")
                })
              ]
            }),
            demo({
              name: "quiz",
              title: "Quiz",
              about: "Answer each question in turn and submit to see your score, the pass mark and what you got wrong.",
              wide: true,
              children: [
                h.div.class("grid w-full max-w-lg gap-3").children(
                  Quiz(h, {
                    id: "demo-quiz",
                    title: "Ward safety quiz",
                    questions: quizQuestions,
                    current: model.quiz.current,
                    answers: model.quiz.answers,
                    ...(model.quiz.result === null ? {} : { result: model.quiz.result }),
                    onAnswer: ({ questionId, selected }) => Msg.QuizAnswered({ question: questionId, selected }),
                    onGo: (index) => Msg.QuizWent({ index }),
                    onSubmit: () => Msg.QuizSubmitted(),
                    onRetry: () => Msg.QuizRetried(),
                    onContinue: () => Msg.QuizContinued(),
                    locale: "en-GB"
                  }),
                  model.quiz.done
                    ? h.p.class("m-0 text-[13px] text-muted-foreground").attr("role", "status").children("On to the next lesson.")
                    : null
                )
              ]
            })
          ),
          group(
            "agent",
            "Blocks that draw Run, the model Fibre UI folds effect/ai's AG-UI events into. The message list, chat " +
              "message, composer, announcer and activity log run together in the home page's chat.",
            demo({
              name: "message-list",
              title: "Message list",
              about: "A conversation that follows new messages, and stops following once you scroll up to read. Try it in the whole chat below.",
              wide: true,
              children: [Chat(h, { key: "chat-message-list" })]
            }),
            demo({
              name: "chat-message",
              title: "Chat message",
              about: "One message: yours on the right, the agent's across the column, a copy button once it's finished. Try it in the whole chat below.",
              wide: true,
              children: [Chat(h, { key: "chat-chat-message" })]
            }),
            demo({
              name: "chat-composer",
              title: "Chat composer",
              about: "Where the person writes: Enter sends, Shift+Enter starts a line, and a stop button while the agent works. Try it in the whole chat below.",
              wide: true,
              children: [Chat(h, { key: "chat-chat-composer" })]
            }),
            demo({
              name: "chat-announcer",
              title: "Chat announcer",
              about: "A polite live region that says a reply once it has finished, not word by word. Try it in the whole chat below.",
              wide: true,
              children: [Chat(h, { key: "chat-chat-announcer" })]
            }),
            demo({
              name: "activity-log",
              title: "Activity log",
              about: "What a run has done, as a timeline with an icon for each state.",
              children: [
                ActivityLog(h, {
                  label: "What the agent did",
                  activities: [
                    { id: "1", title: "search_docs", state: "done", detail: "Done" },
                    { id: "2", title: "read_page", state: "done", detail: "Done" },
                    { id: "3", title: "send_email", state: "waiting", detail: "Waiting for you" },
                    { id: "4", title: "Writing the summary", state: "working" }
                  ]
                })
              ]
            }),
            demo({
              name: "sources",
              title: "Sources",
              about: "The sources an answer used, folded under a count, numbered to match its citations.",
              children: [Sources(h, { sources: gallerySources })]
            }),
            demo({
              name: "agent-status",
              title: "Agent status",
              about: "Where a run, a tool call or a step stands, in a colour, an icon and a word.",
              children: [
                h.div.class("flex flex-wrap gap-2").children(
                  ...(["working", "waiting", "done", "failed"] as const).map((state) => AgentStatus(h, { state }))
                )
              ]
            }),
            demo({
              name: "markdown",
              title: "Markdown",
              about: "A model's reply, with no raw HTML and safe links only. [1] in the text cites the first source.",
              wide: true,
              children: [
                Markdown(h, {
                  key: "gallery-md",
                  sources: gallerySources,
                  source: "Fibre UI renders a reply's **Markdown** as it streams [1]:\n\n- lists, *emphasis* and `code`\n- tables and task lists [2]\n\n```ts\nMarkdown(h, { key, source: message.text, sources })\n```"
                }),
                Sources(h, { sources: gallerySources })
              ]
            }),
            demo({
              name: "plan",
              title: "Plan",
              about: "The agent's plan as a checklist that fills in as it works.",
              children: [
                Plan(h, {
                  title: "Plan",
                  tasks: [
                    { id: "read", label: "Read the request", state: "done" },
                    { id: "search", label: "Search the docs", state: "done", detail: "3 pages found" },
                    { id: "write", label: "Write the summary", state: "working" },
                    { id: "email", label: "Email the team", state: "pending" }
                  ]
                })
              ]
            }),
            demo({
              name: "suggestions",
              title: "Suggestions",
              about: "Prompts to start from, or to follow a reply with.",
              children: [
                Suggestions(h, {
                  label: "Suggested prompts",
                  items: [{ value: "Summarise the docs" }, { value: "Draft an email" }, { value: "What changed this week?" }],
                  onPick: (value) => Msg.Ran({ value })
                }),
                h.p.class("m-0 text-[13px] text-muted-foreground").children(model.ran === "" ? "" : `Picked: ${model.ran}`)
              ]
            }),
            demo({
              name: "message-actions",
              title: "Message actions",
              about: "Copy a reply, ask again, or say whether it helped.",
              children: [
                h.p.class("m-0 text-[14px]").children("The docs cover VirtualList and its measuring."),
                MessageActions(h, {
                  key: "gallery-actions",
                  text: "The docs cover VirtualList and its measuring.",
                  onRegenerate: Msg.Ran({ value: "regenerate" }),
                  ...(model.feedback === undefined ? {} : { feedback: model.feedback }),
                  onFeedback: (feedback) => Msg.Rated(feedback === undefined ? {} : { feedback })
                })
              ]
            }),
            demo({
              name: "shimmer",
              title: "Shimmer",
              about: "Before the first word arrives. Plain text with reduced motion.",
              children: [Shimmer(h, { text: "Thinking…" })]
            }),
            demo({
              name: "run-notice",
              title: "Run notice",
              about: "A run that failed or stopped, in the conversation, with a retry.",
              children: [
                RunNotice(h, {
                  notice: { kind: "error", title: "Something went wrong", description: "The model is busy right now." },
                  onRetry: Msg.Ran({ value: "retry" })
                }),
                RunNotice(h, { notice: { kind: "stopped", title: "Stopped" } })
              ]
            }),
            demo({
              name: "attachments",
              title: "Attachments",
              about: "Files on a message: kind, size, upload progress, and a button to remove each.",
              children: [
                Attachments(h, {
                  items: [
                    { id: "a", name: "quarterly-notes.pdf", size: 250000, state: "uploading", progress: 0.6 },
                    { id: "b", name: "chart.png", size: 48000, type: "image/png", state: "ready" },
                    { id: "c", name: "budget.xlsx", size: 12000, state: "failed" }
                  ],
                  onRemove: (id) => Msg.Ran({ value: `remove ${id}` })
                })
              ]
            }),
            demo({
              name: "reasoning",
              title: "Reasoning",
              about: "What the model thought, folded away once it's done.",
              children: [
                Reasoning(h, {
                  reasoning: {
                    _tag: "Reasoning",
                    id: "thought",
                    streaming: false,
                    text: "The user wants a summary. The scrolling docs cover VirtualList and its measuring, so search those first."
                  }
                })
              ]
            }),
            demo({
              name: "tool-call",
              title: "Tool call",
              about: "A call the agent makes: its name, state, arguments and result.",
              children: [
                ToolCall(h, { call: call("running") }),
                ToolCall(h, { call: call("done", { hits: 3, top: "VirtualList" }) }),
                ToolCall(h, { call: call("denied") })
              ]
            }),
            demo({
              name: "approval-request",
              title: "Approval request",
              about: "The agent paused for you. Approve or deny, with a reason it can read.",
              children: [
                ApprovalRequest(h, {
                  interrupt: { id: "gallery", reason: "tool_call", message: "Send this email to the team?", toolCallId: "call-denied" },
                  call: call("denied"),
                  onApprove: Msg.Ran({ value: "approved" }),
                  onDeny: Msg.Ran({ value: "denied" })
                })
              ]
            }),
            demo({
              name: "code-block",
              title: "Code block",
              about: "Code with a title and a copy button, for answers and docs.",
              wide: true,
              children: [
                CodeBlock(h, {
                  key: "sample",
                  title: "chat.ts",
                  language: "ts",
                  code: 'const { run, resume } = Run.answer(model.run, { interruptId, approved: true })\nyield* agent.resume(resume)'
                })
              ]
            })
          )
    ]
    return render(h, fibre)
  }
})

Effect.runFork(Layer.launch(BrowserHost.mount(Page, {}, document.getElementById("app")!)))
