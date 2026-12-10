// The title and description of each Fibre UI component in the registry.
export const items = {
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
  }
}
