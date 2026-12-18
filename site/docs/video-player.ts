import type { Doc } from "../doc.ts"

export default {
  whenToUse: [
    "A video in a lesson, or anywhere the app shows one, where people need captions, a transcript they can search, and the keyboard.",
    "When the app needs to know how much of a video someone has actually watched, such as to count a lesson as done."
  ],
  whenNotToUse: [
    { text: "A short loop with no sound that only decorates a page: a plain `<video muted loop>` is enough, with a way to pause it." },
    { text: "A video hosted elsewhere with its own player, such as YouTube: embed that player instead." },
    { text: "A document someone reads page by page.", instead: "pdf-viewer" }
  ],
  usage: `
import { VideoPlayer } from "#ui/video-player"

// It keeps its own state (where it is, what's buffered), so mount it with a \`key\`.
VideoPlayer(h, {
  key: "hand-hygiene",
  props: {
    src: "https://stream.example.com/hand-hygiene.m3u8",
    title: "Hand hygiene",
    poster: "/hand-hygiene.webp",
    captions: [
      { src: "/hand-hygiene.en.vtt", language: "en", label: "English" },
      { src: "/hand-hygiene.pt-BR.vtt", language: "pt-BR", label: "Português" }
    ],
    transcript: [
      { start: 0, end: 2, text: "Clean your hands before you touch a patient." },
      { start: 2, end: 4, text: "Clean them again before a clean or aseptic task." }
    ]
  },
  onEmit: {
    // watched is the share of the video played at least once, 0 to 1.
    Progress: ({ watched }) => Msg.Watched({ watched }),
    Ended: () => Msg.Finished(),
    Failed: () => undefined
  }
})`,
  keyboard: [
    { keys: ["Tab"], action: "Moves to the player, then through its controls, then into the transcript's search field and lines." },
    { keys: ["Space", "K"], action: "Plays or pauses. On a button, `Space` presses the button instead." },
    { keys: ["ArrowLeft", "ArrowRight"], action: "Goes back or forward 5 seconds." },
    { keys: ["J", "L"], action: "Goes back or forward 10 seconds." },
    { keys: ["ArrowUp", "ArrowDown"], action: "Turns the volume up or down a tenth." },
    { keys: ["M"], action: "Turns the sound off or on." },
    { keys: ["C"], action: "Turns captions on, in the track last picked, or off." },
    { keys: ["F"], action: "Goes full screen, or back." },
    { keys: ["Escape"], action: "Leaves full screen. In the transcript's search field, clears it." }
  ],
  accessibility: [
    "The player is a group named by `title`, so give each player on a page its own title. It takes focus, and the keys above work while focus is on it or on one of its controls. On a slider or a menu button the letter keys work too, but the other keys are that control's own: the arrows, `Home`, `End`, `PageUp` and `PageDown` move a slider, and `Enter`, `Space` and the arrows open a menu. In an open menu, every key is the menu's.",
    "Every control is a named button with a tooltip that says its name and its key. Play and pause, mute and full screen change their names with what they'll do. The transcript button says whether the transcript is shown.",
    "The seek slider says the time in words, such as \"1 minute 24 seconds of 6 minutes 10 seconds\", in the `locale`'s language. On it, the arrows move a second and `PageUp` and `PageDown` ten.",
    "What a key did is said politely, such as \"Paused\", \"Volume 60%\" or \"Captions: English\", since focus stays where it was.",
    "Captions are drawn by the player, light on a dark box, so they stay readable over any frame and in either theme, and keep their colours in forced-colours mode. They carry their track's language.",
    "The transcript is a list of buttons, each seeking to its line. The current line is marked with `aria-current`, a bar and heavier text, not by colour alone, and stays in view. Search marks matches with `<mark>`, underlined, and says how many it found.",
    "It never plays on its own: nothing starts until someone presses play.",
    "A video that can't be played says so in the player, as an alert."
  ],
  motion: "The buttons fade their hover colour with the theme's `--duration-fast`. The spinner shown while the video buffers stops turning when reduced motion is asked for. Following the transcript moves its list straight to the current line, with no smooth scrolling.",
  responsive: "From 640px wide the transcript sits beside the video; below that it sits under it, at most 288px tall. The controls wrap onto another line when there isn't room, and the volume slider hides when the player is under 448px wide: the mute button and the arrow keys still work. Every control is at least 28px.",
  aiNotes: [
    "Call it with a `key` and `props`: `src` and `title` are required. `src` is an `.m3u8` HLS stream or an `.mp4` file, same origin or with CORS.",
    "HLS needs no setup: the player loads hls.js's light build, `hls.js/light`, only for an HLS stream, and plays it through Media Source Extensions. A browser without them, such as Safari before iOS 17, plays HLS itself instead. hls.js comes first even where the browser has HLS of its own, which in Chromium can fail after a few quick seeks. The registry adds `hls.js` to the project.",
    "The light build has no subtitles carried in the playlist. Pass captions as WebVTT files in `captions`, each with its `language` and the `label` the menu shows.",
    "`transcript` is the lines with `start` and `end` in seconds. Without it, there's no transcript button or panel.",
    "Events: `Progress` ({ watched, duration }), every `reportEvery` seconds of new viewing (10 by default) and whenever it pauses; `Ended`; `Failed` ({ reason }). `watched` counts seconds actually played, at least once, as a share of the video: skipping ahead or watching a part twice doesn't add to it. Store the highest `watched` you have heard.",
    "To translate it, pass `labels` with only the words you change; `videoPlayerLabels` holds the English ones. Some are functions, such as `matches: ({ count }) => ...`. `locale` formats the times, the volume and the speeds.",
    "Don't add the browser's own `controls`, `autoplay` or a second set of keyboard shortcuts around it: the player draws its own controls and handles its keys.",
    "Picture-in-picture, chapters, picking a quality (HLS picks it) and live streams aren't supported."
  ],
  related: ["pdf-viewer", "slider", "menu", "tooltip", "scroll-area"]
} satisfies Doc
