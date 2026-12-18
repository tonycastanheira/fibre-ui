---
description: Put the agent components together around a Run to make a chat that streams, follows, announces, stops and retries.
---

# Building a chat

A chat is a handful of Fibre components drawn from one `Run`. Each has one job: the list follows the reply, the composer sends and stops, the announcer speaks, and the rest show what the run did. This page builds one in steps, the way the live chat on the [home page](../index.html#try) is built. [Agent runs](agent-runs.html) covers the `Run` itself and how events reach it.

## Add the components

```bash
bunx shadcn@latest add @fibre/message-list @fibre/chat-message @fibre/chat-composer @fibre/chat-announcer @fibre/markdown @fibre/tool-call @fibre/approval-request @fibre/reasoning @fibre/shimmer @fibre/run-notice
```

Add `@fibre/suggestions`, `@fibre/message-actions`, `@fibre/sources`, `@fibre/attachments` and `@fibre/plan` when you want them. The Fibre components each one builds on, such as `button` and `icon`, come with it.

## What each piece does

| Component | Its job |
| --- | --- |
| `message-list` | The conversation, newest at the bottom. Follows a streaming reply until you scroll up, then offers "Jump to latest" |
| `chat-message` | One message: a caret and `aria-busy` while it streams, a copy button once done |
| `markdown` | A reply's Markdown, safe while half-written: no raw HTML, safe links, images as links, `[n]` citations |
| `chat-composer` | Enter sends, Shift+Enter breaks the line; send becomes stop while the agent works |
| `chat-announcer` | A polite live region that says finished replies and when the run waits, fails or stops |
| `tool-call` | A tool call's name and state, opening to its arguments and result |
| `reasoning` | The agent's reasoning, folded away |
| `approval-request` | A run paused for you: the question, the arguments, approve or deny |
| `run-notice` | A failed or stopped run, with "Try again" for a failure |
| `shimmer` | "Thinking…" before the first word, for the eye only |
| `suggestions` | Prompts to start from |
| `message-actions` | Copy, ask again, and thumbs up or down for a reply |
| `sources` | The sources an answer used, as numbered cards |
| `attachments` | Files on a message, with upload progress |
| `plan` | The agent's plan as a checklist that fills in |

## The model

Next to the run, keep the draft, where the reader is in the list, and the words to announce:

```ts
const ChatModel = Schema.Struct({
  run: Run.Run,
  draft: Schema.String,
  // Whether the reader is at the bottom, from the list. `true` to start.
  atEnd: Schema.Boolean,
  // Add one to scroll to the bottom once. 0 to start.
  jump: Schema.Number,
  epoch: Schema.Number,
  announced: Schema.optionalKey(Schema.String)
})
```

## The conversation

`MessageList` takes the items' ids as `keys` and draws each one with `item`. Only the items near the visible ones are drawn, so a long conversation stays quick. Draw a message with `ChatMessage`, a reply's text with `Markdown`, and the other two kinds of item with their own components:

```ts
MessageList(h, {
  key: "chat",
  label: "Conversation",
  keys: items.map((item) => item.id),
  atEnd: model.atEnd,
  jump: model.jump,
  onScrolled: (atEnd) => Msg.Scrolled({ atEnd }),
  onJump: Msg.Jumped(),
  item: (index) => {
    const item = items[index]!
    return item._tag === "Message"
      ? ChatMessage(h, {
        key: item.id,
        message: item,
        ...(item.role === "assistant" ? { content: Markdown(h, { key: `${item.id}-md`, source: item.text }) } : {})
      })
      : item._tag === "ToolCall"
      ? ToolCall(h, { call: item })
      : Reasoning(h, { reasoning: item })
  }
})
```

The list follows the end while the reader is within 48 pixels of it. Once they scroll up to read, it stops, and the jump button shows. When `onJump` arrives, add one to `jump` and move focus to the list, since the button goes away and focus would go with it:

```ts
Scrolled: ($, { atEnd }) => ({ ...$.model, atEnd }),
Jumped: ($) =>
  $.set({ ...$.model, jump: $.model.jump + 1 })
    .run(HtmlCommand.Focus.make({ ref: messageListRef("chat") }).pipe(Command.asNoop))
```

Adding one to `jump` when the person sends a message takes them to the bottom, wherever they were.

## The composer

`ChatComposer` keeps no draft of its own: it shows `value` and sends `onInput` on each keystroke. While `working`, the send button becomes a stop button, and Enter leaves the draft alone, so the next message can be ready.

```ts
ChatComposer(h, {
  value: model.draft,
  onInput: (value) => Msg.Typed({ value }),
  onSend: Msg.Sent(),
  working: run.status === "working",
  onStop: Msg.Stopped()
})
```

On `Sent`, add the message to the run, clear the draft and post the run. On `Stopped`, apply a cancelled finish and move to a new epoch, as [Agent runs](agent-runs.html) shows.

## Screen readers

The list is a log a screen reader can browse, but it doesn't read out what streams into it: a reply word by word would be noise. Put one `ChatAnnouncer` on the page from the start, and set its text from `Run.announcement` each time the run changes:

```ts
ChatAnnouncer(h, { text: model.announced })
```

`Run.announcement` says a reply once it has finished, and says when the run starts working, waits for you, fails or is stopped. A reply cut off by a failure or a stop isn't read, only that the run failed or stopped. `RunNotice` isn't a live region for the same reason: the announcer has already said it.

## Waiting for an answer

When the run pauses, `run.interrupts` holds the question. Show it with `ApprovalRequest`, with the tool call it is about:

```ts
const interrupt = run.interrupts[0]
const asking = interrupt === undefined
  ? undefined
  : items.find((item): item is Run.ToolCall => item._tag === "ToolCall" && item.id === interrupt.toolCallId)

interrupt === undefined ? "" : ApprovalRequest(h, {
  interrupt,
  call: asking,
  onApprove: Msg.Answered({ approved: true }),
  onDeny: Msg.Answered({ approved: false })
})
```

Answer with `Run.answer`, and post the next run with its `resume`. The card goes away with the answer, so move focus back to the composer with `chatComposerRef()`:

```ts
$.set(next).run(HtmlCommand.Focus.make({ ref: chatComposerRef() }).pipe(Command.asNoop))
```

Pass `reason` and `onReason` to add a field for why the person said no.

## Failures, stops and retries

`noticeOf(run)` gives the notice a finished run ends with: an error with its message when it failed, "Stopped" when it was cancelled, and `undefined` otherwise. Offer `onRetry` on an error, and send the last prompt again:

```ts
const notice = noticeOf(run)

notice === undefined
  ? ""
  : RunNotice(h, { notice, ...(notice.kind === "error" ? { onRetry: Msg.Retried() } : {}) })
```

`MessageActions` gives a finished reply its own "Ask again", with `onRegenerate`, and thumbs up and down with `feedback` and `onFeedback`. Pass it to `ChatMessage` as `actions`, in place of the copy button. Offer "Ask again" only on the last reply, and only while the run isn't working or waiting.

## Before the first word

A model can take a moment before its first event. Show a `Shimmer` while the run works and nothing streams yet:

```ts
const thinking = run.status === "working" && !items.some((item) => item._tag !== "ToolCall" && item.streaming)

thinking ? Shimmer(h, { text: "Thinking…" }) : ""
```

It is only for the eye, and still text with reduced motion. Before the first message, `Suggestions` offers prompts to start from; picking one sends it, so move focus to the composer as the chips go away.

## Sources, files and the plan

- **Sources.** Pass `sources` to `Markdown`, and each `[1]` in the reply whose number names a source becomes a citation. Draw `Sources(h, { sources })` under the finished reply, so the numbers match the cards.
- **Attachments.** Pass `onFiles` to the composer for an attach button and file paste, and `Attachments` as its `attachments`. Keep only each file's facts in the model, `attachmentOf(file, id)`, and send the `File` itself to a Command that uploads it.
- **Plan.** `Plan` takes tasks you build, usually from the agent's state; `Run.steps` names the steps under way. The home page reads its plan off the run's tool calls.

Every component takes `labels` to translate its words. See each one in the [gallery](../components.html), such as [chat-composer](../components/chat-composer.html), or talk to a real model on the [live agent page](../agent.html).
