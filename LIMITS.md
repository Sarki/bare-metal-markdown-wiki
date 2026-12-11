# Limits and uses

What this wiki is for, the lines it does not cross, and when another tool is the
right tool. The README says how to run it; this file says where it ends.

## What it is for

- **A knowledge base that is a folder.** `.md` files on disk and a browser to
  read and write them. Copy the folder and you carry the wiki; the files stay
  plain Markdown whatever happens to the wiki.
- **Offline and air-gapped reference.** Nothing at runtime touches the network:
  no server, no CDN, no telemetry. `index-all.html` plus `data.js` is the whole
  site on a USB stick.
- **Read-only sharing.** `editButton: false` turns a folder into a reference
  site; the single-file bundle carries the app, the styles and the settings.
- **Local-first editing in a trusted team.** Live render writes straight back
  to the folder, with a version check and a conflict dialog when two people
  save the same page.
- **Docs that outlive their tools.** Markdown in, Markdown out: any editor
  opens what the wiki wrote, and the build script is one file of shell.

## What it is not

- Not a hosted wiki: no accounts, no permissions, no access control — whoever
  can read the folder or the bundle reads everything in it.
- Not a collaboration server: two writers get a conflict dialog, not a merge
  engine; the same page saved twice apart does not settle itself.
- Not a search engine: search is substring matching over the KB — plenty for
  a folder of a few thousand pages, not a corpus.
- Not a history and not a backup: `data.js` is a snapshot, your version
  control (if any) is the history, and a deleted file is a deleted page.
- Not a phone-first editor: reading works on a phone browser, writing needs a
  desktop Chromium — the folder API is a desktop grant.

## The hard lines

**Trust.** Pages can contain HTML, and the wiki runs it as is: anyone who can
write to the folder can run script in everyone else's browser. The folder
grant is the whole access control, so share it only with people you trust.

**Browsers.** Live render and the Edit button need the File System Access API —
Chrome/Edge. Firefox and Safari get no folder menu and no Edit button: they see
the bundled snapshot only. The remembered folder is per-browser and per-origin,
and some Chrome builds on `file://` re-ask for permission between sessions.

**The filesystem is the boundary.** `articles/` is the knowledge base; files
outside it are assets (images, html, attachments), not pages. `file:///…`
references load only when the wiki itself is opened from `file://` — over
`http(s)` the browser blocks them. The wiki folder is the unit you copy, serve
or share, and `index-all.html` needs `data.js` beside it.

**The snapshot goes stale by design.** Bundled mode answers from `data.js`
until someone re-runs the build; live render with the wiki folder picked
rewrites it a couple of seconds after a save. Nothing refreshes itself between
the two.

**No network, ever, at runtime.** One feature and one limit at once: no sync,
no remote folder, no publish button. The build and your copy steps are the
publishing.

## When to pick something else

- A public wiki strangers edit, or readers with different rights → a server
  wiki; the trust line above is the same line.
- Real-time co-editing with locks or CRDT → a collaborative tool; this wiki
  offers a conflict dialog and calls that peace.
- Hundreds of thousands of pages, or real full-text search over them → a
  search engine; this one greps in the browser.
- Authoring on a phone or tablet → any notes app; here you read, you do not
  write.
