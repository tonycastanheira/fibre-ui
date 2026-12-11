# Fibre components to build for the learning MVP

Status: order list, nothing built yet. Written 11 Dec 2026.

This document is a work order. It is written for a developer who has never
seen the product or this repository. Read parts 1 and 2 before starting any
item. Part 3 is the list. Part 4 specifies each item.

If anything here is unclear or seems wrong, ask before building. A question
costs an hour; a component built on a wrong guess costs a week.

---

## Part 1. The product, in brief

### What it is

A web app that turns a company's own documents into short online courses,
with an AI tutor that answers learners' questions from those documents. The
name and brand aren't decided yet; this document calls it **the product**.

The product's server already exists, taken from another product of ours
(Nightingale). The web app is new and is built entirely from Fibre UI
components. That is why these components are needed: every screen of the new
app is made of them.

**Your components never talk to the server.** They take plain data in their
options and send messages out. The app's own code fetches and saves data. So
you don't need the server, an account or any API to do this work.

### Who uses it

| Person | Role in the product | What they do |
|---|---|---|
| **Admin** | Someone in HR, training or operations at a customer company | Uploads documents, reviews and edits the course the AI drafted, publishes it, assigns it to people with a due date, reads reports |
| **Learner** | An employee of that company | Opens the courses assigned to them, reads lessons, watches videos, answers quizzes, asks the tutor questions |

### The main flow

1. The admin uploads files (PDF, Word, PowerPoint) or pastes a web address.
2. The server reads them and the AI drafts a course: an outline of sections,
   lessons made of blocks (text, image, video, PDF, flashcards), and a quiz.
   Every generated fact points back to the passage of the document it came
   from (a **citation**).
3. The admin edits the draft block by block, asks the AI to rewrite single
   blocks ("shorten", "simplify"), and publishes it.
4. The admin assigns the course to people and groups, with a due date. The
   server sends reminder emails.
5. The learner opens the course, goes lesson by lesson, and passes the quiz to
   complete it. A side panel holds the AI tutor, which answers only from the
   course's documents and shows its citations.
6. The admin sees who has finished, who is overdue, and quiz scores.

New companies sign up on their own, start on a free plan (1 course, 10
learners) and pay per active learner.

### Words used in this document

| Word | Meaning |
|---|---|
| **Course** | A set of sections, each holding lessons, ending with a quiz |
| **Lesson** | One page of a course, made of blocks |
| **Block** | One piece of a lesson: a paragraph of text, an image, a video, a PDF, a flashcard deck, a quiz question, a callout |
| **Source** | A document the admin uploaded, which the course was made from |
| **Passage** | A short piece of a source (a few paragraphs, with its page number) |
| **Citation** | A link from a sentence in a lesson or a tutor answer to the passage it came from |
| **Tutor** | The AI assistant in the learner's side panel |
| **Assignment** | A course given to people or groups, with a due date |
| **Workspace** | One customer company's account |

### Languages

The product ships in **English and Portuguese** from its first day. That's
why every component must take all of its built-in text through options (item
0, and the "Text" section of every item). Don't put any English words into a
component that a caller can't replace.

### The screens, and which items they use

| Screen | Who | Items from this list |
|---|---|---|
| Sign up, then first-run setup | Admin | 21 `onboarding`, 2 `file-list`, 23 `language-switcher` |
| Upload and generate a course | Admin | 2 `file-list` |
| Course editor | Admin | 5 `block-editor`, 3 `quiz-question`, 6 `flashcard`, 7 `video-player`, 12 `review-bar` |
| Assign a course | Admin | 17 `assign-dialog`, 16 `multi-select` |
| People | Admin | 15 `data-table`, 18 `invite-form` |
| Reports | Admin | 15 `data-table`, 19 `date-range-picker`, 20 `stacked-bar-chart` |
| Plan and billing | Admin | 22 `billing` |
| My courses | Learner | 13 `course-card`, 14 `relative-time` |
| Course player | Learner | 11 `course-player`, 9 `course-outline`, 10 `tutor-panel`, 4 `quiz`, 8 citation preview, 1 AG-UI bridge |

---

## Part 2. How to build a Fibre component

### Set up

You need [Bun](https://bun.sh) 1.4.2 or newer.

```bash
bun install
bun run dev            # the docs site with every component, http://localhost:5200
bunx playwright install chromium   # once, for the browser tests
```

Read these before writing code, in this order:

1. `CLAUDE.md` and `CONTRIBUTING.md`: the project's rules.
2. `node_modules/effect/src/ui`: Effect UI, the framework. Components are
   functions that take `h` (an HTML builder typed by the app's message type)
   and return a view. There is no React, no JSX and no virtual DOM library.
3. `node_modules/effect/src/ui/kit`: the kit, Effect UI's unstyled parts
   (`Dialog`, `Combobox`, `SortableList`, `RadioGroup`…). Fibre styles them.
   When the kit has a part for your job, build on it; never rebuild what it
   does.
4. The Fibre components named under "Builds on" in your item, in `ui/`.

### The two shapes of component

Look at these two files before you start; every item says which shape it is.

**A view function** (`ui/sign-in-form.ts`, `ui/sortable-list.ts`). It keeps
no state of its own. The app passes in everything to draw (`model`, `rows`,
`value`) and functions that turn user actions into the app's messages
(`onSubmit`, `onReorder`). Prefer this shape.

```ts
export const SignInForm = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly id: string
    readonly model: SignInModel
    readonly onSubmit: () => Msg
    readonly labels?: { readonly submit?: string /* … */ } | undefined
    readonly class?: string | undefined
  }
) => h.section.children(/* … */)
```

**A component with its own state** (`ui/pdf-viewer.ts`,
`ui/rich-text-editor.ts`). Made with `Html.component({ name, props, model,
message })`. Use it only when the state is the component's business and the
app shouldn't hold it (a video's playback position, an editor's selection).
It reports to the app through an events enum, as `PdfEvents` and
`RichTextEditorEvents` do.

A component that wraps a third-party script (pdf.js, Tiptap, hls.js) attaches
it with `Mount.makeStream`, as `ui/pdf-viewer.ts` does, and loads the library
only when first used.

### Text and languages: the pattern to copy

`ui/sortable-list.ts` and `ui/pdf-viewer.ts` show it. For a component named
`thing`:

```ts
/** Every piece of text the component shows or says to a screen reader. */
export type ThingLabels = {
  readonly next: string
  /** Text with values in it is a function, so a translation can reorder the words. */
  readonly progress: (options: { readonly current: number; readonly count: number }) => string
}

/** The English defaults. */
export const thingLabels: ThingLabels = {
  next: "Next",
  progress: ({ current, count }) => `Question ${current} of ${count}`
}

// In the options:
readonly labels?: Partial<ThingLabels> | undefined
// and where dates or numbers are shown:
readonly locale?: string | undefined   // a BCP 47 tag such as "pt-BR"; the browser's when left out

// In the body:
const labels = { ...thingLabels, ...options.labels }
```

Rules:

- **Everything** a person can read or hear goes through `labels`: visible
  text, `aria-label`s, screen-reader announcements, placeholder text, error
  messages.
- Never build a sentence by joining pieces (`count + " lessons"`). Use a
  function label, because word order and plurals differ in Portuguese.
- Format dates, times, numbers, durations and file sizes with `Intl`
  (`Intl.DateTimeFormat`, `Intl.NumberFormat`, `Intl.RelativeTimeFormat`,
  `Intl.PluralRules`) and the `locale` option. Never by hand.
- Portuguese words run about 20–30% longer than English. Check every
  component with long labels: nothing may be cut off or overlap.

### What you deliver for every item

An item is done only when all of these exist and every check passes. One
pull request per item, named after it.

| File | What it is |
|---|---|
| `ui/<name>.ts` | The component. Every exported function and every option has a doc comment: the site's API table is read from them |
| `scripts/registry-items.mjs` | A line with its title and a one-sentence description |
| `public/r/` | Rebuilt with `bun run registry:build` and committed |
| `site/docs/<name>.ts` | Its guideline page: when to use it, keyboard table, accessibility notes, motion, responsive behaviour, notes for AI. Copy the shape of `site/docs/file-drop.ts` |
| `site/playgrounds/<name>.ts` | A live demo with controls for its main options |
| `site/examples/<name>/01-….ts`, `02-….ts`… | At least two examples, one of them with Portuguese labels |
| `test/<name>.test.ts` | Tests, mounted with Effect UI's test host as in `test/components.test.ts`. The "Checks" section of each item lists what must be tested |

Then, all passing:

```bash
bun run validate        # lint, type check, unit tests
bun run test:browser    # the site in Chromium: accessibility scans, keyboard, focus
bun run install-check   # every component installed into a new project and type checked
```

### Rules that apply to every item

- **Never copy code from another library**, even an MIT one, even a few
  lines. Write it from the kit, its docs and Fibre's existing components.
  Reading other libraries for ideas is fine.
- **No new npm dependency** without asking first. Where an item needs one
  (only item 7, `hls.js`), write a short research note in `docs/research/`
  first, like `docs/research/tiptap-editor.md`: licence, size, how it
  attaches.
- **Colours come from theme roles**, never hex values or Tailwind's palette:
  `bg-card`, `text-muted-foreground`, `border-input`, `text-destructive`,
  `bg-brand-wash`, `bg-success`, `bg-chart-1`–`bg-chart-5`… (`styles/tailwind.css` lists them).
  Never show a state by colour alone; pair it with an icon or text.
- **Keyboard and screen reader**: every action works from the keyboard,
  focus is always visible, every control has a name, and changes that matter
  are announced, once.
- **Motion**: anything that moves uses the theme's `duration-(--duration-fast)`
  and stops with `motion-reduce:transition-none`.
- **Phones**: every component works at 360px wide and with touch. Touch
  targets are at least 24px.
- **Docs**: plain, short sentences in British English, as the existing pages.

---

## Part 3. The list

Order of work: items 0–8 first, in that order; the course editor and player
can't start without them. Sizes: **S** about 1–2 days, **M** 3–5 days, **L**
1–2 weeks. "Needed by" is the week of the product's 12-week plan when the
app's team starts using it.

| # | Item | Shape | Size | Needed by | Depends on |
|---|---|---|---|---|---|
| 0 | Translatable text in every existing component | change | M | Week 2 | — |
| 1 | AG-UI server bridge | library code | M | Week 4 | — |
| 2 | `file-list` | view function | M | Week 4 | 0 |
| 3 | `quiz-question` | view function | M | Week 5 | 0 |
| 4 | `quiz` | view function | M | Week 6 | 3 |
| 5 | `block-editor` | view function | L | Week 6 | 3, 6 |
| 6 | `flashcard` | view function | S | Week 6 | 0 |
| 7 | `video-player` | own state | M | Week 6 | 0 |
| 8 | Citation preview in `sources` | change | S | Week 6 | 0 |
| 9 | `course-outline` | view function | M | Week 7 | 0 |
| 10 | `tutor-panel` | view function | M | Week 7 | 1, 8 |
| 11 | `course-player` | block | M | Week 8 | 7, 9, 10 |
| 12 | `review-bar` | view function | S | Week 8 | 0 |
| 13 | `course-card` | view function | S | Week 8 | 14 |
| 14 | `relative-time` | view function | S | Week 8 | 0 |
| 15 | `data-table` | view function | L | Week 9 | 0 |
| 16 | `multi-select` | view function | M | Week 9 | 0 |
| 17 | `assign-dialog` | block | M | Week 9 | 16 |
| 18 | `invite-form` | block | M | Week 9 | 16 |
| 19 | `date-range-picker` | view function | M | Week 10 | 0 |
| 20 | `stacked-bar-chart` | view function | S | Week 10 | — |
| 21 | `onboarding` | block | M | Week 11 | 2, 23 |
| 22 | `billing` | block | M | Week 11 | 0 |
| 23 | `language-switcher` | view function | S | Week 11 | 0 |

Total: 3 L, 13 M and 8 S items, roughly 14–18 weeks for one person.

A **block** is a whole section of a screen built from other components, with
no new behaviour of its own (like the existing `pricing-table` or `app-shell`).

### Already in Fibre: don't build these

`app-shell`, `sidebar`, `sign-in-form`, `file-drop`, `rich-text-editor`,
`pdf-viewer`, `sortable-list`, `stepper`, `progress`, `progress-ring`,
`message-list`, `chat-composer`, `chat-message`, `sources`, `suggestions`,
`shimmer`, `plan`, `activity-log`, `table`, `members-list`, `stat-card`,
`donut-chart`, `meter`, `banner`, `toast`, `dialog`, `drawer`, `menu`,
`select`, `combobox`, `pricing-table`, `empty`, `skeleton`, `date-picker`,
`resizable-panels`, `preview-card`, `toolbar`, `badge`, `button`.

---

## Part 4. The items

Each item has: where it's used, what it does, what it builds on, its API (a
sketch: you may improve names, but say why in the pull request), behaviour,
keyboard, accessibility, its text (the English defaults to put in
`<name>Labels`), what is out of scope, and the checks its tests must make.

---

### 0. Translatable text in every existing component

**Why.** Fibre has 143 components. Only 16 let a caller replace their text
(`sign-in-form`, `members-list`, `sortable-list`, `pdf-viewer`,
`rich-text-editor` and a few others). The other 127 render fixed English:
"Send", "Copied", "Close", "Next page", "Previous page", "Searching…",
"Loading", "Copy reply" and more. The product can't ship in Portuguese until
every component the app uses takes its text from options.

**Do.**

1. List every component with fixed text. Start from:
   `grep -rLE "labels\??:" ui` (components without a `labels` option), then
   read each one for strings in `.children(…)`, `aria-label`, `title`,
   `placeholder` and announcements.
2. Give each one a `<Name>Labels` type, an exported `<name>Labels` English
   default and a `labels?: Partial<<Name>Labels>` option, as described in
   part 2. Where a component already takes text a different way (like
   `sign-in-form`'s plain object), leave it as it is.
3. Where a component shows dates, times or numbers (`date-picker`,
   `date-field`, `calendar`, `range-calendar`, `time-field`, `number-field`,
   `pagination`, every chart), add a `locale` option and format with `Intl`.
4. Update each component's doc page `aiNotes` to mention `labels`.

**Checks.**

- A new test, `test/labels.test.ts`, mounts every component in `ui/` with
  every label replaced by a marked fake (for example `"⟦next⟧"`), then fails
  if any visible text node or `aria-label` still contains a word from that
  component's English defaults. This test is what proves the work is done;
  build it first and let it list what's left.
- `date-picker` with `locale: "pt-BR"` shows `dd/mm/aaaa` order and
  Portuguese month names.
- Existing tests still pass unchanged: English stays the default.

**Out of scope.** The Portuguese translations themselves. The app's team
writes them.

---

### 1. AG-UI server bridge

**Where it's used.** Behind the tutor (item 10). Not a visible component.

**Why.** The tutor's answers stream from the server as **AG-UI events** (an
open protocol for agent UIs). Fibre already turns those events into a `Run`
value that the chat components draw (`src/Run.ts`, `Run.apply`). The server
makes them with Effect's own `effect/ai` (`node_modules/effect/src/ai/AgUi.ts`
and `AgUiServer.ts`). Two gaps remain, both listed open in `ROADMAP.md` §3:

**Do.**

1. **Approval requests.** `AgUi.fromStreamParts` drops `effect/ai`'s
   tool-approval requests. Write a function in `src/` that turns them into
   AG-UI interrupt events that `Run.apply` already understands, so a server
   can pass them through. `Run.answer` already produces the answer in the
   shape `effect/ai` expects; check the round trip.
2. **Restoring a conversation.** Handle AG-UI's `MESSAGES_SNAPSHOT` event in
   `Run.apply`: it replaces the run's messages with the snapshot. This is how
   a learner who reloads the page sees the conversation again.
3. **A real example.** One page on the docs site that talks to a real model
   through `AgUiServer`. Reading an API key from an environment variable at
   build time is fine; it must not be in the repo.

**Checks.**

- Tests feed events produced by `effect/ai`'s own functions, never
  hand-written events (the existing tests in `test/Run.test.ts` do this; copy
  how).
- An approval request goes in, an interrupt comes out, `Run.answer` resumes
  it, and the tool call ends `done` (approved) or `denied`.
- A `MESSAGES_SNAPSHOT` after three messages leaves exactly the snapshot's
  messages, in order, and the run's status unchanged.
- Tick the two items in `ROADMAP.md` §3.

---

### 2. `file-list`

**Where it's used.** "Upload and generate a course" and first-run setup.
Under the `file-drop` zone, listing the files the admin added and how far the
server has got with each.

**What it does.** One row per source: its name, type, size, state and
progress. The app updates the rows as the server reports.

**Builds on.** The kit's `Progress`; Fibre's `progress`, `button`, `icon`
(Lucide icons). Sits next to `file-drop`, which already handles picking
files.

**API.**

```ts
export type FileListItemState = "queued" | "uploading" | "processing" | "ready" | "failed"

export interface FileListItem {
  readonly id: string
  readonly name: string                 // "Onboarding handbook.pdf", or the page title for a URL
  readonly kind: "pdf" | "docx" | "pptx" | "image" | "video" | "url" | "other"
  readonly size?: number | undefined    // bytes; left out for URLs
  readonly state: FileListItemState
  readonly progress?: number | undefined  // 0–1 while uploading or processing; left out when unknown
  readonly detail?: string | undefined    // a line from the app, such as "Reading page 12 of 30"
  readonly error?: string | undefined     // why it failed, in the app's words, when state is "failed"
}

export const FileList = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly label: string                          // the list's name, such as "Sources"
    readonly items: ReadonlyArray<FileListItem>
    readonly onRemove?: ((id: string) => Msg) | undefined   // shows a remove button per row when given
    readonly onRetry?: ((id: string) => Msg) | undefined    // shows a retry button on failed rows when given
    readonly locale?: string | undefined
    readonly labels?: Partial<FileListLabels> | undefined
    readonly class?: string | undefined
  }
) => …
```

**Behaviour.**

- Each row: a type icon, the name (cut with an ellipsis, full name in a
  tooltip), the size formatted with `Intl.NumberFormat` (`2.4 MB`), the
  state as text, and a progress bar while `uploading` or `processing`. With
  no `progress`, the bar is indeterminate.
- `failed` rows show the error text in `text-destructive` with an icon, and
  a Retry button if `onRetry` is given.
- `ready` rows show a check icon and "Ready".
- An empty list renders nothing (the drop zone above says what to do).

**Accessibility.**

- A `ul` with the list's `label` as its accessible name.
- Progress bars are named after their file ("Onboarding handbook.pdf,
  uploading").
- A polite live region announces only changes of **state** ("Onboarding
  handbook.pdf is ready", "… failed: <error>"), never each percentage.
- The remove button's name includes the file name ("Remove Onboarding
  handbook.pdf"); after removing, focus moves to the next row's remove
  button, or to the list's previous element if none is left.

**Text (English defaults).** `queued: "Waiting"`, `uploading: "Uploading"`,
`processing: "Processing"`, `ready: "Ready"`, `failed: "Failed"`,
`remove: (name) => "Remove " + name`, `retry: (name) => "Retry " + name`,
`announceReady: (name) => name + " is ready"`,
`announceFailed: (name, error) => name + " failed: " + error`.

**Out of scope.** Uploading itself (the app does it), thumbnails, picking
files (that's `file-drop`).

**Checks.** Every state renders its text and icon; progress shows only while
uploading or processing; a state change announces once and a progress change
doesn't; remove moves focus as described; `pt-BR` formats sizes with a comma
(`2,4 MB`); a 120-character name doesn't widen the row.

---

### 3. `quiz-question`

**Where it's used.** Inside a lesson (learner answers) and in the course
editor (admin writes the question). The same component, two modes.

**What it does.** One multiple-choice question.

**Builds on.** The kit's `RadioGroup` (one answer) and `CheckboxGroup`
(several answers); Fibre's `radio-group`, `checkbox-group`, `input`,
`textarea`, `sortable-list` (to reorder options in edit mode), `button`.

**API.**

```ts
export interface QuizQuestionData {
  readonly id: string
  readonly kind: "single" | "multiple" | "true-false"
  readonly prompt: string
  readonly options: ReadonlyArray<{ readonly id: string; readonly text: string }>
  readonly correct: ReadonlyArray<string>        // option ids; one for "single" and "true-false"
  readonly explanation?: string | undefined      // shown after checking
  readonly citation?: { readonly title: string; readonly page?: number | undefined } | undefined
}

// Learner mode
export const QuizQuestion = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly id: string                           // unique on the page; element ids start with it
    readonly question: QuizQuestionData
    readonly number?: { readonly current: number; readonly count: number } | undefined
    readonly selected: ReadonlyArray<string>      // the learner's choice so far, held by the app
    readonly checked: boolean                     // true once the answer was checked: lock and show feedback
    readonly onSelect: (selected: ReadonlyArray<string>) => Msg
    readonly onCheck?: (() => Msg) | undefined    // shows a Check button when given (practice); a quiz leaves it out
    readonly labels?: Partial<QuizQuestionLabels> | undefined
    readonly class?: string | undefined
  }
) => …

// Admin mode
export const QuizQuestionEditor = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly id: string
    readonly question: QuizQuestionData
    readonly onChange: (question: QuizQuestionData) => Msg   // every edit, whole question
    readonly onNewOptionId: () => string                      // ids for added options
    readonly labels?: Partial<QuizQuestionLabels> | undefined
    readonly class?: string | undefined
  }
) => …
```

**Behaviour, learner mode.**

- The prompt is the group's label. `single` and `true-false` are radio
  buttons; `multiple` is checkboxes, with "Choose all that apply" under the
  prompt.
- `true-false` shows two options whose text comes from labels ("True",
  "False"); the data's options carry their ids.
- When `checked`: inputs are disabled; each chosen option shows "Correct" or
  "Incorrect" (icon + text, in the `text-success` and `text-destructive`
  roles); correct options the learner missed show "Correct
  answer"; then the explanation and the citation ("From: Onboarding handbook,
  page 4").
- Never reveal which option is correct before `checked`, not in the DOM
  either (no `data-correct` attributes).

**Behaviour, admin mode.**

- Fields: kind (a `segmented-control`), prompt (`textarea`), options (each an
  `input` with a "correct" toggle and a remove button, reorderable with
  `sortable-list`), "Add option", explanation (`textarea`).
- Switching kind to `single` with several correct options keeps the first.
  Switching to `true-false` replaces the options with True/False and asks
  before discarding (an inline confirm, not `window.confirm`).
- Shows inline problems the app can block publishing on, and exports a pure
  function for them: `quizQuestionProblems(question): ReadonlyArray<…>`. At
  least: empty prompt, fewer than 2 options, an empty option, no correct
  option.

**Keyboard.** Native radio and checkbox behaviour. In admin mode, Enter in
the last option's field adds a new option and focuses it.

**Accessibility.** A `fieldset` and `legend` per question. Feedback is in a
polite live region, announced once when `checked` turns true ("Correct" or
"Incorrect. The correct answer is …").

**Text.** `question: ({current, count}) => "Question " + current + " of " + count`,
`chooseAll: "Choose all that apply"`, `true: "True"`, `false: "False"`,
`check: "Check answer"`, `correct: "Correct"`, `incorrect: "Incorrect"`,
`correctAnswer: "Correct answer"`, `from: (title, page) => …`, and the admin
mode's field labels and problem messages.

**Out of scope.** Scoring and storing answers (the app/server), free-text
answers, images in options, timers.

**Checks.** Each kind renders the right inputs; checked state locks inputs
and shows feedback; nothing in the DOM marks the right answer before
checking; problems are found for each invalid case; editor kind switch keeps
or confirms as described; keyboard adds options.

---

### 4. `quiz`

**Where it's used.** The end of a course (and optionally the end of a
section), in the course player. The learner must reach the pass mark to
complete the course.

**What it does.** Walks through several `quiz-question`s and shows the
result.

**Builds on.** Item 3, Fibre's `progress`, `button`, `stat-card` or
`progress-ring` for the score.

**API.**

```ts
export const Quiz = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly id: string
    readonly title: string
    readonly questions: ReadonlyArray<QuizQuestionData>
    readonly layout?: "one-at-a-time" | "all" | undefined   // "one-at-a-time" by default
    readonly current: number                                // index of the question shown, one-at-a-time
    readonly answers: Readonly<Record<string, ReadonlyArray<string>>>  // question id → selected option ids
    readonly result?: {                                     // given by the app after the server scores
      readonly score: number                                // 0–1
      readonly passMark: number                             // 0–1
      readonly wrong: ReadonlyArray<string>                 // question ids answered wrongly
    } | undefined
    readonly submitting?: boolean | undefined
    readonly onAnswer: (questionId: string, selected: ReadonlyArray<string>) => Msg
    readonly onGo: (index: number) => Msg
    readonly onSubmit: () => Msg
    readonly onRetry: () => Msg
    readonly onContinue?: (() => Msg) | undefined           // after passing, to the next thing
    readonly labels?: Partial<QuizLabels> | undefined
    readonly locale?: string | undefined
    readonly class?: string | undefined
  }
) => …
```

**Behaviour.**

- One at a time: the question, "Question 3 of 8", a progress bar, Back and
  Next. Next is enabled once the question has an answer. On the last
  question, Next becomes Submit.
- All: every question on one page and a Submit at the end, which lists any
  unanswered questions as links to them instead of submitting.
- While `submitting`: Submit shows a spinner and is `aria-disabled`.
- With `result`: the score as a percentage (`Intl.NumberFormat`, style
  percent), the pass mark, "Passed" or "Not passed yet", then each wrong
  question shown checked (item 3 with `checked: true`) so the learner sees
  the explanation. Buttons: Retry if not passed; Continue if passed and
  `onContinue` is given.

**Keyboard.** Back and Next are buttons. Focus moves to the new question's
legend when the question changes, and to the result's heading when the
result appears.

**Accessibility.** The result heading is announced. The score is text, not
only a ring.

**Text.** `back`, `next`, `submit`, `submitting`, `retry`, `continue`,
`passed`, `notPassed`, `score: (percent) => …`, `passMark: (percent) => …`,
`unanswered: (count) => …` (with plurals through `Intl.PluralRules`),
`review: "Review your answers"`.

**Out of scope.** Scoring (the server returns `result`), randomising order,
time limits.

**Checks.** Next disabled until answered; last question shows Submit;
unanswered list in "all" layout; focus moves as described; pass and fail
results show the right buttons; the score is formatted by
`Intl.NumberFormat` for the locale (`80%` in `en`, `80%` in `pt-BR`, never
built by hand).

---

### 5. `block-editor`

**Where it's used.** The course editor, the admin's main screen. One lesson
at a time is a list of blocks.

**What it does.** Shows a lesson's blocks in order and lets the admin add,
edit, reorder and delete them, and run AI actions on single blocks. This is
the largest item on the list.

**Builds on.** The kit's `SortableList` (through Fibre's `sortable-list`),
Fibre's `rich-text-editor`, `toolbar`, `menu`, `shimmer`, `button`, `toast`
(for undo), items 3 and 6, `pdf-viewer`, item 7.

**The key design rule.** The editor doesn't know the block types. The app
registers them. Each block type is an object that knows how to draw its
content in edit mode. The editor provides everything around the content:
the handle, the toolbar, adding, deleting, moving, the "generating" state.

**API.**

```ts
export interface EditorBlock {
  readonly id: string
  readonly type: string            // a key of `types`, such as "text", "image", "quiz"
  readonly label: string           // a short name for the handle and announcements, such as "Text: Welcome to…"
  readonly generating?: boolean | undefined   // the AI is rewriting it: show shimmer, lock editing
}

export interface BlockType<Msg> {
  readonly name: string            // shown in the add menu, translated by the app: "Text", "Quiz question"
  readonly icon: IconNode          // a Lucide icon
  readonly view: (id: string) => View.Content<Msg>   // the block's editable content
}

export type BlockOperation =
  | { readonly op: "insert"; readonly type: string; readonly index: number }
  | { readonly op: "delete"; readonly id: string }
  | { readonly op: "move"; readonly id: string; readonly from: number; readonly to: number }

export const BlockEditor = <Msg>(
  h: Html.H<Msg>,
  options: {
    readonly key: string
    readonly label: string                          // such as the lesson's title
    readonly blocks: ReadonlyArray<EditorBlock>
    readonly types: Readonly<Record<string, BlockType<Msg>>>
    readonly onOperation: (operation: BlockOperation) => Msg
    readonly actions?: ReadonlyArray<{              // per-block actions, such as AI rewrites
      readonly id: string                           // "regenerate", "shorten", "simplify"
      readonly label: string
      readonly icon?: IconNode | undefined
      readonly for?: ReadonlyArray<string> | undefined   // block types it applies to; all when left out
    }> | undefined
    readonly onAction?: ((blockId: string, actionId: string) => Msg) | undefined
    readonly readOnly?: boolean | undefined
    readonly labels?: Partial<BlockEditorLabels> | undefined
    readonly class?: string | undefined
  }
) => …
```

Content changes inside a block (typing in the rich-text editor, editing a
quiz question) are not `BlockOperation`s: each block type's `view` sends its
own messages, and the app saves that block. The editor only emits
structural changes. The server saves one block at a time, so never emit the
whole list.

**Behaviour.**

- Each block: a drag handle on the left (from `sortable-list`), the
  content, and a small toolbar on hover or focus with the `actions` that
  apply and a "More" button. "More" opens a `menu` with Move up, Move down
  and Delete.
- **Adding**: a "+" button appears between blocks on hover and focus, and one
  always shows after the last block. It opens a `menu` of the registered
  types. In a text block, typing "/" at the start of an empty paragraph opens
  the same menu (this needs a small hook in `rich-text-editor`; add it there).
- **Deleting** emits `delete`, then shows a `toast` "Block deleted" with Undo
  for 8 seconds. Undo calls an `onUndo` message the app handles (add
  `onUndo?: () => Msg` to the options).
- **Generating**: a block with `generating: true` shows `shimmer` over its
  content, has its toolbar disabled and `aria-busy="true"`.
- **Empty lesson**: an `empty` state with "Add the first block" and the types
  menu.
- `readOnly` hides handles, toolbars and "+" buttons.

**Keyboard.**

| Keys | Action |
|---|---|
| Tab / Shift+Tab | Moves between blocks' content and their toolbars |
| Space or Enter on a handle | Picks the block up; arrow keys move it; Enter drops; Escape cancels (as `sortable-list`) |
| Alt+ArrowUp / Alt+ArrowDown with focus in a block | Moves the block up or down one place |
| "/" at the start of an empty text paragraph | Opens the add menu |

**Accessibility.** The editor is a list named by `label`. Each block is a
list item named by its `label`. Moves are announced through
`sortable-list`'s labels. AI actions announce when they start ("Shortening
Text: Welcome to…") and the app's result is announced by the block itself.

**Text.** `add: "Add block"`, `addAfter: (label) => …`, `more: (label) => …`,
`moveUp`, `moveDown`, `delete`, `deleted: "Block deleted"`, `undo: "Undo"`,
`empty: "This lesson has no blocks yet"`, `addFirst: "Add the first block"`,
`generating: (label) => …`, plus `sortable-list`'s labels.

**Out of scope.** Real-time editing by two people at once, comments, version
history, duplicating blocks, nested blocks, columns.

**Checks.** Each structural action emits exactly one operation with the
right indexes; Alt+Arrow moves; "/" opens the menu only at the start of an
empty paragraph; generating locks the block; delete shows undo; read-only
hides all controls; an example registers text, image and quiz block types.

---

### 6. `flashcard`

**Where it's used.** A block type in lessons: a deck of cards to memorise
terms (front: a term; back: its meaning).

**What it does.** Shows one card at a time; the learner flips it and moves
through the deck. The admin's edit view is a simple list of front/back
fields, also part of this item.

**Builds on.** Fibre's `button`, `card`; the kit's `Swipe` for swiping
between cards on touch.

**API.**

```ts
export interface FlashcardData { readonly id: string; readonly front: string; readonly back: string }

export const FlashcardDeck = <Msg>(h: Html.H<Msg>, options: {
  readonly id: string
  readonly label: string                 // the deck's name
  readonly cards: ReadonlyArray<FlashcardData>
  readonly current: number
  readonly flipped: boolean
  readonly onFlip: () => Msg
  readonly onGo: (index: number) => Msg
  readonly labels?: Partial<FlashcardLabels> | undefined
  readonly class?: string | undefined
}) => …

export const FlashcardDeckEditor = <Msg>(h: Html.H<Msg>, options: {
  readonly id: string
  readonly cards: ReadonlyArray<FlashcardData>
  readonly onChange: (cards: ReadonlyArray<FlashcardData>) => Msg
  readonly onNewCardId: () => string
  readonly labels?: Partial<FlashcardLabels> | undefined
}) => …
```

**Behaviour.** The card is a button; clicking, Space or Enter flips it with
a 3D turn (`--duration-slow`); with reduced motion it switches without
turning. "3 of 12" under it, Previous and Next buttons, swipe left/right on
touch. Moving to another card shows its front.

**Accessibility.** The card button's name says which side shows ("Term:
Onboarding. Press to show the meaning"). The new side's text is announced
on flip.

**Text.** `previous`, `next`, `position: ({current, count}) => …`,
`front: "Term"`, `back: "Meaning"`, `flip: …`, and the editor's labels.

**Checks.** Flip by click and keys; reduced motion removes the turn; moving
resets to the front; swipe changes card; editor adds, edits, removes and
reorders cards.

---

### 7. `video-player`

**Where it's used.** A block type in lessons, and anywhere the product shows
a video. Videos are hosted by Mux and served as **HLS** streams (a URL ending
`.m3u8`).

**What it does.** Plays the video with captions and a transcript beside it,
and tells the app how much was watched, so a lesson can count as done.

**Builds on.** A native `<video>` element; Fibre's `button`, `slider`,
`menu`, `tooltip`, `scroll-area`. **New dependency:** `hls.js`, for browsers
that can't play HLS natively (every browser but Safari). Write the research
note in `docs/research/hls-js.md` first and wait for a yes: licence (it is
Apache-2.0), size, and how it attaches with `Mount.makeStream`. Load it only
when needed, as `pdf-viewer` loads pdf.js.

**Shape.** A component with its own state (playback position, buffering are
not the app's business), like `pdf-viewer`.

**API.**

```ts
export const VideoPlayer = Html.component({
  name: "VideoPlayer",
  props: Schema.Struct({
    src: Schema.String,                    // an .m3u8 or .mp4 URL
    poster: Schema.optionalKey(Schema.String),
    title: Schema.String,                  // names the player for screen readers
    captions: Schema.optionalKey(Schema.Array(Schema.Struct({
      src: Schema.String,                  // a WebVTT file
      language: Schema.String,             // "en", "pt-BR"
      label: Schema.String                 // "English", "Português"
    }))),
    transcript: Schema.optionalKey(Schema.Array(Schema.Struct({
      start: Schema.Number, end: Schema.Number, text: Schema.String   // seconds
    }))),
    reportEvery: Schema.optionalKey(Schema.Number)   // seconds between Progress events; 10 by default
  }),
  …
})

export const VideoPlayerEvents = UiSchema.TaggedEnum({
  Progress: { watched: Schema.Number, duration: Schema.Number },  // watched = share 0–1 of the video seen at least once
  Ended: {},
  Failed: { reason: Schema.String }
})
```

**Behaviour.**

- Controls drawn by Fibre, not the browser's: play/pause, a seek `slider`
  showing time (`1:24 / 6:10`), volume and mute, captions menu (Off + each
  track), playback speed (0.75×–2×), transcript toggle, fullscreen.
- Transcript: a panel beside the video (below it under 640px wide), the
  current line highlighted and kept in view, each line a button that seeks
  there, and a search field that highlights matches.
- `watched` counts seconds actually played, not the furthest point reached:
  skipping to the end doesn't count as watching.
- Failure (network, unsupported) shows a message in the player and emits
  `Failed`.

**Keyboard** (when the player has focus): Space or K play/pause; ArrowLeft /
ArrowRight seek 5s; J / L seek 10s; ArrowUp / ArrowDown volume; M mute; C
captions on/off; F fullscreen.

**Accessibility.** Every control is a named button; the seek slider has
`aria-valuetext` in words ("1 minute 24 seconds of 6 minutes 10 seconds").
No autoplay. Captions styled to stay readable over any frame.

**Text.** Every control's name, the speed names, `captionsOff`,
`transcript`, `search`, `failed`, and the time-in-words function.

**Out of scope.** Uploading, picture-in-picture, chapters, quality picking
(HLS picks), live streams.

**Checks.** Plays an MP4 in tests and an HLS stream in the browser tests;
each key works; `watched` doesn't grow when seeking; transcript follows and
seeks; captions switch; `Failed` on a bad URL.

---

### 8. Citation preview in `sources`

**Where it's used.** Wherever a citation appears: in lessons and in tutor
answers. Fibre's `sources` component already draws citations (`Citation`,
a numbered marker) and a list of sources.

**What it does.** Today a citation links to a URL. For the product, a source
is an uploaded document, and the learner wants to see the passage. This item
adds a preview.

**Builds on.** `ui/sources.ts` (change it, don't fork it), `preview-card`.

**Do.**

1. Add to the `Source` schema: `page?: number` and `passage?: string` (the
   quoted text, a few sentences).
2. When a source has a `passage`, hovering or focusing its `Citation` opens a
   `preview-card` with the document title, "Page 4", the passage in a
   quotation, and an "Open source" button.
3. Add `onOpen?: (source: Source) => Msg` to `Citation` and `Sources`. When
   given, "Open source" and clicking the citation send it instead of
   following the URL. The app uses this to open `pdf-viewer` at that page.
4. Add to `pdf-viewer` a way to highlight a passage on a page (a `highlight`
   prop with the text to find on the current page, using its existing find
   feature) so "Open source" lands on the words.

**Accessibility.** The preview is reachable by keyboard (focus the citation,
the preview opens; Escape closes). The passage is announced as the citation's
description.

**Text.** `page: (n) => "Page " + n`, `open: "Open source"`.

**Checks.** Preview opens on hover and focus, closes on Escape; `onOpen`
replaces navigation; sources without `passage` behave exactly as today;
`pdf-viewer` highlights the passage.

---

### 9. `course-outline`

**Where it's used.** The course player's left column (a drawer on phones),
and the course's overview page.

**What it does.** Shows a course's sections and lessons, where the learner
is, and what they've finished.

**Builds on.** Fibre's `accordion` or `collapsible`, `progress`, `icon`,
`drawer`.

**API.**

```ts
export type LessonState = "not-started" | "in-progress" | "done" | "locked"

export interface OutlineSection {
  readonly id: string
  readonly title: string
  readonly lessons: ReadonlyArray<{
    readonly id: string
    readonly title: string
    readonly kind: "lesson" | "video" | "quiz"   // picks the icon
    readonly state: LessonState
    readonly minutes?: number | undefined
  }>
}

export const CourseOutline = <Msg>(h: Html.H<Msg>, options: {
  readonly id: string
  readonly title: string                                  // the course's title
  readonly sections: ReadonlyArray<OutlineSection>
  readonly current?: string | undefined                   // lesson id being viewed
  readonly open: ReadonlyArray<string>                    // section ids unfolded
  readonly onToggle: (sectionId: string) => Msg
  readonly href?: ((lessonId: string) => string) | undefined   // lessons as links
  readonly onSelect?: ((lessonId: string) => Msg) | undefined  // or as buttons
  readonly locale?: string | undefined
  readonly labels?: Partial<CourseOutlineLabels> | undefined
  readonly class?: string | undefined
}) => …
```

**Behaviour.** At the top: the course title and "4 of 11 lessons done" with
a progress bar. Each section folds; its header shows "2/3". Each lesson: an
icon for its kind, the title, its minutes, and its state as an icon **and**
text for screen readers. `locked` lessons aren't links, show a lock, and say
why in a tooltip ("Pass the quiz in section 1 first"; the text is a label the
app supplies per lesson, so add `lockedReason?: string` to lessons). The
current lesson is highlighted and scrolled into view.

**Accessibility.** A `nav` named after the course. Sections are headings
with a toggle button. The current lesson has `aria-current="page"`.

**Text.** `done: (n, count) => …`, `notStarted`, `inProgress`, `doneState`,
`locked`, `minutes: (n) => …` (via `Intl.NumberFormat` with unit `minute`),
`sectionProgress: (n, count) => …`.

**Checks.** States show icon and text; current lesson has `aria-current` and
is scrolled to; locked lessons aren't focusable links; folding works by
keyboard; Portuguese minutes format.

---

### 10. `tutor-panel`

**Where it's used.** The course player's right side. The learner asks
questions about the lesson; the tutor answers from the course's documents
with citations.

**What it does.** A complete chat panel in one component, assembled from
Fibre's existing chat parts.

**Builds on.** Fibre's `message-list`, `chat-message`, `chat-composer`,
`chat-announcer`, `sources` (with item 8), `suggestions`, `empty`,
`resizable-panels`, `drawer`; the `Run` value from `src/Run.ts`; item 1.

**API.**

```ts
export const TutorPanel = <Msg>(h: Html.H<Msg>, options: {
  readonly id: string
  readonly title: string                         // "Ask about this lesson"
  readonly run: Run                              // the conversation, from Run.apply
  readonly draft: string                         // the composer's text, held by the app
  readonly suggestions?: ReadonlyArray<string> | undefined   // starter questions for the empty state
  readonly sources: Readonly<Record<string, Source>>          // citation id → source with passage
  readonly open: boolean
  readonly width: number                         // px, remembered by the app
  readonly onInput: (value: string) => Msg
  readonly onSend: Msg
  readonly onStop: Msg
  readonly onSuggestion: (text: string) => Msg
  readonly onOpenSource: (source: Source) => Msg
  readonly onClose: () => Msg
  readonly onResize: (width: number) => Msg
  readonly labels?: Partial<TutorPanelLabels> | undefined
  readonly class?: string | undefined
}) => …
```

**Behaviour.**

- A header with the title and a close button.
- Empty state: one sentence saying what the tutor knows ("I answer from this
  course's materials") and the suggestions as buttons.
- Messages stream in; citations in answers use `Citation` with the preview
  from item 8; while working, the composer's send button becomes stop.
- Wider than 1024px: a resizable panel beside the content (280–560px). Below
  that: a `drawer` from the bottom covering up to 85% of the height.
- The open/close state belongs to the app; also export a keyboard shortcut
  helper for the app to bind (Ctrl/⌘+J toggles).

**Accessibility.** A `complementary` landmark named by `title`. Opening it
focuses the composer; closing it returns focus to the button that opened it.
Finished answers are announced once through `chat-announcer`.

**Text.** `close`, `emptyTitle`, `emptyBody`, `placeholder: "Ask a question…"`,
plus the labels of the parts it uses, passed through.

**Out of scope.** Conversation history list, voice input, attachments.

**Checks.** Empty state and suggestions; streaming answer renders and
announces once; citation preview opens and `onOpenSource` fires; focus moves
on open and close; resize stays within limits; drawer below 1024px.

---

### 11. `course-player`

**Where it's used.** The learner's course screen: the whole page.

**What it does.** Lays out the outline, the lesson and the tutor, with the
navigation between lessons. No new behaviour: it composes items 9 and 10.

**Builds on.** Items 9 and 10, `app-shell`, `button`, `drawer`.

**API (sketch).** Options: `outline` (item 9's options), `lesson` (a
`View.Content<Msg>`: the app renders the blocks), `tutor` (item 10's
options), `previous?`/`next?` (`{ title, href }` or messages),
`completion` (`"mark-done" | "quiz" | "done"`), `onMarkDone`, `onExit`,
`labels`.

**Behaviour.**

- Over 1024px: outline column (left, 280px, collapsible), lesson (centre,
  max 720px for reading), tutor (right, item 10).
- Under 1024px: outline and tutor become drawers opened from a top bar.
- Under the lesson: Previous, Next, and "Mark as done" (or "Take the quiz",
  or "Done ✓" with text). Next is never blocked; completion is.
- An "Exit course" button in the top bar.

**Accessibility.** `main` holds the lesson; its `h1` is the lesson's title;
moving to another lesson moves focus to that heading.

**Checks.** The three layouts at 1280, 800 and 360px; focus on lesson change;
completion button per state.

---

### 12. `review-bar`

**Where it's used.** The bottom of the course editor, always visible while
the editor scrolls.

**What it does.** Says the course's state and holds its main actions.

**API.** Options: `state: "draft" | "in-review" | "published" | "published-with-changes"`,
`savedAt?: Date` (shown with item 14: "Saved 2 minutes ago"), `saving?: boolean`,
`actions: ReadonlyArray<{ id, label, variant?, disabled?, reason? }>`
(the app decides which: Save draft, Request review, Approve, Publish),
`onAction(id)`, `problems?: number` (with `onShowProblems`), `labels`,
`locale`.

**Behaviour.** Sticky to the bottom of its container. Left: a badge with the
state's name and the save status ("Saving…", "Saved 2 minutes ago"). Middle:
"3 problems to fix" as a button when `problems > 0`. Right: the actions. A
disabled action shows its `reason` in a tooltip. Under 640px the actions go
into a menu except the main one.

**Accessibility.** A `region` named "Course status". Save status changes are
announced politely, but not every save (only "Saved" after "Saving…", at most
once a minute).

**Checks.** Each state's badge and text; disabled actions explain why; menu
under 640px; announcements throttled.

---

### 13. `course-card`

**Where it's used.** "My courses", the learner's home page: a grid of the
courses assigned to them.

**API.** Options: `title`, `href`, `cover?` (image URL; a placeholder with
the course's initials on a theme colour otherwise), `lessons: number`,
`minutes?: number`, `progress: number` (0–1), `due?: Date`,
`state: "not-started" | "in-progress" | "done"`, `locale`, `labels`.

**Behaviour.** The whole card is one link (to `href`), with the title as its
text. Shows: cover, title (two lines at most), "8 lessons · 45 min", a
progress bar, the due date with item 14 ("Due in 3 days"; "2 days overdue"
in the destructive role with an icon; nothing when done), and a call to
action word: Start, Continue or Review.

**Accessibility.** One link, one tab stop; its accessible name is the title,
and the rest is its description (`aria-describedby`).

**Checks.** Each state's word; overdue styling has text and icon; placeholder
cover; one tab stop.

---

### 14. `relative-time`

**Where it's used.** Due dates, "saved 2 minutes ago", report dates.

**API.** Options: `date: Date`, `now?: Date` (for tests and server
rendering), `locale?`, `style?: "long" | "short"`, `refresh?: boolean`.

**Behaviour.** Renders `<time datetime="…">` with text from
`Intl.RelativeTimeFormat` ("3 days ago", "in 2 hours", "há 3 dias", "em 2
horas"), picking the unit by distance (seconds < 1 min ≤ minutes < 1 h ≤
hours < 1 day ≤ days < 4 weeks ≤ weeks < 1 year ≤ years). A tooltip shows the
full date and time from `Intl.DateTimeFormat`. With `refresh`, it updates
every minute while on screen (and stops when removed). No labels needed:
`Intl` supplies the words.

**Checks.** Each unit boundary; past and future; `pt-BR` and `en`; refresh
stops after unmount.

---

### 15. `data-table`

**Where it's used.** Every admin table: people, groups, assignments, and
every report. Listed in `ROADMAP.md` §1c ("data-table (with effect-table)").

**What it does.** A table that sorts, filters, searches, pages and selects
rows, where the **server** does the sorting, filtering and paging: the
component shows the current page and asks for changes.

**Builds on.** Fibre's `table`, `checkbox`, `pagination`, `search-input`,
`menu`, `select`, `skeleton`, `empty`, `button`. Check the `effect-table`
project (ask us for access) before designing the column API; reuse its
column description if it fits.

**API.**

```ts
export interface Column<Row> {
  readonly id: string
  readonly header: string
  readonly cell: (row: Row) => View.Content<never>
  readonly sortable?: boolean | undefined
  readonly align?: "start" | "end" | undefined    // numbers at the end
  readonly width?: string | undefined              // CSS width, such as "12rem"
  readonly hideable?: boolean | undefined
}

export interface TableQuery {
  readonly search: string
  readonly sort?: { readonly column: string; readonly direction: "ascending" | "descending" } | undefined
  readonly filters: Readonly<Record<string, ReadonlyArray<string>>>   // filter id → chosen values
  readonly page: number          // from 1
  readonly pageSize: number
}

export const DataTable = <Msg, Row>(h: Html.H<Msg>, options: {
  readonly id: string
  readonly label: string
  readonly columns: ReadonlyArray<Column<Row>>
  readonly rows: ReadonlyArray<Row>                 // the current page
  readonly rowId: (row: Row) => string
  readonly total: number                            // rows matching, across all pages
  readonly query: TableQuery
  readonly loading: boolean
  readonly onQuery: (query: TableQuery) => Msg
  readonly filters?: ReadonlyArray<{ readonly id: string; readonly label: string; readonly options: ReadonlyArray<{ readonly value: string; readonly label: string }> }> | undefined
  readonly selected?: ReadonlyArray<string> | undefined           // row ids; enables selection when given
  readonly onSelect?: ((ids: ReadonlyArray<string>) => Msg) | undefined
  readonly bulkActions?: ReadonlyArray<{ readonly id: string; readonly label: string; readonly destructive?: boolean }> | undefined
  readonly onBulkAction?: ((actionId: string, ids: ReadonlyArray<string>) => Msg) | undefined
  readonly hidden?: ReadonlyArray<string> | undefined             // hidden column ids
  readonly onHidden?: ((ids: ReadonlyArray<string>) => Msg) | undefined
  readonly onExport?: (() => Msg) | undefined                     // shows "Export CSV"; the app builds the file
  readonly onRowOpen?: ((id: string) => Msg) | undefined          // a row's click/Enter
  readonly empty?: View.Content<Msg> | undefined
  readonly locale?: string | undefined
  readonly labels?: Partial<DataTableLabels> | undefined
}) => …
```

**Behaviour.**

- A bar above: search (debounced 300ms before `onQuery`), a filter button
  per filter (a `menu` of checkboxes; a count badge when active), "Clear
  filters", column visibility (a menu), Export CSV.
- Header: sortable columns are buttons cycling ascending → descending → none,
  with an arrow icon.
- Loading: keeps the old rows dimmed with a spinner if there were rows;
  `skeleton` rows if there weren't. The table never jumps in height.
- Selection: a checkbox column; the header checkbox selects every row on
  the page, then offers "Select all 240". Selecting all doesn't list 240 ids:
  add `allSelected: boolean` to the options, send it with `onSelect`, and pass
  it to `onBulkAction` as a third argument, so the server applies the action
  to every row matching the query.
- With a selection, the bar shows "12 selected" and the bulk actions;
  destructive ones ask to confirm in an `alert-dialog`.
- Footer: "1–25 of 240" and `pagination`, plus a page size select (25, 50,
  100).
- Header stays visible while scrolling (sticky).
- Under 640px the table scrolls sideways with the first column fixed.

**Keyboard.** Tab reaches the bar, the headers, then the rows. In the rows,
ArrowUp/ArrowDown move between rows, Space selects, Enter opens (`onRowOpen`).

**Accessibility.** A real `table` with `caption` (the label, visually
hidden). Sorted headers have `aria-sort`. Loading sets `aria-busy`. Result
counts are announced after a search or filter ("240 results").

**Text.** Every bar control, `results: (n) => …`, `range: (from, to, total) => …`,
`selected: (n) => …`, `selectAll: (n) => …`, `clearFilters`, `columns`,
`export`, `rowsPerPage`, `empty`, `confirmBulk: (action, n) => …`.

**Out of scope.** Editing cells, grouping rows, resizing columns, virtual
scrolling of thousands of rows (the server pages).

**Checks.** Sort cycle emits the right query; search debounces; filters and
clear; selection across pages with "select all"; bulk confirm for
destructive; loading keeps height; keyboard row navigation; Portuguese
number formats in the range text.

---

### 16. `multi-select`

**Where it's used.** Choosing people and groups when assigning a course (item
17) or inviting people to groups (item 18). Listed in `ROADMAP.md` §1c.

**Builds on.** The kit's `Combobox`, Fibre's `combobox`, `badge`, `avatar`.

**API.**

```ts
export interface MultiSelectOption {
  readonly value: string
  readonly label: string
  readonly group?: string | undefined        // "People", "Groups"
  readonly description?: string | undefined  // an email, or "42 members"
  readonly avatar?: string | undefined
}

export const MultiSelect = <Msg>(h: Html.H<Msg>, options: {
  readonly id: string
  readonly label: string
  readonly selected: ReadonlyArray<MultiSelectOption>
  readonly query: string
  readonly results: ReadonlyArray<MultiSelectOption>   // the app searches (async) and passes results
  readonly loading?: boolean | undefined
  readonly onQuery: (query: string) => Msg
  readonly onChange: (selected: ReadonlyArray<MultiSelectOption>) => Msg
  readonly onPaste?: ((text: string) => Msg) | undefined   // pasted text with commas or new lines: the app resolves emails
  readonly max?: number | undefined
  readonly labels?: Partial<MultiSelectLabels> | undefined
}) => …
```

**Behaviour.** Chosen items show as chips inside the field, each with a
remove button. Typing filters the popup's results, grouped under headings.
Enter adds the highlighted result; Backspace in an empty field focuses the
last chip, and Backspace again removes it. Results already chosen show a
check and choosing them again removes them. Pasting text with commas or
line breaks calls `onPaste` instead of typing it. Over 5 chips, the rest
fold into "+12 more" (a button that expands).

**Keyboard.** The kit's combobox keys, plus Backspace on chips and
ArrowLeft/ArrowRight between chips.

**Accessibility.** Chips are a list labelled "Selected"; each remove button
names its item. Adding and removing are announced.

**Text.** `selected`, `remove: (label) => …`, `added: (label) => …`,
`removed: (label) => …`, `more: (n) => …`, `noResults`, `searching`,
`placeholder`.

**Checks.** Add/remove by mouse and keyboard; Backspace behaviour; paste
calls `onPaste`; grouping; folding over 5; announcements.

---

### 17. `assign-dialog`

**Where it's used.** The admin clicks "Assign" on a course.

**What it does.** One dialog: who, by when, reminders, then confirm.

**Builds on.** `dialog`, item 16, `date-picker`, `switch`, `button`.

**API (sketch).** Options: `open`, `course: { title }`, a `multi-select`'s
options for people and groups, `due?: Date`, `reminders: boolean`,
`summary?: { people: number }` (the app computes how many people the chosen
groups contain), `submitting`, `error?`, `onDue`, `onReminders`, `onSubmit`,
`onClose`, `locale`, `labels`.

**Behaviour.** Title "Assign <course title>". Fields: People and groups
(item 16), Due date (optional, `date-picker`, no past dates), "Send reminder
emails" (`switch`, on by default, with a hint: "3 days before and on the due
date"). A summary line above the buttons: "42 people, due 20 January 2027".
Assign is disabled until someone is chosen. Errors show in an alert above the
buttons.

**Checks.** Disabled until chosen; summary text in both languages; past
dates refused; error shown; focus returns to the opener on close.

---

### 18. `invite-form`

**Where it's used.** The People page: inviting colleagues to the workspace.
Listed in `ROADMAP.md` §1c.

**Builds on.** Item 16 (for groups), `textarea`, `select`, `file-drop`,
`table`, `button`, `tabs`.

**What it does.** Two ways in, as tabs: **Type emails** and **Upload a CSV**.

**Behaviour.**

- Type emails: a `textarea` accepting emails separated by commas, spaces or
  new lines; under it, the parsed emails as chips with invalid ones marked
  ("not an email"); a role `select` (Admin, Learner); groups to join (item
  16).
- Upload a CSV: `file-drop` for one `.csv`; after picking, two `select`s ask
  which column is the email and which the name (guess by header: "email",
  "e-mail", "name", "nome"); a preview table of the first 5 rows; a summary
  "120 people will be invited. 3 rows skipped:" with each skipped row number
  and why (no email, invalid email, duplicate).
- Parsing CSV is part of this item: write a small, tested parser for quoted
  fields, commas and semicolons as separators (Portuguese spreadsheets use
  `;`), and UTF-8 with or without a byte-order mark. No dependency.
- Submit sends `{ emails: [{ email, name? }], role, groups }` through
  `onSubmit`.

**Checks.** Email parsing with mixed separators; invalid emails marked; CSV
with `,` and `;`, quotes, BOM; column guessing; skipped rows listed with
reasons; duplicates removed.

---

### 19. `date-range-picker`

**Where it's used.** Report filters ("Assigned between…"). Listed in
`ROADMAP.md` §1c.

**Builds on.** The kit's `RangeCalendar`, Fibre's `range-calendar`,
`popover`, `button`, `date-field`.

**API.** Options: `value?: { start: Date; end: Date }`, `presets?:
ReadonlyArray<{ id, label, range }>` (defaults: Last 7 days, Last 30 days,
This month, Last month, This year), `onChange`, `min?`, `max?`, `locale`,
`labels`.

**Behaviour.** A button showing the range ("1 Nov – 30 Nov 2026", formatted
with `Intl.DateTimeFormat.formatRange`) opens a popover: presets on the left,
two months of calendar on the right (one under 640px), and two typed date
fields. Apply and Cancel; the range changes only on Apply.

**Checks.** Presets compute correct ranges for a fixed `now`; typed dates;
`formatRange` in both languages; Cancel restores; one month on narrow
screens.

---

### 20. `stacked-bar-chart`

**Where it's used.** The reports page: completion per course or per group,
split into Not started, In progress, Done. Listed in `ROADMAP.md` §1c.

**Builds on.** Fibre's existing charts (`ui/chart.ts`, `ui/area-chart.ts`):
reuse their axes, legend, colours and the hidden table fallback.

**API.** Options: `label`, `categories: ReadonlyArray<{ id, label }>` (the
bars), `series: ReadonlyArray<{ id, label, values: ReadonlyArray<number> }>`
(the stacked parts, one value per category), `orientation?: "horizontal" |
"vertical"` (horizontal by default: long course names), `percent?: boolean`
(each bar to 100%), `locale`, `labels`.

**Behaviour.** Colours from the `chart-1`–`chart-5` roles in series order. A legend. Each
segment's value shown on hover and focus in a tooltip ("Onboarding: Done,
42 people, 64%"). A visually hidden table with the same numbers for screen
readers.

**Checks.** Totals and percentages; colours from roles; table fallback has
every value; tooltip by keyboard.

---

### 21. `onboarding`

**Where it's used.** Right after a new company signs up: four steps to a
working workspace.

**Builds on.** `stepper`, `form`, `field`, `input`, item 23, `file-drop`,
item 2, item 16 or `textarea` for invites, `button`.

**What it does.** A block: the layout and navigation of the steps. Each
step's content is passed in by the app.

**API (sketch).** Options: `steps: ReadonlyArray<{ id, title, description?,
optional?: boolean, content: View.Content<Msg>, canContinue: boolean }>`,
`current: number`, `onGo(index)`, `onSkip()`, `onFinish()`, `labels`.

**Behaviour.** Step indicator at the top (`stepper`, horizontal; vertical
list under 640px). Back, Continue (disabled until `canContinue`), and Skip
for optional steps. The last step's button says Finish. The example on the
docs site shows the product's four steps: Name your workspace, Choose a
language, Upload your first document, Invite people (optional).

**Accessibility.** Moving step moves focus to the step's heading; the
stepper says "Step 2 of 4".

**Checks.** Continue disabled until allowed; skip only on optional steps;
focus on step change.

---

### 22. `billing`

**Where it's used.** The Plan and billing page in settings. Listed in
`ROADMAP.md` §1c ("billing and plans").

**Builds on.** `card`, `meter`, `badge`, `button`, `table`, `banner`,
`pricing-table`.

**What it does.** A block showing the current plan, its usage, and the
invoices.

**API (sketch).** Options: `plan: { name, price?: { amount, currency,
per: "learner-month" }, renews?: Date }`, `usage: ReadonlyArray<{ label,
used, limit? }>` (such as "Active learners 8 of 10", "Courses 1 of 1"),
`invoices: ReadonlyArray<{ id, date, amount, currency, status: "paid" |
"open" | "failed", href }>`, `onUpgrade()`, `onManage()` (the app redirects
to Stripe), `locale`, `labels`.

**Behaviour.** A plan card (name, price formatted with
`Intl.NumberFormat` currency style, renewal date), usage `meter`s, Upgrade
and "Manage payment" buttons. A `banner` when any usage reaches 80% ("You're
using 8 of 10 learners") and a stronger one at 100%. An invoices table: date,
amount, status badge, a "Download" link.

**Checks.** Currency in `en` (`$4.00`) and `pt-BR` (`R$ 4,00`); banners at 80
and 100%; invoice statuses with text.

---

### 23. `language-switcher`

**Where it's used.** The app's header menu and the onboarding's language
step.

**Builds on.** `select` (in a form) or `menu` (in a header).

**API.** Options: `value: string` (a BCP 47 tag), `languages:
ReadonlyArray<{ tag: string }>`, `onChange(tag)`, `variant?: "select" | "menu"`,
`labels`.

**Behaviour.** Each language is named in itself, from
`Intl.DisplayNames([tag], { type: "language" })` ("English", "Português
(Brasil)"), with a `lang` attribute on its option so screen readers
pronounce it right. The component doesn't change the page language: the app
does on `onChange`.

**Checks.** Names come from `Intl.DisplayNames` in their own language; each
option has `lang`; works as select and as menu.

---

## Questions we still have to answer

You'll get answers to these before the items that depend on them start.

- **Portuguese from Brazil or Portugal?** (Items 0, 14, 19, 22, 23.) The
  examples above assume `pt-BR`.
- **Audio lessons?** If yes, add an `audio-player` (M), like item 7 without
  video.
- **The brand.** Build on the starter themes; the brand's theme comes later
  and needs no change to components if they use theme roles only.

## How to hand work back

- One branch and one pull request per item, titled
  `feat(<name>): <what it does>`.
- In the pull request: a screenshot at 1280px and at 360px, in English and in
  Portuguese, light and dark; and a line on anything you changed from this
  spec and why.
- Never publish to npm, push tags or deploy the site.
