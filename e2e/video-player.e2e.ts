import { expect, type Locator, type Page, test } from "@playwright/test"

// The video player with a real <video>: what the unit tests answer by hand.
// The page's first example plays an eight-second HLS stream with captions and
// a transcript; the second, the same video as an MP4, in Portuguese.
const example = (page: Page, slug: string) => page.locator("div.mt-8", { has: page.locator(`#example-${slug}`) })

const open = async (page: Page) => {
  await page.goto("components/video-player.html")
  const lesson = example(page, "a-lesson-video")
  await expect(lesson.getByRole("group", { name: "Hand hygiene" })).toBeVisible({ timeout: 15_000 })
  return lesson
}

// Where the video element is, in seconds.
const shownTime = async (player: Locator) =>
  Number(await player.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime))

test("plays an HLS stream, follows it in the transcript, and reports what was watched", async ({ page }) => {
  const errors: Array<string> = []
  page.on("pageerror", (error) => errors.push(error.message))
  const lesson = await open(page)
  const player = lesson.getByRole("group", { name: "Hand hygiene" })
  // Nothing plays on its own.
  await page.waitForTimeout(500)
  expect(await shownTime(player)).toBe(0)
  await player.getByRole("button", { name: "Play", exact: true }).click()
  await expect(player.getByRole("button", { name: "Pause" })).toBeVisible()
  await expect(lesson.getByRole("button", { name: /clean or aseptic task/ })).toHaveAttribute("aria-current", "true", { timeout: 10_000 })
  await expect(lesson.locator("[data-video-watched]")).toHaveText(/Watched [1-9]\d*%/)
  await expect(lesson.locator("[data-video-watched]")).toHaveText("Watched 100%, to the end", { timeout: 15_000 })
  await expect(player.getByRole("button", { name: "Play", exact: true })).toBeVisible()
  expect(errors).toEqual([])
})

test("plays the stream through hls.js where the browser can't play HLS itself", async ({ page }) => {
  // As in a browser without HLS of its own.
  await page.addInitScript(() => {
    const own = HTMLMediaElement.prototype.canPlayType
    HTMLMediaElement.prototype.canPlayType = function(type: string) {
      return /mpegurl/i.test(type) ? "" : own.call(this, type)
    }
  })
  const segments: Array<string> = []
  page.on("request", (request) => {
    if (request.url().endsWith(".ts")) segments.push(request.url())
  })
  const lesson = await open(page)
  const player = lesson.getByRole("group", { name: "Hand hygiene" })
  await player.getByRole("button", { name: "Play", exact: true }).click()
  await expect.poll(() => shownTime(player), { timeout: 10_000 }).toBeGreaterThan(1)
  // hls.js fetched the segments; the element was never given the playlist.
  expect(segments.length).toBeGreaterThan(0)
  expect(await player.locator("video").evaluate((video: HTMLVideoElement) => video.src.startsWith("blob:"))).toBe(true)
})

test("uses hls.js even where the browser plays HLS itself", async ({ page }) => {
  // This Chromium answers "maybe" for HLS, and its own player can fail after quick seeks.
  const lesson = await open(page)
  const video = lesson.getByRole("group", { name: "Hand hygiene" }).locator("video")
  expect(await video.evaluate((element: HTMLVideoElement) => element.canPlayType("application/vnd.apple.mpegurl"))).not.toBe("")
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.src.startsWith("blob:"))).toBe(true)
})

test("plays HLS itself in a browser without Media Source Extensions", async ({ page }) => {
  // As in Safari before iOS 17.
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, "MediaSource")
    Reflect.deleteProperty(window, "ManagedMediaSource")
  })
  const lesson = await open(page)
  const video = lesson.getByRole("group", { name: "Hand hygiene" }).locator("video")
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.src)).toMatch(/index\.m3u8$/)
})

test("the keys work from the player, and captions show over the video", async ({ page }) => {
  const lesson = await open(page)
  const player = lesson.getByRole("group", { name: "Hand hygiene" })
  await player.focus()
  await page.keyboard.press("l")
  await expect.poll(() => shownTime(player)).toBeGreaterThanOrEqual(7.9)
  await page.keyboard.press("j")
  await expect.poll(() => shownTime(player)).toBe(0)
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => shownTime(player)).toBe(5)
  await expect(player.getByRole("status")).toHaveText("5 seconds")
  await page.keyboard.press("m")
  await expect(player.getByRole("button", { name: "Unmute" })).toBeVisible()
  expect(await player.locator("video").evaluate((video: HTMLVideoElement) => video.muted)).toBe(true)
  await page.keyboard.press("c")
  // The cue at 0:05, drawn by the player in its track's language.
  await expect(player.locator("[lang=en] p")).toHaveText("And after any risk of contact with body fluids.")
  await page.keyboard.press("k")
  await expect(player.getByRole("button", { name: "Pause" })).toBeVisible()
  await page.keyboard.press("Space")
  await expect(player.getByRole("button", { name: "Play", exact: true })).toBeVisible()
})

test("a transcript line seeks, and search marks the words", async ({ page }) => {
  const lesson = await open(page)
  const player = lesson.getByRole("group", { name: "Hand hygiene" })
  await lesson.getByRole("button", { name: /leave the patient's bedside/ }).click()
  await expect.poll(() => shownTime(player)).toBe(6)
  await lesson.getByRole("searchbox", { name: "Search the transcript" }).fill("clean")
  await expect(lesson.locator("mark")).toHaveCount(3)
  await expect(lesson.getByRole("status").filter({ hasText: "matches" })).toHaveText("3 matches")
})

test("plays an MP4 in Portuguese with Portuguese captions", async ({ page }) => {
  await page.goto("components/video-player.html")
  const portuguese = example(page, "in-portuguese")
  const player = portuguese.getByRole("group", { name: "Higiene das mãos" })
  await expect(player).toBeVisible({ timeout: 15_000 })
  await player.getByRole("button", { name: "Legendas" }).click()
  await page.getByRole("menuitemradio", { name: "Português" }).click()
  await player.getByRole("button", { name: "Reproduzir" }).click()
  await expect(player.locator("[lang=pt-BR] p")).toHaveText("Higienize as mãos antes de tocar no paciente.", { timeout: 10_000 })
  await expect(player.getByRole("slider", { name: "Posição no vídeo" })).toHaveAttribute("aria-valuetext", /segundos? de 8 segundos$/)
})

test("says in the player when the video can't be played", async ({ page }) => {
  await page.goto("components/video-player.html")
  const controls = page.getByRole("group", { name: "Controls" })
  await controls.getByLabel("Source").selectOption("A broken link")
  const preview = page.locator("#playground-video-player")
  await expect(preview.getByRole("alert")).toHaveText("The video couldn't be played.", { timeout: 15_000 })
  await expect(preview.locator("[data-playground-status]")).toHaveText(/^Failed: /)
})

test("in a narrow column the transcript goes under the video, whatever the screen's width", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("components/video-player.html")
  const player = page.locator("#playground-video-player").getByRole("group", { name: "Hand hygiene, playground" })
  await expect(player).toBeVisible({ timeout: 15_000 })
  const search = page.locator("#playground-video-player").getByRole("searchbox", { name: "Search the transcript" })
  const frame = await player.boundingBox()
  const field = await search.boundingBox()
  // The playground's preview is under 640px wide, so the video keeps its full width.
  expect(frame?.width).toBeGreaterThan(300)
  expect(field?.y).toBeGreaterThan((frame?.y ?? 0) + (frame?.height ?? 0))
})

test("the letter keys work from the sliders and the menu buttons, which keep their own keys", async ({ page }) => {
  const lesson = await open(page)
  const player = lesson.getByRole("group", { name: "Hand hygiene" })
  const seek = player.getByRole("slider", { name: "Seek" })
  await expect(seek).toBeEnabled({ timeout: 10_000 })
  await seek.focus()
  await page.keyboard.press("l")
  await expect.poll(() => shownTime(player)).toBeGreaterThanOrEqual(7.9)
  // The slider's own keys still move it.
  await page.keyboard.press("Home")
  await expect.poll(() => shownTime(player)).toBe(0)
  await page.keyboard.press("m")
  await expect(player.getByRole("button", { name: "Unmute" })).toBeVisible()
  await expect(seek).toBeFocused()

  const volume = player.getByRole("slider", { name: "Volume" })
  await volume.focus()
  await page.keyboard.press("m")
  await expect(player.getByRole("button", { name: "Mute", exact: true })).toBeVisible()
  await page.keyboard.press("ArrowLeft")
  await expect(volume).toHaveAttribute("aria-valuetext", "95%")

  const captions = player.getByRole("button", { name: "Captions" })
  await captions.focus()
  await page.keyboard.press("c")
  await expect(captions).toHaveAttribute("data-captions", "on")
  await page.keyboard.press("c")
  await expect(captions).toHaveAttribute("data-captions", "off")
  // The menu button's own keys still open its menu.
  await page.keyboard.press("Enter")
  await expect(page.getByRole("menuitemradio", { name: "Off" })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("menuitemradio", { name: "Off" })).toBeHidden()

  await player.getByRole("button", { name: /^Playback speed/ }).focus()
  await page.keyboard.press("k")
  await expect(player.getByRole("button", { name: "Pause" })).toBeVisible()
  await page.keyboard.press("k")
  await expect(player.getByRole("button", { name: "Play", exact: true })).toBeVisible()
})
