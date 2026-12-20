---
title: Home
tags: meta, getting-started
---

# Home

Welcome to your local wiki. This whole thing is **offline**: a static HTML frame
([`index.html`](index.html)) that reads markdown and renders it in the browser. No server,
no internet after the build.

The sample wiki ships **two language sections** — `English/` and `Français/` — with the
same tours in both languages: pick yours in the sidebar, or send a francophone to the
`Français` group. Nothing here depends on the interface language; the UI follows the
browser, the content follows the folder.

## Start here

- [[Basics]] — how it all works
- [[Formatting]] — containers, alerts and tab panels
- [[Advanced|the deep end]] — diagrams and math
- The file behind Basics is [`Guides/Basics.md`](Guides/Basics.md) (a relative `.md` link).

## Around the frame

The markdown is half the story — the frame itself does these without configuration:

- **Search** — <kbd>Ctrl K</kbd> (<kbd>⌘K</kbd> on mac) jumps to the box; hits are highlighted in place
- **Tags** — the `tags:` frontmatter line builds the cloud at the bottom of the home; click one to filter
- **Backlinks** — under every page, the pages that link here
- **Contents** — the per-page table of contents, sidebar (`tocSide: 'left'`) or rail (`'right'`)
- **Theme and print** — the top-bar button cycles System/Light/Dark; printing always uses light colours, but mermaid diagrams keep the colours they were drawn in, so switch to Light before printing a page with diagrams
- **Sidebar width** — drag the strip between sidebar and article; remembered in the browser

## Math works inline and display

Inline: $E = mc^2$ and $a^2 + b^2 = c^2$.

$$\int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}$$

## Code is highlighted

```python
def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
```

A footnote demo: this claim has a source.[^note1]

[^note1]: Footnotes are written at the bottom of the file as `[^id]: text`.

## A broken wiki link looks like this

[[ThisPageDoesNotExist]]
