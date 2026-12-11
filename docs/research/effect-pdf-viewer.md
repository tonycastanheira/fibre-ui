# Research: an Effect PDF viewer

Status: research, nothing built. Question: should we build a PDF viewer for
Effect UI, in the spirit of `@react-pdf-kit/viewer`, and how?

## Short answer

Yes, and on **Mozilla pdf.js** (`pdfjs-dist`, Apache-2.0), using only its
**display layer**. React PDF Kit is a useful feature checklist, nothing more:
its licence rules out reading or reusing its code, and it is itself a wrapper
around pdf.js.

## What `@react-pdf-kit/viewer` is

| | |
| --- | --- |
| Version | 2.12.0 on npm |
| Licence | Proprietary EULA. Free only in evaluation mode, with a watermark and for non-commercial use. Bars reverse engineering and building a competing product. Paid tiers per developer, per organisation, or custom. |
| Engine | `pdfjs-dist` 5.4.530, pinned as a peer dependency |
| Other dependencies | Radix popover, tooltip and checkbox; `react-window` and `react-virtualized-auto-sizer` for virtual scrolling; `node-forge` (purpose not documented) |
| Needs | React 18 or 19 |

**Features it lists:**
- **Layout:** single page, two pages, or two pages with a cover; vertical, horizontal or page-by-page scrolling.
- **Zoom:** zoom in and out, actual size, fit page, fit width, pinch to zoom.
- **Rotation:** turn the current page or every page.
- **Navigation:** thumbnails; table of contents and bookmarks (bookmarks are marked "coming soon").
- **Search:** match case and whole words; highlight by keyword, regular expression or box.
- **Text:** a text-selection mode and a hand (drag) mode; hyperlinks.
- **File:** print with progress and cancel, download, open a local file, drag-and-drop, document properties.
- **Look and language:** light and dark themes via CSS variables, swappable icons, five or six languages.
- **Size:** a mobile layout, and virtual scrolling with lazy loading for large files.

It claims to follow ARIA guidelines and to be keyboard accessible, but states no WCAG level.

**API shape:** nested providers (`RPConfig` > `RPTheme` > `RPProvider` > `RPLayout` > `RPPages`).
- **Toolbar:** a toolbar with slots that each turn on or off, about 28 exported tool buttons, and a sidebar.
- **Hooks:** about 20, one per concern: pagination, zoom, rotation, search, print, full screen, dark mode and so on.

Every one of those concerns maps onto a component model and messages in
Effect UI, as described below.

## The engine: pdf.js

**Licence:** Apache-2.0, which is fine for an MIT library that depends on it.

**Current release:** v6.5.438.

**Packaging and browser support:**
- It is ESM only.
- The API and the worker must be the **exact same version**, or loading throws.
- The modern build is tested in Firefox and Chrome; the legacy build covers Chrome 125+ and Safari 18+.

It has two layers.

**Display layer (use this).** These are functions and objects, with no DOM of their own:
- **`getDocument({ url | data | range, password, … })`** returns a loading task:
  - `onPassword` asks for a password;
  - `onProgress` reports loading progress;
  - `destroy()` releases everything.
  - URLs use HTTP range requests when the server allows them.
- **`PDFDocumentProxy`** reads the document: `numPages`, `getPage`, `getOutline`, `getMetadata`, `getPageLabels`, `getDestination`, `getPermissions`, `getFieldObjects`, `saveDocument`.
- **`PDFPageProxy`** reads one page:
  - `getViewport({ scale, rotation })` gives its size;
  - `render({ canvas, viewport, transform })` returns a cancellable `RenderTask`;
  - `getTextContent` gives its text;
  - `getAnnotations` gives its links and form fields;
  - `getStructTree` gives the tagged-PDF structure, for screen readers.
- **`TextLayer`** lays transparent, selectable text over the canvas.
- **`AnnotationLayer`** draws links and form fields.

**Viewer layer (avoid).** `pdfjs-dist/web/pdf_viewer` provides `PDFViewer`,
`EventBus`, `PDFLinkService`, `PDFFindController` and the others:
- They take a container element and **own its DOM**, and they talk through their own event bus. That fights Effect UI, which owns the DOM through its views.
- React PDF Kit appears to build its own UI on the display layer too. Its docs mention only the canvas, text and annotation layers.

## How it fits Effect UI

The kit already has the pieces:

- **`Mount.makeStream`** (as `Canvas.Paint` uses) is a mount with Schema
  arguments and a scoped lifetime. A page is exactly that: it draws on mount and
  re-draws when its arguments (page, scale, rotation) change. It cancels its
  `RenderTask` when the scope closes and reports events back as messages. The
  test host can assert a mount's arguments (`HtmlScene.mounted`) without a
  browser.
- **`HtmlMount.OnScreen`** renders only the pages on screen, as pdf.js's FAQ
  recommends (canvases are costly).
- **`VirtualList`** takes exact per-item `sizes`. pdf.js gives each page's size
  from `getViewport` before it renders, so a long document scrolls with the
  right scrollbar from the start.
- **Toolbar, NumberField, Select, Popover, Tabs, Tooltip:** Fibre already
  styles all of them. Together they make the page box, the zoom menu, the
  search popover and the sidebar tabs.

The one design problem is that a `PDFDocumentProxy` is a live object, not
Schema data, so it can't live in a component's model. The plan:

1. **A `PdfDocuments` service, provided by a Layer.**
   - It sets up the worker once (`GlobalWorkerOptions.workerPort`, from a Vite `?worker` import).
   - It keeps the open documents, each keyed by an id.
   - Opening is `Effect.acquireRelease` over `getDocument`, so `destroy()` always runs.
   - A password prompt becomes a typed failure, `PasswordRequired`.
   - Progress is a `Stream`.
2. **The model holds plain data only:** the document id, the page count, each page's size and label, the outline, the metadata, the current page, zoom, rotation and search state.
3. **Mounts take the document id plus Schema arguments:**
   - `PdfPage.Canvas({ documentId, page, scale, rotation, pixelRatio })`;
   - `PdfPage.Text(…)`;
   - `PdfPage.Links(…)`.

   Each one looks the document up in the service.

### Proposed parts

**Headless, kit-style:**
- **`PdfViewer`:**
  - **State:** page, zoom (a number, fit page or fit width), rotation, scroll mode and layout.
  - **Messages:** go to a page, zoom in or out, rotate.
  - **Out:** messages for page changes.
- **`PdfSearch`:** reads each page's text with `getTextContent`, searches it with plain substring matching (match case and whole word), counts the matches, and steps to the next or previous one.

**Fibre-styled, in the registry:**
- **`PdfViewer`**, made of:
  - **`PdfToolbar`:** page box, zoom menu, rotate, search, download and print, built from the existing Toolbar parts;
  - **`PdfPages`:** the virtual list of pages;
  - **`PdfThumbnails`:** a virtual list of small canvases;
  - **`PdfOutline`:** the existing `TreeView`, fed by `getOutline`.

### Accessibility: where this can beat React PDF Kit

- **Text and structure:** every page has a real text layer, so text can be selected, found in the page, and read by a screen reader. Tagged PDFs also get their structure tree.
- **Page regions:** each page is a region named after its label, such as "Page 3 of 12" or "Page iv".
- **Links:** real `<a>` elements from `getAnnotations`, not click handlers on a canvas.
- **Keyboard:** PageUp/PageDown, Home/End, Ctrl/Cmd + and −, and Ctrl/Cmd+F into our own search. Every toolbar button has a name, the toolbar uses its arrow keys, and focus is visible.
- **Announcements:** a polite live region reads the page changes ("Page 4 of 12") and the match count ("3 of 17 matches").
- **Holding ourselves to it:** we can state WCAG 2.2 AA and test it with axe, the same as every other Fibre component.

## Scope

| Phase | What |
| --- | --- |
| 1, view | Open from a URL or bytes, with progress, password and errors. Virtual pages, zoom (number, fit width, fit page), rotate, page box, previous/next, thumbnails, outline, text layer, links, search with highlights, download, print (pdf.js renders the pages for print), light and dark mode, right-to-left page order. |
| 2, read more | Two-page layouts, horizontal scrolling, page labels, document properties, pinch to zoom, find highlights from the outside (by text or box), XFA off. |
| 3, maybe | Filling AcroForm forms (`AnnotationLayer` with `annotationStorage`, then `saveDocument`), annotations, signatures. Each is a project of its own. |

## Risks and unknowns

- **Size:** the pdf.js API plus the worker is large; I haven't measured it yet. It has to stay a separate install, never part of Fibre's core.
- **Version lock:** the API and the worker must match exactly. The registry item should pin `pdfjs-dist` and load the worker from the same package.
- **Browsers:** v5 and later need recent browsers (Chrome 125+, Safari 18+ for the legacy build). That's fine for Fibre, but it needs saying in the docs.
- **CSP:** the worker should load from the same origin, with no `blob:` URLs.
- **Unverified:**
  - the viewer-layer event names;
  - how complete pdf.js's accessibility support is;
  - what fonts and CMaps cost for scripts other than Latin.

## Open decision

Where it lives:

1. **A Fibre registry component**, `bunx shadcn add @fibre/pdf-viewer`, with
   `pdfjs-dist` as its own dependency. It ships with the rest of Fibre and
   uses its parts directly.
2. **Its own repo and package**, `effect-pdf-viewer`, like `effect-table`.
   Headless parts and the `PdfDocuments` service would be published there, and
   Fibre would style them.

## Sources

- https://www.npmjs.com/package/@react-pdf-kit/viewer (npm metadata, read with the registry API)
- https://www.react-pdf-kit.dev, /features, /pricing, /license-agreement, /installation, /docs/components/overview.html, /docs/interfaces.html, /docs/customization/customize-toolbar-new.html
- https://mozilla.github.io/pdf.js/getting_started/ and /examples/
- https://github.com/mozilla/pdf.js/wiki/Frequently-Asked-Questions
- https://github.com/mozilla/pdf.js/blob/master/src/display/api.js
- https://github.com/mozilla/pdf.js/blob/master/web/pdf_viewer.component.js and examples/components/simpleviewer.mjs
- Effect UI source: `effect/src/ui/html/Canvas.ts` (`Paint`), `HtmlMount.ts` (`OnScreen`), `ui/kit/VirtualList.ts`
