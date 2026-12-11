import { VideoPlayer, videoPlayerLabels } from "../../ui/video-player.ts"
import type { LabelFixture } from "./fixture.ts"

// Mounts don't run here, so the player shows its controls and transcript as
// before the video loads; the menus' words are checked in test/video-player.test.ts.
export default {
  component: "video-player",
  english: videoPlayerLabels,
  view: (h, labels) =>
    VideoPlayer(h, {
      key: "fixture",
      props: {
        src: "/alpha.mp4",
        title: "Alpha",
        captions: [{ src: "/alpha.pt-BR.vtt", language: "pt-BR", label: "Português" }],
        transcript: [
          { start: 0, end: 2, text: "Higienize as mãos." },
          { start: 2, end: 4, text: "De novo, depois." }
        ],
        labels
      }
    })
} satisfies LabelFixture
