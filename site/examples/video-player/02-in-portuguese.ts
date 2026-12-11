import type { Html } from "effect/ui/html"
import { VideoPlayer, type VideoPlayerLabels } from "#ui/video-player"
import video from "../../assets/hand-hygiene.mp4?url&no-inline"
import legendas from "../../assets/hand-hygiene.pt-BR.vtt?url&no-inline"

export const meta = {
  title: "In Portuguese",
  about: "An MP4 file with Portuguese captions and transcript. `labels` replaces every word the player shows or says, and `locale` says the time in Portuguese words, such as \"5 segundos de 8 segundos\"."
}

const labels: VideoPlayerLabels = {
  play: "Reproduzir",
  pause: "Pausar",
  mute: "Desativar o som",
  unmute: "Ativar o som",
  volume: "Volume",
  seek: "Posição no vídeo",
  captions: "Legendas",
  captionsOff: "Desativadas",
  speed: "Velocidade",
  normalSpeed: "Normal",
  speedName: ({ speed }) => `${speed}×`,
  transcript: "Transcrição",
  transcriptOf: ({ title }) => `Transcrição de ${title}`,
  search: "Pesquisar na transcrição",
  matches: ({ count }) => (count === 1 ? "1 resultado" : `${count} resultados`),
  noMatches: "Nenhum resultado",
  fullscreen: "Tela cheia",
  exitFullscreen: "Sair da tela cheia",
  failed: "Não foi possível reproduzir o vídeo.",
  time: ({ current, duration }) => `${current} / ${duration}`,
  timeInWords: ({ current, duration }) => `${current} de ${duration}`,
  playing: "Reproduzindo",
  paused: "Pausado",
  muted: "Som desativado",
  unmuted: "Som ativado",
  volumeAt: ({ percent }) => `Volume ${percent}`,
  captionsAre: ({ name }) => `Legendas: ${name}`
}

export default <Msg>(h: Html.H<Msg>) =>
  h.div.class("w-full").attr("lang", "pt-BR").children(
    VideoPlayer(h, {
      key: "video-portuguese",
      props: {
        src: video,
        title: "Higiene das mãos",
        captions: [{ src: legendas, language: "pt-BR", label: "Português" }],
        transcript: [
          { start: 0, end: 2, text: "Higienize as mãos antes de tocar no paciente." },
          { start: 2, end: 4, text: "Higienize de novo antes de um procedimento limpo ou asséptico." },
          { start: 4, end: 6, text: "E depois de qualquer risco de contato com fluidos corporais." },
          { start: 6, end: 8, text: "Por fim, higienize as mãos ao sair do leito do paciente." }
        ],
        labels,
        locale: "pt-BR"
      }
    })
  )
