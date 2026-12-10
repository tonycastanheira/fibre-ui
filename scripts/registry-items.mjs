// The title and description of each Fibre UI component in the registry.
export const items = {
  "markdown": {
    title: "Markdown",
    description:
      "A model's Markdown reply, rendered with Effect UI's parser: no raw HTML, safe links only, code blocks with a copy button, images as links, and [n] citations of its sources."
  },
  "sources": {
    title: "Sources",
    description:
      "The sources an answer used, folded under a count as numbered cards, and Citation, the numbered marker in the text that links to one."
  },
  "suggestions": {
    title: "Suggestions",
    description: "Prompts to start from or follow a reply with, as a row of buttons that hand their prompt to the app."
  },
  "message-actions": {
    title: "Message Actions",
    description: "Copy, ask again, and thumbs up or down for a finished reply: icon buttons with names, the thumbs as toggles."
  },
  "shimmer": {
    title: "Shimmer",
    description: "Text with a light passing over it, such as Thinking… before a reply's first word. Plain muted text with reduced motion."
  },
  "plan": {
    title: "Plan",
    description:
      "An agent's plan as a checklist that fills in as it works: each task's state as an icon and in words, and a count of what's done."
  },
  "run-notice": {
    title: "Run Notice",
    description: "A row in the conversation for a run that failed or stopped, with a retry button for an error, and noticeOf(run) to pick it."
  },
  "attachments": {
    title: "Attachments",
    description:
      "Files attached to a message, as chips with a kind icon, size, upload bar and remove button; the composer gains an attach button and file paste."
  },
  "agent-status": {
    title: "Agent Status",
    description:
      "Where an agent's run, a tool call or a step stands: working, waiting for you, done or failed, as an icon and a word in the theme's agent colours."
  },
  "chat-announcer": {
    title: "Chat Announcer",
    description:
      "A polite live region for a chat: it says a reply once it has finished streaming, and when a run waits, fails or stops."
  },
  "code-block": {
    title: "Code Block",
    description: "A block of code with a title and a copy button, scrolling sideways or wrapping."
  },
  "message-list": {
    title: "Message List",
    description:
      "A conversation's messages on the kit's VirtualList: it follows a streaming reply while the reader is at the bottom, stops when they scroll up, and offers a jump back."
  },
  "copy-button": {
    title: "Copy Button",
    description: "A button that copies text to the clipboard, shows a tick and says so to a screen reader."
  },
  "approval-request": {
    title: "Approval Request",
    description:
      "A run paused for the person: the agent's question, the tool's arguments, and buttons to approve or deny, answered with Run.answer."
  },
  "tool-call": {
    title: "Tool Call",
    description: "One tool call as a native disclosure: its name and state, opening to the arguments and the result."
  },
  "reasoning": {
    title: "Reasoning",
    description: "The agent's reasoning folded away: a line that says it is thinking or has thought, opening to the text."
  },
  "chat-message": {
    title: "Chat Message",
    description:
      "One message: the person's in a brand wash, the agent's the width of the column, with a caret while it streams and a copy button once done."
  },
  "chat-composer": {
    title: "Chat Composer",
    description:
      "A growing field where Enter sends and Shift+Enter starts a line, with a send button that becomes stop while the agent works."
  },
  "activity-log": {
    title: "Activity Log",
    description: "What a run has done as a timeline of tool calls and steps, each with a state icon; activityOf builds it from a Run."
  },
  "sortable-list": {
    title: "Sortable List",
    description:
      "Rows to put in order on the kit's SortableList: drag, or press a handle and use the arrow keys, with a landing line and every move said to a screen reader."
  },
  "tag-input": {
    title: "Tag Input",
    description: "A field that collects tags: Enter or a comma adds one, Backspace removes the last, and each tag has its own remove button."
  },
  "inline-edit": {
    title: "Inline Edit",
    description: "Text that turns into a field when pressed: Enter or leaving saves, Escape cancels, with refs to keep focus in place."
  },
  "stat-card": {
    title: "Stat Card",
    description: "A number with its name and how it changed, with an arrow and words so the trend never rests on colour alone."
  },
  "shortcut-list": {
    title: "Shortcut List",
    description: "Keyboard shortcuts in titled groups: Mod shows as ⌘ on a Mac and Ctrl elsewhere, and screen readers hear key names."
  },
  "command-palette": {
    title: "Command Palette",
    description:
      "A searchable list of commands in a dialog: type to filter, arrows to move, Enter to run, on the kit's Dialog and an inline Autocomplete."
  },
  "sidebar": {
    title: "Sidebar",
    description:
      "An app's main navigation down the side: titled groups of links, the current page marked, collapsing to icons with names kept for screen readers."
  },
  "tree-view": {
    title: "Tree View",
    description:
      "Nested nodes such as files and folders, with the WAI-ARIA tree keyboard: one tab stop, arrows to move, open, close and go up, Enter to select."
  },
  "resizable-panels": {
    title: "Resizable Panels",
    description: "Two panels with a bar between them to drag, or to move with the arrow keys, which says its value to a screen reader."
  },
  "carousel": {
    title: "Carousel",
    description:
      "Slides one at a time with previous, next and a dot for each; it never moves by itself and says the new position to a screen reader."
  },
  "chart": {
    title: "Chart",
    description:
      "A bar or line chart in SVG from the theme's chart colours, with a legend, shaped markers and the same numbers as a table."
  }
}
