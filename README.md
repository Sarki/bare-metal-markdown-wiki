# Bare-metal Markdown Wiki

This is a wiki that runs entirely in your browser, on a folder of plain Markdown files.

**No server. No runtime. No build dependencies. No network.** 

The site is one static HTML frame (`index.html` + `app.js`) that reads `.md` files and renders
them on the fly. Clone it, copy `config.js.example` to `config.js` and
`user.css.example` to `user.css` — those copies are yours, git ignores them,
no upgrade replaces them — then open `index.html`, done: it works offline,
and it works from a plain `file://` double-click.

![demo](demo.gif)

## Features

**Wiki**

- Automatic home page — recent edits (by mtime) + all pages grouped by folder
- Subfolders — nested Markdown directories, mirrored in the sidebar as
  collapsible groups
- Virtualized sidebar using locally bundled Wunderbaum 0.15.0: only visible
  rows are drawn, and page navigation reuses the tree. Long labels use an
  ellipsis with their full text available in a tooltip. Arrow keys navigate
  and expand folders; Enter opens the focused page or section.
- `[[WikiLinks]]` — `[[Page]]`, `[[Page|alias]]`, `[[subfolder/page]]` (a leading
  `/` is accepted as root anchor and drops out of the link text), plus
  regular `.md` links; unresolvable links are visibly marked
- Backlinks panel under every page
- Frontmatter **tags** with one-click filtering
- Live full-text search: spaces split the query into words (every word must
  appear), text in "double quotes" is searched as one phrase, and results rank
  by hit count — each result shows its own count top right, hits highlighted
  (result cap and panel width/height set in the settings block); ⌘K (Ctrl K
  elsewhere) jumps to the search box
- Light and dark mode: follows the system, or pick Light/Dark with the theme button
  in the top bar (remembered per browser; hidden when `user.css` forces a mode).
  Printing always uses light colours, but Mermaid diagrams keep the colours they
  were drawn in: switch to Light before printing a page with diagrams
- Per-page table of contents — placement set in the settings block:
  *left* (sidebar, under the page's file name) or *right* (rail beside the article)
- Hash routing — `#path/to/page` deep links, browser back/forward work
- External links (`http…`, `mailto:`) open in a new tab, marked with a ↗
- Resizable sidebar — drag the strip between sidebar and article; the width
  is remembered in the browser (localStorage), not in the settings file

**Markdown extras**

- Syntax-highlighted code blocks (highlight.js)
- Math via KaTeX — `$…$`, `$$…$$`, `\(...\)`
- Mermaid diagrams — `` ```mermaid `` fenced blocks
- Local images — `![alt](pic.png)` resolves against the page's folder and loads
  lazily from the `articles/` files (`data.js` stays text-only); in live-render
  mode a picture is fetched from the picked folder only when a page shows it,
  never during the scan; `http(s)` sources load normally;
  `png` `jpg` `gif` `svg` `webp`
- Local HTML files — `[report](report.html)` resolves the same way but opens in
  a new tab (marked 📄): plain standalone files, not indexed (no sidebar/search/backlinks)
- Attachments — `[archive](files/data.zip)` links any file inside `articles/`
  whose extension is in the settings list (marked 📎): the browser opens what it
  natively speaks (`pdf`, `csv`…) in a new tab and saves the rest; in live-render
  mode the file is read from the folder only when the link is clicked, so big
  archives never weigh on the scan
- Footnotes — `[^1]: …` at the bottom of the file

## Quick start

```bash
git clone https://github.com/Sarki/bare-metal-markdown-wiki.git
cd bare-metal-markdown-wiki
# open index.html in your browser
```

A small sample knowledge base in `articles/` demonstrates every feature, in two
parallel language sections — `English/` and `Français/` — so the sample works for
a francophone reader too. The wiki itself is language-agnostic: the interface
follows the browser, the content follows the folder.

### Adding content

1. Drop or edit `.md` files anywhere inside `articles/` (subfolders allowed)
2. Rebuild the snapshot:

   ```bash
   ./build.sh          # Linux/macOS — pure bash, offline
   build.bat           # Windows — double-click, offline (build.js through cscript)
   ```

3. Reopen `index.html` (or just refresh — the snapshot is read at load)

That's the entire workflow. The build walks `articles/`, embeds every file
(plus its mtime) into `data.js`, and touches nothing else. No npm, no Python,
no network access.

### Live render (Chrome / Edge)

Instead of rebuilding, you can point the wiki directly at a folder on disk.

- Click the source badge in the top bar (`bundled · data.js`) and choose
  **Live render a folder…** (offered only in browsers with the
  [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API) —
  Chrome/Edge)
- Pick your **wiki folder** — the one holding `index.html` — **once**; the
  `articles/` Markdown folder under it is what gets live-rendered, and the choice
  is remembered (IndexedDB) and reused on every later open. A folder with no
  `articles/` inside is live-rendered as it stands, which is what a handle picked
  before this change still means. When the picker does open it starts in the folder
  you last picked — a web page cannot preselect an arbitrary path (and the wiki
  itself can't hand the dialog its own folder), this is the closest it gets.
  It is remembered **per wiki copy** — the memory
  is keyed by where that `index.html` sits, so two wikis on one machine never
  end up live-rendering each other's folder (under `file://` the whole
  computer shares one IndexedDB)
- In live mode the badge shows the folder's name. Its menu offers **Open
  another folder…** to live-render a different folder, and **Back to bundled
  (data.js)**, which leaves live render and forgets the folder — even
  mid-walk: a re-read in progress is abandoned and cannot put live render back
  after you left
- In bundled mode the badge's tooltip says when `data.js` was built, so a stale
  snapshot is visible without opening a folder. A scan also notices a page edited,
  added or removed outside the wiki and reads it back into the snapshot — one page
  at a time, and at most once a minute
- The folder is **checked for changes every 5 seconds** (on a share too slow to
  finish a check in 5 s the gap grows to fit it, up to a minute, so the wiki
  stops queueing walks back to back on a drive that is already busy) and
  re-read when the tab regains focus, plus a **↻** button for manual refresh —
  a serverless `file://` page has no real file watcher
- A remembered folder never holds up the screen: at startup the wiki paints
  from `data.js` first and the folder is re-checked **in the background**, so
  the whole interface works while the walk runs and flips to the live folder
  once it lands. While any walk is running (startup, or right after picking
  the folder) a *Reading your folder…* card floats over the **top-left corner**
  of the screen, whatever is on it, and the **↻** button turns green and
  spins until the folder has been read again; when the walk ends — folder
  read, or walk dead — the card goes away
- During a scan, the badge shows files checked, directories listed (including
  empty directories and the selected root), and the current directory. Listing
  the same directory again does not increase its count. A directory you unfold,
  or the directories leading to a page you open, can use the reserved user slot
  even while all four background scan calls are waiting on the drive.
- **Load log** in the mode menu opens a panel that lists, in the order they
  ran, every step the wiki took on the folder: each folder listing, each file
  stat with its size, each 4 KB sample, each full read, each index build and
  page render, with how long it took. A step that has started and not come
  back reads *not finished*, which is how you see what a slow load is waiting
  on, and one that threw reads *failed*. The log holds the load that opened
  the folder plus the latest re-read, both whole whatever the folder's size
  and each including whatever else ran while it did, and the last 2,000
  steps of page views made between loads; opening another folder starts it
  afresh. The 5 s poll is left out. Opening a page, picking a folder and
  typing a search are each logged as a request: a row with the clock time
  of the click (`click`, `pick folder` or `search`), the steps taken toward
  it indented under it with `done +N ms` counted from the click, and a
  `shown` row once what you asked for is in the page, with the total wait.
  A request cut short by a newer one reads `replaced`; one whose view
  never arrived reads `not shown` with the reason: another page took the
  screen, the editor opened, the page was not found once the folder was
  read, or the folder could not be read. A click on a page the folder's
  first read has not reached yet waits for that read, with its steps. A button beside the panel's close button
  copies the whole log to the clipboard, one step per line. `node make-stress-folder.js <folder>` writes
  a folder to try it on: four 200 MB files and 10,000 small ones
- Each step ends with `timing:`: its start clock time and `io`, the number
  of traced storage input/output (I/O) calls in flight when it started,
  including that call for a storage step. `get directory handle`,
  `get file handle` and `stat selected file` split the lookup behind
  `find page` or `find file`; `stat search file` exposes search metadata
  access. `ungated` identifies a call made outside the share-slot limit.
  Calls using that limit show their `rank`, occupied slots as `share active`,
  and waiting counts in user/focus/background order. These are snapshots,
  not continuously updated counters. `share queue` measures the wait for a
  slot; `scheduler queue` measures the time from discovering a folder or
  listing a file until it asks for a slot, including deliberate activity
  and page-loading pauses. `wait for idle` and `wait for page` make those
  pauses visible, and a blocked slot
  request shows `wait for share` while pending. File-operation durations
  exclude those queue waits. `render text file` times preview construction
  separately from reading its content. Failures include the browser error.
  Composite steps such as `open folder` and `find file` contain other
  steps, and concurrent operations overlap: their durations must not be
  added together. Start times and durations use the system clock. Browser
  file-call timings include browser scheduling and cannot separate network,
  server, operating-system or antivirus delays; render timings measure
  synchronous page construction, not the browser's later paint.
- The walk reads **up to 4 files at a time**, in folders too: on a share where
  every "does this file exist / when did it change" is a round-trip, that is
  the difference between minutes and seconds. The cap is deliberately modest —
  past a dozen or so operations one SMB share starts thrashing and it only
  gets slower
- The first walk of a folder is a queue of **single calls to the share**,
  up to 4 in flight: listing one folder, or statting one file. A folder's
  folder, page and known text-file names go on screen straight from its listing, and its
  subfolders join the queue at once. Among calls of the same standing,
  listings go before stats, so names arrive before dates. Until its stat
  lands a page or text file shows without a date. Background metadata
  checks wait until one second after the last click, key, wheel or touch scroll,
  including checks for the folder you are browsing. With *All text files* on, the files whose name does not say
  what they are get sampled last of all, once every folder is listed and
  every file statted, and only while you are not clicking or typing. The
  folder of the page you open, or of the sidebar folder you unfold, goes
  to the front of the queue together with the path
  down to it and the folders directly inside it; the queue is re-sorted the
  moment you move, so a deep page waits for one call to come back, not for
  a folder to finish. While you are active, the walk lists only
  that front part; metadata and the rest of the tree wait for idle time.
  Background checks pause again when activity resumes; calls already in
  flight can finish. While a selected page or text preview is loading, new
  background listings, metadata checks, samples and search reads also wait.
  They resume when the view finishes, fails or is replaced. Listings
  requested directly by a create, rename, move or delete retain their user
  priority. Foreground waits do not increase the poll's storage-based delay.
  Search reuses the displayed preview when its folder and file version match;
  a preview over the size limit still contributes only its filename to search.
  A folder whose
  own files are not all in yet shows greyed with a dot in the sidebar; the
  mark goes once that folder is read, whether or not the folders inside it
  are. Calls to the share are served in three ranks: a page you open and a
  change you make first, the folders near you next, the rest of the walk
  last. One further call is kept for the first rank, so a page you open
  does not queue behind the walk's own calls. In a big folder the sidebar
  is redrawn each time the walk has grown by a tenth, at once for the
  folder you are in and the way down to it, once more when the part
  around you is complete, when you move to another folder, when you open
  the editor, so link completion offers every page listed so far, and
  when you close it if folders were read meanwhile. A page, file or
  folder you create, rename, move or delete while the walk runs shows as
  soon as the folders it touched are listed again, before their files are
  statted again. A folder you rename or move is read again at once at
  its new place, with everything in it, without waiting for you to pause;
  the listings of the folder you are in still go first. A folder you
  create is read at once too. Any other folder a change touches is listed
  again by itself, and the folders inside it keep their place in the
  queue. A file or folder that vanishes between its listing and the next
  call for it is dropped; any other failure of a listing or a stat ends
  the walk. While the walk runs, a folder not reached yet shows empty, a
  link to a page not reached yet shows as missing, and search covers only
  what has been read. A first walk that dies half-way takes what it showed
  back and returns to the bundled snapshot; the folder stays remembered.
  Rescans (the poll, **↻**, tab focus) still land all at once, with metadata
  deferred until idle; the rescan after a page, file or folder you create,
  rename, move or delete does not wait. A poll skipped because you were active
  runs at the next idle second. Periodic editor change checks and text-file
  reads for search also wait for idle, and an open search redraws when they
  finish; explicit opening, editing and saving stay immediate
- A page **over 1 MB** opens showing its first 1 MB, with a note saying so,
  and has no Edit button: saving a partly loaded page would cut the file
- The scan **never reads a `.md` file's content**: it stats every file, and the
  text of a page is read **when you open it** — the same lazy treatment images
  get. On a share where every operation is a round-trip, that is the
  difference between an activation that costs one stat per page and one that
  reads the whole knowledge base. A rescan re-stats and only drops the copy a
  page carries when its timestamp and size changed; the next opening of that
  page reads the new text. A tool that rewrites a file keeping exactly the
  same size *and* timestamp would look untouched; saving from the wiki always
  busts the cache, so your own edit is never read back stale. Editing a page
  still checks the file on disk from scratch every time, so "someone else
  saved this page" never depends on the cache
- Pages you have not opened are indexed from the `data.js` snapshot: their
  sidebar titles, tags and search entries are what the last build saw. Open a
  page once — or run the build script — and its current text answers. That is
  the accepted cost of editing files directly: the search index only goes as
  fresh as the last build. The first time live mode lands, a pop-up says
  exactly this: pages come straight from the folder (expect a moment of delay
  on a slow drive), and titles, tags and search ride the last build
- **Images are never touched by a scan or a poll** — not even their metadata.
  The walks only *name* the image files the folder listing gives them (that is
  what the editor's image completion lists). A page showing a picture costs one
  cheap check of that file, and its bytes are read only the first time or when
  it changed since — a picture replaced on the share shows up the next time a
  page displays it. A folder with a thousand pictures adds nothing to the scan,
  nothing to a poll, and the wiki stops holding a copy of every one of them in
  memory. Side effect: images are not in the change-detection stamp, so a
  purely image change never redraws the open page by itself. All of this holds
  with **All text files** off; see below for what changes with it on
- A reload only redraws the page when something actually changed, and folders
  you open or close in the sidebar stay as you left them — mid-browse, the
  background reload never slams your open folders shut

Browsers cannot let a `file://` page read sibling folders without a one-time
user grant; that is the one unavoidable click. In Firefox/Safari the badge
has no menu and the bundled snapshot is used instead.

#### All text files

In live mode the sidebar has an **All text files** checkbox. With it on, the
wiki also lists every other text file in the folder (`.txt`, `.js`, `.json`,
`.csv`, …) and opens it as highlighted source. The file name decides first:
a known text extension (`.txt`, `.log`, `.csv`, `.json`, `.xml`, `.sql`,
`.svg`, source code, …) is listed straight from its directory entry, and images and
known binary types (`.zip`, `.pdf`, Office files, media, …) are left out
without being touched. For an unknown extension, the first file sampled
counts as text when its first 4 KB contain no NUL byte and are valid UTF-8.
Every other file with that extension shares the verdict, ignoring case and
including files in subfolders, without another content read. Once an unknown
extension has a verdict, its text filenames can also be listed before metadata.
Refreshes and
new files keep that verdict until you reopen the folder through the folder
picker or leave live mode. Files without an extension are checked individually
and checked again when their time or size changes; the background poll only
stats. This shortcut assumes each extension has one kind of content: mixed
text and binary files with the same extension can be listed or hidden
incorrectly. A binary file wearing a known text extension is also listed,
and shows as garbage. Files
whose name starts with a dot (`.env`) and files inside a dot folder (`.git`)
are left out of this, not checked and not listed, unless they are `.md` pages. Search covers these
files only in the folder of the file on screen, after their contents load
while idle; a file over 1 MB matches by
its name only, and opens showing its first 1 MB. The
choice is remembered in this browser.

#### Sidebar order

The menu above the sidebar orders it **By title** (the page's title) or **By
file name**. With **All text files** on, it also offers **By type, in
folders** (each folder's files ordered by extension) and **Grouped by type**
(one group per extension, each file shown with its folder). The choice is
remembered in this browser.

The sidebar's create, rename, delete and drag controls work on pages and
folders: a text file row has none, and **Grouped by type** hides them all,
because its groups are not folders.

### Editing (live render only)

In live render mode every page has an **Edit** button. It opens the page's
Markdown in a text box; **Save** writes the `.md` file straight back to the
folder, **Cancel** throws the changes away. The browser may ask for
permission to write to the folder. Set `editButton: false` in `config.js` to
hide the button: the wiki still reads the live folder, it just cannot be
edited from this copy.

Files can also be brought in by dropping or pasting them on the editor, or on
the dotted rectangle in the save bar that names what it takes: images land in
an `img/` folder
beside the page under a stamped name (`Basics_2026-12-14-1030.png`), anything
else in an `attachments/` folder under the name it was dropped with, and the
matching Markdown link — `![…](img/…)` or `[…](attachments/…)` — is inserted
at the caret. The link autocomplete knows a deposited image at once. An
attachment whose name is already taken is asked about first: replacing it
destroys the old file, the wiki keeps no history.

Beside the page list, live mode shows two small **+** buttons — one above the
tree and one on each folder: they create a page or a new folder, each
asked in a modal input for the name (the page's `.md` is added for you with
the `title:` and `tags:` lines and the `# heading` already filled in from
that name, and the new page opens once created). Names with `:` `/` `\` `*` `?`
`"` `<` `>` `|`, a leading dot or a trailing dot are refused, as is any name
already taken. Next to every page, listed text file and folder sit a small rename button (a
text cursor in a field) and a trash button — with a mouse they are larger
and show only on the row under the cursor, on a touch-only screen they are
small and always shown: the first renames it in place — the old name is pre-filled
and you confirm by Enter — and the trash deletes that file, or the whole
folder and everything inside it. Both first show a modal spelling out what
is at stake: renames and moves do **not** rewrite the wiki links and
relative links that point at the renamed path, and nothing deleted can be
undone. Folders the scan finds — empty ones included — show in the tree
even before they hold any page. Pages and folders are also draggable: drop
one on a folder (or on the empty sidebar area for the top level) and a
confirm modal names the exact move and lists the risks — relative links and
image paths inside the moved pages are **not** rewritten and may break;
the move is copy-then-delete, so closing the tab mid-move of a big folder
can leave it half-moved. Only the explicit Move button acts; Esc, backdrop
clicks and Cancel all back out. A folder can never be moved into itself,
and a move never overwrites an existing name.
`editButton: false` hides all of this: no create, delete or drag.

That box is a real Markdown editor (vendored EasyMDE, CodeMirror 5 inside):
headings, emphasis, lists, links and `[[wiki links]]` are coloured as you type,
and a small toolbar covers bold, italic, strikethrough, heading, link, quote,
code, lists,
table and undo/redo. On a row of its own below them, dropdowns for this wiki's
own formats: **alert** (`> [!NOTE]` and friends, each entry in its alert's
colour), **fold** (foldable `::: fold` sections), **block** (named `::: blocks`)
and **tabs** (a two-panel `::: tabs` scaffold), plus **badge** and
**button** — the last two also list the colours, each entry shown in the colour
it produces: a badge entry inserts the colour's own name — `@{green ` with the
caret inside — so whatever you type next becomes green pill text (custom
`badgeColors` names from `config.js` work the same way), a button entry adds
the `{color}` suffix.
Each inserts the snippet at the
caret, wrapping whatever text you had selected. Its buttons show words instead
of icons because the wiki
ships no icon font, and EasyMDE's own preview button is left off — its preview
uses a different Markdown engine, so `[[links]]` and `:::` boxes would come out
wrong there. Instead the bottom bar has a **Preview** button (left of Save):
it renders your draft with the wiki's very own engine as a modal over the
whole window, so the preview is exactly what saving would produce, `[[links]]`,
badges and `:::` boxes included; close it by clicking outside it, pressing Esc
or clicking Preview again. Nothing is fetched from the internet. The **Save** and **Cancel**
buttons stay pinned to the bottom of the window while you scroll a long file,
and so does the formatting toolbar, right under the top bar.

While you type a link, the editor offers **autocomplete** for file names (names
with spaces included): after `[[` it lists the pages whose name contains what you
typed (completing to the bare slug), after `![alt](` it lists the **images** it
found in the folder, and after `[text](` it lists both (completing to the path
rooted at the KB with `/` — `![](/images/pic.png)` points at the same picture no
matter which folder the edited page sits in — plus `.md` for a page, an image
already carrying its extension, and the closing `)`). The hits come **ranked,
not alphabetical**: entries in the edited page's own folder first (then folders
touching it, then the rest), a match in the file's own name beats one in a
folder name, and a prefix match beats a mid-word one. Click an entry, or use
↑ ↓ and Enter/Tab; Esc closes
the list. The list is the wiki's own index, so it follows renames and new
files with no setup, and it works on huge folders because only the matches are
shown. The offline snapshot lists pages only: `data.js` carries the `.md` files,
never the images.

Put the wiki on a shared network drive and several people can work on it with
no server: everyone opens `index.html` from the drive in Chrome or Edge and
picks the same folder. Each open wiki checks the folder every 5 seconds and
shows changes made by others (it pauses while the tab is in the background).
While you are editing, you cannot switch folders: **Open another folder…**
does nothing and **Back to bundled (data.js)** disappears from the menu for as
long as the editor is open — save or cancel first.

- While you edit, the wiki checks every 5 seconds whether someone else saved
  the same page. If they did, a banner says so and offers **Merge their changes
  into mine** and **Show what changed**. The banner stays at the top of the
  screen while you scroll, so you see it wherever on the page you are working.
  Nothing happens to your text until you click Merge. Chrome checks less often
  in background tabs, so in a tab you are not looking at the banner can be up
  to a minute late.
- Merging works on whole lines, like `git merge`: edits on different lines are
  combined, and the cursor stays on the line you were typing. Merging replaces
  the text box contents, so Ctrl Z cannot undo past it. While a clash waits for
  your choice, the editor toolbar is disabled too.
- If you both changed the same or neighbouring lines, each clash is shown with
  their lines and yours, and you pick **Keep mine**, **Keep theirs** or **Keep
  both**. The text box is read-only until every clash is decided. A paragraph is often
  one line in Markdown, so two edits to the same paragraph usually clash.
- **Save** merges the same way if someone saved since your last merge. If the
  edits clash, nothing is written, the page scrolls up to the clashes, and you
  choose as above, then save again.
- Two saves landing at nearly the same moment can still overwrite one another:
  there is no real locking without a server, and on a slow drive the
  unprotected moment lasts as long as the write itself.
- Merging is instant on wiki-sized pages. Its cost grows with the square of the
  stretch between someone's first and last changed line: an edit at the top and
  bottom of a 5,000-line page takes about 0.2 s and 100 MB of memory, of a
  10,000-line page about 0.7 s and 400 MB.
- Pages are saved as UTF-8 text without a byte-order mark. A page in another
  encoding (for example Windows "ANSI") cannot be edited here; convert it to
  UTF-8 first. If someone saves the page in another encoding while you edit
  it, Save refuses and keeps your text. The wiki recognises such pages by the
  character `�`, so a page that contains a literal `�` cannot be edited or
  saved over here either.
- A file with Windows line endings keeps them when saved.
- Leaving the page while editing discards unsaved changes.
- After every save, a message pops up in the middle of the screen confirming it.
  When the folder you picked is the wiki folder — the one holding `index.html`
  and `articles/` — the wiki rewrites the bundled `data.js` beside it a couple of
  seconds later, so wikis opened without live render see the edit too. When the
  folder you picked is the Markdown folder itself, `data.js` sits out of reach and
  the message reminds you to re-run the build instead.
- Firefox and Safari cannot write to a folder, so they get no Edit button and
  only see the bundled `data.js` snapshot, which does not include edits until
  someone re-runs the build.
- Pages can contain HTML, and the wiki runs it as is. Anyone who can write to
  the folder can therefore run script in everyone else's browser, so share
  the folder only with people you trust.

## Settings

Local-first means settings live in the file, not in the UI. The repo ships
`config.js.example`; copy it to `config.js` — that copy is yours and no upgrade
touches it — then edit it:

```javascript
window.WIKI = {
  maxResults: 200,   // maximum number of search results to display
  searchWidth: 50,   // results panel width as % of the window; 10–100 (full width at 760px and below)
  searchHeight: 60,  // results panel max height as % of the window; 10–100
  wikiName: 'Local Wiki', // shown in the topbar and as "Page — name" tab titles
  tocSide: 'left',   // 'left' (sidebar) or 'right' (rail beside the article)
  tocLevels: 3,      // heading levels shown in the TOC (H1..Hn); 1–6
  pageWidth: 70,     // article column width as % of the reading area; 10–100 (full width at 760px and below)
  foldersOpen: false, // start with the sidebar folders expanded (false = all collapsed)
  editButton: true,  // false hides the Edit button: live render reads the folder but never edits it
  landingPage: '', // page opened on load (a slug like 'English/Guides/Basics'); '' = generated home
  sidebarOrder: 'files', // 'files' (pages then folders) | 'folders' | 'alpha' (mixed alphabetical)
  imageExts: ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'], // images read in live-render mode; bundled mode needs no list — the browser paints any format
  fileExts: ['zip', 'tar', 'gz', 'tgz', 'bz2', 'xz', '7z', 'rar', 'msg', 'eml', 'xls', 'xlsx', 'doc', 'docx', 'csv', 'pdf'], // 📎 attachments linked from pages: opened natively or downloaded; live mode reads them on click
  // brandIcon: '📚',     // left out = built-in logo; any emoji/character replaces it; '' hides it
  favicon: '',            // tab icon: image file next to index.html, URL, or data: URI; '' = built-in logo
  expandOnPrint: true,    // open every fold section when printing; false keeps folds as you left them
  language: '',           // interface language: 'en' or 'fr' built in; '' = your browser's language if a pack exists, else 'en'
  // languages: { de: { save: 'Speichern', preview: 'Vorschau' } }, // your own pack: key list in app.js uiDict(); missing keys fall back to English
  // ui: { save: 'Stocker', preview: 'Aperçu' }, // replace single interface strings, any language; wins over language
  badgeColors: {     // first words of @{ badges } that get a color
    green: ['stable', 'ok', 'done', 'active', 'success', 'passed', 'shipped', 'final'],
    yellow: ['draft', 'wip', 'todo', 'pending', 'review', 'progress', 'untested'],
    red: ['error', 'failed', 'fails', 'failing', 'broken', 'danger', 'urgent', 'deprecated'],
    blue: ['info', 'new', 'beta', 'note', 'preview'],
    purple: ['alpha', 'experimental', 'planned', 'idea']
    // your own color: words + a color, pill CSS generated for you:
    // mauve: { words: ['plum', 'lilac'], color: '#a371f7' }
  }
};
```

Every key has a built-in default, so an older `config.js` keeps working when a new
version adds settings.

**Interface language.** `language: 'fr'` (or `'en'`) labels every word the app shows —
search, topbar, theme button, the editor and its conflict-resolution UI, toasts. Left at
`''`, the browser's own language decides when a pack exists for it. Two English packs
ship inside `app.js` (`uiDict()`); add your own language there — in `config.js`, which
is yours and survives wiki upgrades:

```js
language: 'de',
languages: { de: { save: 'Speichern', preview: 'Vorschau', edit: 'Bearbeiten', /* … */ } },
```

Copy the key list from `app.js` `uiDict()`; a half-filled pack is fine, missing keys
fall back to English. For one-off wording changes in any language there is also `ui`:

```js
ui: { save: 'Stocker' }, // wins over everything
```

Article text
and the markdown-syntax tooltips in the editor toolbar (the `> [!NOTE]` and `::: fold`
snippets) are not translated — your articles are already in your language.

## Upgrading the wiki code

Your `config.js`, `user.css` and `articles/` are yours; everything else is the
app. The repo ships the first two as `config.js.example` and `user.css.example`:
copy them once, and from then on git ignores them and dropping a new version on
top of the folder (index.html, style.css, app.js, build.sh/bat, vendor/)
never replaces them. Then re-run the build. Style tweaks go in `user.css`,
which loads after `style.css` — override the `--bg`/`--accent`
etc. variables or any selector there instead of editing `style.css` (the edit box
is `.EasyMDEContainer .CodeMirror`, the toolbar `.editor-toolbar`).

## Single-file version

`index-all.html` is `index.html` with `app.js`, `style.css`, `config.js`,
`user.css` and everything in `vendor/` (KaTeX fonts included) inlined. It needs
only `data.js` next to it, so put it beside `articles/` and the build script,
run the build, and open it. It carries `config.js` and `user.css` as they were
when it was built, so edits to those two files reach it at the next rebuild.

The bundle is minified, then gzip-compressed inside a small loading page. The
browser decompresses and opens the complete document before the app starts;
`data.js` stays beside it. Opening the bundle requires native `DecompressionStream`
support in a current browser. No network download is needed for decompression.

Debug using `index.html` and the source JavaScript files
before bundling. To rebuild locally, install the build dependency with `npm ci`,
then run `node bundle.js`. Minification changes only the generated file.
The lockfile pins the minifier and JavaScript compressor. Gzip uses a fixed
timestamp and platform header, so identical source files and locked dependencies
produce identical bundle bytes across supported operating systems and Node.js
versions. Use `npm ci` to reproduce the locked dependency versions.

`index-all.html` is generated. CI rebuilds it on `main` after each merge and
commits the result. Do not edit or commit it yourself.

## Markdown conventions

Frontmatter (optional):

```yaml
---
title: My Page            # else: first H1, else filename
tags: one, two            # inline list — or a YAML list
---
```

Everything else is standard Markdown, plus:

````markdown
Inline math $a^2+b^2=c^2$, display math:

$$\int_0^1 x\,dx = \tfrac{1}{2}$$

```mermaid
graph LR
  A[Markdown] --> B[HTML]
```
````

A footnote.[^1]

[^1]: Written at the bottom of the file.

GitHub-style alerts (note, tip, important, warning, caution):

> [!NOTE]
> A boxed callout. A custom title after the marker is allowed.

Block containers (any name):

```
::: tip
Anything between the markers, styled by the name.
:::
```

Tab panels (button bar, first tab active by default):

````
::: tabs
::: tab: Node
```js
console.log('tabbed');
```
:::
::: tab: Python
```python
print('tabbed')
```
:::
:::
````

Foldable sections (collapsed behind a clickable title; `fold!` starts open, no title uses the browser's default label):

```
::: fold Implementation notes
Any Markdown inside, click the title to open or close.
:::
```

Inline badges (small pill, anything between `@{` and `}`; known statuses like `draft` or `stable` get a color — word list in the settings block). A colour name followed by a space is a modifier and is left out of the displayed text: `@{red deploy failed}` is a red pill showing “deploy failed”; word entries like `draft` keep showing. Add your own colors in the settings block: `mauve: { words: ['plum', 'lilac'], color: '#a371f7' }` styles the pill (tinted background and border like the built-ins), shows up in the editor's **badge** menu, and colours the menu entry too; a name-only word list stays the gray pill unless you style `.badge--name` in `user.css`):

```markdown
This page is @{draft} and the plugin is @{v1.0} stable.
```

Button links — any link prefixed with `@` renders as a button (works with `[[wiki links]]` too; an optional `{green|yellow|red|blue|purple}` suffix sets the fill color):

```markdown
@[Get started](English/Guides/Basics.md) @[[Advanced|see what's advanced]]
```


Link resolution:

- `[[Stem]]` (no slash) matches any file stem in the whole KB,
  case-insensitively; `[[Stem|alias]]` changes the displayed text. If
  several files share a stem, the shallowest one wins.
- `[[sub/name]]` (with a slash) is an exact path from the `articles/` root —
  no `..`, case-sensitive.
- Plain `.md` links are relative to the current page's folder
  (`./` and `../` work; a leading `/` is root-absolute), case-sensitive.
- Spaces in a file or folder name work in every link form — `[[My Page]]`,
  `[x](My File.md)`, `![pic](Some Dir/My Pic.png)`, attachments included. Plain
  Markdown normally needs `<My File.md>` or `%20` there; the wiki encodes them
  for you, and both spellings keep working.

## How it works

```
articles/*.md ──build.sh──▶ data.js ─┐
                                     ├─▶ index.html + app.js (render in browser)
folder ──File System Access API──────┘
```

- `data.js` is a plain array of `{slug, mtime, content}` — content base64'd,
  decoded in JS. The build can stay trivial because titles/tags are parsed at
  load time, never at build time.
- `slug` is the page path relative to `articles/` and doubles as the URL
  fragment (`#Guides/Basics`).
- Render pipeline: frontmatter → `[[wiki]]`/`.md` link rewriting →
  markdown-it + footnotes → KaTeX auto-render → highlight.js → mermaid.
- All libraries are vendored in `vendor/` (single-file UMD builds, no dynamic
  imports) so the site never needs the internet. To upgrade a library,
  download its new release file and replace it — no build or install step.
  One exception: `vendor/mdit-extras.js` (the `:::` container + `> [!NOTE]`
  alert plugins, written against markdown-it's internal block-rule API) can
  break if you swap `markdown-it.min.js`; re-run `node test-render.js`
  after any vendor change.
- Wunderbaum's script, stylesheet and license are in `vendor/`. Its expanders
  use local styles, without an icon font. `bundle.js` embeds the library and
  its license in `index-all.html`; no runtime package installation or network
  connection is required.
- Sidebar browser checks run with `npm ci`, `npx playwright install chromium`,
  then `node test-sidebar.js`. Playwright is a development dependency only.
  The checks use temporary local files and a simulated live folder, including
  create/rename/delete dialogs, drag and drop, editing, filtering and keyboard
  navigation. `node benchmarks/integration.js` compares complete bundled-mode
  navigation with the recorded pre-integration commit on 10,000 pages and
  writes `benchmarks/integration-results.json`.

## Project layout

```
index.html        the frame (layout + UI chrome, no logic)
style.css         styling
user.css.example  template for your style tweaks — copy to user.css (yours, survives upgrades)
config.js.example template for your settings — copy to config.js (yours, survives upgrades)
app.js            all logic: loaders, renderer, search, navigation
data.js           generated snapshot of articles/ (rebuild, don't edit)
build.sh          offline rebuild — bash
build.bat         offline rebuild — Windows (runs build.js through cscript)
build.js          the same rebuild as WSH JScript — what build.bat feeds cscript, not node
articles/         the knowledge base (sample pages included)
vendor/           markdown-it, mdit-extras, highlight.js, KaTeX (+fonts), mermaid, EasyMDE, Wunderbaum
test-render.js    smoke test: node test-render.js (run after upgrading vendor/)
test-app.js       smoke test: node test-app.js (link/footnote source passes)
index-all.html    generated by CI on main (don't edit): index.html with everything but data.js inlined
bundle.js         writes index-all.html (CI runs node bundle.js)
test-bundle.js    smoke test: node test-bundle.js (bundle.js output)
test-sidebar.js   browser checks: node test-sidebar.js (requires Playwright Chromium)
make-stress-folder.js  writes a big test folder: node make-stress-folder.js <folder>
```

## Limitations

The quick list; the full picture — what it is for, the hard lines, and when to
pick something else — in [LIMITS.md](LIMITS.md).

- Live render: Chrome/Edge only; the remembered folder is per-browser and per-origin,
  and some Chrome builds on `file://` may re-ask for permission between sessions
- Search is substring matching — plenty for a local KB
- Bundled mode is a snapshot: new pages need a rebuild (or use live render with
  the wiki folder picked — it rewrites `data.js` after every change)
- Bundled images are plain files: keep the `articles/` folder next to `index.html` (the wiki folder is the unit you copy or serve)
- `file:///…` refs (images/links outside `articles/`) only load when the wiki itself is opened via `file://`; browsers block them over `http(s)`. Out-of-KB `.md` links open as raw text — KB pages must live in `articles/`

## Disclaimer

This was developed with the help of a local LLM.
