# Research: hls.js for Fibre's video player

Status: research, nothing built. Question: should item 7 of the learning MVP
work order, `video-player`, depend on hls.js to play HLS streams?

## Short answer

Yes, the **light** build, loaded only when the browser can't play HLS itself.

The videos are hosted by Mux and served as HLS: a `.m3u8` playlist of short
segments. Safari plays HLS in a `<video>` element natively. Most other
browsers don't, so a script has to fetch the segments and feed them to the
browser's Media Source Extensions. hls.js is the standard open-source library
that does this.

## What it is

| | |
| --- | --- |
| What | An HLS client in JavaScript, playing through Media Source Extensions into a plain `<video>`. It draws no UI. |
| Version | 1.7.5 on npm |
| Licence | Apache-2.0: compatible with Fibre's MIT licence and with a public registry item |
| Size | Full build: 598 KB minified (179 KB gzip, per bundlephobia). Light build: 375 KB minified |
| Entry points | `hls.js` (full) and `hls.js/light`, both ES modules |
| Dependencies | None at runtime |

### What the light build leaves out

The light build has no alternate audio tracks, no subtitles carried inside the
playlist, no DRM (EME) and no CMCD reporting. None of these are needed:

- The work order's captions are separate WebVTT files, which the native
  `<track>` element shows.
- Course videos have one audio track and no DRM.

**One thing to check.** If Mux is set up to put subtitles inside the playlist
(its auto-generated captions are delivered that way), the light build won't
show them. Then either switch to the full build or fetch the WebVTT files from
Mux separately and pass them as `captions`. The second option keeps the
smaller build and the work order's API.

## How it attaches

As `ui/pdf-viewer.ts` attaches pdf.js:

1. The player draws a `<video>` and its own controls.
2. A `Mount.makeStream` on the video element runs when it is in the page. If
   `video.canPlayType("application/vnd.apple.mpegurl")` says yes, or `src`
   isn't an `.m3u8`, it just sets `video.src`. Otherwise it runs
   `import("hls.js/light")`, makes `new Hls()`, and calls
   `hls.loadSource(src)` and `hls.attachMedia(video)`.
3. A fatal `Hls.Events.ERROR` becomes the `Failed` event.
4. When the element leaves the page, the stream's finaliser calls
   `hls.destroy()`.

From then on the player's state comes from the `<video>` element's own events
(`timeupdate`, `progress`, `waiting`, `ended`), whichever way the stream is
fed. So the rest of the component never knows hls.js is there.

The dynamic import means pages without a video, and Safari, never download it.
In the registry, `hls.js` is listed as an npm dependency of the
`video-player` item, as `pdfjs-dist` is for `pdf-viewer`.

## Alternatives considered

- **Native playback only.** This works in Safari and on iOS, but not in the
  other main browsers. It isn't enough for a product used on company laptops.
- **Mux Player** (`@mux/mux-player`, MIT). It's a complete player web
  component, but it draws its own controls and theme. The work order asks for
  Fibre's own controls, transcript and keyboard handling.
- **Serving MP4 instead of HLS.** Mux can serve static MP4 renditions. That
  would remove the dependency, but it loses adaptive quality on slow
  connections. It also needs a setting in Mux for each asset.

## Decision needed

Add `hls.js` (Apache-2.0, light build, loaded on demand) as a dependency of
`video-player`?
