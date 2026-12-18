import { Effect, Queue, Schema, Stream } from "effect"
import { Component, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu, ScrollArea, Slider, Tooltip, TooltipProvider } from "effect/ui/kit"
import {
  Captions,
  CaptionsOff,
  CircleAlert,
  type IconNode,
  Maximize,
  Minimize,
  Pause,
  Play,
  ScrollText,
  Volume1,
  Volume2,
  VolumeX
} from "lucide"
import { cn } from "#lib/cn"
import { buttonVariants } from "#ui/button"
import { Icon } from "#ui/icon"
import { inputVariants } from "#ui/input"
import { MenuPopup, MenuPositioner, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "#ui/menu"
import { ScrollAreaContent, ScrollAreaRoot, ScrollAreaScrollbar, ScrollAreaViewport } from "#ui/scroll-area"
import { SliderControl, SliderIndicator, SliderRoot, SliderThumb, SliderTrack } from "#ui/slider"
import { spinnerVariants } from "#ui/spinner"
import { TooltipPopup, TooltipPositioner, TooltipShortcut } from "#ui/tooltip"

/** Every piece of text the player shows or says to a screen reader. Pass any of them as `labels` to translate it. */
export type VideoPlayerLabels = {
  readonly play: string
  readonly pause: string
  readonly mute: string
  readonly unmute: string
  readonly volume: string
  readonly seek: string
  readonly captions: string
  /** The captions menu's first choice, which turns them off. */
  readonly captionsOff: string
  readonly speed: string
  /** The name of normal speed in the speed menu. */
  readonly normalSpeed: string
  /** Any other speed, given as a number already formatted for the locale, such as "1,5". */
  readonly speedName: (options: { readonly speed: string }) => string
  readonly transcript: string
  /** Names the transcript's scrolling list. `title` is the video's. */
  readonly transcriptOf: (options: { readonly title: string }) => string
  readonly search: string
  readonly matches: (options: { readonly count: number }) => string
  readonly noMatches: string
  readonly fullscreen: string
  readonly exitFullscreen: string
  readonly failed: string
  /** The time shown beside the controls. Both are clock times, such as "1:24" and "6:10". */
  readonly time: (options: { readonly current: string; readonly duration: string }) => string
  /** What the seek slider says. Both are in words already, such as "1 minute 24 seconds". */
  readonly timeInWords: (options: { readonly current: string; readonly duration: string }) => string
  /** Said when a key starts the video. */
  readonly playing: string
  /** Said when a key pauses it. */
  readonly paused: string
  /** Said when a key turns the sound off. */
  readonly muted: string
  /** Said when a key turns the sound back on. */
  readonly unmuted: string
  /** Said when a key changes the volume, given as a formatted percentage. */
  readonly volumeAt: (options: { readonly percent: string }) => string
  /** Said when a key turns captions on or off. `name` is the track's label, or `captionsOff`. */
  readonly captionsAre: (options: { readonly name: string }) => string
}

/** The English defaults. */
export const videoPlayerLabels: VideoPlayerLabels = {
  play: "Play",
  pause: "Pause",
  mute: "Mute",
  unmute: "Unmute",
  volume: "Volume",
  seek: "Seek",
  captions: "Captions",
  captionsOff: "Off",
  speed: "Playback speed",
  normalSpeed: "Normal",
  speedName: ({ speed }) => `${speed}×`,
  transcript: "Transcript",
  transcriptOf: ({ title }) => `Transcript of ${title}`,
  search: "Search the transcript",
  matches: ({ count }) => (count === 1 ? "1 match" : `${count} matches`),
  noMatches: "No matches",
  fullscreen: "Full screen",
  exitFullscreen: "Exit full screen",
  failed: "The video couldn't be played.",
  time: ({ current, duration }) => `${current} / ${duration}`,
  timeInWords: ({ current, duration }) => `${current} of ${duration}`,
  playing: "Playing",
  paused: "Paused",
  muted: "Sound off",
  unmuted: "Sound on",
  volumeAt: ({ percent }) => `Volume ${percent}`,
  captionsAre: ({ name }) => `Captions: ${name}`
}

// Labels hold functions, which a Schema can't describe: this checks only that
// it's an object, and types it.
const Labels = Schema.declare((input: unknown): input is Partial<VideoPlayerLabels> => typeof input === "object" && input !== null)

const Caption = Schema.Struct({ src: Schema.String, language: Schema.String, label: Schema.String })
const Line = Schema.Struct({ start: Schema.Number, end: Schema.Number, text: Schema.String })
// A stretch of the video that was played through, in seconds.
const Span = Schema.Struct({ from: Schema.Number, to: Schema.Number })
type Span = typeof Span.Type

const speeds = [0.75, 1, 1.25, 1.5, 1.75, 2] as const

const Message = UiSchema.TaggedEnum({
  // From the video element, through the playback mount.
  Loaded: { duration: Schema.Number },
  Ticked: { time: Schema.Number },
  // `echo`: the element only did what it was last told. See `asked` below.
  Played: { echo: Schema.optionalKey(Schema.Boolean) },
  Paused: { echo: Schema.optionalKey(Schema.Boolean) },
  Buffering: { waiting: Schema.Boolean },
  SeekStarted: {},
  Finished: {},
  Broke: { reason: Schema.String },
  VolumeChanged: { volume: Schema.Number, muted: Schema.Boolean },
  Cue: { text: Schema.String },
  FullscreenChanged: { on: Schema.Boolean },
  // From the person.
  Toggled: {},
  SeekedTo: { time: Schema.Number },
  SetVolume: { volume: Schema.Number },
  ToggledMute: {},
  // The menu item's value: a track's place in `captions`, or "" for off.
  PickedCaptions: { value: Schema.String },
  PickedSpeed: { value: Schema.String },
  ToggledTranscript: {},
  ToggledFullscreen: {},
  TypedQuery: { value: Schema.String },
  Pressed: { key: Schema.String },
  OpenedMenu: { menu: Schema.NullOr(Schema.Literals(["captions", "speed"])) },
  OpenedTip: { tip: Schema.NullOr(Schema.String) },
  // From a new `src`.
  Restarted: {}
})
type Message = typeof Message.Type

// hls.js's light build: no alternate audio, in-playlist subtitles or DRM,
// which the player doesn't use. It's loaded only for an HLS stream, so it
// stays out of the page's first bundle.
// The light build ships no types of its own; its API is the full build's.
// `@ts-ignore` rather than `@ts-expect-error`: a project whose settings don't
// report the missing types would fail on an unused expectation.
const loadHls = (): Promise<typeof import("hls.js")> =>
  // @ts-ignore
  import("hls.js/light")

const isHls = (src: string) => /\.m3u8(?:[?#]|$)/i.test(src)

// Media Source Extensions, which hls.js plays through: `ManagedMediaSource`
// is Safari's, on the iPhone too since iOS 17.
const hasMediaSource = () => "MediaSource" in window || "ManagedMediaSource" in window

// The tracks the person can see: the chosen one, by its place among the
// `<track>`s (two can share a language), is `hidden`, so the browser loads it
// and reports its cues without drawing them; the player draws them. -1 is none.
const showCaptions = (video: HTMLVideoElement, chosen: number) =>
  Array.from(video.querySelectorAll("track")).forEach((element, index) => {
    const mode = index === chosen ? "hidden" : "disabled"
    if (element.track.mode !== mode) element.track.mode = mode
  })

// The cue on screen now, with WebVTT's tags taken out; it's drawn as text.
const cueText = (video: HTMLVideoElement) =>
  Array.from(video.textTracks)
    .filter((track) => track.mode === "hidden")
    .flatMap((track) => Array.from(track.activeCues ?? []))
    .map((cue) => ("text" in cue && typeof cue.text === "string" ? cue.text.replace(/<[^>]*>/g, "") : ""))
    .join("\n")

const frameOf = (video: HTMLVideoElement) => video.closest<HTMLElement>("[data-video-player]") ?? video

// How far short of the end a seek stops, in seconds.
const endMargin = 0.05

const PlaybackArgs = {
  src: Schema.String,
  playing: Schema.Boolean,
  // A seek asked for: where to, and a count, so asking for the same place twice is two seeks.
  seekTo: Schema.Number,
  seeks: Schema.Number,
  volume: Schema.Number,
  muted: Schema.Boolean,
  rate: Schema.Number,
  // The caption track shown, by its place in `captions`; -1 for none.
  captions: Schema.Number,
  fullscreen: Schema.Boolean
}

// The playback mount, on the `<video>`. It feeds the source in: an MP4 goes
// straight in `src`, and an HLS stream goes through hls.js, loaded only then.
// hls.js comes first even where the browser plays HLS itself: Chromium's own
// HLS can fail to parse the stream after a few quick seeks. The browser's own
// is the fallback, where there are no Media Source Extensions for hls.js. It puts the player's state on
// the element, and reports the element's events back as messages.
const Playback = Mount.makeStream(
  "fibre/VideoPlayback",
  { args: PlaybackArgs },
  (video: HTMLVideoElement, _initial, changes) => {
    const sources = changes.pipe(
      Stream.map(({ src }) => src),
      Stream.changes,
      Stream.switchMap((src) =>
        Stream.callback<Message>((queue) =>
          Effect.gen(function*() {
            const playsHls = video.canPlayType("application/vnd.apple.mpegurl") !== ""
            if (!isHls(src) || (playsHls && !hasMediaSource())) {
              video.src = src
              return
            }
            const { default: Hls } = yield* Effect.promise(loadHls)
            if (!Hls.isSupported()) {
              if (playsHls) video.src = src
              else Queue.offerUnsafe(queue, Message.Broke({ reason: "This browser can't play HLS streams" }))
              return
            }
            const hls = new Hls()
            yield* Effect.addFinalizer(() => Effect.sync(() => hls.destroy()))
            hls.on(Hls.Events.ERROR, (_event, data) => {
              if (data.fatal) Queue.offerUnsafe(queue, Message.Broke({ reason: `${data.type}: ${data.details}` }))
            })
            hls.loadSource(src)
            hls.attachMedia(video)
          })
        )
      )
    )
    const events = Stream.callback<Message>((queue) =>
      Effect.gen(function*() {
        const send = (message: Message) => {
          Queue.offerUnsafe(queue, message)
        }
        const frame = frameOf(video)
        // What the element was last told, by the changes below. An event that
        // only reports that is an echo, and it can come after the person has
        // asked for something newer that hasn't reached the element yet, such
        // as a second press of k. An echo mustn't undo that.
        let asked: { readonly playing: boolean; readonly volume: number; readonly muted: boolean } | undefined
        const listeners: ReadonlyArray<readonly [EventTarget, string, () => void]> = [
          [video, "loadedmetadata", () => send(Message.Loaded({ duration: Number.isFinite(video.duration) ? video.duration : 0 }))],
          [video, "durationchange", () => send(Message.Loaded({ duration: Number.isFinite(video.duration) ? video.duration : 0 }))],
          [video, "timeupdate", () => send(Message.Ticked({ time: video.currentTime }))],
          [video, "play", () => send(Message.Played({ echo: asked?.playing === true }))],
          [video, "pause", () => send(Message.Paused({ echo: asked?.playing === false }))],
          [video, "waiting", () => send(Message.Buffering({ waiting: true }))],
          [video, "playing", () => send(Message.Buffering({ waiting: false }))],
          [video, "canplay", () => send(Message.Buffering({ waiting: false }))],
          [video, "seeking", () => send(Message.SeekStarted())],
          [video, "ended", () => send(Message.Finished())],
          [video, "error", () => send(Message.Broke({ reason: video.error?.message || `Media error ${video.error?.code ?? ""}`.trim() }))],
          [video, "volumechange", () => {
            if (asked?.volume === video.volume && asked.muted === video.muted) return
            send(Message.VolumeChanged({ volume: video.volume, muted: video.muted }))
          }],
          [video.textTracks, "change", () => send(Message.Cue({ text: cueText(video) }))],
          [document, "fullscreenchange", () => send(Message.FullscreenChanged({ on: document.fullscreenElement === frame }))]
        ]
        // Cues are reported by each track, including tracks added later.
        const onCue = () => send(Message.Cue({ text: cueText(video) }))
        const watchTrack = (track: TextTrack) => track.addEventListener("cuechange", onCue)
        const onTrack = (event: TrackEvent) => {
          if (event.track instanceof TextTrack) watchTrack(event.track)
        }
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            listeners.forEach(([target, name, listen]) => target.addEventListener(name, listen))
            Array.from(video.textTracks).forEach(watchTrack)
            video.textTracks.addEventListener("addtrack", onTrack)
          }),
          () =>
            Effect.sync(() => {
              listeners.forEach(([target, name, listen]) => target.removeEventListener(name, listen))
              Array.from(video.textTracks).forEach((track) => track.removeEventListener("cuechange", onCue))
              video.textTracks.removeEventListener("addtrack", onTrack)
            })
        )
        // A count of 0 is no seek yet.
        let seeks = 0
        yield* Stream.runForEach(changes, (next) =>
          Effect.sync(() => {
            if (video.volume !== next.volume) video.volume = next.volume
            if (video.muted !== next.muted) video.muted = next.muted
            if (video.playbackRate !== next.rate) video.playbackRate = next.rate
            if (next.seeks !== seeks) {
              seeks = next.seeks
              // A seek to the very end of a stream can break it (Chromium's own
              // HLS reports a parse error), so it stops just short of the end.
              const end = Number.isFinite(video.duration) && video.duration > 0 ? video.duration - endMargin : Number.POSITIVE_INFINITY
              video.currentTime = Math.min(next.seekTo, end)
            }
            showCaptions(video, next.captions)
            if (next.playing && video.paused) {
              // Refused, such as by a browser's autoplay rules: the player shows it paused.
              video.play().catch(() => {
                if (video.paused) send(Message.Paused({ echo: asked?.playing === false }))
              })
            }
            if (!next.playing && !video.paused) video.pause()
            const full = document.fullscreenElement === frame
            if (next.fullscreen && !full) {
              if (typeof frame.requestFullscreen === "function") frame.requestFullscreen().catch(() => send(Message.FullscreenChanged({ on: false })))
              else send(Message.FullscreenChanged({ on: false }))
            }
            if (!next.fullscreen && full) document.exitFullscreen().catch(() => undefined)
            asked = { playing: next.playing, volume: next.volume, muted: next.muted }
          })
        ).pipe(Effect.forkScoped)
      })
    )
    return Stream.merge(events, sources)
  }
)

// Keeps the current transcript line in view in its scrolling box, without
// scrolling the page: only the box moves.
const FollowLine = Mount.make(
  "fibre/VideoTranscriptLine",
  { args: { current: Schema.Number } },
  (list: HTMLElement, _initial, changes) =>
    Stream.runForEach(changes, ({ current }) =>
      Effect.sync(() => {
        const line = list.querySelector<HTMLElement>(`[data-line="${current}"]`)
        const box = list.closest<HTMLElement>("[data-video-transcript]")
        if (line === null || box === null) return
        const top = line.offsetTop - list.offsetTop
        if (top < box.scrollTop) box.scrollTop = top
        else if (top + line.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top + line.offsetHeight - box.clientHeight
      })
    ).pipe(Effect.as(Component.noop))
)

const Model = Schema.Struct({
  status: Schema.Literals(["loading", "ready", "failed"]),
  duration: Schema.Number,
  time: Schema.Number,
  // What the person asked for: the element follows it.
  playing: Schema.Boolean,
  waiting: Schema.Boolean,
  volume: Schema.Number,
  muted: Schema.Boolean,
  rate: Schema.Number,
  // The caption track shown, by its place in `captions`, not its language,
  // which two tracks can share; -1 for none.
  captions: Schema.Number,
  // The track C turns back on.
  lastCaptions: Schema.Number,
  cue: Schema.String,
  showTranscript: Schema.Boolean,
  query: Schema.String,
  fullscreen: Schema.Boolean,
  seekTo: Schema.Number,
  seeks: Schema.Number,
  // Where playing last reported from, while it plays on from there. A seek clears it.
  from: Schema.NullOr(Schema.Number),
  played: Schema.Array(Span),
  // The seconds played when `Progress` was last emitted.
  reported: Schema.Number,
  said: Schema.String,
  menu: Schema.NullOr(Schema.Literals(["captions", "speed"])),
  tip: Schema.NullOr(Schema.String)
})
type Model = typeof Model.Type

/**
 * What the player tells its parent. `Progress` says how much has been
 * watched, every `reportEvery` seconds of new viewing and when it pauses;
 * `Ended` when the video plays to its end; `Failed` when it can't be played.
 */
export const VideoPlayerEvents = UiSchema.TaggedEnum({
  /**
   * `watched` is the share of the video, 0 to 1, played at least once:
   * seconds actually played, so skipping ahead doesn't count. `duration` is
   * in seconds.
   */
  Progress: { watched: Schema.Number, duration: Schema.Number },
  /** The video played to its end. */
  Ended: {},
  /** The video couldn't be loaded or played, such as a bad URL or a format the browser can't play. `reason` is for logs. */
  Failed: { reason: Schema.String }
})

/** One of the events the player emits. See `VideoPlayerEvents`. */
export type VideoPlayerEvent = typeof VideoPlayerEvents.Type

// Adds a stretch played to the ones before, joining those that touch.
const addSpan = (spans: ReadonlyArray<Span>, span: Span): ReadonlyArray<Span> =>
  [...spans, span]
    .toSorted((a, b) => a.from - b.from)
    .reduce<ReadonlyArray<Span>>((joined, next) => {
      const last = joined.at(-1)
      return last !== undefined && next.from <= last.to
        ? [...joined.slice(0, -1), { from: last.from, to: Math.max(last.to, next.to) }]
        : [...joined, next]
    }, [])

const secondsPlayed = (spans: ReadonlyArray<Span>) => spans.reduce((total, span) => total + span.to - span.from, 0)

// Two timeupdates further apart than this are a jump, not playing: browsers
// send one every quarter second or so, slower in a background tab.
const longestStep = 3

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high)

const progressOf = (model: Model) =>
  VideoPlayerEvents.Progress({
    watched: model.duration > 0 ? Math.min(1, secondsPlayed(model.played) / model.duration) : 0,
    duration: model.duration
  })

// Emits `Progress` once `every` more seconds have been played, or whenever
// any have when `now` is set, such as on a pause.
const report = <S extends { readonly emit: (event: VideoPlayerEvent) => S }>(
  step: (model: Model) => S,
  model: Model,
  options: { readonly every: number; readonly now: boolean }
): S => {
  const played = secondsPlayed(model.played)
  const due = options.now ? played > model.reported : played - model.reported >= options.every
  return due ? step({ ...model, reported: played }).emit(progressOf({ ...model, reported: played })) : step(model)
}

const fresh = (props: { readonly captions?: ReadonlyArray<typeof Caption.Type> | undefined; readonly transcript?: ReadonlyArray<typeof Line.Type> | undefined }): Model => ({
  status: "loading",
  duration: 0,
  time: 0,
  playing: false,
  waiting: false,
  volume: 1,
  muted: false,
  rate: 1,
  captions: -1,
  lastCaptions: 0,
  cue: "",
  showTranscript: (props.transcript?.length ?? 0) > 0,
  query: "",
  fullscreen: false,
  seekTo: 0,
  seeks: 0,
  from: null,
  played: [],
  reported: 0,
  said: "",
  menu: null,
  tip: null
})

// A seek: the element goes there, and what's played next counts from there.
const seek = (model: Model, time: number): Model => {
  const to = clamp(time, 0, model.duration > 0 ? model.duration : Math.max(0, time))
  return { ...model, time: to, seekTo: to, seeks: model.seeks + 1, from: null }
}

/** A time as a clock shows it, such as "1:24" or "1:02:05", with the locale's digits. */
const clock = (seconds: number, locale: string | undefined) => {
  const whole = Math.max(0, Math.floor(seconds))
  const plain = new Intl.NumberFormat(locale, { useGrouping: false })
  const two = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false })
  const hours = Math.floor(whole / 3600)
  const minutes = Math.floor((whole % 3600) / 60)
  return hours > 0
    ? `${plain.format(hours)}:${two.format(minutes)}:${two.format(whole % 60)}`
    : `${plain.format(minutes)}:${two.format(whole % 60)}`
}

/** A time in words, such as "1 minute 24 seconds", in the locale's language. */
const inWords = (seconds: number, locale: string | undefined) => {
  const whole = Math.max(0, Math.floor(seconds))
  const parts = [
    { unit: "hour", count: Math.floor(whole / 3600) },
    { unit: "minute", count: Math.floor((whole % 3600) / 60) },
    { unit: "second", count: whole % 60 }
  ].filter((part) => part.count > 0)
  const shown = parts.length === 0 ? [{ unit: "second", count: 0 }] : parts
  return new Intl.ListFormat(locale, { type: "unit", style: "narrow" }).format(
    shown.map((part) => new Intl.NumberFormat(locale, { style: "unit", unit: part.unit, unitDisplay: "long" }).format(part.count))
  )
}

const ghost = buttonVariants({ variant: "ghost", size: "icon-sm" })

// The player's letter keys, which work from any of its controls.
const letters = ["k", "j", "l", "m", "c", "f"]

// The player's keys, from the frame or one of its buttons. On a button,
// Space is left to press the button.
const keyMessage = (options: { readonly key: string; readonly ctrl: boolean; readonly meta: boolean; readonly alt: boolean; readonly space: boolean }) => {
  if (options.ctrl || options.meta || options.alt) return undefined
  const key = options.key.length === 1 ? options.key.toLowerCase() : options.key
  const keys = ["k", "ArrowLeft", "ArrowRight", "j", "l", "ArrowUp", "ArrowDown", "m", "c", "f", ...(options.space ? [" "] : [])]
  return keys.includes(key) ? Message.Pressed({ key }) : undefined
}

// The player's letter keys from its sliders and menu buttons. Their keydown
// handlers are the kit's, and an event goes only to the innermost element
// with a handler, so the frame's never sees a key pressed on them. This
// listens on the frame itself, and takes the letters alone: the sliders keep
// their arrows, Home, End and Page keys, and the menu buttons theirs.
const KitKeys = Mount.makeStream(
  "fibre/VideoKitKeys",
  {},
  (frame: HTMLElement) =>
    Stream.callback<Message>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const onKey = (event: KeyboardEvent) => {
            const target = event.target
            if (!(target instanceof Element) || !target.matches("input[type=range], [data-menu-trigger]") || event.isComposing) return
            const message = keyMessage({ key: event.key, ctrl: event.ctrlKey, meta: event.metaKey, alt: event.altKey, space: false })
            if (message === undefined || !letters.includes(message.key)) return
            event.preventDefault()
            Queue.offerUnsafe(queue, message)
          }
          frame.addEventListener("keydown", onKey)
          return onKey
        }),
        (onKey) => Effect.sync(() => frame.removeEventListener("keydown", onKey))
      ).pipe(Effect.asVoid)
    )
)

/**
 * A video player with Fibre's own controls: play and pause, a seek slider
 * with the time, volume and mute, a captions menu, playback speed, a
 * transcript beside the video that follows it and seeks, and full screen.
 *
 * It plays an MP4, or an HLS stream (an `.m3u8` URL): where the browser
 * can't play HLS itself, it loads hls.js, only then. It never plays on its
 * own. It tells the parent how much has been watched with `Progress`, so a
 * lesson can count as done, and emits `Ended` and `Failed`.
 *
 * Mount it with a `key`:
 * `VideoPlayer(h, { key: "intro", props: { src, title: "Hand hygiene" }, onEmit: { Progress: ..., Ended: ..., Failed: ... } })`.
 */
export const VideoPlayer = Html.component({
  name: "VideoPlayer",
  props: Schema.Struct({
    /** The video's URL: an `.m3u8` HLS stream or an `.mp4` file. Same origin or CORS. */
    src: Schema.String,
    /** An image shown before the video plays. */
    poster: Schema.optionalKey(Schema.String),
    /** The video's title. It names the player for screen readers, so make it unique on the page. */
    title: Schema.String,
    /** Caption tracks, each a WebVTT file with its language ("en", "pt-BR") and the name the captions menu shows ("English", "Português"). */
    captions: Schema.optionalKey(Schema.Array(Caption)),
    /** The transcript, line by line, each with its start and end in seconds. Shown beside the video, below it under 640px wide. */
    transcript: Schema.optionalKey(Schema.Array(Line)),
    /** How many more seconds must be watched before the next `Progress` event. 10 by default. */
    reportEvery: Schema.optionalKey(Schema.Number),
    /** Words, for another language. See `VideoPlayerLabels`. */
    labels: Schema.optionalKey(Labels),
    /** Formats times, the volume and speeds, as a BCP 47 tag such as "pt-BR". The browser's language when left out. */
    locale: Schema.optionalKey(Schema.String),
    class: Schema.optionalKey(Schema.String)
  }),
  model: Model,
  message: Message,
  events: VideoPlayerEvents
}).make({
  init: ($) => fresh($.props),
  // A new video starts over: nothing of the last one has been watched.
  onPropsChange: (props, previous) => (props.src !== previous.src ? Message.Restarted() : undefined),
  update: {
    Restarted: ($) => fresh($.props),
    Loaded: ($, { duration }) => ({ ...$.model, duration, status: $.model.status === "failed" ? "failed" as const : "ready" as const }),
    Ticked: ($, { time }) => {
      const from = $.model.from
      const step = from === null ? 0 : time - from
      const counted = $.model.playing && from !== null && step > 0 && step <= longestStep
      const next: Model = {
        ...$.model,
        time,
        from: $.model.playing ? time : null,
        played: counted ? addSpan($.model.played, { from, to: time }) : $.model.played
      }
      return report((model) => $.set(model), next, { every: $.props.reportEvery ?? 10, now: false })
    },
    // An echo of a request the person has since changed is left out: the
    // newer one is still on its way to the element.
    Played: ($, { echo }) => (echo && !$.model.playing ? $.model : { ...$.model, playing: true, from: $.model.from ?? $.model.time }),
    Paused: ($, { echo }) => echo && $.model.playing ? $.model : report((model) => $.set(model), { ...$.model, playing: false, waiting: false, from: null }, { every: 0, now: true }),
    Buffering: ($, { waiting }) => ({ ...$.model, waiting }),
    SeekStarted: ($) => ({ ...$.model, from: null }),
    Finished: ($) => {
      // The browser pauses just before it ends, which clears `from`. Playing
      // still reached the end if the last time reported closes a played span:
      // nothing has moved since.
      const from = $.model.from ?? ($.model.played.some((span) => span.to === $.model.time) ? $.model.time : null)
      const tail = from !== null && $.model.duration - from > 0 && $.model.duration - from <= longestStep
      const ended: Model = {
        ...$.model,
        playing: false,
        waiting: false,
        from: null,
        time: $.model.duration,
        played: tail ? addSpan($.model.played, { from, to: $.model.duration }) : $.model.played
      }
      // Only an end that was played counts: a seek to the end isn't watching it.
      const played = ended.played.some((span) => $.model.duration - span.to <= 1)
      const step = report((model) => $.set(model), ended, { every: 0, now: true })
      return played ? step.emit(VideoPlayerEvents.Ended()) : step
    },
    Broke: ($, { reason }) =>
      $.model.status === "failed"
        ? $.model
        : $.set({ ...$.model, status: "failed" as const, playing: false, waiting: false }).emit(VideoPlayerEvents.Failed({ reason })),
    VolumeChanged: ($, { muted, volume }) => ({ ...$.model, volume, muted }),
    Cue: ($, { text }) => ({ ...$.model, cue: text }),
    FullscreenChanged: ($, { on }) => ({ ...$.model, fullscreen: on }),
    Toggled: ($) => ($.model.status === "failed" ? $.model : { ...$.model, playing: !$.model.playing, said: "" }),
    SeekedTo: ($, { time }) => ({ ...seek($.model, time), said: "" }),
    SetVolume: ($, { volume }) => ({ ...$.model, volume: clamp(volume, 0, 1), muted: volume <= 0, said: "" }),
    ToggledMute: ($) => ({ ...$.model, muted: !$.model.muted, volume: $.model.muted && $.model.volume === 0 ? 0.5 : $.model.volume, said: "" }),
    PickedCaptions: ($, { value }) => {
      const track = value === "" ? -1 : Number(value)
      return { ...$.model, captions: track, lastCaptions: track === -1 ? $.model.lastCaptions : track, cue: track === -1 ? "" : $.model.cue, menu: null }
    },
    PickedSpeed: ($, { value }) => ({ ...$.model, rate: Number(value) || 1, menu: null }),
    ToggledTranscript: ($) => ({ ...$.model, showTranscript: !$.model.showTranscript }),
    ToggledFullscreen: ($) => ({ ...$.model, fullscreen: !$.model.fullscreen }),
    TypedQuery: ($, { value }) => ({ ...$.model, query: value }),
    OpenedMenu: ($, { menu }) => ({ ...$.model, menu, tip: null }),
    OpenedTip: ($, { tip }) => ({ ...$.model, tip }),
    // A key, with what it did said politely, since focus stays where it was.
    Pressed: ($, { key }) => {
      const model = $.model
      const labels: VideoPlayerLabels = { ...videoPlayerLabels, ...$.props.labels }
      const locale = $.props.locale
      const said = (next: Model, words: string): Model => ({ ...next, said: words })
      const percent = (volume: number) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(volume)
      const seekBy = (step: number) => {
        const next = seek(model, model.time + step)
        return said(next, inWords(next.time, locale))
      }
      const volumeBy = (step: number) => {
        const volume = clamp(Math.round((model.volume + step) * 10) / 10, 0, 1)
        return said({ ...model, volume, muted: volume === 0 }, labels.volumeAt({ percent: percent(volume) }))
      }
      const tracks = $.props.captions ?? []
      switch (key) {
        case " ":
        case "k":
          return model.status === "failed" ? model : said({ ...model, playing: !model.playing }, model.playing ? labels.paused : labels.playing)
        case "ArrowLeft":
          return seekBy(-5)
        case "ArrowRight":
          return seekBy(5)
        case "j":
          return seekBy(-10)
        case "l":
          return seekBy(10)
        case "ArrowUp":
          return volumeBy(0.1)
        case "ArrowDown":
          return volumeBy(-0.1)
        case "m":
          return said({ ...model, muted: !model.muted }, model.muted ? labels.unmuted : labels.muted)
        case "c": {
          if (tracks.length === 0) return model
          // The last track picked, or the first if the tracks have changed since.
          const track = tracks[model.captions] !== undefined ? -1 : model.lastCaptions < tracks.length ? model.lastCaptions : 0
          const name = tracks[track]?.label ?? labels.captionsOff
          return said(
            { ...model, captions: track, lastCaptions: track === -1 ? model.lastCaptions : track, cue: track === -1 ? "" : model.cue },
            labels.captionsAre({ name })
          )
        }
        case "f":
          return { ...model, fullscreen: !model.fullscreen }
        default:
          return model
      }
    }
  },
  view: (h, model) => {
    const props = h.props
    const labels: VideoPlayerLabels = { ...videoPlayerLabels, ...props.labels }
    const locale = props.locale
    const tracks = props.captions ?? []
    // The track shown, if `captions` still has it.
    const shown = tracks[model.captions]
    const lines = props.transcript ?? []
    const failed = model.status === "failed"
    const number = new Intl.NumberFormat(locale)
    const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 })
    const speedName = (rate: number) => (rate === 1 ? labels.normalSpeed : labels.speedName({ speed: number.format(rate) }))
    const audible = model.muted ? 0 : model.volume
    const current = lines.findLastIndex((line) => line.start <= model.time)
    const query = model.query.trim().toLocaleLowerCase()
    const matching = query === "" ? [] : lines.flatMap((line, index) => (line.text.toLocaleLowerCase().includes(query) ? [index] : []))
    const onKey = (space: boolean) => ({ alt, ctrl, key, meta }: { readonly key: string; readonly ctrl: boolean; readonly meta: boolean; readonly alt: boolean }) =>
      keyMessage({ key, ctrl, meta, alt, space })

    // An icon button with a tooltip naming it and its key. Its own keys are
    // the player's, but Space presses it.
    const tool = (options: { readonly tip: string; readonly label: string; readonly icon: IconNode; readonly shortcut: string; readonly onPress: Message; readonly pressed?: boolean | undefined }) =>
      Tooltip(h, {
        key: options.tip,
        props: { open: model.tip === options.tip, sideOffset: 6 },
        onEmit: { RequestedOpen: () => Message.OpenedTip({ tip: options.tip }), RequestedClose: () => Message.OpenedTip({ tip: null }) },
        view: (tooltip) =>
          h.span.class("contents").children(
            tooltip
              .trigger(
                h.button
                  .class(cn(ghost, "aria-pressed:bg-accent"))
                  .attrs({
                    type: "button",
                    "aria-label": options.label,
                    "aria-pressed": options.pressed === undefined ? undefined : `${options.pressed}`,
                    "aria-keyshortcuts": options.shortcut
                  })
                  .on("click", options.onPress)
                  .on("keydown", onKey(false), { preventDefault: true })
              )
              .children(Icon(h, { icon: options.icon })),
            TooltipPositioner(h, tooltip).children(
              TooltipPopup(h, tooltip).children(options.label, TooltipShortcut(h).children(options.shortcut))
            )
          )
      })

    const seekBar = Slider(h, {
      key: "seek",
      props: { value: model.time, min: 0, max: Math.max(model.duration, 1), step: 1, largeStep: 10, disabled: model.duration === 0 || failed },
      onEmit: {
        Moved: ({ value }) => Message.SeekedTo({ time: typeof value === "number" ? value : value[0] ?? 0 }),
        Committed: () => undefined
      },
      view: (slider) =>
        SliderRoot(h, slider, { class: "min-w-0" }).children(
          SliderControl(h, slider).children(
            SliderTrack(h, slider).children(
              SliderIndicator(h, slider),
              SliderThumb(h, slider, {
                input: h.input.attrs({
                  "aria-label": labels.seek,
                  "aria-valuetext": labels.timeInWords({ current: inWords(model.time, locale), duration: inWords(model.duration, locale) })
                })
              })
            )
          )
        )
    })

    const volumeBar = Slider(h, {
      key: "volume",
      props: { value: Math.round(audible * 100), min: 0, max: 100, step: 5, largeStep: 20 },
      onEmit: {
        Moved: ({ value }) => Message.SetVolume({ volume: (typeof value === "number" ? value : value[0] ?? 0) / 100 }),
        Committed: () => undefined
      },
      view: (slider) =>
        SliderRoot(h, slider, { class: "w-20 min-w-16 @max-[28rem]/frame:hidden" }).children(
          SliderControl(h, slider).children(
            SliderTrack(h, slider).children(
              SliderIndicator(h, slider),
              SliderThumb(h, slider, {
                input: h.input.attrs({ "aria-label": labels.volume, "aria-valuetext": percent.format(audible) })
              })
            )
          )
        )
    })

    const captionsMenu = tracks.length === 0 ? "" : Menu(h, {
      key: "captions",
      props: {
        open: model.menu === "captions",
        side: "top",
        align: "end",
        items: [
          { value: "", label: labels.captionsOff, checked: shown === undefined },
          ...tracks.map((track, index) => ({ value: String(index), label: track.label, checked: model.captions === index }))
        ]
      },
      onEmit: {
        RequestedOpen: () => Message.OpenedMenu({ menu: "captions" }),
        RequestedClose: () => Message.OpenedMenu({ menu: null }),
        Picked: ({ value }) => Message.PickedCaptions({ value }),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.span.class("contents").children(
          MenuTrigger(h, menu, { variant: "ghost", size: "icon-sm" })
            .attrs({ "aria-label": labels.captions, "aria-keyshortcuts": "C", "data-captions": shown === undefined ? "off" : "on" })
            .children(Icon(h, { icon: shown === undefined ? CaptionsOff : Captions })),
          MenuPositioner(h, menu).children(
            MenuPopup(h, menu).children(
              MenuRadioGroup(h, menu, { label: labels.captions }).children(
                MenuRadioItem(h, menu, { value: "", closeOnClick: true }).children(labels.captionsOff),
                ...tracks.map((track, index) =>
                  MenuRadioItem(h, menu, { value: String(index), closeOnClick: true }).attr("lang", track.language).children(track.label)
                )
              )
            )
          )
        )
    })

    const speedMenu = Menu(h, {
      key: "speed",
      props: {
        open: model.menu === "speed",
        side: "top",
        align: "end",
        items: speeds.map((rate) => ({ value: String(rate), label: speedName(rate), checked: model.rate === rate }))
      },
      onEmit: {
        RequestedOpen: () => Message.OpenedMenu({ menu: "speed" }),
        RequestedClose: () => Message.OpenedMenu({ menu: null }),
        Picked: ({ value }) => Message.PickedSpeed({ value }),
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined
      },
      view: (menu) =>
        h.span.class("contents").children(
          // The name is the visible speed after a hidden "Playback speed", so it holds what's shown.
          MenuTrigger(h, menu, { variant: "ghost", size: "sm", class: "min-w-10 px-2 tabular-nums" }).children(
            h.span.class("sr-only").children(`${labels.speed} `),
            labels.speedName({ speed: number.format(model.rate) })
          ),
          MenuPositioner(h, menu).children(
            MenuPopup(h, menu).children(
              MenuRadioGroup(h, menu, { label: labels.speed }).children(
                ...speeds.map((rate) => MenuRadioItem(h, menu, { value: String(rate), closeOnClick: true }).children(speedName(rate)))
              )
            )
          )
        )
    })

    const volumeIcon = model.muted || model.volume === 0 ? VolumeX : model.volume < 0.5 ? Volume1 : Volume2

    // The picture and the captions over it stay dark in either theme: a video
    // frame is a photograph, not a theme surface, as a PDF's page stays white.
    const frame = h.div
      .attrs({
        role: "group",
        "aria-label": props.title,
        tabindex: "0",
        "data-video-player": "",
        "data-fullscreen": model.fullscreen ? "" : undefined
      })
      .class(cn(
        // A container, so the volume slider and the captions' size follow the frame's width, in full screen too.
        "group/video @container/frame flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        "data-fullscreen:rounded-none data-fullscreen:border-0"
      ))
      .on("keydown", onKey(true), { preventDefault: true })
      .onMount(KitKeys())
      .children(
        h.p.class("sr-only").attrs({ role: "status" }).children(model.said),
        h.div.class("relative bg-black group-data-fullscreen/video:min-h-0 group-data-fullscreen/video:flex-1").children(
          h.video
            .class("block aspect-video size-full object-contain group-data-fullscreen/video:aspect-auto")
            .attrs({ preload: "metadata", playsinline: "", poster: props.poster, crossorigin: "anonymous" })
            .on("click", Message.Toggled())
            .onMount(Playback({
              src: props.src,
              playing: model.playing,
              seekTo: model.seekTo,
              seeks: model.seeks,
              volume: model.volume,
              muted: model.muted,
              rate: model.rate,
              captions: shown === undefined ? -1 : model.captions,
              fullscreen: model.fullscreen
            }))
            .children(
              // Keyed by place: two tracks can share a language, or even a file.
              ...tracks.map((track, index) =>
                h.track.key(String(index)).attrs({ kind: "subtitles", src: track.src, srclang: track.language, label: track.label })
              )
            ),
          shown === undefined || model.cue === ""
            ? ""
            : h.div
              .class("pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-4")
              .attr("lang", shown.language)
              .children(
                h.p.class(
                  "m-0 max-w-[90%] rounded-sm bg-black/80 px-2 py-0.5 text-center text-sm leading-snug whitespace-pre-line text-white @min-[40rem]/frame:text-base " +
                    "[forced-color-adjust:none]"
                ).children(model.cue)
              ),
          model.waiting && model.playing && !failed
            ? h.span.attr("aria-hidden", "true").class("absolute inset-0 grid place-items-center text-white").children(
              h.span.class(spinnerVariants({ size: "xl" }))
            )
            : "",
          failed
            ? h.p.attrs({ role: "alert" }).class(
              "absolute inset-0 m-0 flex items-center justify-center gap-2 bg-black/85 p-4 text-center text-sm text-white"
            ).children(Icon(h, { icon: CircleAlert }), labels.failed)
            : ""
        ),
        h.div.class("grid gap-1 border-t px-2 pt-1 pb-1.5").children(
          seekBar,
          TooltipProvider(h, {
            props: {},
            view: () =>
              h.div.class("flex flex-wrap items-center gap-1").children(
                tool({
                  tip: "play",
                  label: model.playing ? labels.pause : labels.play,
                  icon: model.playing ? Pause : Play,
                  shortcut: "K",
                  onPress: Message.Toggled()
                }),
                h.span.class("px-1 text-xs whitespace-nowrap text-muted-foreground tabular-nums").attr("aria-hidden", "true").children(
                  labels.time({ current: clock(model.time, locale), duration: clock(model.duration, locale) })
                ),
                h.span.class("ms-auto flex items-center gap-1").children(
                  tool({
                    tip: "mute",
                    label: model.muted ? labels.unmute : labels.mute,
                    icon: volumeIcon,
                    shortcut: "M",
                    onPress: Message.ToggledMute()
                  }),
                  volumeBar,
                  captionsMenu,
                  speedMenu,
                  lines.length === 0 ? "" : tool({
                    tip: "transcript",
                    label: labels.transcript,
                    icon: ScrollText,
                    shortcut: "",
                    onPress: Message.ToggledTranscript(),
                    pressed: model.showTranscript
                  }),
                  tool({
                    tip: "fullscreen",
                    label: model.fullscreen ? labels.exitFullscreen : labels.fullscreen,
                    icon: model.fullscreen ? Minimize : Maximize,
                    shortcut: "F",
                    onPress: Message.ToggledFullscreen()
                  })
                )
              )
          })
        )
      )

    const marked = (text: string) => {
      const at = query === "" ? -1 : text.toLocaleLowerCase().indexOf(query)
      return at < 0
        ? [text]
        : [
          text.slice(0, at),
          // Underlined as well as tinted, so a match never shows by colour alone.
          h.mark.class("rounded-xs bg-warning/40 text-inherit underline decoration-2").children(text.slice(at, at + query.length)),
          text.slice(at + query.length)
        ]
    }

    const transcript = lines.length === 0 || !model.showTranscript ? "" : h.div
      .class("flex min-h-0 min-w-0 flex-col gap-2 rounded-lg border bg-card p-2 @max-[40rem]/player:max-h-72 @min-[40rem]/player:max-h-full")
      .children(
        h.input
          .class(inputVariants({ size: "sm" }))
          .attrs({ type: "search", "aria-label": labels.search, placeholder: labels.search, autocomplete: "off" })
          .value(model.query)
          .on("input", ({ value }) => Message.TypedQuery({ value }))
          .on("keydown", ({ key }) => (key === "Escape" && model.query !== "" ? Message.TypedQuery({ value: "" }) : undefined), { preventDefault: true }),
        h.p.class("m-0 min-h-4 px-1 text-xs text-muted-foreground").attrs({ role: "status" }).children(
          query === "" ? "" : matching.length === 0 ? labels.noMatches : labels.matches({ count: matching.length })
        ),
        ScrollArea(h, {
          key: "transcript",
          view: (scrollArea) =>
            ScrollAreaRoot(h, scrollArea, { class: "min-h-0 flex-1" }).children(
              ScrollAreaViewport(h, scrollArea, { fade: "y", label: labels.transcriptOf({ title: props.title }), class: "max-h-[inherit]" })
                .attr("data-video-transcript", "")
                .children(
                  ScrollAreaContent(h, scrollArea).children(
                    h.ol.class("m-0 grid list-none gap-px p-0").attr("role", "list").onMount(FollowLine({ current })).children(
                      ...lines.map((line, index) =>
                        h.li.key(String(index)).children(
                          h.button
                            .class(cn(
                              "relative flex w-full gap-2 rounded-md py-1 ps-3 pe-2 text-start text-[13px] leading-snug hover:bg-accent",
                              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                              "transition-colors duration-(--duration-fast) motion-reduce:transition-none",
                              // The current line has a bar at its start and heavier text, not only a tint.
                              "before:absolute before:inset-y-1 before:start-0.5 before:w-0.5 before:rounded-full",
                              index === current ? "bg-brand-wash font-medium text-foreground before:bg-brand" : "text-muted-foreground",
                              matching.includes(index) && index !== current ? "text-foreground" : ""
                            ))
                            .attrs({ type: "button", "data-line": String(index), "aria-current": index === current ? "true" : undefined })
                            .on("click", Message.SeekedTo({ time: line.start }))
                            .children(
                              h.span.class("shrink-0 tabular-nums text-muted-foreground").children(clock(line.start, locale)),
                              h.span.children(...marked(line.text))
                            )
                        )
                      )
                    )
                  )
                ),
              ScrollAreaScrollbar(h, scrollArea)
            )
        })
      )

    // The player's own width, not the screen's, puts the transcript beside the
    // video or under it, so a player in a narrow column isn't squeezed.
    return h.div.class(cn("@container/player w-full", props.class)).children(
      h.div
        .class(cn("grid w-full gap-3", transcript === "" ? "" : "@min-[40rem]/player:grid-cols-[minmax(0,1fr)_minmax(12rem,18rem)]"))
        .children(frame, transcript)
    )
  }
})

/**
 * The player's mounts and messages, for tests. Mounts don't run on
 * `TestHost`, so a test answers them as the video element would:
 * `p.mounted(VideoPlayerParts.Playback, VideoPlayerParts.Message.Loaded({ duration: 8 }))`.
 */
export const VideoPlayerParts = { Message, Playback, FollowLine, KitKeys }
