// The title and description of each Fibre UI component in the registry.
export const items = {
  "accordion": { title: "Accordion", description: "Stacked headings that each open a panel. Each heading is a button that says whether it is expanded; Tab moves between them and Enter or Space opens one." },
  "alert": { title: "Alert", description: "A callout in the flow of the page. It is plain text to a screen reader, so add role=\\\"alert\\\" only when it appears in response to something." },
  "alert-dialog": { title: "Alert dialog", description: "A dialog that asks before something can't be undone: focus starts on Cancel, and a press outside doesn't close it." },
  "autocomplete": { title: "Autocomplete", description: "A text input that suggests what to type; the arrow keys move through the suggestions and Enter puts one in the input." },
  "avatar": { title: "Avatar", description: "A person's picture, with their initials until it loads. The picture has the person's name as its text, and a status dot says its status." },
  "badge": { title: "Badge", description: "A short label for a status or a count. It is plain text, so its words carry the meaning, not only its colour." },
  "breadcrumb": { title: "Breadcrumb", description: "The trail of pages above this one, as a labelled list of links; the last item is the current page." },
  "button": { title: "Button", description: "Runs one action when pressed with a click, Enter or Space; a loading button stays focusable so screen readers keep their place." },
  "button-group": { title: "Button group", description: "Two or more buttons joined into one control, which screen readers hear as a named group." },
  "calendar": { title: "Calendar", description: "A month of days as a grid; the arrow keys move by day and week, Page Up and Page Down by month." },
  "card": { title: "Card", description: "A box that groups a heading, content and actions. Its title is a heading, so screen-reader users can jump between cards." },
  "checkbox": { title: "Checkbox", description: "A box that is ticked or not; Space or a click on its label toggles it." },
  "checkbox-group": { title: "Checkbox group", description: "A named set of checkboxes, with a parent box that ticks them all and shows as mixed when only some are." },
  "collapsible": { title: "Collapsible", description: "A button that shows and hides a panel. The button says whether the panel is expanded, and Enter or Space toggles it." },
  "combobox": { title: "Combobox", description: "A text input that filters a list as you type; the arrow keys move through the matches and screen readers hear the one highlighted." },
  "context-menu": { title: "Context menu", description: "A menu that opens at the pointer on a right click or long press, and from the keyboard with Shift+F10." },
  "date-field": { title: "Date field", description: "A text input for a date in the locale's order, such as dd/mm/yyyy, which it reads when you leave the field." },
  "date-picker": { title: "Date picker", description: "A date field with a button that opens a calendar; focus moves into the calendar, and Escape brings it back." },
  "date-range-picker": { title: "Date range picker", description: "A button showing a range of dates that opens presets, two months of calendar and two typed fields; the range changes only on Apply." },
  "dialog": { title: "Dialog", description: "A window over the page: focus goes in, Escape closes it, and focus comes back." },
  "direction-provider": { title: "Direction Provider", description: "A region whose `dir` matches the kit's DirectionProvider, so right-to-left text and keys agree." },
  "drawer": { title: "Drawer", description: "A panel that slides in from an edge: it is a dialog to a screen reader, and Escape or a swipe closes it." },
  "empty": { title: "Empty", description: "What a list or page shows when there is nothing in it yet: a title, a sentence on why, and what to do next." },
  "field": { title: "Field", description: "A control with its label, hint and error tied to it, so screen readers hear all three and the error is announced." },
  "fieldset": { title: "Fieldset", description: "Several fields under one legend that screen readers announce, and that can all be disabled at once." },
  "file-drop": { title: "File drop", description: "A zone to drop files on, with a button that opens the file picker, so it works without a mouse too." },
  "file-list": { title: "File list", description: "The files a person has added and how far each has got, one row each with its size, state and a bar; a screen reader hears once when a file is ready or has failed." },
  "quiz-question": { title: "Quiz question", description: "One multiple-choice question: one answer, several or true or false, locked with feedback said once when checked, never giving the answer away before; and an editor for it, with problems to block publishing on." },
  "quiz": { title: "Quiz", description: "Several quiz questions one at a time or all on one page, then the score, the pass mark and the wrong answers explained; focus follows the question and the result." },
  "flashcard": { title: "Flashcard", description: "A deck of cards shown one at a time: each is a button that turns over to show a term's meaning, and says the new side to a screen reader. Its editor puts the cards in order." },
  "review-bar": { title: "Review bar", description: "The bar at the bottom of a course editor: the state as a badge, the save status, the problems to fix and the actions, folded into a menu on a narrow bar; a screen reader hears \\\"Saved\\\" at most once a minute." },
  "block-editor": { title: "Block editor", description: "A lesson as a list of blocks the app defines: add from a menu or by typing a slash, move by handle or Alt with an arrow key, delete with Undo, and run AI actions on one block, each change sent as one operation." },
  "course-outline": { title: "Course outline", description: "A course's sections and lessons in a nav named after it: how many lessons are done with a bar, sections that fold, each lesson's kind, minutes and state as an icon and words, the current lesson marked and scrolled to, and locked lessons with the reason in a tooltip." },
  "language-switcher": { title: "Language switcher", description: "A select for a form or a menu for a header to pick the app's language, each language named in itself and marked with its lang so a screen reader says it right; the app changes the language." },
  "onboarding": { title: "Onboarding", description: "A new workspace's first-run setup, one step at a time: the steps in a row or stacked on a phone, Back, Skip on optional steps, and Continue that waits until the step is done and says Finish at the end; focus moves to each step's heading, which says Step 2 of 4." },
  "billing": { title: "Billing", description: "The plan, its usage and its invoices: the price and dates written for the locale, a meter per limit with a banner at 80% and a stronger one at the limit, and each invoice's status in words with a Download link." },
  "relative-time": { title: "Relative time", description: "A moment as words such as 3 days ago or em 2 horas, from Intl in any locale, in a time element with the full date on hover; it can move on every minute while on the page." },
  "course-card": { title: "Course card", description: "One course on a learner's home page as a single link named by its title: the cover or its initials, lessons and minutes, a bar, the due date with overdue in words and an icon, and Start, Continue or Review." },
  "tutor-panel": { title: "Tutor panel", description: "A chat with a course's tutor in one panel, a landmark named by its title: starter questions, answers streamed with citations that preview their passage, Stop while it answers, and a finished answer said once; resizable beside the content on a wide screen, a drawer from the bottom on a narrow one." },
  "course-player": { title: "Course player", description: "A learner's course screen: the outline as a column that folds, the lesson in main under its h1 with Previous, Next and the completion button, and the tutor beside it; under 1024px the outline and the tutor are drawers from the top bar, and a new lesson moves focus to its heading." },
  "data-table": { title: "Data table", description: "A table of records the server sorts, filters, searches and pages: sortable headers, filter menus, row selection across pages with bulk actions, and the row count said after each search." },
  "form": { title: "Form", description: "A form that moves focus to the first field with an error after a submit, so keyboard and screen reader users land on it." },
  "icon": { title: "Icon", description: "A Lucide icon drawn in the theme: it takes the text colour and the theme's stroke width. Hidden from screen readers unless it stands alone, when it is an image with a label." },
  "input": { title: "Input", description: "A one-line text box named by its label, with room for an icon or a fixed part such as a protocol beside it." },
  "kbd": { title: "Kbd", description: "A key on the keyboard, drawn as a key, for shortcuts in help text and menus." },
  "menu": { title: "Menu", description: "A list of actions behind a button: the arrow keys move, typing jumps to an item, Enter picks, Escape closes." },
  "menubar": { title: "Menubar", description: "A row of menus, like a desktop app's: one Tab stop, the arrow keys move between menus and through their items." },
  "meter": { title: "Meter", description: "A measure within a known range, such as storage used. Screen readers hear it as a meter with its label and value." },
  "multi-select": { title: "Multi-select", description: "Choose several people and groups from search results the app passes in: chips in a list named \"Selected\", results under headings, Backspace to reach the last chip, a pasted list of emails sent to the app, and each add and remove said once." },
  "assign-dialog": { title: "Assign dialog", description: "Assign a course to people and groups in one dialog: who, an optional due date that refuses past days, reminder emails on by default, a summary line such as \"42 people, due 20 January 2027\", and Assign disabled until someone is chosen." },
  "invite-form": { title: "Invite form", description: "Invite people by typed emails or a CSV file: emails shown as chips with invalid ones marked, a CSV with commas or semicolons read in the browser, its columns guessed and its first rows previewed, skipped rows listed with why, then a role and groups." },
  "navigation-links": { title: "Navigation links", description: "A labelled list of links that marks the page you're on, so a screen reader says \\\"current page\\\"." },
  "navigation-menu": { title: "Navigation menu", description: "A site's main links, some opening a panel of links: the buttons say if they're open, and Escape closes the panel." },
  "number-field": { title: "Number field", description: "A number input with minus and plus buttons; the arrow keys step it, and it stays within its range." },
  "otp-field": { title: "OTP field", description: "A one-time code split into slots; typing moves to the next slot, a paste fills them all, and each slot says its place." },
  "pagination": { title: "Pagination", description: "Buttons for moving between pages of results: the current page is marked, and the ends can't be passed." },
  "popover": { title: "Popover", description: "A small panel next to its button: the button says it is open, Escape closes it, and focus goes back." },
  "positioning": { title: "Positioning", description: "The floating surface every popup shares, an arrow, and a positioner for popups the kit doesn't have, on the kit's Positioning." },
  "preview-card": { title: "Preview card", description: "A card that previews a link on hover or focus; the link still works as a link, so nothing is hidden behind it." },
  "progress": { title: "Progress", description: "A bar for how far a task has got. Screen readers hear its label and value, and an unknown value reads as busy." },
  "radio-group": { title: "Radio group", description: "One choice from a short list; it is one Tab stop, and the arrow keys move and pick." },
  "range-calendar": { title: "Range calendar", description: "A calendar that picks a first and a last day; it moves by keyboard like a calendar and shows the range as you go." },
  "rating": { title: "Rating", description: "Stars to give a score, built as a radio group so the arrow keys pick one, or to show an average." },
  "scroll-area": { title: "Scroll area", description: "A box that scrolls its content with a slim scrollbar. Once its content overflows it takes focus, so the arrow and page keys scroll it." },
  "select": { title: "Select", description: "A button that opens a list of options; the arrow keys move through them, typing jumps to a match, and Escape closes it." },
  "separator": { title: "Separator", description: "A thin rule between groups of content. Screen readers hear it as a separator, with its orientation." },
  "skeleton": { title: "Skeleton", description: "A pulsing placeholder in the shape of content that is still loading. It is hidden from screen readers, so the region that loads says it is busy." },
  "slider": { title: "Slider", description: "Picks a number, or a range, by dragging or with the arrow keys, Page Up, Page Down, Home and End." },
  "spinner": { title: "Spinner", description: "A turning ring that says something is loading. It is a status with a name, or hidden when the text beside it already says so." },
  "stepper": { title: "Stepper", description: "The steps of a task in order, as a list: each says if it's done, and the current one is marked for screen readers." },
  "swipe": { title: "Swipe", description: "Rows that a finger or mouse drags away to dismiss. Each row also has buttons, so keyboard and screen-reader users get the same actions." },
  "switch": { title: "Switch", description: "A setting that is on or off and takes effect at once; screen readers hear it as a switch." },
  "table": { title: "Table", description: "Rows and columns of records in a real HTML table, with a caption, so screen readers announce each cell with its column." },
  "tabs": { title: "Tabs", description: "Panels of content behind a row of tabs: one Tab stop, the arrow keys move between tabs, and each panel is named by its tab." },
  "textarea": { title: "Textarea", description: "A text box for a few lines, whose label and hint are read out when it takes focus." },
  "time-field": { title: "Time field", description: "A text input for a time of day in the locale's clock, which it reads when you leave the field." },
  "timeline": { title: "Timeline", description: "Events in order along a line. It is an ordered list, so screen readers count the entries, and each time is machine-readable." },
  "toast": { title: "Toast", description: "A short notice in the corner that leaves on its own. Screen readers announce it, F6 moves focus into the stack, and Escape closes the focused toast." },
  "toggle": { title: "Toggle", description: "A button that stays pressed or not, such as Bold, and tells screen readers which." },
  "toggle-group": { title: "Toggle group", description: "A row of toggles that share one value; it is one Tab stop, and the arrow keys move between them." },
  "toolbar": { title: "Toolbar", description: "A labelled row of controls with one Tab stop: the arrow keys move along it, and toggles say whether they're pressed." },
  "tooltip": { title: "Tooltip", description: "A short label that shows on hover or keyboard focus, read out as the control's description; Escape hides it." },
  "virtual-grid": { title: "Virtual grid", description: "A table of any size that draws only the rows and columns in view. Cells tell screen readers their row and column, and the box scrolls from the keyboard." },
  "virtual-keyboard": { title: "Virtual keyboard", description: "Keeps a bar or a panel clear of a phone's on-screen keyboard; it changes only the layout, so nothing is announced." },
  "rich-text-editor": { title: "Rich text editor", description: "Formatted text editing on Tiptap: headings, bold, italic, lists, quotes, code and links from a toolbar or the keyboard, named like a field, with HTML and JSON out. Use it ready-made, or build it from parts with tools of your own, Tiptap extensions and commands from outside." },
  "video-player": { title: "Video player", description: "An MP4 or HLS video with Fibre's own controls, captions, playback speed and a transcript that follows and seeks, which tells the app how much was actually watched; hls.js loads only where the browser can't play HLS itself." },
  "pdf-viewer": { title: "PDF viewer", description: "A PDF's pages, drawn by pdf.js as you scroll to them, with page, zoom, rotate, find and download tools and the document's contents. Use it ready-made, or build it from parts with tools of your own, and hear page changes. The text can be selected and read by a screen reader, and links work." },
  "virtual-list": { title: "Virtual list", description: "A list of any length that draws only the rows in view. Each row tells screen readers its place in the whole list, and the box scrolls from the keyboard." },
  "hero": { title: "Hero", description: "The top of a landing page: eyebrow, h1, a sentence, actions and an optional picture, centred or to one side." },
  "logo-cloud": { title: "Logo Cloud", description: "Customers' logos in a row under a short line, each named for a screen reader." },
  "stats-band": { title: "Stats Band", description: "Headline numbers in a row, as a description list so each is read with what it counts." },
  "testimonials": { title: "Testimonials", description: "Quotes as figures with a blockquote and a caption naming who said them, in columns." },
  "faq": { title: "FAQ", description: "Questions that open to their answers on native details, optionally one open at a time." },
  "newsletter-form": { title: "Newsletter Form", description: "An email field and a button that announce how it went: subscribed politely, a failure assertively." },
  "comparison-table": { title: "Comparison Table", description: "Plans compared feature by feature in a real table; ticks are read as Included." },
  "team-grid": { title: "Team Grid", description: "The people behind a product, each headed by their name, with links that say whose they are." },
  "changelog": { title: "Changelog", description: "Releases down a timeline with dates, anchors, and changes tagged Added, Changed, Fixed or Removed." },
  "cta-band": { title: "CTA Band", description: "A closing call to action across the page, on the brand colour or a quiet card." },
  "error-page": { title: "Error Page", description: "A 404 or 500 page: what happened in words, what to do next, and a reference for support." },
  "sign-in-form": { title: "Sign-in Form", description: "Email and password with the autocomplete password managers need, other providers, and a failure that doesn't say which field." },
  "members-list": { title: "Members List", description: "A team's members with a role picker and remove button named for each person, and invited people marked." },
  "settings-section": { title: "Settings Section", description: "One part of a settings page: heading and sentence beside the fields, its own footer, and a danger variant." },
  "notification-settings": { title: "Notification Settings", description: "Which notifications go where: a table of topics by channels with a named checkbox in each cell." },
  "area-chart": { title: "Area Chart", description: "Series as filled lines, side by side or stacked to a total, with a legend and the numbers in a table." },
  "stacked-bar-chart": { title: "Stacked Bar Chart", description: "Bars split into parts, to 100% or by value, with a tooltip per part by hover or keyboard and the numbers in a table." },
  "donut-chart": { title: "Donut Chart", description: "Parts of a whole as a ring or pie, the total in the middle, and a legend with each part's number and share." },
  "scatter-chart": { title: "Scatter Chart", description: "Points on two axes, a colour and shape per group, every point a row in the data table." },
  "radar-chart": { title: "Radar Chart", description: "Several scores on axes round a centre, to compare profiles, with a shape per series." },
  "funnel-chart": { title: "Funnel Chart", description: "How many make it through each step, with the number and the conversion from the step before in words." },
  "heatmap": { title: "Heatmap", description: "A grid of numbers shaded by size, built as a real table with each number shown." },
  "gauge": { title: "Gauge", description: "One number on a half-circle scale with named bands, a meter that says which band it is in." },
  "calendar-heatmap": { title: "Calendar Heatmap", description: "A run of days as squares shaded by count, like a contributions graph, with month totals in a table." },
  "json-viewer": { title: "JSON Viewer", description: "A JSON value as a tree of native details elements that open and close, with counts when closed." },
  "diff-viewer": { title: "Diff Viewer", description: "Two versions of a text with added and removed lines marked by colour, symbol and words, and diffLines to work it out." },
  "log-viewer": { title: "Log Viewer", description: "Log lines in a scrolling, focusable box: time, level in words, and the message; filter by level." },
  "leaderboard": { title: "Leaderboard", description: "A ranked list with ranks read out, each number written, and a bar against the top entry." },
  "bullet-chart": { title: "Bullet Chart", description: "A number against its target with ranges behind it, a meter whose value text names the target." },
  "activity-feed": { title: "Activity Feed", description: "What people have done, newest first, with times and an optional block such as the comment itself." },
  "user-card": { title: "User Card", description: "A person at a glance: picture or initials, name, role, status, facts and actions." },
  "password-input": {
    title: "Password Input",
    description: "A password field with a show/hide toggle button, the right autocomplete, and spellcheck off."
  },
  "search-input": {
    title: "Search Input",
    description: "A search field with a magnifier, a clear button that hands focus back, and an optional shortcut hint."
  },
  "segmented-control": {
    title: "Segmented Control",
    description: "A row of options where exactly one is on, such as a view switcher, on the kit's RadioGroup."
  },
  "choice-cards": {
    title: "Choice Cards",
    description: "Radio buttons drawn as cards with a title, a description and a price or detail, on the kit's RadioGroup."
  },
  "color-picker": {
    title: "Color Picker",
    description: "Swatches named in words, picked with the arrow keys, and any other colour from the browser's own picker."
  },
  "description-list": {
    title: "Description List",
    description: "Facts about one thing as a <dl>: each term beside its details on a wide screen, under it on a narrow one."
  },
  "status-dot": {
    title: "Status Dot",
    description: "A coloured dot that always has its word, such as Online or Deploying, with an optional pulse."
  },
  "banner": {
    title: "Banner",
    description: "A page or section message in four tones, with an optional action and dismiss button; a labelled region, not a live one."
  },
  "page-header": {
    title: "Page Header",
    description: "The top of a page: breadcrumbs, the title, a description, facts such as a status, and the page's actions."
  },
  "app-shell": {
    title: "App Shell",
    description: "An app's frame: a sidebar, a top bar and a scrolling page, with a skip link; the sidebar goes on top on a phone."
  },
  "progress-ring": {
    title: "Progress Ring",
    description: "Progress as a ring with the number inside, a named progressbar a screen reader can read."
  },
  "sparkline": {
    title: "Sparkline",
    description: "A tiny line or bar chart beside a number, named with a summary of the series in words."
  },
  "table-of-contents": {
    title: "Table of Contents",
    description: "On this page: links to a page's headings, the one being read marked as the current location."
  },
  "pricing-table": {
    title: "Pricing Table",
    description: "Plans side by side with price, features and a button; one can be featured with a badge in words."
  },
  "feature-grid": {
    title: "Feature Grid",
    description: "What a product does, as a grid of cards with an icon, a title, a sentence and an optional link."
  },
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
      "A bar or line chart in SVG from the theme's chart colours, with a legend, shaped markers and the same numbers as a table; also ChartFigure, the frame every Fibre UI chart shares."
  }
}
