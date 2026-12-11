# Security

## Reporting a problem

Report it privately, through **Report a vulnerability** on the repository's
[Security tab](https://github.com/tonycastanheira/fibre-ui/security). Please
don't open a public issue. You'll get an answer within a week, and credit in
the release that fixes it unless you'd rather not.

## What counts

Fibre UI draws text a model wrote, so these matter most:

- **`markdown`** must never let a reply run script or reach the page as raw
  HTML: no HTML elements, no `javascript:` or `data:` links, and no image that
  loads before the reader asks for it, unless the app chose `images: "show"`.
- **`sources`** and links in replies: only `http`, `https`, `mailto` and `tel`
  addresses become links.
- **The registry**: a component installs only the files and dependencies its
  registry entry names.

## Supported versions

Fixes go into the latest release. While Fibre UI is at 0.x, earlier minors
don't get fixes.
