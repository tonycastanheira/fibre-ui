// The video player without a browser: mounts don't run on TestHost, so each
// test answers the playback mount as the video element would. Real playback,
// hls.js and fullscreen are checked in Chromium (e2e/video-player.e2e.ts).
import { Effect } from "effect"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describe, expect, test } from "vitest"
import { VideoPlayer, VideoPlayerEvents, VideoPlayerParts } from "../ui/video-player.ts"

const { Message, Playback } = VideoPlayerParts

const captions = [
  { src: "/hand-hygiene.en.vtt", language: "en", label: "English" },
  { src: "/hand-hygiene.pt-BR.vtt", language: "pt-BR", label: "Português" }
]
const transcript = [
  { start: 0, end: 2, text: "Clean your hands before you touch a patient." },
  { start: 2, end: 4, text: "Clean them again before a clean or aseptic task." },
  { start: 4, end: 6, text: "And after any risk of contact with body fluids." },
  { start: 6, end: 8, text: "Last, clean them when you leave the bedside." }
]

type Props = typeof VideoPlayer.props.Type
const mount = (props: Partial<Props>) =>
  HtmlPlay.make(VideoPlayer, { src: "/hand-hygiene.mp4", title: "Hand hygiene", captions, transcript, ...props })
type P = Effect.Success<ReturnType<typeof mount>>

const run = (steps: (p: P) => Effect.Effect<void, unknown>, props: Partial<Props> = {}) =>
  Effect.runPromise(
    mount(props).pipe(
      Effect.flatMap(steps),
      Effect.scoped,
      Effect.provide(TestHost.layer())
    ) as Effect.Effect<void>
  )

const player = HtmlLocator.role("group", { name: "Hand hygiene" })
const button = (name: string) => HtmlLocator.role("button", { name })
const seekBar = HtmlLocator.role("slider", { name: "Seek" })
const volumeBar = HtmlLocator.role("slider", { name: "Volume" })
// What a key did, said politely.
const said = Locator.and(Locator.tag("p"), Locator.attr("role", "status"), Locator.className("sr-only"))
// The time beside the controls.
const clockShows = (text: string) => Locator.and(Locator.tag("span"), Locator.text(text))

const loaded = (p: Pick<P, "mounted">, duration = 8) => p.mounted(Playback, Message.Loaded({ duration }))

// Plays from `from` to `to` as the element reports it: a timeupdate every quarter second.
const ticks = (p: Pick<P, "mounted">, from: number, to: number) =>
  Effect.forEach(
    Array.from({ length: Math.round((to - from) / 0.25) }, (_, index) => from + (index + 1) * 0.25),
    (time) => p.mounted(Playback, Message.Ticked({ time })),
    { discard: true }
  )

const args = {
  src: "/hand-hygiene.mp4",
  playing: false,
  seekTo: 0,
  seeks: 0,
  volume: 1,
  muted: false,
  rate: 1,
  captions: -1,
  fullscreen: false
}

describe("VideoPlayer", () => {
  test("names the player and its controls, and never plays on its own", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* p.expect(player).toHaveAttribute("tabindex", "0")
        yield* p.expect(button("Play")).toHaveCount(1)
        yield* p.expect(button("Mute")).toHaveCount(1)
        yield* p.expect(button("Captions")).toHaveCount(1)
        yield* p.expect(button("Playback speed 1×")).toHaveCount(1)
        yield* p.expect(button("Transcript")).toHaveAttribute("aria-pressed", "true")
        yield* p.expect(button("Full screen")).toHaveCount(1)
        yield* p.expect(Locator.tag("video")).toHaveCount(1)
        yield* p.expect(Locator.tag("video")).toHaveAttribute("autoplay", false)
        yield* p.expect(Locator.tag("video")).toHaveAttribute("controls", false)
        yield* p.expect(Locator.tag("track")).toHaveCount(2)
        yield* p.expectMount(Playback(args))
      })
    ))

  test("plays an MP4: Play asks the element to play, and the time follows it", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* loaded(p, 370)
        yield* p.expect(clockShows("0:00 / 6:10")).toHaveCount(1)
        yield* p.click(button("Play"))
        yield* p.expectMount(Playback({ ...args, playing: true }))
        yield* p.mounted(Playback, Message.Played({}))
        yield* p.expect(button("Pause")).toHaveCount(1)
        yield* p.mounted(Playback, Message.Ticked({ time: 84.2 }))
        yield* p.expect(clockShows("1:24 / 6:10")).toHaveCount(1)
        yield* p.expect(seekBar).toHaveAttribute("aria-valuetext", "1 minute 24 seconds of 6 minutes 10 seconds")
        yield* p.click(button("Pause"))
        yield* p.expectMount(Playback({ ...args, playing: false }))
      })
    ))

  test("an echo of what the element was told never undoes a newer request", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* loaded(p, 60)
        // k, then k again before the element has said it plays: its late
        // play event is only the first k's echo, and the player stays paused.
        yield* p.keydown(player, "k")
        yield* p.keydown(player, "k")
        yield* p.mounted(Playback, Message.Played({ echo: true }))
        yield* p.expect(button("Play")).toHaveCount(1)
        yield* p.expectMount(Playback(args))
        // The same for a pause that comes after the person asked to play.
        yield* p.keydown(player, "k")
        yield* p.mounted(Playback, Message.Paused({ echo: true }))
        yield* p.expect(button("Pause")).toHaveCount(1)
        // A pause the element wasn't asked for, such as a refused play, still shows.
        yield* p.mounted(Playback, Message.Paused({ echo: false }))
        yield* p.expect(button("Play")).toHaveCount(1)
      })
    ))

  test("each key works from the player", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* loaded(p, 60)
        yield* p.keydown(player, " ")
        yield* p.expect(button("Pause")).toHaveCount(1)
        yield* p.expect(said).toHaveText("Playing")
        yield* p.keydown(player, "k")
        yield* p.expect(button("Play")).toHaveCount(1)
        yield* p.expect(said).toHaveText("Paused")
        yield* p.keydown(player, "ArrowRight")
        yield* p.expect(clockShows("0:05 / 1:00")).toHaveCount(1)
        yield* p.expect(said).toHaveText("5 seconds")
        yield* p.keydown(player, "l")
        yield* p.expect(clockShows("0:15 / 1:00")).toHaveCount(1)
        yield* p.keydown(player, "ArrowLeft")
        yield* p.expect(clockShows("0:10 / 1:00")).toHaveCount(1)
        yield* p.keydown(player, "j")
        yield* p.expect(clockShows("0:00 / 1:00")).toHaveCount(1)
        // A seek stops at either end.
        yield* p.keydown(player, "j")
        yield* p.expect(clockShows("0:00 / 1:00")).toHaveCount(1)
        yield* p.keydown(player, "ArrowDown")
        yield* p.expect(volumeBar).toHaveAttribute("aria-valuetext", "90%")
        yield* p.expect(said).toHaveText("Volume 90%")
        yield* p.keydown(player, "ArrowUp")
        yield* p.expect(volumeBar).toHaveAttribute("aria-valuetext", "100%")
        yield* p.keydown(player, "m")
        yield* p.expect(button("Unmute")).toHaveCount(1)
        yield* p.expect(said).toHaveText("Sound off")
        yield* p.keydown(player, "M")
        yield* p.expect(button("Mute")).toHaveCount(1)
        yield* p.keydown(player, "c")
        yield* p.expect(button("Captions")).toHaveAttribute("data-captions", "on")
        yield* p.expect(said).toHaveText("Captions: English")
        yield* p.keydown(player, "c")
        yield* p.expect(button("Captions")).toHaveAttribute("data-captions", "off")
        yield* p.expect(said).toHaveText("Captions: Off")
        yield* p.keydown(player, "f")
        yield* p.expect(button("Exit full screen")).toHaveCount(1)
        yield* p.expectMount(Playback({ ...args, seekTo: 0, seeks: 5, fullscreen: true }))
        // Left to the browser with a modifier, such as Ctrl+F.
        yield* p.keydown(player, "f", { ctrl: true })
        yield* p.expectIgnored()
      })
    ))

  test("on a button, the keys still work, but Space presses the button", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* loaded(p)
        yield* p.keydown(button("Mute"), " ")
        yield* p.expectIgnored()
        yield* p.keydown(button("Mute"), "k")
        yield* p.expect(button("Pause")).toHaveCount(1)
      })
    ))

  test("watched counts seconds played, not the furthest point: seeking adds nothing", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* loaded(p, 100)
        yield* p.click(button("Play"))
        yield* p.mounted(Playback, Message.Played({}))
        yield* ticks(p, 0, 4)
        // Skip ahead with the key, then with the slider: the jumps aren't watching.
        yield* p.keydown(player, "l")
        yield* p.mounted(Playback, Message.SeekStarted())
        yield* p.mounted(Playback, Message.Ticked({ time: 14 }))
        yield* ticks(p, 14, 16)
        yield* p.type(seekBar, "90")
        yield* p.mounted(Playback, Message.Ticked({ time: 90 }))
        yield* ticks(p, 90, 92)
        yield* p.mounted(Playback, Message.Paused({}))
        expect(p.root.emitted).toEqual([VideoPlayerEvents.Progress({ watched: 0.08, duration: 100 })])
        // Watching the same seconds again adds nothing either.
        yield* p.type(seekBar, "0")
        yield* p.mounted(Playback, Message.Played({}))
        yield* ticks(p, 0, 4)
        yield* p.mounted(Playback, Message.Paused({}))
        expect(p.root.emitted).toHaveLength(1)
      })
    ))

  test("reports Progress every reportEvery seconds watched, and Ended with the last of it", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* loaded(p, 8)
        yield* p.click(button("Play"))
        yield* p.mounted(Playback, Message.Played({}))
        yield* ticks(p, 0, 3.5)
        expect(p.root.emitted).toEqual([VideoPlayerEvents.Progress({ watched: 0.375, duration: 8 })])
        yield* ticks(p, 3.5, 7.75)
        yield* p.mounted(Playback, Message.Finished())
        expect(p.root.emitted.map((event) => event._tag)).toEqual(["Progress", "Progress", "Progress", "Ended"])
        expect(p.root.emitted.at(-2)).toEqual(VideoPlayerEvents.Progress({ watched: 1, duration: 8 }))
        yield* p.expect(button("Play")).toHaveCount(1)
      }), { reportEvery: 3 }))

  test("playing to the end counts the last stretch, though the browser pauses before it ends", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* loaded(p, 8)
        yield* p.click(button("Play"))
        yield* p.mounted(Playback, Message.Played({}))
        // The last timeupdate can come a little before the end, as with hls.js.
        yield* ticks(p, 0, 7.75)
        yield* p.mounted(Playback, Message.Paused({}))
        yield* p.mounted(Playback, Message.Finished())
        expect(p.root.emitted.at(-1)).toEqual(VideoPlayerEvents.Ended())
        expect(p.root.emitted.at(-2)).toEqual(VideoPlayerEvents.Progress({ watched: 1, duration: 8 }))
      })
    ))

  test("a pause, then a seek to the end, isn't playing to the end", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* loaded(p, 8)
        yield* p.click(button("Play"))
        yield* p.mounted(Playback, Message.Played({}))
        yield* ticks(p, 0, 6)
        yield* p.mounted(Playback, Message.Paused({}))
        yield* p.mounted(Playback, Message.SeekStarted())
        yield* p.mounted(Playback, Message.Ticked({ time: 8 }))
        yield* p.mounted(Playback, Message.Finished())
        expect(p.root.emitted.map((event) => event._tag)).not.toContain("Ended")
      })
    ))

  test("a seek to the end isn't playing to the end: no Ended", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* loaded(p, 8)
        yield* p.keydown(player, "l")
        yield* p.mounted(Playback, Message.SeekStarted())
        yield* p.mounted(Playback, Message.Ticked({ time: 8 }))
        yield* p.mounted(Playback, Message.Finished())
        expect(p.root.emitted).toEqual([])
      })
    ))

  test("the transcript follows the video, seeks from a line, and finds words", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* loaded(p)
        const line = (text: string) => HtmlLocator.role("button", { name: new RegExp(text) })
        yield* p.expect(line("before you touch")).toHaveAttribute("aria-current", "true")
        yield* p.mounted(Playback, Message.Ticked({ time: 4.5 }))
        yield* p.expect(line("body fluids")).toHaveAttribute("aria-current", "true")
        yield* p.expect(line("before you touch")).toHaveAttribute("aria-current", false)
        yield* p.expectMount(Locator.tag("ol"), VideoPlayerParts.FollowLine({ current: 2 }))
        yield* p.click(line("leave the bedside"))
        yield* p.expect(clockShows("0:06 / 0:08")).toHaveCount(1)
        yield* p.expect(line("leave the bedside")).toHaveAttribute("aria-current", "true")
        const search = HtmlLocator.role("searchbox", { name: "Search the transcript" })
        yield* p.type(search, "clean")
        yield* p.expect(Locator.tag("mark")).toHaveCount(3)
        yield* p.expect(Locator.and(Locator.attr("role", "status"), Locator.text("3 matches"))).toHaveCount(1)
        yield* p.type(search, "nothing like it")
        yield* p.expect(Locator.and(Locator.attr("role", "status"), Locator.text("No matches"))).toHaveCount(1)
        yield* p.keydown(search, "Escape")
        yield* p.expect(Locator.tag("mark")).toHaveCount(0)
        yield* p.click(button("Transcript"))
        yield* p.expect(search).toHaveCount(0)
      })
    ))

  test("captions switch from the menu, and the cue is drawn over the video", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* loaded(p)
        yield* p.click(button("Captions"))
        yield* p.expect(HtmlLocator.role("menuitemradio", { name: "Off" })).toHaveAttribute("aria-checked", "true")
        yield* p.click(HtmlLocator.role("menuitemradio", { name: "Português" }))
        yield* p.expectMount(Playback({ ...args, captions: 1 }))
        yield* p.mounted(Playback, Message.Cue({ text: "Higienize as mãos antes de tocar no paciente." }))
        yield* p.expect(Locator.inside(Locator.attr("lang", "pt-BR"), Locator.tag("p"))).toHaveText("Higienize as mãos antes de tocar no paciente.")
        yield* p.click(button("Captions"))
        yield* p.click(HtmlLocator.role("menuitemradio", { name: "Off" }))
        yield* p.expect(Locator.text("Higienize as mãos antes de tocar no paciente.")).toHaveCount(0)
        // The speed menu, with normal speed named.
        yield* p.click(button("Playback speed 1×"))
        yield* p.expect(HtmlLocator.role("menuitemradio", { name: "Normal" })).toHaveAttribute("aria-checked", "true")
        yield* p.click(HtmlLocator.role("menuitemradio", { name: "1.5×" }))
        yield* p.expectMount(Playback({ ...args, rate: 1.5 }))
        yield* p.expect(button("Playback speed 1.5×")).toHaveCount(1)
      })
    ))

  test("two caption tracks in one language are told apart by their place", () =>
    run(
      (p) =>
        Effect.gen(function*() {
          yield* loaded(p)
          yield* p.expect(Locator.tag("track")).toHaveCount(2)
          yield* p.click(button("Captions"))
          yield* p.click(HtmlLocator.role("menuitemradio", { name: "English, described" }))
          yield* p.expectMount(Playback({ ...args, captions: 1 }))
          yield* p.click(button("Captions"))
          yield* p.expect(HtmlLocator.role("menuitemradio", { name: "English, described" })).toHaveAttribute("aria-checked", "true")
          yield* p.expect(HtmlLocator.role("menuitemradio", { name: "Off" })).toHaveAttribute("aria-checked", "false")
          yield* p.click(HtmlLocator.role("menuitemradio", { name: "Off" }))
          // C turns back on the track last picked, not the first in its language.
          yield* p.keydown(player, "c")
          yield* p.expect(said).toHaveText("Captions: English, described")
          yield* p.expectMount(Playback({ ...args, captions: 1 }))
        }),
      {
        captions: [
          { src: "/hand-hygiene.en.vtt", language: "en", label: "English" },
          { src: "/hand-hygiene.en-sdh.vtt", language: "en", label: "English, described" }
        ]
      }
    ))

  test("a video that can't be played says so in the player and emits Failed", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* p.mounted(Playback, Message.Broke({ reason: "MEDIA_ERR_SRC_NOT_SUPPORTED" }))
        yield* p.expect(HtmlLocator.role("alert")).toHaveText("The video couldn't be played.")
        // An error the element reports again isn't a second failure.
        yield* p.mounted(Playback, Message.Broke({ reason: "networkError: manifestLoadError" }))
        expect(p.root.emitted).toEqual([VideoPlayerEvents.Failed({ reason: "MEDIA_ERR_SRC_NOT_SUPPORTED" })])
        yield* p.keydown(player, "k")
        yield* p.expect(button("Play")).toHaveCount(1)
      }), { src: "/missing.m3u8" }))

  test("a new src starts over", () =>
    Effect.runPromise(
      Effect.gen(function*() {
        const p = yield* HtmlPlay.make(VideoPlayer, { src: "/one.mp4", title: "Hand hygiene" })
        yield* p.mounted(Playback, Message.Loaded({ duration: 8 }))
        yield* p.mounted(Playback, Message.Ticked({ time: 4 }))
        p.root.setProps({ src: "/two.mp4", title: "Hand hygiene" })
        yield* p.expect(Locator.and(Locator.tag("span"), Locator.text("0:00 / 0:00"))).toHaveCount(1)
      }).pipe(Effect.scoped, Effect.provide(TestHost.layer())) as Effect.Effect<void>
    ))

  test("in Portuguese: every word from labels, and times in the locale's words", () =>
    run((p) =>
      Effect.gen(function*() {
        yield* loaded(p, 370)
        yield* p.mounted(Playback, Message.Ticked({ time: 84 }))
        yield* p.expect(HtmlLocator.role("button", { name: "Reproduzir" })).toHaveCount(1)
        yield* p.expect(HtmlLocator.role("slider", { name: "Avançar ou voltar" })).toHaveAttribute(
          "aria-valuetext",
          "1 minuto 24 segundos de 6 minutos 10 segundos"
        )
        yield* p.expect(HtmlLocator.role("button", { name: "Velocidade 1×" })).toHaveCount(1)
      }), {
      locale: "pt-BR",
      labels: { play: "Reproduzir", seek: "Avançar ou voltar", speed: "Velocidade", timeInWords: ({ current, duration }) => `${current} de ${duration}` }
    }))
})
