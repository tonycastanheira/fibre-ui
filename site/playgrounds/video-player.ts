import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { VideoPlayer, type VideoPlayerLabels } from "#ui/video-player"
import english from "../assets/hand-hygiene.en.vtt?url&no-inline"
import poster from "../assets/hand-hygiene-poster.webp?url&no-inline"
import portuguese from "../assets/hand-hygiene.pt-BR.vtt?url&no-inline"
import video from "../assets/hand-hygiene.mp4?url&no-inline"
import { playground } from "../playground.ts"

// An HLS playlist names its segments by relative path, so it's served as it
// is from the site's own folder rather than through the bundler.
const sources = {
  "MP4 file": video,
  "HLS stream": "../media/hand-hygiene/index.m3u8",
  "A broken link": "../media/hand-hygiene/missing.m3u8"
} as const
type SourceName = keyof typeof sources
const sourceNames = Object.keys(sources) as ReadonlyArray<SourceName>
const sourceCode: Record<SourceName, string> = {
  "MP4 file": "\"/videos/hand-hygiene.mp4\"",
  "HLS stream": "\"https://stream.example.com/hand-hygiene.m3u8\"",
  "A broken link": "\"https://stream.example.com/missing.m3u8\""
}
const languages = ["English", "Português"] as const
const intervals = ["2", "5", "10"] as const

const transcripts = {
  English: [
    { start: 0, end: 2, text: "Clean your hands before you touch a patient." },
    { start: 2, end: 4, text: "Clean them again before a clean or aseptic task." },
    { start: 4, end: 6, text: "And after any risk of contact with body fluids." },
    { start: 6, end: 8, text: "Last, clean them when you leave the patient's bedside." }
  ],
  Português: [
    { start: 0, end: 2, text: "Higienize as mãos antes de tocar no paciente." },
    { start: 2, end: 4, text: "Higienize de novo antes de um procedimento limpo ou asséptico." },
    { start: 4, end: 6, text: "E depois de qualquer risco de contato com fluidos corporais." },
    { start: 6, end: 8, text: "Por fim, higienize as mãos ao sair do leito do paciente." }
  ]
} as const

// The words the Portuguese player uses.
const portugueseLabels: Partial<VideoPlayerLabels> = {
  play: "Reproduzir",
  pause: "Pausar",
  mute: "Desativar o som",
  unmute: "Ativar o som",
  seek: "Posição no vídeo",
  captions: "Legendas",
  captionsOff: "Desativadas",
  speed: "Velocidade",
  transcript: "Transcrição",
  transcriptOf: ({ title }) => `Transcrição de ${title}`,
  search: "Pesquisar na transcrição",
  matches: ({ count }) => (count === 1 ? "1 resultado" : `${count} resultados`),
  noMatches: "Nenhum resultado",
  fullscreen: "Tela cheia",
  exitFullscreen: "Sair da tela cheia",
  failed: "Não foi possível reproduzir o vídeo.",
  timeInWords: ({ current, duration }) => `${current} de ${duration}`,
  playing: "Reproduzindo",
  paused: "Pausado",
  muted: "Som desativado",
  unmuted: "Som ativado",
  captionsAre: ({ name }) => `Legendas: ${name}`
}

const portugueseCode = `{
      play: "Reproduzir",
      pause: "Pausar",
      mute: "Desativar o som",
      unmute: "Ativar o som",
      seek: "Posição no vídeo",
      captions: "Legendas",
      captionsOff: "Desativadas",
      speed: "Velocidade",
      transcript: "Transcrição",
      transcriptOf: ({ title }) => \`Transcrição de \${title}\`,
      search: "Pesquisar na transcrição",
      matches: ({ count }) => (count === 1 ? "1 resultado" : \`\${count} resultados\`),
      noMatches: "Nenhum resultado",
      fullscreen: "Tela cheia",
      exitFullscreen: "Sair da tela cheia",
      failed: "Não foi possível reproduzir o vídeo.",
      timeInWords: ({ current, duration }) => \`\${current} de \${duration}\`,
      playing: "Reproduzindo",
      paused: "Pausado",
      muted: "Som desativado",
      unmuted: "Som ativado",
      captionsAre: ({ name }) => \`Legendas: \${name}\`
    }`

const Message = UiSchema.TaggedEnum({ Watched: { watched: Schema.Number }, Finished: {}, Failed: { reason: Schema.String } })

// The player as the controls say, and what it last told the page.
const Preview = Html.component({
  name: "PlaygroundVideoPreview",
  props: Schema.Struct({
    source: Schema.Literals(sourceNames),
    language: Schema.Literals(languages),
    captions: Schema.Boolean,
    transcript: Schema.Boolean,
    reportEvery: Schema.Number
  }),
  model: Schema.Struct({ said: Schema.String }),
  message: Message
}).make({
  init: () => ({ said: "Nothing watched yet" }),
  update: {
    Watched: (_, { watched }) => ({ said: `Progress: ${new Intl.NumberFormat("en", { style: "percent" }).format(watched)} watched` }),
    Finished: () => ({ said: "Ended" }),
    Failed: (_, { reason }) => ({ said: `Failed: ${reason}` })
  },
  view: (h, model) => {
    const props = h.props
    const pt = props.language === "Português"
    return h.div.class("grid w-full gap-2").children(
      VideoPlayer(h, {
        key: "playground-video",
        props: {
          src: sources[props.source],
          // Named apart from the examples' players: each player on a page needs its own name.
          title: pt ? "Higiene das mãos, playground" : "Hand hygiene, playground",
          poster,
          reportEvery: props.reportEvery,
          ...(props.captions
            ? {
              captions: [
                { src: english, language: "en", label: "English" },
                { src: portuguese, language: "pt-BR", label: "Português" }
              ]
            }
            : {}),
          ...(props.transcript ? { transcript: transcripts[props.language] } : {}),
          ...(pt ? { labels: portugueseLabels, locale: "pt-BR" } : {})
        },
        onEmit: {
          Progress: ({ watched }) => Message.Watched({ watched }),
          Ended: () => Message.Finished(),
          Failed: ({ reason }) => Message.Failed({ reason })
        }
      }),
      h.p.attrs({ role: "status", "data-playground-status": "" }).class("m-0 text-[13px] text-muted-foreground").children(model.said)
    )
  }
})

export default playground({
  name: "video-player",
  controls: [
    { kind: "choice", name: "source", label: "Source", options: sourceNames, initial: "MP4 file" },
    { kind: "choice", name: "language", label: "Language", options: languages, initial: "English" },
    { kind: "toggle", name: "captions", label: "Captions", initial: true },
    { kind: "toggle", name: "transcript", label: "Transcript", initial: true },
    { kind: "choice", name: "reportEvery", label: "Report every (seconds)", options: intervals, initial: "2" }
  ],
  render: (h, values) => {
    const language = languages.find((each) => each === values.text("language")) ?? "English"
    return Preview(h, {
      // Another language is another player, started over.
      key: `playground-video-${language}`,
      props: {
        source: sourceNames.find((each) => each === values.text("source")) ?? "MP4 file",
        language,
        captions: values.on("captions"),
        transcript: values.on("transcript"),
        reportEvery: Number(values.text("reportEvery")) || 10
      }
    })
  },
  code: (values) => {
    const source = sourceNames.find((each) => each === values.text("source")) ?? "MP4 file"
    const pt = values.text("language") === "Português"
    const lines = transcripts[pt ? "Português" : "English"]
    const every = Number(values.text("reportEvery")) || 10
    // Each prop on its own line, leaving out the ones at their defaults.
    const props = [
      `src: ${sourceCode[source]}`,
      pt ? `title: "Higiene das mãos"` : `title: "Hand hygiene"`,
      `poster: "/videos/hand-hygiene.webp"`,
      values.on("captions")
        ? `captions: [
      { src: "/videos/hand-hygiene.en.vtt", language: "en", label: "English" },
      { src: "/videos/hand-hygiene.pt-BR.vtt", language: "pt-BR", label: "Português" }
    ]`
        : undefined,
      values.on("transcript")
        ? `transcript: [
      ${lines.map((line) => `{ start: ${line.start}, end: ${line.end}, text: ${JSON.stringify(line.text)} }`).join(",\n      ")}
    ]`
        : undefined,
      every === 10 ? undefined : `reportEvery: ${every}`,
      pt ? `labels: ${portugueseCode}` : undefined,
      pt ? `locale: "pt-BR"` : undefined
    ].filter((each) => each !== undefined)
    return `VideoPlayer(h, {
  key: "hand-hygiene",
  props: {
    ${props.join(",\n    ")}
  },
  onEmit: {
    Progress: ({ watched }) => Msg.Watched({ watched }),
    Ended: () => Msg.Finished(),
    Failed: () => undefined
  }
})`
  }
})
