/* Local Wiki — no server, fully offline after build.
 * Frame = index.html; knowledge = markdown; rendered on the fly.
 * Two loaders: bundled (data.js) always works; live (File System Access) in Chrome/Edge.
 */
(function () {
  'use strict';

  // ---------- tiny helpers ----------
  function el(id) { return document.getElementById(id); }
  function usesDarkScheme(scheme, systemDark) { // same rule the browser uses to resolve light-dark() in style.css
    const allowed = scheme.split(' ');
    return allowed.includes('dark') && (systemDark || !allowed.includes('light'));
  }
  function nextTheme(t) { return { system: 'light', light: 'dark', dark: 'system' }[t]; } // the theme button cycles System → Light → Dark
  function isSearchShortcut(e, mac) { // Cmd K on a Mac, Ctrl K elsewhere; Ctrl K on a Mac keeps its text-field meaning (delete to end of line)
    return (mac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k';
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function b64toUtf8(b64) {
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, function (c) { return c.charCodeAt(0); });
    return new TextDecoder('utf-8').decode(bytes);
  }
  function titleOf(slug) { return PAGES[slug] ? PAGES[slug].title : slug; }

  // ---------- markdown engine ----------
  const md = window.markdownit({ html: true, linkify: true, typographer: false, breaks: false });
  const defValidateLink = md.validateLink.bind(md); // markdown-it blocks non-http schemes for links AND images; let file:// through (works when the wiki itself runs on file://, browsers block it over http — nothing more we can do)
  md.validateLink = function (u) { return /^file:\/\/\//i.test(u) || defValidateLink(u); };
  if (window.MditExtras) { md.use(MditExtras.container); md.use(MditExtras.alerts); md.use(MditExtras.tabs); md.use(MditExtras.badges); md.use(MditExtras.buttons); } // ::: containers, > [!NOTE] alerts, ::: tabs, @{ badges }, @[button links]
  function injectBadgeColors() { // user badge colours from config.js ({ words: [...], color: '#hex' }): paste the same pill CSS style.css defines for the built-ins, so rendered badges AND the editor menu entries wear it
    if (!window.MditExtras) return;
    var C = window.MditExtras.badgeCustomColors(), css = '';
    for (var k in C) css += '.badge--' + k + ' { color: ' + C[k] + '; background: color-mix(in srgb, ' + C[k] + ' 12%, transparent); border-color: color-mix(in srgb, ' + C[k] + ' 40%, transparent); }\n';
    if (css) { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }
  }
  injectBadgeColors();
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  function currentMermaidTheme() { return usesDarkScheme(getComputedStyle(document.documentElement).colorScheme, systemDark.matches) ? 'dark' : 'default'; }
  function syncScheme() { document.documentElement.dataset.scheme = usesDarkScheme(getComputedStyle(document.documentElement).colorScheme, systemDark.matches) ? 'dark' : 'light'; } // publish the mode on screen for CSS that cannot see the theme button's inline choice: the per-mode logo recipe in user.css.example keys off [data-scheme]; the <head> script sets the same attribute for first paint
  function initMermaid(theme) { if (window.mermaid) { try { mermaid.initialize({ startOnLoad: false, theme: theme }); } catch (e) {} } }
  let mermaidTheme = currentMermaidTheme();
  initMermaid(mermaidTheme);

  // ---------- state ----------
  const WIKI = window.WIKI || {}; // settings live in config.js; every key has a built-in default
  let RAW = [];                 // [{slug, mtime, content}]
  let BUNDLED = Object.create(null);// slug -> data.js text: what titles, tags and the search box answer with for live pages whose text has not been read yet (the lazy read fills the gap, build.sh refreshes this)
  let PAGES = Object.create(null);             // slug -> {slug,title,folder,tags,mtime,content,links}
  let IMAGES = Object.create(null);            // "folder/file.png" (KB-root-relative) -> {ms?,size?,src?}: the walks only name the images they list, and imageBytes stats/reads them at view time
  let scanCache = Object.create(null);         // path -> {ms,size,...} from the last scan plus the page text read so far: a file whose timestamp and size match keeps its entry, so a rescan touches nothing and pageText fills the text at view time
  let TEXTRAW = [];
  let FILES = Object.create(null);
  let STEM = Object.create(null);              // lowercased filename stem -> [slugs]
  let mode = 'bundled';
  let showAllText = false;
  let folderTexts = { folder: null, items: [] };
  let shownResults = '';
  let textRender = null;
  let foregroundRead = null;
  const heavyTextBytes = 1000000;
  // the edit pencil, shared with the rename button: one glyph for "change this", not two drawings
  const PENCIL_PATH = '<path d="M2.5 13.5l.6-2.8 8-8 2.2 2.2-8 8zM10.6 3.2l2.2 2.2" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  let sidebarSort = 'title';
  let wrapLines = true;         // break the long lines in the editor, or let them run past the edge; CodeMirror's lineWrapping
  let lineNums = false;         // show the gutter with the line numbers; CodeMirror's lineNumbers
  let activeTag = '';
  let extensionSamples = Object.create(null);
  let liveHandle = null;       // FileSystemDirectoryHandle, once connected: the KB folder, which is articles/ under the wiki folder when there is one
  let wikiHandle = null;       // the folder the picker was actually pointed at — the wiki copy itself, and the only handle that can reach data.js
  let folderFocus = '';        // the folder of the page or sidebar row last opened: a first walk still in flight reads it, and the path down to it, before the folders waiting their turn
  let loadLog = [], looseSteps = [], loadLogOpen = false, rereadLoad = null, openAsk = null;
  let lastAction = 0;
  let liveUnread = Object.create(null);
  let liveDirs = [];           // every folder the live scan saw, empty ones included: the sidebar seeds its folder rows from here
  let liveListed = null;       // prefixes the walk has listed itself: a seeded folder missing from here is still waiting, not empty; null while no live scan is on screen
  let lastRefresh = 0;         // debounce for focus auto-refresh
  let pollEvery = 5000;        // wait before the next live poll, in ms — pollLive grows it when a stamp walk cannot finish in 5 s
  let nextPoll = 0;            // when the 1 s heartbeat is next allowed to poll
  let liveStamp = '';
  let editing = null;
  let editNext = null;          // slug of a page we just created and want to drop straight into editing; consumed by the first render of that page
  let treeOpen = null;         // folders the user opened/closed by hand (path -> bool); survives every sidebar redraw
  let sidebarTree = null, sidebarState = null, sidebarReady = false, sidebarSyncing = false, sidebarFolders = [], sidebarPage = null, sidebarToc = '';
  let shownPage = '';
  let loading = null;
  let liveWarned = false;       // the read-from-disk warning rides the first live activation of the page load, once
  let tocHtml = '';            // current page's TOC, injected into the sidebar or rail
  let tocActive = '';
  const tocSide = (WIKI.tocSide === 'right') ? 'right' : 'left'; // from the settings in config.js
  const narrowMq = window.matchMedia('(max-width: 760px)'); // drawer breakpoint — keep in sync with the @media block in style.css
  function intSetting(v, lo, hi, def) { return Math.min(hi, Math.max(lo, parseInt(v, 10) || def)); }
  const tocLevels = intSetting(WIKI.tocLevels, 1, 6, 3); // TOC heading depth, 1–6
  const foldersOpen = WIKI.foldersOpen === true; // start with the sidebar folders expanded
  const editButton = WIKI.editButton !== false; // false hides the live-render Edit button: live folder, read-only wiki
  const landingPage = typeof WIKI.landingPage === 'string' ? WIKI.landingPage : ''; // page opened at empty hash; '' = generated home
  const sidebarOrder = (WIKI.sidebarOrder === 'folders' || WIKI.sidebarOrder === 'alpha') ? WIKI.sidebarOrder : 'files'; // 'folders' | 'files' | 'alpha'
  document.documentElement.style.setProperty('--page-w', intSetting(WIKI.pageWidth, 10, 100, 70) + '%'); // article width cap, 10–100%
  document.documentElement.style.setProperty('--search-w', intSetting(WIKI.searchWidth, 10, 100, 50) + '%'); // search panel width, 10–100% of the window
  document.documentElement.style.setProperty('--search-h', intSetting(WIKI.searchHeight, 10, 100, 60) + 'vh'); // search panel max height, 10–100% of the window
  const wikiName = (typeof WIKI.wikiName === 'string' && WIKI.wikiName.trim()) ? WIKI.wikiName.trim() : 'Local Wiki'; // shown in topbar + tab titles
  document.querySelector('.brand-name').textContent = wikiName;
  if (typeof WIKI.brandIcon === 'string') { // unset keeps the built-in mark; '' hides it; any other text replaces it
    const mark = document.querySelector('.brand-mark');
    if (WIKI.brandIcon) { mark.textContent = WIKI.brandIcon; mark.classList.add('brand-glyph'); } else mark.remove();
  }
  if (typeof WIKI.favicon === 'string' && WIKI.favicon) el('favicon').href = WIKI.favicon; // custom tab icon: file next to index.html, any URL, or a data: URI
  const expandOnPrint = WIKI.expandOnPrint !== false; // open every fold in the article right before printing, restore after

  // ---------- interface language ----------
  function uiDict() { // every word the app itself shows; en is the fallback for keys a language is missing. Languages other than en/fr: add yours through config.js `ui`
    return {
      en: {
        langCode: 'en',
        menu: 'Menu', search: 'Search pages…', clearSearch: 'Clear search',
        modeTitle: 'Where pages come from: bundled snapshot (data.js) or a connected live folder',
        themeTitle: 'Theme: %1 (click for %2)', themeSystem: 'System', themeLight: 'Light', themeDark: 'Dark',
        refreshTitle: 'Re-read the connected folder now (live mode)',
        btnBundled: 'Back to bundled (data.js)', btnLoadLog: 'Load log', copyLog: 'Copy the log', clearLog: 'Clear the log', resizeLog: 'Drag to resize the log', btnOpenAnother: 'Open another folder\u2026', btnBundledTitle: 'Leave live render and go back to the bundled data.js snapshot. This wiki then forgets the folder until you pick one again.',
        btnLive: 'Live render a folder\u2026', btnLiveTitle: 'Point the wiki at your markdown folder for live rendering (one-time, remembered).',
        resizer: 'Drag to resize the sidebar',
        linkedFrom: 'Linked from', notFound: 'Not found', noPageAt: 'No page at',
        home: 'Home', recent: 'Recent', allPages: 'All pages', tagPrefix: 'Tagged: ', noPages: 'No pages yet. Add <code>.md</code> files to <code>articles/</code> and run the build, or use',
        notText: 'Not text', emptyTree: 'No pages.', treeLabel: 'Pages', folderUnread: 'Not read yet', notScanned: 'not scanned yet', loadingFolder: 'Reading your folder\u2026 this can take a while on a network drive.', liveWarning: 'Pages are read straight from the folder when you open them: expect a moment of delay on a slow drive. Titles, tags and search answer from the last build \u2014 run the build script (or open the page) to refresh them.',
        copyCode: 'Copy code snippet', noResults: '\u2014 no results \u2014',
        matchesNote: '%1 matches &mdash; showing the first %2. Edit <code>maxResults</code> in config.js to see more.',
        hit: '%1 hit', hits: '%1 hits',
        edit: 'Edit', newPage: 'New page', newFolder: 'New folder',
        renamePage: 'Rename page', renameFolder: 'Rename folder', renameFile: 'Rename file',
        renamePageTitle: 'New name for the page &ldquo;%1&rdquo; (without .md)', renameFolderTitle: 'New name for the folder &ldquo;%1&rdquo;', renameFileTitle: 'New name for the file &ldquo;%1&rdquo;',
        renameGo: 'Rename',
        riskRenamePage: 'Wiki links like [[%1]] and relative links pointing at this page are NOT rewritten and may break.',
        riskRenameFolder: 'Relative links pointing into the folder are NOT rewritten and may break; the whole folder is moved file by file.',
        riskRenameFile: 'Links pointing at this file are NOT rewritten and may break.',
        delPage: 'Delete page', delFolder: 'Delete folder', delFile: 'Delete file',
        couldNotDelete: 'Could not delete: ',
        delPageTitle: 'Delete the page &ldquo;%1&rdquo;?', delFolderTitle: 'Delete the folder &ldquo;%1&rdquo;?', delFileTitle: 'Delete the file &ldquo;%1&rdquo;?',
        movePageTitle: 'Move the page &ldquo;%1&rdquo; into %2?', moveFolderTitle: 'Move the folder &ldquo;%1&rdquo; into %2?', moveFileTitle: 'Move the file &ldquo;%1&rdquo; into %2?',
        moveRoot: 'the top level',
        riskNoUndo: 'This cannot be undone.',
        riskDelFolder: 'Every page and file inside the folder is deleted too.',
        riskLinks: 'Relative links and image paths inside the moved pages are NOT rewritten and may break.',
        riskTab: 'Do not close this tab until the sidebar updates: a big folder takes a moment to move, and closing mid-move can leave it half-moved.',
        moveGo: 'Move', deleteGo: 'Delete',
        moveIntoSelf: 'A folder cannot be moved into itself.',
        couldNotMove: 'Could not move: ',
        promptPageName: 'New page name (without .md)', promptFolderName: 'New folder name',
        createGo: 'Create',
        nameTaken: 'A file or folder with that name already exists.',
        nameBad: 'Invalid name: empty, hidden (leading dot), or containing / \\ : * ? " < > |.',
        couldNotCreate: 'Could not create: ', folderCreated: 'Folder created.', couldNotOpen: 'Could not open: ',
        pageCut: 'This page is %1 bytes; only the first %2 are shown, and it cannot be edited here.', pageTooBig: 'This page is now over %1 bytes and cannot be edited here.',
        utf8Note: 'This page is not saved as UTF-8 text, so saving it here would damage its special characters. Convert it to UTF-8 in a text editor first.',
        notUtf8Error: 'someone saved this page in a format other than UTF-8 text, so saving here would damage its special characters. Your text is still in the box; convert the file to UTF-8 in a text editor, then save again.',
        preview: 'Preview', save: 'Save', cancel: 'Cancel', close: 'Close', previewHint: 'Click outside or press Esc to close.', wrapLines: 'Break the long lines in the editor', lineNums: 'Line numbers in the editor',
        dropZone: 'drag and drop or paste files here: images land in img/ beside the page, everything else in attachments/',
        depositBusy: 'writing %1\u2026',
        dropVeil: 'drop to add the file to this page',
        replaceTitle: 'Replace the file?', replaceRisk: 'The dropped copy overwrites %1 in attachments/, and the wiki keeps no history, so the old one is gone.', replaceGo: 'Replace',
        depositFail: 'The file could not be written to the folder.',
        saving: 'Saving\u2026', couldNotSave: 'Could not save: ',
        savedToast: 'Saved. Re-run the build (build.sh, or build.bat on Windows) to refresh the bundled snapshot, so wikis opened without live render see this edit.',
        savedSnapshot: 'Saved. The bundled snapshot beside this wiki’s index.html refreshes itself, so wikis opened without live render see this edit.',
        snapshotBuilt: 'Bundled snapshot built %1',
        conflictOnSave: 'Someone else saved this page while you were editing, on the same lines as you. Nothing was saved: choose what to keep above, then Save again.',
        someoneSaved: 'Someone else saved this page while you were editing.', mergeBtn: 'Merge their changes into mine', changesBtn: 'Show what changed',
        conflictsIntro: 'Your edit and theirs changed the same lines. For each place below, choose what to keep; the text box unlocks once every one is decided.',
        theirs: 'Theirs', yours: 'Yours', keepMine: 'Keep mine', keepTheirs: 'Keep theirs', keepBoth: 'Keep both',
        mergedMsg: 'Their changes are merged into your text. Check it, then Save.',
        tbBold: 'Bold', tbItalic: 'Italic', tbStrike: 'Strikethrough', tbHeading: 'Heading', tbQuote: 'Quote', tbCode: 'Code',
        tbUL: 'Generic List', tbOL: 'Numbered List', tbTable: 'Insert Table', tbUndo: 'Undo', tbRedo: 'Redo'
      },
      fr: {
        langCode: 'fr',
        menu: 'Menu', search: 'Rechercher une page\u2026', clearSearch: 'Effacer la recherche',
        modeTitle: 'D\u2019où viennent les pages : instantan\u00e9 embarqu\u00e9 (data.js) ou dossier en direct connect\u00e9',
        themeTitle: 'Th\u00e8me : %1 (cliquer pour %2)', themeSystem: 'Syst\u00e8me', themeLight: 'Clair', themeDark: 'Sombre',
        refreshTitle: 'Relire le dossier connect\u00e9 maintenant (mode en direct)',
        btnBundled: 'Revenir au mode embarqu\u00e9 (data.js)', btnLoadLog: 'Journal de chargement', copyLog: 'Copier le journal', clearLog: 'Effacer le journal', resizeLog: 'Faire glisser pour redimensionner le journal', btnOpenAnother: 'Ouvrir un autre dossier\u2026', btnBundledTitle: 'Quitter le rendu en direct et revenir \u00e0 l\u2019instantan\u00e9 data.js. Le wiki oublie alors le dossier jusqu\u2019\u00e0 ce que vous en re-choisissiez un.',
        btnLive: 'Rendu en direct d\u2019un dossier\u2026', btnLiveTitle: 'Pointer le wiki vers votre dossier markdown pour le rendu en direct (une seule fois, m\u00e9moris\u00e9).',
        resizer: 'Faire glisser pour redimensionner la barre lat\u00e9rale',
        linkedFrom: 'Li\u00e9 depuis', notFound: 'Introuvable', noPageAt: 'Aucune page \u00e0',
        home: 'Accueil', recent: 'R\u00e9cents', allPages: 'Toutes les pages', tagPrefix: 'Tag\u00e9 : ', noPages: 'Aucune page pour l\u2019instant. Ajoutez des fichiers <code>.md</code> dans <code>articles/</code> et lancez le build, ou utilisez',
        notText: 'Non texte', emptyTree: 'Aucune page.', treeLabel: 'Pages', folderUnread: 'Pas encore lu', notScanned: 'pas encore explor\u00e9', loadingFolder: 'Lecture de votre dossier\u2026 cela peut \u00eatre long sur un lecteur r\u00e9seau.', liveWarning: 'Les pages sont lues sur le disque quand vous les ouvrez : comptez un court d\u00e9lai sur un lecteur lent. Titres, tags et recherche r\u00e9pondent avec la derni\u00e8re compilation \u2014 lancez le script de build (ou ouvrez la page) pour les rafra\u00eechir.',
        copyCode: 'Copier le code', noResults: '\u2014 aucun r\u00e9sultat \u2014',
        matchesNote: '%1 r\u00e9sultats \u2014 voici les %2 premiers. Modifiez <code>maxResults</code> dans config.js pour en voir plus.',
        hit: '%1 trouv\u00e9', hits: '%1 trouv\u00e9s',
        edit: 'Modifier', newPage: 'Nouvelle page', newFolder: 'Nouveau dossier',
        renamePage: 'Renommer la page', renameFolder: 'Renommer le dossier', renameFile: 'Renommer le fichier',
        renamePageTitle: 'Nouveau nom pour la page &laquo;&nbsp;%1&nbsp;&raquo; (sans .md)', renameFolderTitle: 'Nouveau nom pour le dossier &laquo;&nbsp;%1&nbsp;&raquo;', renameFileTitle: 'Nouveau nom pour le fichier &laquo;&nbsp;%1&nbsp;&raquo;',
        renameGo: 'Renommer',
        riskRenamePage: 'Les liens de type [[%1]] et les liens relatifs qui pointent vers cette page ne seront PAS réécrits et risquent d’être cassés.',
        riskRenameFolder: 'Les liens relatifs qui pointent vers le dossier ne seront PAS réécrits et risquent d’être cassés ; tout le dossier est déplacé fichier par fichier.',
        riskRenameFile: 'Les liens qui pointent vers ce fichier ne seront PAS réécrits et risquent d’être cassés.',
        delPage: 'Supprimer la page', delFolder: 'Supprimer le dossier', delFile: 'Supprimer le fichier',
        couldNotDelete: 'Suppression impossible : ',
        delPageTitle: 'Supprimer la page &laquo;&nbsp;%1&nbsp;&raquo;&nbsp;?', delFolderTitle: 'Supprimer le dossier &laquo;&nbsp;%1&nbsp;&raquo;&nbsp;?', delFileTitle: 'Supprimer le fichier &laquo;&nbsp;%1&nbsp;&raquo;&nbsp;?',
        movePageTitle: 'Déplacer la page &laquo;&nbsp;%1&nbsp;&raquo; vers %2&nbsp;?', moveFolderTitle: 'Déplacer le dossier &laquo;&nbsp;%1&nbsp;&raquo; vers %2&nbsp;?', moveFileTitle: 'Déplacer le fichier &laquo;&nbsp;%1&nbsp;&raquo; vers %2&nbsp;?',
        moveRoot: 'la racine',
        riskNoUndo: 'Cette action est irréversible.',
        riskDelFolder: 'Toutes les pages et tous les fichiers du dossier seront supprimés aussi.',
        riskLinks: 'Les liens relatifs et les chemins d’images à l’intérieur des pages déplacées ne seront PAS réécrits et risquent d’être cassés.',
        riskTab: 'Ne fermez pas cet onglet tant que la barre latérale ne s’est pas rafraîchie : déplacer un gros dossier prend un instant, et fermer en cours de déplacement peut le laisser à moitié déplacé.',
        moveGo: 'Déplacer', deleteGo: 'Supprimer',
        moveIntoSelf: 'Un dossier ne peut pas être déplacé dans lui-même.',
        couldNotMove: 'Déplacement impossible : ',
        promptPageName: 'Nom de la nouvelle page (sans .md)', promptFolderName: 'Nom du nouveau dossier',
        createGo: 'Créer',
        nameTaken: 'Un fichier ou dossier porte déjà ce nom.',
        nameBad: 'Nom invalide : vide, caché (point au début), ou contenant / \\ : * ? " < > |.',
        couldNotCreate: 'Création impossible : ', folderCreated: 'Dossier créé.', couldNotOpen: 'Ouverture impossible : ',
        pageCut: 'Cette page fait %1 octets ; seuls les %2 premiers sont affich\u00e9s, et elle ne peut pas \u00eatre modifi\u00e9e ici.', pageTooBig: 'Cette page d\u00e9passe maintenant %1 octets et ne peut pas \u00eatre modifi\u00e9e ici.',
        utf8Note: 'Cette page n\u2019est pas encod\u00e9e en UTF-8 : la sauvegarder ici ab\u00eemerait ses caract\u00e8res sp\u00e9ciaux. Convertissez-la d\u2019abord en UTF-8 dans un \u00e9diteur de texte.',
        notUtf8Error: 'quelqu\u2019un a sauvegard\u00e9 cette page dans un format autre que du texte UTF-8 : la sauvegarder ici ab\u00eemerait ses caract\u00e8res sp\u00e9ciaux. Votre texte est toujours dans la zone de saisie ; convertissez le fichier en UTF-8 dans un \u00e9diteur de texte, puis enregistrez \u00e0 nouveau.',
        preview: 'Aper\u00e7u', save: 'Enregistrer', cancel: 'Annuler', close: 'Fermer', previewHint: 'Cliquez hors de l\u2019aper\u00e7u ou appuyez sur \u00c9chap pour fermer.', wrapLines: 'Casser les lignes longues dans l\u2019\u00e9diteur', lineNums: 'Num\u00e9ros de ligne dans l\u2019\u00e9diteur',
        dropZone: 'glissez-d\u00e9posez ou collez des fichiers ici : les images vont dans img/ \u00e0 c\u00f4t\u00e9 de la page, tout le reste dans attachments/',
        depositBusy: '\u00e9criture de %1\u2026',
        dropVeil: 'd\u00e9posez pour ajouter le fichier \u00e0 cette page',
        replaceTitle: 'Remplacer le fichier ?', replaceRisk: 'La copie d\u00e9pos\u00e9e \u00e9crase %1 dans attachments/ et le wiki ne garde pas d\u2019historique : l\u2019ancien est perdu.', replaceGo: 'Remplacer',
        depositFail: 'Le fichier n\u2019a pas pu \u00eatre \u00e9crit dans le dossier.',
        saving: 'Enregistrement\u2026', couldNotSave: 'Enregistrement impossible : ',
        savedToast: 'Enregistr\u00e9. Relancez le build (build.sh, ou build.bat sous Windows) pour rafra\u00eechir l\u2019instantan\u00e9 embarqu\u00e9, afin que les wikis ouverts sans rendu en direct voient cette modification.',
        savedSnapshot: 'Enregistr\u00e9. L\u2019instantan\u00e9 embarqu\u00e9, \u00e0 c\u00f4t\u00e9 du index.html de ce wiki, se met \u00e0 jour tout seul : les wikis ouverts sans rendu en direct voient cette modification.',
        snapshotBuilt: 'Instantan\u00e9 embarqu\u00e9 construit le %1',
        conflictOnSave: 'Quelqu\u2019un d\u2019autre a sauvegard\u00e9 cette page pendant votre \u00e9dition, sur les m\u00eames lignes. Rien n\u2019a \u00e9t\u00e9 sauvegard\u00e9 : choisissez quoi garder ci-dessus, puis enregistrez \u00e0 nouveau.',
        someoneSaved: 'Quelqu\u2019un d\u2019autre a sauvegard\u00e9 cette page pendant votre \u00e9dition.', mergeBtn: 'Fusionner ses changements dans les miens', changesBtn: 'Voir ce qui a chang\u00e9',
        conflictsIntro: 'Votre \u00e9dition et la sienne ont modifi\u00e9 les m\u00eames lignes. Pour chaque endroit ci-dessous, choisissez quoi garder ; la zone de texte se d\u00e9verrouille une fois tous les choix faits.',
        theirs: 'La sienne', yours: 'La v\u00f4tre', keepMine: 'Garder la mienne', keepTheirs: 'Garder la sienne', keepBoth: 'Garder les deux',
        mergedMsg: 'Ses changements sont fusionn\u00e9s dans votre texte. V\u00e9rifiez-le, puis enregistrez.',
        tbBold: 'Gras', tbItalic: 'Italique', tbStrike: 'Barr\u00e9', tbHeading: 'Titre', tbQuote: 'Citation', tbCode: 'Code',
        tbUL: 'Liste \u00e0 puces', tbOL: 'Liste num\u00e9rot\u00e9e', tbTable: 'Ins\u00e9rer un tableau', tbUndo: 'Annuler', tbRedo: '\u00c9tablir'
      }
    };
  }
  function tr(k) { // the word for key k: config.js `ui` wins, then a pack the owner added in config.js `languages`, then the built-in pack for the language, then en
    var w = window.WIKI || {};
    var langs = w.languages || {}; // owner-added packs (config.js is yours and survives upgrades); the built-in ones are in uiDict()
    if (!tr.d) tr.d = uiDict();
    if (!tr.lang) {
      var l = ((w.language || (window.navigator && window.navigator.language) || '') + '').toLowerCase().slice(0, 2); // '' = auto: the browser's language, if a pack exists for it
      tr.lang = tr.d[l] || langs[l] ? l : 'en';
    }
    var o = w.ui || {};
    if (k in o) return o[k];
    var mine = langs[tr.lang];
    if (mine && k in mine) return mine[k];
    var d = tr.d[tr.lang] || {};
    return k in d ? d[k] : tr.d.en[k];
  }
  function translateToolbar(cm) { // EasyMDE gives its built-in toolbar buttons their name as a CSS class: swap its English hover titles for ours (the wiki's own buttons already carry their titles)
    var T = { bold: 'tbBold', italic: 'tbItalic', strikethrough: 'tbStrike', heading: 'tbHeading', quote: 'tbQuote', code: 'tbCode', 'unordered-list': 'tbUL', 'ordered-list': 'tbOL', table: 'tbTable', undo: 'tbUndo', redo: 'tbRedo' };
    if (!cm.gui) return; // the test stubs hand back a bare object
    cm.gui.toolbar.querySelectorAll('button').forEach(function (b) {
      if (!b.classList) return; // the test stubs hand back bare {disabled} objects
      for (var cls in T) if (b.classList.contains(cls)) { b.title = tr(T[cls]); b.setAttribute('aria-label', tr(T[cls])); break; }
    });
  }

  // ---------- frontmatter ----------
  function parseFrontmatter(src) {
    const tags = []; let title = ''; let body = src;
    const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    if (m) {
      const block = m[1]; body = src.slice(m[0].length);
      const t = block.match(/^title:\s*(.+)$/m);
      if (t) title = t[1].trim().replace(/^["']|["']$/g, '');
      const ti = block.match(/^tags:\s*(.*)$/m);
      if (ti) {
        const inline = ti[1].trim();
        if (inline) tags.push.apply(tags, inline.split(',').map(function (s) { return s.trim().replace(/^["']|["']$/g, ''); }).filter(Boolean));
        else { let mm; const list = /^\s*-\s+(.+)$/gm; while ((mm = list.exec(block))) { const v = mm[1].trim().replace(/^["']|["']$/g, ''); if (v) tags.push(v); } }
      }
    }
    return { tags: tags, title: title, body: body };
  }

  // ---------- link resolution ----------
  function normalizeParts(parts) {
    const out = [];
    for (const p of parts) { if (p === '.' || p === '') continue; if (p === '..') out.pop(); else out.push(p); }
    return out;
  }
  function resolveSlug(t) {
    if (t.indexOf('/') !== -1) {
      const s = t.replace(/^\/+/, '').replace(/\.md$/i, '').replace(/\/+$/, '');
      return PAGES[s] ? s : null;
    }
    const arr = STEM[t.toLowerCase()];
    if (!arr || !arr.length) return null;
    if (arr.length === 1) return arr[0];
    return arr.slice().sort(function (a, b) { return a.split('/').length - b.split('/').length; })[0];
  }
  function absPath(t, base) { // resolve a relative ref against the page's folder (shared by .md links and images)
    const path = t.split('#')[0].split('?')[0];
    if (!path) return '';
    return path.charAt(0) === '/' ? path.slice(1) : normalizeParts((base ? base.split('/') : []).concat(path.split('/'))).join('/');
  }
  function resolveMdPath(t, base) {
    const abs = absPath(t, base).replace(/\.md$/i, '');
    return PAGES[abs] ? abs : null;
  }
  function decodeLinkRef(h) { // undo the %20 encodeLinkSpaces added, plus any hand-typed %xx: the folder/file names on disk carry real spaces (malformed escapes stay as typed)
    try { return decodeURIComponent(h); } catch (e) { return h; }
  }

  // ---------- index ----------
  function buildIndex(ask) {
    loggedNow('index pages', RAW.length + (RAW.length === 1 ? ' page' : ' pages'), function () {
    PAGES = Object.create(null); STEM = Object.create(null);
    RAW.forEach(function (p) {
      const fm = parseFrontmatter(p.src !== undefined ? p.src : (BUNDLED[p.slug] || '')); // a live page nobody opened yet is indexed from the last build, so titles, tags and the search box keep answering for the whole KB — build.sh is what makes that copy fresh
      const folder = p.slug.indexOf('/') !== -1 ? p.slug.slice(0, p.slug.lastIndexOf('/')) : '';
      const stemFile = p.slug.split('/').pop();
      p.tags = fm.tags; p.folder = folder; p.content = fm.body;
      let title = fm.title;
      if (!title) { const h1 = fm.body.match(/^#\s+(.+)$/m); title = h1 ? h1[1].trim() : ''; }
      if (!title) title = stemFile.replace(/\.md$/i, '').replace(/[-_]+/g, ' ').trim();
      p.title = title;
      p.haystack = (title + ' ' + fm.body).toLowerCase();
      p.plain = fm.body.replace(/[#*`>\[\]_~]/g, ' ').replace(/\s+/g, ' ');
      PAGES[p.slug] = p;
      (STEM[stemFile.toLowerCase()] = STEM[stemFile.toLowerCase()] || []).push(p.slug);
    });
    for (const slug in PAGES) PAGES[slug].links = outLinks(PAGES[slug]);
    FILES = Object.create(null);
    TEXTRAW.forEach(function (t) {
      const cut = t.path.lastIndexOf('/'), name = t.path.slice(cut + 1), dot = name.lastIndexOf('.');
      FILES['/' + t.path] = { key: '/' + t.path, path: t.path, folder: cut < 0 ? '' : t.path.slice(0, cut), name: name, title: name, ext: dot > 0 ? name.slice(dot + 1).toLowerCase() : '', mtime: t.mtime, isText: t.isText !== false };
    });
    }, ask);
  }
  const WIKI_LINK_RE = /\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]/g;
  function outLinks(p) {
    const set = new Set();
    outsideCode(p.content, function (s) { // mentions inside code do not create backlinks
      let m;
      while ((m = WIKI_LINK_RE.exec(s))) { const slug = resolveSlug(m[1].trim()); if (slug) set.add(slug); }
      const l = /\]\(([^)]+)\)/g;
      while ((m = l.exec(s))) { const t = m[1].trim(); if (/\.md($|#|\?)/i.test(t)) { const slug = resolveMdPath(t, p.folder); if (slug) set.add(slug); } }
      return s;
    });
    return set;
  }

  // ---------- wiki + footnotes ----------
  // [[…]]/[^…] rewriting and math protection must skip ``` fences and `spans`,
  // otherwise example sources written inside code get rewritten into mangled
  // link markup (or extracted as live math). Fences scan line-wise, CommonMark
  // style: a run of 3+ backticks (or ~~~) opens, a line of at least that many
  // of the same char closes — so a ````-wrapped example that itself holds ```
  // fences keeps its parity instead of swallowing the live block after it.
  // shortcut: closing must be the same char and no longer; info strings unchecked
  function outsideCode(src, fn) {
    const spanSplit = function (text) { // single-line `spans` stay verbatim, the rest goes through fn
      return text.split(/(`[^`\n]+`)/g).map(function (part) {
        return /^`[^`\n]+`$/.test(part) ? part : fn(part);
      }).join('');
    };
    const lines = src.split('\n');
    const out = [];
    let buf = [], fence = null;
    const flush = function () { if (buf.length) { out.push(spanSplit(buf.join('\n'))); buf = []; } };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (fence) {
        out.push(line);
        const c = /^[ \t]{0,3}(`{3,}|~{3,})[ \t]*$/.exec(line);
        if (c && c[1][0] === fence[0] && c[1].length >= fence[1]) fence = null;
        continue;
      }
      const m = /^[ \t]{0,3}(`{3,}|~{3,})/.exec(line);
      if (m) { flush(); fence = [m[1][0], m[1].length]; out.push(line); continue; }
      buf.push(line);
    }
    flush();
    return out.join('\n');
  }
  function wikiLinks(src) {
    return outsideCode(src, function (s) {
      return s.replace(WIKI_LINK_RE, function (m, target, display) {
        const t = target.trim();
        const label = (display ? display.trim() : t).replace(/\.md$/i, '').replace(/^\/+/, ''); // the root-anchoring / the completion inserts is address, not text: a [[/Guides/Deep]] link reads "Guides/Deep"
        const slug = resolveSlug(t);
        if (slug) return '[' + label + '](#' + encodeURIComponent(slug) + ')';
        return '<span class="broken-wiki">[' + escapeHtml(label) + ']</span>';
      });
    });
  }
  function withFootnotes(src) {
    const lines = src.split('\n'); const body = []; const defs = Object.create(null);
    let fence = null; // same parity rule as outsideCode: 3+ opens, same char at least that long closes — a length-blind toggle flips twice around a ```` block holding a ``` line
    for (let i = 0; i < lines.length; i++) {
      if (fence) {
        body.push(lines[i]);
        const c = /^[ \t]{0,3}(`{3,}|~{3,})[ \t]*$/.exec(lines[i]);
        if (c && c[1][0] === fence[0] && c[1].length >= fence[1]) fence = null;
        continue;
      }
      const open = /^[ \t]{0,3}(`{3,}|~{3,})/.exec(lines[i]);
      if (open) { fence = [open[1][0], open[1].length]; body.push(lines[i]); continue; } // fences pass through untouched
      const m = lines[i].match(/^\s{0,3}\[\^([^\]]+)\]:\s?([\s\S]*)$/);
      if (m) {
        const id = m[1].trim();
        if (!(id in defs)) defs[id] = '';
        defs[id] += (defs[id] ? ' ' : '') + m[2];
        while (i + 1 < lines.length && /^\s{2,}\S/.test(lines[i + 1]) && !/^\s{0,3}\[\^[^\]]+\]:/.test(lines[i + 1])) { i++; defs[id] += ' ' + lines[i].trim(); }
        body.push('');
      } else body.push(lines[i]);
    }
    const num = Object.create(null); const used = [];
    const nbody = outsideCode(body.join('\n'), function (b) { return b.replace(/\[\^([^\]]+)\]/g, function (mm, id) {
      id = id.trim();
      if (!(id in num)) { num[id] = used.length + 1; used.push(id); }
      const n = num[id];
      return '<sup id="fnref-' + n + '"><a href="#fn-' + n + '">' + n + '</a></sup>';
    }); });
    let html = md.render(nbody);
    if (used.length) {
      html += '<section class="footnotes"><hr><ol>' + used.map(function (id) {
        const n = num[id];
        return '<li id="fn-' + n + '">' + md.renderInline(defs[id] || '') + ' <a href="#fnref-' + n + '">&uarr;</a></li>';
      }).join('') + '</ol></section>';
    }
    return html;
  }
  function encodeLinkSpaces(src) { // CommonMark refuses an unquoted link destination with a space: [x](My File.md) doesn't even parse as a link. Encode the spaces first and markdown-it accepts it; a destination already spelled <My File.md> or with %20 is left alone, and so is a link title's spaces
    return outsideCode(src, function (s) {
      return s.replace(/(!?)\]\(([^()[\]\s<][^"']*?)(\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\)/g, function (m, bang, dest, title) {
        return bang + '](' + dest.replace(/ /g, '%20') + (title || '') + ')';
      });
    });
  }
  // KaTeX auto-render runs after markdown-it, and markdown-it's escape pass eats the
  // backslashes TeX needs: `\\` line breaks arrive as `\[` (red KaTeX) and the \( \(
  // delimiters lose their backslash before auto-render can see them. So math spans are
  // cut out before md.render — with auto-render's own scan rules: leftmost delimiter,
  // right search skipping \\ escapes and counting {} depth — replaced by U+E000 n U+E001
  // placeholders (plain text markdown passes through) and swapped back into the html.
  function protectMath(src, spans) {
    const dels = [['$$', '$$'], ['\\(', '\\)'], ['$', '$']];
    const P0 = String.fromCharCode(0xE000), P1 = String.fromCharCode(0xE001);
    const endOf = function (right, s, from) {
      let r = from, depth = 0;
      for (; r < s.length;) {
        if (depth <= 0 && s.startsWith(right, r)) return r;
        const c = s.charAt(r);
        if (c === '\\') r += 2;
        else { if (c === '{') depth++; else if (c === '}') depth--; r++; }
      }
      return -1;
    };
    return outsideCode(src, function (s) {
      let out = '', pos = 0;
      for (;;) {
        let at = -1, pair = null;
        for (const d of dels) {
          const i = s.indexOf(d[0], pos);
          if (i >= 0 && (at < 0 || i < at)) { at = i; pair = d; }
        }
        if (!pair) break;
        const end = endOf(pair[1], s, at + pair[0].length);
        if (end < 0) break; // a left delimiter with no right: auto-render gives up on the rest, mirror it
        out += s.slice(pos, at) + P0 + spans.length + P1;
        spans.push(s.slice(at, end + pair[1].length));
        pos = end + pair[1].length;
      }
      return out + s.slice(pos);
    });
  }
  function renderMarkdown(src) {
    const spans = [];
    let html = withFootnotes(encodeLinkSpaces(wikiLinks(protectMath(src, spans))));
    if (spans.length) { // split/join, not replace: a span can hold $ or backslash patterns a replacement string would read as special
      const P0 = String.fromCharCode(0xE000), P1 = String.fromCharCode(0xE001);
      spans.forEach(function (sp, i) { html = html.split(P0 + i + P1).join(sp); });
    }
    return html;
  }

  // ---------- post-render ----------
  function fixMdLinks(pageNode, base) {
    pageNode.querySelectorAll('a[href]').forEach(function (a) {
      const h = a.getAttribute('href');
      if (!h || h.charAt(0) === '#') return;
      if (/^(https?:|mailto:|file:)/i.test(h)) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); a.classList.add('ext-link'); } // external + file: links: keep the wiki in place
      else { const ref = decodeLinkRef(h); const abs = absPath(ref, base); // local refs only: the PAGES/IMAGES keys and the files on disk carry real spaces, not %20
        if (/(^|\/)attachments\//.test(abs) || fileExtRe.test(abs)) { a.setAttribute('href', 'articles/' + abs); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); a.classList.add('file-link'); } // a deposit always lands in attachments/, so anything linked from there is a file to open or download whatever its extension — epub, txt, anything; fileExts only names the hand-linked ones elsewhere. No download attribute on purpose — the browser opens what it natively speaks (pdf, csv) and saves the rest
        else if (/\.md($|#|\?)/i.test(ref)) { const s = resolveMdPath(ref, base); if (s) a.setAttribute('href', '#' + encodeURIComponent(s)); }
        else if (/\.html?($|#|\?)/i.test(ref)) { if (abs) { a.setAttribute('href', 'articles/' + abs); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); a.classList.add('html-file'); } } // local HTML files leave the frame: new tab, like external links
      }
    });
    pageNode.querySelectorAll('img[src]').forEach(function (im) { // local images resolve against the page folder, same as .md links
      const s = im.getAttribute('src');
      if (!s || /^(https?:|file:|data:)/i.test(s)) return; // no extension filter: the browser renders whatever format it supports
      const abs = absPath(decodeLinkRef(s), base);
      if (mode !== 'live') { im.src = 'articles/' + abs; return; } // bundled mode: the snapshot never holds image bytes, so point at the articles/ files and let the browser lazy-load them — shortcut: 'articles' must match build.sh's KB dir, read from settings if it ever becomes configurable
      const e = IMAGES[abs] || (IMAGES[abs] = {}); // images ride no walk at all, so this entry is only what earlier views left behind, or blank; a file that isn't really there makes imageBytes reject, and the alt text just stays
      if (e.src) im.src = e.src; else im.removeAttribute('src'); // bytes from an earlier view paint at once while imageBytes stats in the background and swaps in a changed file; a fresh one shows its alt text while a slow share reads, no half-resolved src to flash a broken icon
      imageBytes(abs, e).then(function (uri) { if (uri !== im.getAttribute('src')) im.src = uri; }, function () {}); // the file left the folder since this page was rendered: retried at the next render, like a missing page link
    });
  }
  function highlightCode(pageNode) {
    if (!window.hljs) return;
    pageNode.querySelectorAll('pre code').forEach(function (c) {
      if (/language-mermaid\b/.test(c.className)) return;
      try { hljs.highlightElement(c); } catch (e) {} // reads the language-js class markdown-it already set; auto-detects when the fence has no language
    });
  }
  function runKaTeX(pageNode) {
    if (!window.renderMathInElement) return;
    try {
      renderMathInElement(pageNode, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\(', right: '\\)', display: false },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false,
        ignoredTags: ['script', 'style', 'textarea', 'pre', 'code'] // this auto-render lowercases nodeName before matching — capitals would match nothing
      });
    } catch (e) {}
  }
  let mermaidQueue = Promise.resolve();
  function queueMermaid(job) { mermaidQueue = mermaidQueue.then(job).catch(function () {}); }
  function mermaidPending(scope) { // diagrams in there that sit on screen un-drawn: a page render skips the ones inside hidden tab panes and closed folds because mermaid measures its labels in the target's box, and a hidden box measures nothing — this is where they wait until their pane or fold opens
    return Array.prototype.filter.call(scope.querySelectorAll('.mermaid[data-src]'), function (n) { return !n.hasAttribute('data-processed') && !n.closest('[hidden], details:not([open])'); });
  }
  function runMermaid(pageNode) {
    const nodes = [];
    pageNode.querySelectorAll('pre code.language-mermaid').forEach(function (code) {
      const div = document.createElement('div'); div.className = 'mermaid'; div.textContent = div.dataset.src = code.textContent;
      const pre = code.closest('pre');
      const hiddenBox = pre.closest('[hidden], details:not([open])'); // asked before the swap: replaceWith detaches pre, and a detached node's closest() sees no ancestors — that is how hidden panes slipped past this guard once already
      pre.replaceWith(div);
      if (!hiddenBox) nodes.push(div);
    });
    if (nodes.length && window.mermaid) queueMermaid(function () { return mermaid.run({ nodes: nodes }); });
  }
  function runPendingMermaid(scope) { const nodes = mermaidPending(scope); if (nodes.length && window.mermaid) queueMermaid(function () { return mermaid.run({ nodes: nodes }); }); } // called when a tab pane or fold opens and its diagrams are finally on screen
  function redrawMermaid() { // mermaid bakes its theme into the SVG: when the mode flips, draw the page's diagrams again from their source
    const theme = currentMermaidTheme();
    if (theme === mermaidTheme) return;
    mermaidTheme = theme;
    queueMermaid(function () {
      initMermaid(mermaidTheme);
      const nodes = Array.from(el('page').querySelectorAll('.mermaid[data-src]'));
      nodes.forEach(function (n) { n.removeAttribute('data-processed'); n.textContent = n.dataset.src; });
      const seen = nodes.filter(function (n) { return !n.closest('[hidden], details:not([open])'); }); // hidden ones stay pending instead of drawing blind into a box that measures nothing: opening their pane runs them in the new theme
      if (seen.length && window.mermaid) return mermaid.run({ nodes: seen });
    });
  }
  function addCopyButtons(pageNode) {
    pageNode.querySelectorAll('pre').forEach(function (pre) {
      if (pre.querySelector('.copybtn')) return;
      const b = document.createElement('button');
      b.className = 'copybtn'; b.type = 'button'; b.title = tr('copyCode'); b.setAttribute('aria-label', tr('copyCode'));
      pre.appendChild(b);
    });
  }
  function copyText(text, cb) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(cb, function () { legacyCopy(text); cb(); });
    } else { legacyCopy(text); cb(); }
  }
  function legacyCopy(text) { // clipboard API fallback (e.g. older Firefox on file://)
    const t = document.createElement('textarea');
    t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (e) {}
    t.remove();
  }
  function buildToc(pageNode, pageTitle) { // an h1 that echoes the shown title duplicates the sidebar/rail link — skip it
    const t = (pageTitle || '').trim().toLowerCase();
    const heads = Array.prototype.slice.call(pageNode.querySelectorAll('h1,h2,h3,h4,h5,h6')).filter(function (h) { const lvl = +h.tagName[1]; return lvl <= tocLevels && (lvl > 1 || h.textContent.trim().toLowerCase() !== t); }); // tagName is uppercase: 'H2'[1] -> 2
    if (!heads.length) { tocHtml = ''; placeToc(); return; }
    let html = '';
    heads.forEach(function (h) {
      if (!h.id) h.id = 'hd-' + Math.random().toString(36).slice(2, 8);
      const lvl = +h.tagName[1] - 1;
      html += '<a href="#' + h.id + '" class="toclink toc-l' + lvl + '">' + escapeHtml(h.textContent.trim()) + '</a>';
    });
    tocHtml = '<div class="page-toc">' + html + '</div>';
    placeToc();
  }
  function placeToc() { // right rail only occupies its column when the setting is right AND the page has a TOC
    const show = tocSide === 'right' && !!tocHtml;
    el('content').classList.toggle('toc-right', show);
    el('tocRail').classList.toggle('hidden', !show);
    el('tocRail').innerHTML = show ? tocHtml : '';
    markTocPosition();
  }
  function markTocPosition() { // scroll-spy: the TOC link of the section the article is currently scrolled into lights up
    const links = document.querySelectorAll('.page-toc .toclink');
    if (!tocHtml) { tocActive = ''; return; }
    const box = document.createElement('div'); box.innerHTML = tocHtml;
    const cEl = el('content');
    const cTop = cEl.getBoundingClientRect().top;
    let cur = null; // links are in heading order: the last one already scrolled past the top edge wins
    box.querySelectorAll('a').forEach(function (l) { const h = document.getElementById(l.getAttribute('href').slice(1)); if (h && h.getBoundingClientRect().top - cTop <= 48) cur = l.getAttribute('href'); }); // 48 matches the 44px scroll-margin a TOC click lands a heading at, so the clicked entry is the one lit
    // at the bottom of an overflowing article the last entry is where the reader is, however short
    // of the threshold the last heading sits: the page bottom caps how far it can be scrolled up
    if (cEl.scrollHeight > cEl.clientHeight + 2 && cEl.scrollTop + cEl.clientHeight >= cEl.scrollHeight - 2) { const all = box.querySelectorAll('a'); if (all.length) cur = all[all.length - 1].getAttribute('href'); }
    tocActive = cur || '';
    Array.prototype.forEach.call(links, function (l) { l.classList.toggle('active', l.getAttribute('href') === tocActive); });
  }
  function renderBacklinks(slug) {
    const box = el('backlinks');
    const from = Object.keys(PAGES).filter(function (s) { return s !== slug && PAGES[s].links.has(slug); });
    if (!from.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<h3>' + tr('linkedFrom') + '</h3>' + from.map(function (s) {
      return '<a href="#' + encodeURIComponent(s) + '">' + escapeHtml(titleOf(s)) + '</a>';
    }).join(', ');
  }

  // ---------- page render ----------
  function crumbHtml(path) {
    let html = '<a href="#">articles</a>';
    path.split('/').forEach(function (p) {
      html += '<span class="crumb-sep">›</span>' + escapeHtml(p);
    });
    return '<nav class="breadcrumbs">' + html + '</nav>';
  }
  function renderPage(slug) {
    const page = el('page'); const p = PAGES[slug];
    if (!p) {
      page.innerHTML = '<h1>' + tr('notFound') + '</h1><p>' + tr('noPageAt') + ' <code>' + escapeHtml(slug) + '</code>.</p>';
      tocHtml = ''; el('backlinks').innerHTML = ''; placeToc();
      return;
    }
    const cut = p.fullBytes > heavyTextBytes;
    page.innerHTML = (cut ? '<p class="meta">' + tr('pageCut').replace('%1', p.fullBytes.toLocaleString()).replace('%2', heavyTextBytes.toLocaleString()) + '</p>' : '') + renderMarkdown(p.content);
    page.insertAdjacentHTML('afterbegin', crumbHtml(slug + '.md'));
    if (mode === 'live' && editButton && !cut) { // the Edit button rides the crumb line; the notice below it is a full-width box, not breadcrumb text
      page.querySelector('.breadcrumbs').insertAdjacentHTML('beforeend', '<button class="btn edit-btn btn--blue" type="button" data-edit="open"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">' + PENCIL_PATH + '</svg>' + tr('edit') + '</button>');
      page.querySelector('.breadcrumbs').insertAdjacentHTML('afterend', '<span id="editNote" class="edit-note" role="status" aria-live="polite"></span>');
    }
    fixMdLinks(page, p.folder);
    highlightCode(page);
    runKaTeX(page);
    runMermaid(page);
    addCopyButtons(page);
    buildToc(page, p.title);
    renderBacklinks(slug);
  }

  function renderTextFile(key, keepShownText) {
    const page = el('page'), h = liveHandle, file = FILES[key], entry = scanCache[file.path];
    if (keepShownText && textRender && textRender.root === h && textRender.key === key && entry &&
        textRender.handle === entry.handle && (textRender.ms === undefined || (entry.isText === false && entry.ms === 0) || (textRender.ms === entry.ms && textRender.size === entry.size))) return textRender.pending;
    const mine = textRender = { root: h, key: key, handle: entry && entry.handle, ms: entry && entry.ms, size: entry && entry.size };
    return mine.pending = readInFront(key, async function () {
    tocHtml = ''; el('backlinks').innerHTML = ''; placeToc();
    if (!keepShownText) page.innerHTML = crumbHtml(file.path);
    const ask = askFor(key);
    let f = null, text = null;
    try {
      f = await logged('find file', file.path, async function () {
        if (mine.handle) {
          try { return await logged('stat selected file', file.path, function () { return mine.handle.getFile(); }, bytesNote, undefined, ask, true); }
          catch (e) { if (!isNotFoundErr(e)) throw e; }
        }
        const handle = await fileAt(h, file.path, { ask: ask });
        return logged('stat selected file', file.path, function () { return handle.getFile(); }, bytesNote, undefined, ask, true);
      }, bytesNote, undefined, ask);
      mine.ms = f.lastModified; mine.size = f.size;
      text = await logged('read text file', file.path, function () { return cappedText(f); }, function () { return readNote(f); }, undefined, ask, true);
    } catch (e) { text = null; }
    if (textRender !== mine) return;
    if (text === null) textRender = null;
    if (shownPage !== key || liveHandle !== h || editing) return;
    if (text === null) { page.innerHTML = crumbHtml(file.path) + '<p>Could not read <code>' + escapeHtml(file.path) + '</code>.</p>'; endAsk(ask, 'could not read'); return; }
    mine.text = text;
    loggedNow('render text file', file.path, function () {
      const lang = window.hljs && hljs.getLanguage(file.ext) ? file.ext : 'plaintext';
      const cut = f.size > heavyTextBytes ? '<p class="meta">This file is ' + f.size.toLocaleString() + ' bytes; only the first ' + heavyTextBytes.toLocaleString() + ' are shown.</p>' : '';
      page.innerHTML = crumbHtml(file.path) + cut + '<pre class="text-file"><code class="language-' + escapeHtml(lang) + '">' + escapeHtml(text) + '</code></pre>';
      if (!cut) highlightCode(page);
      addCopyButtons(page);
    }, ask);
    endAsk(ask, 'shown');
    });
  }

  function taggedSlugs() { return Object.keys(PAGES).filter(function (s) { return !activeTag || PAGES[s].tags.indexOf(activeTag) !== -1; }); }

  // ---------- home ----------
  function renderHome() {
    const page = el('page'); tocHtml = ''; el('backlinks').innerHTML = ''; placeToc();
    page.classList.add('home');
    const slugs = taggedSlugs();
    const byFolder = Object.create(null);
    slugs.forEach(function (s) { const f = PAGES[s].folder || '(root)'; (byFolder[f] = byFolder[f] || []).push(s); });
    if (!Object.keys(PAGES).length) {
      page.innerHTML = '<h1>' + tr('home') + '</h1><p class="meta">' + tr('noPages') + ' <b>' + tr('btnLive').replace(/\u2026$/, '') + '</b>.</p>';
      return;
    }
    const recent = slugs.map(function (s) { return PAGES[s]; }).sort(function (a, b) { return b.mtime - a.mtime; }).slice(0, 8);
    let html = '<h1>' + (activeTag ? tr('tagPrefix') + escapeHtml(activeTag) : tr('home')) + '</h1>';
    html += '<h2>' + tr('recent') + '</h2><ul class="recent">' + recent.map(function (p) {
      return '<li><a href="#' + encodeURIComponent(p.slug) + '">' + escapeHtml(p.title) + '</a> <span class="meta">' + (p.mtime ? new Date(p.mtime * 1000).toLocaleDateString() : '') + '</span></li>';
    }).join('') + '</ul>';
    html += '<h2>' + tr('allPages') + '</h2>';
    Object.keys(byFolder).sort().forEach(function (f) {
      html += '<div class="home-folder">' + escapeHtml(f) + '</div><ul>';
      byFolder[f].slice().sort(function (a, b) { return titleOf(a).localeCompare(titleOf(b)); }).forEach(function (s) {
        html += '<li><a href="#' + encodeURIComponent(s) + '">' + escapeHtml(titleOf(s)) + '</a></li>';
      });
      html += '</ul>';
    });
    page.innerHTML = html;
  }

  // ---------- sidebar / tags ----------
  function sidebarOrderSpecs() {
    const inFolders = function (e) { return e.folder ? e.folder.split('/') : []; };
    const name = function (e) { return e.name; };
    const path = function (e) { return (e.folder ? e.folder + '/' : '') + e.name; };
    const byName = function (a, b) { return a.name.localeCompare(b.name); };
    return {
      title: { menu: 'By title', needsTextFiles: false, label: function (e) { return e.title; }, groupOf: inFolders, groupsAreFolders: true, compare: function (a, b) { return a.title.localeCompare(b.title); } },
      name: { menu: 'By file name', needsTextFiles: false, label: name, groupOf: inFolders, groupsAreFolders: true, compare: byName },
      type: { menu: 'By type, in folders', needsTextFiles: true, label: name, groupOf: inFolders, groupsAreFolders: true, compare: function (a, b) { return a.ext.localeCompare(b.ext) || byName(a, b); } },
      'type-grouped': { menu: 'Grouped by type', needsTextFiles: true, label: path, groupOf: function (e) { return ['.' + (e.ext || '?')]; }, groupsAreFolders: false, compare: function (a, b) { return path(a).localeCompare(path(b)); } }
    };
  }
  function offeredOrders() {
    const specs = sidebarOrderSpecs(), textFilesListed = mode === 'live' && showAllText;
    return Object.keys(specs).filter(function (o) { return textFilesListed || !specs[o].needsTextFiles; });
  }
  function shownOrder() { return offeredOrders().indexOf(sidebarSort) !== -1 ? sidebarSort : 'title'; }
  function kindKey(prefix, kind, suffix) { return prefix + kind.charAt(0).toUpperCase() + kind.slice(1) + (suffix || ''); }
  function sidebarSource() {
    const spec = sidebarOrderSpecs()[shownOrder()], groupOf = spec.groupOf, label = spec.label;
    const entries = taggedSlugs().map(function (s) { return { key: s, folder: PAGES[s].folder, name: s.split('/').pop() + '.md', title: PAGES[s].title, ext: 'md' }; })
      .concat(activeTag ? [] : Object.keys(FILES).map(function (p) { return FILES[p]; }));
    const root = { entries: [], subs: Object.create(null) }; // nested tree: folder -> its entries + subfolders
    entries.forEach(function (e) {
      let node = root;
      (e.isText === false ? (e.folder ? e.folder.split('/') : []) : groupOf(e)).forEach(function (part) { node.subs[part] = node.subs[part] || { entries: [], subs: Object.create(null) }; node = node.subs[part]; });
      node.entries.push(e);
    });
    // a folder keeps whatever the user last set by hand; else it is open when it contains the
    // entry on screen (or the landing page), otherwise per the foldersOpen setting
    if (spec.groupsAreFolders) for (const p of liveDirs) { // every folder the scan saw, empty ones included — PAGES alone would hide those
      let node = root;
      for (const part of p.split('/')) { node.subs[part] = node.subs[part] || { entries: [], subs: Object.create(null) }; node = node.subs[part]; }
    }
    const shown = shownPage || (landingPage && PAGES[landingPage] ? landingPage : '');
    const shownEntry = entries.find(function (e) { return e.key === shown; });
    const activeFolder = shownEntry ? (shownEntry.isText === false ? shownEntry.folder : groupOf(shownEntry).join('/')) : '';
    const isOpen = function (p) {
      if (treeOpen && p in treeOpen) return treeOpen[p];
      if (p.charAt(0) === '/') return false;
      return activeFolder ? (activeFolder === p || activeFolder.indexOf(p + '/') === 0) : foldersOpen;
    };
    const canCreate = !!liveHandle && editButton && spec.groupsAreFolders; // live mode writes through the folder handle; editButton: false keeps the wiki read-only; a by-type group is not a folder, so nothing can be created in or dragged onto it
    const delBtn = function (kind, p) { // trash can, same inline-SVG style as the + buttons
      return '<button class="newbtn" type="button" data-del="' + kind + '" data-path="' + escapeHtml(p) + '" title="' + escapeHtml(tr(kindKey('del', kind))) + '" aria-label="' + escapeHtml(tr(kindKey('del', kind))) + '"><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M3.5 4.5h9M6.5 3h3M4.5 4.5l.4 8.5h6.2l.4-8.5M6.7 6.5v4.5M9.3 6.5v4.5" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
    };
    const renBtn = function (kind, p) { // the edit pencil: renaming is editing the name; same data-path plumbing as the trash
      return '<button class="newbtn" type="button" data-ren="' + kind + '" data-path="' + escapeHtml(p) + '" title="' + escapeHtml(tr(kindKey('rename', kind))) + '" aria-label="' + escapeHtml(tr(kindKey('rename', kind))) + '"><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">' + PENCIL_PATH + '</svg></button>';
    };
    const linkHtml = function (e) {
      const kind = PAGES[e.key] ? 'page' : 'file', path = kind === 'page' ? e.key : e.path;
      const a = '<a ' + (canCreate ? 'draggable="true" data-move="' + kind + '" data-path="' + escapeHtml(path) + '" ' : '') + 'href="#' + encodeURIComponent(e.key) + '" data-slug="' + escapeHtml(e.key) + '">' + escapeHtml(label(e)) + '</a>';
      return canCreate ? '<span class="trow">' + a + renBtn(kind, path) + delBtn(kind, path) + '</span>' : a;
    };
    const newBtns = function (p) { // inline SVG keeps the icon font out, like every other control; the words ride the title/aria-label
      const plus = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>';
      const fold = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M2 4h4l1.5 1.5H14V12.5H2z" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linejoin="round"/><path d="M8 7.5v4M6 9.5h4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" fill="none"/></svg>';
      return '<button class="newbtn" type="button" data-new="page" data-path="' + escapeHtml(p) + '" title="' + escapeHtml(tr('newPage')) + '" aria-label="' + escapeHtml(tr('newPage')) + '">' + plus + '</button>' +
        '<button class="newbtn" type="button" data-new="folder" data-path="' + escapeHtml(p) + '" title="' + escapeHtml(tr('newFolder')) + '" aria-label="' + escapeHtml(tr('newFolder')) + '">' + fold + '</button>';
    };
    const orderedItems = function (node, path) {
      const folderItems = Object.keys(node.subs).sort(function (a, b) { return a.localeCompare(b); }).map(function (sub) { return [sub, renderNode(sub, node.subs[sub], path)]; });
      let list = node.entries.filter(function (e) { return e.isText !== false; }).sort(spec.compare).map(function (e) {
        return [label(e), { key: 'entry:' + e.key, title: label(e), slug: e.key, path: PAGES[e.key] ? e.key : e.path, html: linkHtml(e), icon: false, tooltip: label(e) }];
      });
      if (sidebarOrder === 'folders') list = folderItems.concat(list);
      else if (sidebarOrder === 'alpha') {
        const merged = []; let next = 0;
        list.forEach(function (item) { while (next < folderItems.length && folderItems[next][0].localeCompare(item[0]) < 0) merged.push(folderItems[next++]); merged.push(item); });
        list = merged.concat(folderItems.slice(next));
      }
      else list = list.concat(folderItems); // 'files': files first, then folders
      const other = node.entries.filter(function (e) { return e.isText === false; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
      if (other.length) {
        const key = '/not-text/' + path;
        list.push([tr('notText'), { key: key, title: tr('notText'), folder: true, notText: true, path: key, html: '<span class="folder-label">' + escapeHtml(tr('notText')) + '</span>', icon: false, expanded: isOpen(key), classes: 'grp', children: other.map(function (e) {
          return { key: 'entry:' + e.key, title: e.name, slug: e.key, path: e.path, html: linkHtml(e), icon: false, tooltip: e.path };
        }) }]);
      }
      return list;
    };
    const renderNode = function (name, node, path) {
      const p = path ? path + '/' + name : name;
      const pending = !!liveListed && !(p + '/' in liveListed);
      const unreadDot = liveUnread[p] ? '<span class="unread-dot" role="img" aria-label="' + escapeHtml(tr('folderUnread')) + '" title="' + escapeHtml(tr('folderUnread')) + '"></span>' : '';
      const html = '<span class="folder-label"' + (canCreate ? ' draggable="true" data-move="folder" data-path="' + escapeHtml(p) + '"' : '') + '>' + escapeHtml(name) + '</span>' + unreadDot + (canCreate ? '<span class="grp-new">' + newBtns(p) + renBtn('folder', p) + delBtn('folder', p) + '</span>' : '');
      return { key: 'folder:' + p, title: name, folder: true, path: p, html: html, icon: false, tooltip: pending ? tr('notScanned') : p, expanded: isOpen(p), classes: 'grp' + (liveUnread[p] ? ' unread' : '') + (pending ? ' pending' : ''), children: orderedItems(node, p).map(function (i) { return i[1]; }) };
    };
    return { children: orderedItems(root, '').map(function (i) { return i[1]; }), buttons: canCreate ? newBtns('') : '' };
  }
  function sidebarExpanded(path, open) {
    treeOpen = treeOpen || Object.create(null);
    treeOpen[path] = open;
    if (open && path.charAt(0) !== '/') focusOn(path);
  }
  function openSidebarNode(node) {
    if (node.data.heading) {
      const heading = document.getElementById(node.data.heading);
      if (heading) heading.scrollIntoView({ behavior: 'smooth' });
      closeNav();
    } else if (node.data.slug !== undefined) {
      if (node.data.slug === shownPage) { closeNav(); el('content').scrollTo({ top: 0, behavior: 'smooth' }); }
      else location.hash = '#' + encodeURIComponent(node.data.slug);
    }
  }
  function renderSidebarRow(e) {
    const title = e.nodeElem.querySelector('.wb-title');
    title.innerHTML = e.node.data.html || '';
    const row = e.nodeElem.parentElement;
    if (e.node.data.folder && !e.node.data.notText) row.setAttribute('data-folder', e.node.data.path);
    else row.removeAttribute('data-folder');
    if (e.node.data.notText) row.removeAttribute('data-drop-folder');
    else row.setAttribute('data-drop-folder', e.node.data.folder ? e.node.data.path : folderOf(e.node.data.slug || e.node.parent.data.slug || ''));
    const link = title.querySelector('a[data-slug]');
    if (link) {
      link.classList.toggle('active', link.dataset.slug === shownPage);
      if (link.dataset.slug === shownPage) link.setAttribute('aria-current', 'page');
    }
    if (e.node.data.heading) {
      const headingLink = title.querySelector('a');
      headingLink.classList.toggle('active', headingLink.getAttribute('href') === tocActive);
    }
  }
  function renderSidebar() {
    const state = [PAGES, FILES, liveDirs, liveListed, liveUnread, activeTag, shownOrder(), sidebarOrder, liveHandle, showAllText];
    const changed = !sidebarState || state.some(function (value, i) { return value !== sidebarState[i]; });
    if (!sidebarTree) {
      const source = sidebarSource();
      el('tree').innerHTML = '<div id="treeActions" class="side-new">' + source.buttons + '</div><div id="treeEmpty" class="empty"' + (source.children.length ? ' hidden' : '') + '>' + escapeHtml(tr('emptyTree')) + '</div><div id="treeRows"></div>';
      sidebarTree = new mar10.Wunderbaum({
        element: el('treeRows'), source: source.children, rowHeightPx: 34, debugLevel: 1,
        emptyChildListExpandable: true, scrollIntoViewOnExpandClick: false,
        strings: { noData: tr('emptyTree') },
        iconMap: Object.assign({}, mar10.Wunderbaum.iconMaps.bootstrap, { expanderCollapsed: 'tree-closed', expanderExpanded: 'tree-open', expanderLazy: 'tree-closed', noData: '', doc: '', folder: '', folderOpen: '' }),
        render: renderSidebarRow,
        click: function (e) {
          if (e.event.target.closest('a,button')) return false;
          if (e.node.data.folder && e.info.region !== 'expander') { e.node.setExpanded(!e.node.expanded); return false; }
        },
        dblclick: function () { return false; },
        activate: function (e) { if (e.event && (e.event.type === 'click' || e.event.key === 'Enter')) openSidebarNode(e.node); },
        keydown: function (e) {
          if (e.event.target.closest('a,button') || !el('treeEmpty').hidden) return false;
          if (e.event.key === 'Enter' && e.node && !e.node.data.folder) { openSidebarNode(e.node); e.event.preventDefault(); return false; }
        },
        expand: function (e) { if (e.node.data.folder && !sidebarSyncing) sidebarExpanded(e.node.data.path, e.flag); }
      });
      el('treeRows').setAttribute('aria-label', tr('treeLabel'));
      sidebarState = state;
      sidebarTree.ready.then(function () { sidebarReady = true; sidebarTree.visit(function (node) { if (node.data.folder) sidebarFolders.push(node); }); renderSidebar(); }).catch(function (error) { toast(error.message); });
      return;
    }
    if (!sidebarReady) return;
    const scroll = sidebarTree.element.scrollTop;
    const focus = sidebarTree.focusNode && sidebarTree.focusNode.key;
    sidebarTree.enableUpdate(false);
    sidebarSyncing = true;
    try {
      if (changed) {
        const source = sidebarSource();
        sidebarTree.root.removeChildren();
        sidebarTree.root.addChildren(source.children);
        sidebarFolders = [];
        sidebarTree.visit(function (node) { if (node.data.folder) sidebarFolders.push(node); });
        el('treeActions').innerHTML = source.buttons;
        el('treeEmpty').hidden = source.children.length > 0;
        sidebarState = state;
        sidebarPage = null; sidebarToc = '';
        const focused = focus && sidebarTree.findKey(focus);
        if (focused) focused.setFocus();
      }
      const shown = shownPage || (landingPage && PAGES[landingPage] ? landingPage : '');
      const node = sidebarTree.findKey('entry:' + shown);
      const toc = shownPage && (tocSide === 'left' || narrowMq.matches) ? tocHtml : '';
      if (sidebarPage !== node || sidebarToc !== toc) {
        if (sidebarPage) sidebarPage.removeChildren();
        if (node && toc) {
          const box = document.createElement('div'); box.innerHTML = toc;
          node.addChildren(Array.from(box.querySelectorAll('a')).map(function (a, i) {
            return { key: 'heading:' + i, title: a.textContent, tooltip: a.textContent, icon: false, heading: a.getAttribute('href').slice(1), html: a.outerHTML, classes: 'page-toc toc-row' };
          }));
          node.setExpanded(true, { noEvents: true });
        }
        sidebarPage = node; sidebarToc = toc;
      }
      const chain = node ? node.getParentList(false, false).filter(function (parent) { return parent.data.folder; }).map(function (parent) { return parent.data.path; }) : [];
      sidebarFolders.forEach(function (folder) {
        const path = folder.data.path;
        const open = treeOpen && path in treeOpen ? treeOpen[path] : folder.data.notText ? false : chain.length ? chain.indexOf(path) !== -1 : foldersOpen;
        folder.setExpanded(open, { noEvents: true });
      });
    } finally {
      sidebarSyncing = false;
      sidebarTree.enableUpdate(true);
    }
    sidebarTree.element.scrollTop = scroll;
    markActive();
  }
  function syncModeGroup() { // narrow: the mode badge + live buttons ride the drawer, above the tree; wide: back in the topbar
    const g = document.querySelector('.modegrp');
    if (narrowMq.matches === (g.parentNode.id === 'sidebar')) return;
    if (narrowMq.matches) el('sidebar').insertBefore(g, el('sidebar').firstChild);
    else document.querySelector('.topbar').appendChild(g); // it was the last group already
  }
  function markActive() {
    const tree = el('tree');
    const links = Array.prototype.slice.call(tree.querySelectorAll('a'));
    links.forEach(function (a) { a.classList.toggle('active', a.dataset.slug === shownPage); });
    links.forEach(function (a) { if (a.dataset.slug === shownPage) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    markTocPosition();
  }
  function renderTags() {
    const box = el('tags');
    const tags = Object.create(null);
    Object.keys(PAGES).forEach(function (s) { PAGES[s].tags.forEach(function (t) { (tags[t] = tags[t] || []).push(s); }); });
    const names = Object.keys(tags);
    if (!names.length) { box.innerHTML = ''; return; }
    box.innerHTML = names.map(function (t) {
      return '<span class="tag' + (activeTag === t ? ' active' : '') + '" data-tag="' + escapeHtml(t) + '">' + escapeHtml(t) + '</span>';
    }).join('');
  }

  // ---------- search ----------
  function searchTerms(q) { // the query is words split on whitespace; "double quotes" hold a phrase together, an empty "" drops out
    const terms = [], re = /"([^"]*)"|([^\s"]+)/g;
    let m;
    while ((m = re.exec(q))) { const t = (m[1] || m[2] || '').toLowerCase(); if (t) terms.push(t); }
    return terms;
  }
  function markHits(text, terms) { // wrap every case-insensitive hit of any term in <mark>, the longest term winning a position; escape per-segment so the query can't inject HTML
    let out = '', i = 0;
    const t = text.toLowerCase();
    while (i < t.length) {
      let len = 0;
      for (let k = 0; k < terms.length; k++) if (t.startsWith(terms[k], i) && terms[k].length > len) len = terms[k].length;
      if (len) { out += '<mark>' + escapeHtml(text.slice(i, i + len)) + '</mark>'; i += len; }
      else { out += escapeHtml(text[i]); i++; }
    }
    return out;
  }
  function snippet(t, terms) { // window around the earliest hit of any term
    const low = t.toLowerCase();
    let i = -1;
    for (let k = 0; k < terms.length; k++) { const j = low.indexOf(terms[k]); if (j !== -1 && (i === -1 || j < i)) i = j; }
    return i < 0 ? t.slice(0, 120) : t.slice(Math.max(0, i - 40), i + 90);
  }
  async function loadFolderTexts(folder) {
    if (folderTexts.folder === folder) return;
    const h = liveHandle, mine = folderTexts = { folder: folder, items: [] };
    const files = Object.keys(FILES).map(function (k) { return FILES[k]; }).filter(function (file) { return file.folder === folder && file.isText !== false; });
    for (const file of files) {
      let text = null;
      const pace = { path: file.path, alive: function () { return folderTexts === mine && liveHandle === h; }, idleIn: idleIn, foreground: pendingForeground };
      try {
        await idleWork(function () {}, pace);
        if (!pace.alive()) return;
        const preview = textRender, entry = scanCache[file.path];
        if (preview && preview.root === h && preview.key === file.key && preview.text !== undefined &&
            (!entry || entry.ms === undefined || (entry.ms === preview.ms && entry.size === preview.size))) {
          text = preview.size > heavyTextBytes ? '' : preview.text;
        } else {
        const handle = await idleWork(function () { return fileAt(h, file.path, { pace: pace }); }, pace);
        if (!handle) return;
        const f = await idleWork(function () { return logged('stat search file', file.path, function () { return handle.getFile(); }, bytesNote, undefined, undefined, true); }, pace);
        if (!f) return;
        text = f.size > heavyTextBytes ? '' : await idleWork(function () { return logged('read text for search', file.path, function () { return f.text(); }, function () { return bytesNote(f); }, undefined, undefined, true); }, pace);
        }
      }
      catch (e) { text = null; }
      if (folderTexts !== mine || liveHandle !== h) return;
      if (text !== null) mine.items.push({ key: file.key, crumb: (folder ? folder + ' / ' : '') + file.name, haystack: (file.name + ' ' + text).toLowerCase(), plain: text.replace(/\s+/g, ' ') });
    }
    if (!el('searchResults').classList.contains('hidden') && el('search').value.trim()) doSearch(el('search').value);
  }
  function searchTyped(value) {
    const q = value.trim(), at = Date.now();
    if (q) logLine('search  "' + q + '"'); // the row's clock prefix carries the time
    doSearch(value);
    if (q) logLine('shown  "' + q + '"  ' + (Date.now() - at) + ' ms after search');
  }
  function doSearch(q) {
    q = q.trim().toLowerCase(); const box = el('searchResults');
    el('clearSearch').classList.toggle('show', q.length > 0); // own ✕ button — Firefox has no native one
    const terms = searchTerms(q); // space splits the query into words; "quoted" phrases stay whole
    if (!terms.length) { box.classList.add('hidden'); return; }
    const max = intSetting(WIKI.maxResults, 1, Infinity, 200);
    const all = Object.keys(PAGES).map(function (s) { return { key: s, crumb: (PAGES[s].folder ? PAGES[s].folder + ' / ' : '') + PAGES[s].title, haystack: PAGES[s].haystack, plain: PAGES[s].plain }; })
      .concat(folderTexts.items)
      .filter(function (h) { return terms.every(function (t) { return h.haystack.indexOf(t) !== -1; }); }) // every word must appear: the query is a set of words, not one string
      .map(function (h) { // rank by raw hits — every occurrence of every term, each haystack scanned once
        let score = 0;
        terms.forEach(function (t) { let i = 0; while ((i = h.haystack.indexOf(t, i)) !== -1) { score++; i += t.length; } });
        return { page: h, score: score };
      })
      .sort(function (a, b) { return b.score - a.score; }); // most hits first; the stable sort keeps index order on ties
    const hits = all.slice(0, max);
    let html = hits.length ? hits.map(function (x) {
      const h = x.page; // the count parked top right is the same score that ordered the list
      return '<a href="#' + encodeURIComponent(h.key) + '"><span class="hits">' + tr(x.score === 1 ? 'hit' : 'hits').replace('%1', x.score) + '</span><span class="crumb">' + markHits(h.crumb, terms) + '</span>' + markHits(snippet(h.plain, terms), terms) + '</a>';
    }).join('') : '<a>' + tr('noResults') + '</a>';
    if (all.length > max) html += '<div class="search-note">' + tr('matchesNote').replace('%1', all.length).replace('%2', max) + '</div>';
    if (html !== shownResults) box.innerHTML = shownResults = html;
    box.classList.remove('hidden');
  }

  // ---------- mode ----------
  function syncLeave() { el('leave').classList.toggle('hidden', mode !== 'live' || !!editing); } // the only click this entry could take mid-edit is one leaveLive must ignore, so it waits for the editor to close
  function folderLabel(h) { // the badge and the load log name the folder you picked — the wiki copy — not the articles/ under it
    const f = wikiHandle || h || liveHandle; return f ? f.name : 'folder';
  }
  function setMode(m) {
    const e = el('mode');
    el('scanNote').textContent = '';
    e.textContent = m === 'live' ? ('live · ' + folderLabel()) : 'bundled · data.js';
    if (m !== 'live' && builtAt) e.title = tr('snapshotBuilt').replace('%1', new Date(builtAt * 1000).toLocaleString()); // the markup's own help text stays for a snapshot with no stamp on it
    e.className = 'mode' + (m === 'live' ? ' live' : '');
    el('refresh').classList.toggle('hidden', m !== 'live');
    syncLeave();
    el('leave').textContent = tr('btnBundled');
    el('showLoadLog').textContent = el('loadLogTitle').textContent = tr('btnLoadLog');
    el('loadLogCopy').title = el('loadLogCopy').ariaLabel = tr('copyLog');
    el('loadLogClear').title = el('loadLogClear').ariaLabel = tr('clearLog');
    el('loadLogResize').title = tr('resizeLog');
    el('choose').textContent = tr(m === 'live' ? 'btnOpenAnother' : 'btnLive');
    el('choose').classList.toggle('hidden', typeof showDirectoryPicker !== 'function'); // the menu entry stays in live mode too: there it opens another folder
    e.disabled = m !== 'live' && el('choose').classList.contains('hidden');
    el('allTextLbl').classList.toggle('hidden', m !== 'live');
    fillSortBy();
  }
  function fillSortBy() {
    const specs = sidebarOrderSpecs();
    el('sortBy').innerHTML = offeredOrders().map(function (o) { return '<option value="' + o + '">' + specs[o].menu + '</option>'; }).join('');
    el('sortBy').value = shownOrder();
  }
  function closeModeMenu() { if (el('modeMenu').contains(document.activeElement)) el('mode').focus(); el('modeMenu').classList.add('hidden'); el('mode').setAttribute('aria-expanded', 'false'); }

  // ---------- routing ----------
  function closeNav() { // narrow-screen drawer: close it (also a harmless no-op on wide screens)
    document.body.classList.remove('nav-open');
    el('menuBtn').setAttribute('aria-expanded', 'false');
  }
  function renderLanding() { // what the empty hash shows: the configured page, else the generated home
    if (landingPage && PAGES[landingPage]) { renderPage(landingPage); return PAGES[landingPage].title; }
    renderHome(); return tr('home');
  }
  function route(byUser) {
    let slug = location.hash.slice(1);
    try { if (slug) slug = decodeURIComponent(slug); } catch (e) {} // a hand-typed hash like #a% is bad percent-encoding: keep it raw, it just misses every page and the not-found view shows
    if (slug && /^(fn|fnref)-/.test(slug)) return; // in-page footnote anchor
    if (byUser) startAsk('click', slug, viewName(slug));
    closeNav(); // picking a page in the drawer closes it
    folderFocus = folderOf(slug);
    const p = showPage(slug);
    wakeWalk();
    el('content').scrollTop = 0; // hash-only navigation: the browser never resets the article container, so do it here
    return p; // the lazy read's promise: startup and the tests await it, a plain click ignores it
  }
  function viewName(slug) { return FILES[slug] ? FILES[slug].path : slug || landingPage || 'home'; }
  function folderOf(key) { const path = key.replace(/^\//, ''), cut = path.lastIndexOf('/'); return cut < 0 ? '' : path.slice(0, cut); }
  function showPage(slug, sameFolderRedraw) {
    if (foregroundRead && (foregroundRead.key !== slug || foregroundRead.root !== liveHandle)) cancelForegroundRead();
    if (editing && editing.cm) editing.cm.toTextArea();
    const leavesEditor = !!editing;
    if (shownPage !== slug || !FILES[slug]) textRender = null;
    shownPage = slug; editing = null;
    el('refresh').disabled = false; // the editor is gone (saved, cancelled or navigated away): ↻ is live again
    async function renderView() {
    syncLeave(); // an editor was maybe just torn down: the Back to bundled entry hidden with it comes back here
    el('page').classList.remove('home');
    const ask = askFor(slug);
    if (!ask) endAsk(openAsk, 'page changed to ' + viewName(slug));
    if (mode === 'live') { const key = slug || landingPage; const p = PAGES[key]; if (p) { await pageText(p, ask); if (shownPage !== slug || editing || PAGES[key] !== p) return; } } // lazy md (the image pattern): the page you open is read here, the old one stays on screen while the share answers — the wait the liveWarning toast promised; if navigation, an editor or a fresh scan took over meanwhile, whoever won the race paints the screen
    loggedNow('render page', FILES[slug] ? undefined : slug || landingPage || 'home', function () {
    if (!slug) { document.title = renderLanding() + ' — ' + wikiName; }
    else if (FILES[slug]) { renderTextFile(slug, sameFolderRedraw); document.title = FILES[slug].name + ' — ' + wikiName; }
    else { renderPage(slug); document.title = titleOf(slug) + ' — ' + wikiName; }
    }, ask);
    const target = slug || landingPage;
    if (!FILES[slug]) {
      if (!target || PAGES[target]) endAsk(ask, 'shown');
      else if (loading && loading.firstWalk && !liveStamp) { if (ask) loading.load.ask = ask; }
      else endAsk(ask, slug && ask && ask.what === 'click' ? 'page not found' : 'shown');
    }
    const onScreen = slug || (landingPage && PAGES[landingPage] ? landingPage : '');
    loadFolderTexts(PAGES[onScreen] ? PAGES[onScreen].folder : FILES[onScreen] ? FILES[onScreen].folder : '');
    if (leavesEditor) wakeWalk();
    renderSidebar(); // re-renders with the active page's folder chain open; ends with markActive()
    if (editNext) { const drop = editNext === (slug || landingPage); editNext = null; if (drop) openEditor(); } // a page created seconds ago: land in the editor, not on the empty view; any other render clears the one-shot
    }
    return mode === 'live' && PAGES[slug || landingPage] ? readInFront(slug, renderView) : renderView();
  }

  // ---------- loaders ----------
  function loadBundled() {
    RAW = (window.PAGES_BUNDLED || []).map(function (p) { return { slug: p.slug, mtime: p.mtime, src: b64toUtf8(p.content) }; });
    BUNDLED = Object.create(null); RAW.forEach(function (p) { BUNDLED[p.slug] = p.src; });
    IMAGES = Object.create(null); TEXTRAW = []; folderTexts = { folder: null, items: [] };
    builtAt = window.PAGES_BUILT_AT || 0; // when data.js was made: the badge says it, so a stale snapshot is visible without opening a folder
  }
  // ---------- the bundled snapshot, kept in step with the folder ----------
  // data.js is what a wiki opened without live render reads, so it has to follow the folder. The mirror
  // belongs to the wiki folder it was seeded from and only this session's changes move it: a write touches
  // one file, never the articles/ under it, which is the whole point on a share 200 people work on.
  let snapState = Object.create(null), snapRemoved = Object.create(null), snapTrusted = false, snapLast = null, snapPending = false, snapDirty = false, snapWriting = false, snapFlight = null, builtAt = 0;
  async function snapshotFor(h) { // the mirror belongs to the wiki folder picked: starting over here is what keeps one wiki's pages out of another's data.js. Seeding reads that folder's data.js once, so even a session that never saves still reconciles against what is really on the share
    snapTrusted = false; snapLast = null; snapState = Object.create(null); snapRemoved = Object.create(null);
    const disk = h ? await readSnapshotFile(h) : null;
    if (disk === null) return; // unreadable: reconcile against nothing would read every page as new, and the write would refuse anyway
    snapTrusted = true;
    for (const s in disk) snapState[s] = disk[s];
  }
  function snapshotSet(slug, mtime, src) { snapState[slug] = { mtime: mtime, src: src }; queueSnapshot(); }
  function snapshotForget(slug) { // the trash took one page, or a folder and everything under it
    let gone = false;
    for (const s in snapState) if (s === slug || s.indexOf(slug + '/') === 0) { delete snapState[s]; snapRemoved[s] = true; gone = true; }
    if (gone) queueSnapshot();
  }
  function snapshotRekey(from, to) { // a rename or a move changes the slug and never the text, so the mirror follows the new name; the next scan puts the new mtime right
    let moved = false;
    for (const slug in snapState) if (slug === from || slug.indexOf(from + '/') === 0) { snapState[to + slug.slice(from.length)] = snapState[slug]; delete snapState[slug]; snapRemoved[slug] = true; moved = true; }
    if (moved) queueSnapshot();
  }
  function b64Utf8(s) { // build.sh's base64 from the browser, in chunks: one apply() over a whole file blows the stack
    const bytes = new TextEncoder().encode(s); let out = '';
    for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(out);
  }
  function snapshotBody(state) { // the array on its own: comparing this, and not the whole file, is what tells "nothing moved" from "the clock moved"
    return 'window.PAGES_BUNDLED=[\n' + Object.keys(state).sort().map(function (s) {
      return '{"slug":' + JSON.stringify(s) + ',"mtime":' + state[s].mtime + ',"content":"' + b64Utf8(state[s].src) + '"}';
    }).join(',\n') + '\n];\n';
  }
  function serializeSnapshot(state, builtAt) {
    return '/* written by the wiki: a snapshot of the live folder, refreshed after every change */\nwindow.PAGES_BUILT_AT=' + builtAt + ';\n' + snapshotBody(state);
  }
  function mergeSnapshots(mine, disk) { // two editors saving inside the same window: what is already on disk stays, this session's word wins per slug, and a page removed this session — by the trash, a rename, or a scan that no longer sees it in the folder — does not come back
    const out = Object.create(null);
    for (const s in disk) if (!snapRemoved[s] && mine[s] === undefined) out[s] = disk[s];
    for (const s in mine) out[s] = mine[s];
    return out;
  }
  async function readSnapshotFile(h) { // data.js as it sits on the share: {} when there is none yet, null when this page cannot read one — those are different answers and only the first is safe to write over
    let text;
    try { text = await (await (await h.getFileHandle('data.js')).getFile()).text(); }
    catch (e) { return isNotFoundErr(e) ? {} : null; }
    const m = /window\.PAGES_BUNDLED\s*=\s*(\[[\s\S]*\]);?\s*$/.exec(text);
    if (!m) return null;
    let list;
    try { list = JSON.parse(m[1]); }
    catch (e) { // data.js built before the wiki could read itself back: its keys were unquoted then, which JSON refuses
      list = []; const re = /\{\s*slug\s*:\s*"((?:[^"\\]|\\.)*)"\s*,\s*mtime\s*:\s*(\d+)\s*,\s*content\s*:\s*"([^"]*)"\s*\}/g; let e2;
      while ((e2 = re.exec(m[1]))) { try { list.push({ slug: JSON.parse('"' + e2[1] + '"'), mtime: +e2[2], content: e2[3] }); } catch (e3) {} } // an entry that will not decode is left out: the next scan reads that page back from the folder
      if (!list.length && !/^\s*\[\s*\]\s*$/.test(m[1])) return null; // entries this page cannot make sense of at all: not a file to write over
    }
    const out = Object.create(null);
    list.forEach(function (p) { if (p && p.slug) out[p.slug] = { mtime: p.mtime, src: b64toUtf8(p.content) }; });
    return out;
  }
  function queueSnapshot() { // a burst of saves is one write, and the write waits for the folder to go quiet
    if (!wikiHandle) return;
    snapDirty = true;
    if (snapPending) return;
    snapPending = true; // a flag, not the timer's id: the test harness hands back 0, which would read as "nothing pending"
    setTimeout(function () { snapPending = false; writeSnapshot(); }, 2500);
  }
  function writeSnapshot() { // a plain fn, not async: the promise this call starts is stored in snapFlight, so leaveLive can settle on a write in flight instead of reloading over a half-written data.js
    let owned = false;
    const flight = (async function () {
      if (!wikiHandle || !snapDirty) return;
      if (snapWriting) return; // the write in flight re-queues at the end, so a change that arrived mid-write is not lost
      owned = true; // set before the first await: only the call that owns the write may overwrite snapFlight
      const h = wikiHandle; // captured: leaving live mode clears wikiHandle while this write is still in flight, and the folder handle keeps working
      snapWriting = true; snapDirty = false;
      try {
        // shortcut: the API has no exclusive create and no rename, so this read-merge-write cannot be atomic — two editors saving inside the same second can still lose one another's page, and the merge only narrows the window to one file read
        const disk = await readSnapshotFile(h); // one read of data.js, never of articles/: the merge is what keeps a colleague's save from being written back over
        if (disk === null) { logLine('snapshot  data.js  left alone: this page cannot read it'); return; } // nothing is written over a file this page cannot make sense of
        snapTrusted = true;
        snapState = mergeSnapshots(snapState, disk);
        const body = snapshotBody(snapState);
        if (body === snapLast) return; // nothing moved since the last write: no traffic on the share
        const t = Date.now(), stamp = Math.floor(t / 1000);
        const w = await (await h.getFileHandle('data.js', { create: true })).createWritable();
        await w.write(serializeSnapshot(snapState, stamp)); await w.close();
        snapLast = body; builtAt = stamp; window.PAGES_BUILT_AT = stamp; // the badge says when the snapshot was made, and this wiki just made it
        logLine('snapshot  data.js  ' + Object.keys(snapState).length + ' pages  ' + (Date.now() - t) + ' ms');
      } catch (e) { logLine('snapshot  data.js  failed  ' + String((e && e.message) || e)); } // the folder is the source: a snapshot that will not write costs staleness and nothing else
      finally { snapWriting = false; if (snapDirty) queueSnapshot(); }
    })();
    if (owned) snapFlight = flight;
    return flight;
  }
  async function snapSettled() { // leaving live mode reloads the page: the fresh data.js must be whole on disk first, so flush the queue now instead of waiting out its debounce, and wait for the write in flight
    while (snapDirty || snapWriting) {
      if (snapWriting) await snapFlight;
      else if (wikiHandle) writeSnapshot();
      else break; // no handle means nothing can be written: spinning on the guard would hang the leave
    }
  }
  let snapReconciling = false, snapReconciledAt = 0;
  async function reconcileSnapshot() { // a scan is the only thing that sees a change made outside the wiki: a page edited in a text editor, added on another machine, or removed
    if (editing || !wikiHandle || !snapTrusted || snapReconciling || Date.now() - snapReconciledAt < 60000) return;
    const seen = Object.create(null), stale = [];
    RAW.forEach(function (p) { seen[p.slug] = 1; const held = snapState[p.slug]; if (!held || held.mtime !== p.mtime) stale.push(p); });
    let gone = false;
    for (const slug in snapState) if (!seen[slug]) { delete snapState[slug]; snapRemoved[slug] = true; gone = true; } // removed outside the wiki: the folder is the source, so the snapshot loses it too
    if (!stale.length && !gone) return; // the mirror already says what the folder says: no reads, no write
    snapReconciling = true; snapReconciledAt = Date.now();
    try {
      for (const p of stale) { // one at a time, and only the pages that actually moved: a fresh snapshot costs no reads at all
        try { const f = await (await fileAt(liveHandle, p.path)).getFile(); snapState[p.slug] = { mtime: p.mtime, src: await f.text() }; }
        catch (e) { delete snapState[p.slug]; snapRemoved[p.slug] = true; } // unreadable: out of the snapshot rather than stale text kept in it
      }
      queueSnapshot();
    } finally { snapReconciling = false; }
  }
  function shareGate(n) { // n share round-trips at a time, whichever walk asked for them, and one more that only a page you open or a change you make may take: on a drive where every stat costs 15 ms the only way to speed a scan up is to have several in flight, and past ~16 an SMB share starts thrashing and it only gets slower
    let free = n + keptForUser; const waiting = [[], [], []];
    function freeFor(rank) { return free > (rank === userCall ? 0 : keptForUser); }
    function state() { return { active: n + keptForUser - free, waiting: waiting.map(function (queue) { return queue.length; }) }; }
    return {
      take: async function (rank, row) {
        const at = Date.now(), timing = { rank: rank || 0 };
        if (row && row.queuedAt !== undefined) timing.schedulerMs = at - row.queuedAt;
        let token = null;
        if (freeFor(rank)) free--;
        else token = new Promise(function (r) { waiting[rank || 0].push(r); });
        timing.state = state();
        const step = row && (row.ask || token) ? logStep('wait for share', row.path, row.load, row.ask, timing) : null;
        if (token) await token;
        endStep(step, '');
        return Object.assign({}, timing, { shareMs: Date.now() - at, state: state() });
      },
      give: function () {
        free++;
        const rank = waiting[userCall].length ? userCall : waiting[focusScan].length ? focusScan : 0;
        if (waiting[rank].length && freeFor(rank)) { free--; waiting[rank].shift()(); } // a waiter takes the token over directly, so it cannot be double counted
      }
    };
  }
  const focusScan = 1, userCall = 2, keptForUser = 1;
  const share = shareGate(4);
  const looseStepsMax = 2000;
  function logStep(what, path, load, ask, storage) {
    if (path === undefined || (load && !load.alive())) return null;
    const owner = load || (!ask && loading && loading.load), joined = ask || (owner && owner.ask);
    return keepStep({ what: what, path: path || '/', at: Date.now(), io: logged.active || 0, storage: storage, ask: joined && joined === openAsk ? joined : undefined }, owner);
  }
  function logLine(line) { return keepStep({ line: line, at: Date.now(), ms: 0 }); }
  function keepStep(step, load) {
    loadLog.push(step);
    if (load) load.steps.push(step);
    else {
      looseSteps.push(step);
      if (looseSteps.length > looseStepsMax) dropFromLoadLog(looseSteps.splice(Math.max(looseSteps.findIndex(function (s) { return s.ms !== undefined; }), 0), 1));
    }
    if (loadLogOpen) addLogRow(step);
    return step;
  }
  function clockOf(at) { const d = new Date(at); return d.toTimeString().slice(0, 8) + '.' + String(d.getMilliseconds()).padStart(3, '0'); }
  function startAsk(what, key, path) {
    if (openAsk) endAsk(openAsk, 'replaced');
    openAsk = { what: what, key: key, path: path, at: Date.now() };
    logLine(what + '  ' + path); // every row starts with clockOf(at), so the ask line does not repeat it
    return openAsk;
  }
  function askFor(key) { return openAsk && openAsk.key === key ? openAsk : undefined; }
  function endAsk(ask, outcome) {
    if (!ask || ask !== openAsk) return;
    openAsk = null;
    const ms = Date.now() - ask.at;
    logLine(outcome === 'shown' ? 'shown  ' + ask.path + '  ' + ms + ' ms after ' + ask.what
      : outcome === 'replaced' ? 'replaced  ' + ask.path + '  by a newer request after ' + ms + ' ms'
      : 'not shown  ' + ask.path + '  ' + outcome + ' after ' + ms + ' ms');
  }
  function dropFromLoadLog(steps) {
    const gone = new Set(steps);
    loadLog = loadLog.filter(function (s) { if (!gone.has(s)) return true; if (s.row) s.row.remove(); return false; });
  }
  function clearLoadLog() { dropFromLoadLog(loadLog); looseSteps = []; rereadLoad = null; }
  function loggedNow(what, path, work, ask) {
    const step = logStep(what, path, undefined, ask);
    try { const result = work(); endStep(step, ''); return result; }
    catch (e) { if (step) step.error = String(e).replace(/\s+/g, ' '); endStep(step, 'failed'); throw e; }
  }
  function endStep(step, note) { if (!step) return; step.ms = Date.now() - step.at; step.note = note; if (step.row) step.row.textContent = stepText(step); }
  function stepText(s) {
    if (s.line) return clockOf(s.at) + '  ' + s.line;
    const text = s.what + '  ' + s.path + '  ' + (s.ms === undefined ? 'not finished' : s.ms + ' ms') + (s.note ? '  ' + s.note : '');
    const storage = s.storage;
    const timing = '  timing: start ' + clockOf(s.at) + '; io ' + s.io + (storage === true ? '; ungated' : storage ?
      '; rank ' + ['background', 'focus', 'user'][storage.rank] + '; share active ' + storage.state.active + '; waiting ' + storage.state.waiting.slice().reverse().join('/') +
      (storage.schedulerMs === undefined ? '' : '; scheduler queue ' + storage.schedulerMs + ' ms') +
      (storage.shareMs === undefined ? '' : '; share queue ' + storage.shareMs + ' ms') : '') + (s.error ? '; error ' + s.error : '');
    if (!s.ask) return clockOf(s.at) + '  ' + text + timing;
    return clockOf(s.at) + '    ' + text + (s.ms === undefined ? '' : '  done +' + (s.at + s.ms - s.ask.at) + ' ms') + timing; // clock + separator + the two-space under-the-ask indent
  }
  function addLogRow(step) { step.row = document.createElement('div'); step.row.textContent = stepText(step); el('loadLog').appendChild(step.row); }
  async function logged(what, path, work, noteOf, load, ask, storage) {
    if (storage) logged.active = (logged.active || 0) + 1;
    const step = logStep(what, path, load, ask, storage);
    try { const result = await work(); endStep(step, step && noteOf ? noteOf(result) : ''); return result; }
    catch (e) { if (step) step.error = String(e).replace(/\s+/g, ' '); endStep(step, 'failed'); throw e; }
    finally { if (storage) logged.active--; }
  }
  function showLoadLog() { loadLogOpen = true; el('loadLogBox').classList.remove('hidden'); loadLog.forEach(function (s) { if (!s.row) addLogRow(s); }); }
  function hideLoadLog() { loadLogOpen = false; el('loadLogBox').classList.add('hidden'); }
  function copyLoadLog() {
    const button = el('loadLogCopy');
    copyText(loadLog.map(stepText).join('\n'), function () {
      button.classList.add('copied');
      setTimeout(function () { button.classList.remove('copied'); }, 1500);
    });
  }
  function bytesNote(f) { return f.size.toLocaleString('en-US') + ' bytes'; }
  async function cappedText(f) { return f.size > heavyTextBytes ? new TextDecoder().decode(await f.slice(0, heavyTextBytes).arrayBuffer(), { stream: true }) : f.text(); }
  function readNote(f) { return f.size > heavyTextBytes ? 'first ' + heavyTextBytes.toLocaleString('en-US') + ' of ' + bytesNote(f) : bytesNote(f); }
  async function onShare(what, row, work, noteOf, rank, pace) {
    const timing = pace ? await tokenWhenIdle(rank, pace, row) : await share.take(rank, row);
    if (!timing) return;
    try { return await logged(what, row ? row.path : undefined, work, noteOf, row ? row.load : undefined, row ? row.ask : undefined, timing); } finally { share.give(); }
  }
  async function statOf(e, row, rank, pace) {
    if (!pace) return onShare('stat file', row, function () { return e.getFile(); }, bytesNote, rank);
    const timing = await tokenWhenIdle(rank, pace, row);
    if (!timing) return;
    try { return await logged('stat file', row ? row.path : undefined, function () { return e.getFile(); }, bytesNote, row ? row.load : undefined, undefined, timing); } finally { share.give(); }
  }
  async function readOf(f, row) { return onShare('read page', row, function () { return cappedText(f); }, function () { return readNote(f); }, userCall); }
  async function entriesOf(dir, row, rank, pace) { return onShare('list folder', row, async function () { const a = []; for await (const e of dir.values()) a.push(e); return a; }, function (a) { return a.length + (a.length === 1 ? ' entry' : ' entries'); }, rank, pace); }
  function stampOf(dirs, files, imgs) { // sorted, so two walks — or one folder listing that comes back in another order — can never look like a change; the stat walk and the content walk share this, so their stamps cannot drift apart
    const parts = dirs.concat(imgs, Object.keys(files).map(function (p) { return p + ':' + files[p].ms; }));
    return parts.sort().join('\n') + '\n';
  }
  async function loadLive(handle, scan, walk) {
    const header = stampHeader();
    walk = walk || Object.assign({}, wholeWalk);
    const live = { pages: Object.create(null), images: Object.create(null), folders: Object.create(null), read: Object.create(null), listed: Object.create(null), cache: Object.create(null), unsampled: [], extensions: handle === liveHandle ? extensionSamples : Object.create(null), sampling: Object.create(null), load: walk.load, prev: handle === liveHandle ? scanCache : Object.create(null), prevImg: handle === liveHandle ? IMAGES : Object.create(null) }; // prev is the last scan's record of every md file; prevImg keeps the image entries' already-read bytes across a rescan
    await walkFolders(handle, live, scan, walk);
    const whole = landedOf(live);
    whole.stamp = header + stampOf(whole.dirs, live.cache, Object.keys(whole.images));
    return whole;
  }
  function landedOf(live) {
    const unread = Object.create(null);
    Object.keys(live.folders).forEach(function (folder) { if (!live.read[folder]) unread[folder] = true; });
    return {
      stamp: '',
      unread: unread,
      listed: live.listed,
      raw: Object.keys(live.pages).map(function (path) { return live.pages[path]; }).sort(function (a, b) { return a.slug < b.slug ? -1 : 1; }), // a concurrent walk finishes files in whatever order the share answers, so the index is put back in slug order: search order and ambiguous wikilinks stay the same from one scan to the next
      images: live.images,
      texts: Object.keys(live.cache).filter(function (path) { return typeof live.cache[path].isText === 'boolean'; }).sort().map(function (path) { return { path: path, isText: live.cache[path].isText, mtime: live.cache[path].ms === undefined ? 0 : Math.floor(live.cache[path].ms / 1000) }; }),
      dirs: Object.keys(live.folders).sort(),
      cache: live.cache,
      extensions: live.extensions
    };
  }
  function applyLive(live) { liveStamp = live.stamp; RAW = live.raw; IMAGES = live.images; TEXTRAW = live.texts; folderTexts = { folder: null, items: [] }; liveDirs = live.dirs; liveUnread = live.unread; liveListed = live.listed || null; scanCache = live.cache; extensionSamples = live.extensions; if (!liveWarned) { liveWarned = true; toast(tr('liveWarning'), 12000); } }
  function sameTextFiles(a, b) { return a.length === b.length && a.every(function (t, i) { return t.path === b[i].path && t.isText === b[i].isText; }); }
  function stampHeader() { return 'all text files: ' + showAllText + '\n'; }
  async function folderStamp(dir, pace) {
    const header = stampHeader(), acc = { dirs: [], files: Object.create(null), imgs: [] };
    await walkStats(dir, '', acc, pace);
    return header + stampOf(acc.dirs, acc.files, acc.imgs);
  }
  async function walkStats(dir, prefix, acc, pace) {
    if (pace && !pace.alive()) return;
    const entries = await entriesOf(dir, undefined, undefined, pace);
    if (!entries) return;
    await Promise.all(entries.map(async function (e) {
      if (e.kind === 'directory') { acc.dirs.push(prefix + e.name); return walkStats(e, prefix + e.name + '/', acc, pace); } // folder names in the stamp too: an empty folder appearing or vanishing has to count as a change
      const path = prefix + e.name;
      if (imgExtRe.test(e.name)) acc.imgs.push(path);
      if (!isIndexed(path)) return;
      if (shownPage !== '/' + path && !textExtRe.test(path) && (binaryExtRe.test(path) || imgExtRe.test(path))) { acc.files[path] = { ms: 0 }; return; }
      const f = await watchedFile(e, path, undefined, undefined, pace);
      if (f) acc.files[path] = { ms: f.lastModified };
    }));
  }
  async function fileAt(root, path, row) {
    const parts = path.split('/');
    let dir = root;
    function getHandle(what, path, work) {
      const read = function () { return row ? logged(what, path, work, undefined, row.load, row.ask, true) : work(); };
      return row && row.pace ? idleWork(read, row.pace) : read();
    }
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      dir = await getHandle('get directory handle', parts.slice(0, i + 1).join('/'), function () { return dir.getDirectoryHandle(part); });
      if (!dir) return;
    }
    return getHandle('get file handle', path, function () { return dir.getFileHandle(parts[parts.length - 1]); });
  }
  function versionOf(modified, raw) { return { modified: modified, raw: raw, text: raw.replace(/\r\n/g, '\n') }; }
  async function readForEdit(root, path) {
    const f = await (await fileAt(root, path)).getFile();
    if (f.size > heavyTextBytes) return { tooBig: true };
    const version = versionOf(f.lastModified, await f.text());
    return { text: version.text, version: version };
  }
  async function saveFile(root, path, text, version) {
    text = text.replace(/\r\n/g, '\n'); // a pasted CRLF block must not mix endings into an LF file; the disk style is decided below, from the disk
    const handle = await fileAt(root, path);
    const current = await handle.getFile();
    const raw = await current.text();
    if (raw.indexOf('\uFFFD') !== -1) throw new Error(tr('notUtf8Error'));
    if (current.lastModified !== version.modified || raw !== version.raw) {
      const theirs = versionOf(current.lastModified, raw);
      const parts = merge3(version.text, text, theirs.text);
      if (parts.some(function (p) { return p.conflict; })) return { ok: false, parts: parts, version: theirs };
      text = parts.map(function (p) { return p.text; }).join('');
    }
    const out = raw.indexOf('\r\n') !== -1 ? text.replace(/\r?\n/g, '\r\n') : text;
    const w = await handle.createWritable();
    await w.write(out);
    await w.close();
    return { ok: true, version: versionOf((await handle.getFile()).lastModified, out) };
  }
  function validName(n) { // one path segment, no filesystem-reserved characters, not hidden and not ending in a dot
    return /^[^\/\\:*?"<>|.][^\/\\:*?"<>|]*$/.test(n) && !n.endsWith('.');
  }
  function isNotFoundErr(e) { return ((e && e.name) + ' ' + (e && e.message)).indexOf('NotFound') !== -1; } // real API throws DOMException NotFoundError; the test stubs a plain Error
  async function createEntry(root, page, folder, name) { // Name.md with the starter front matter and heading, or an empty folder under folder; { error } for a bad or taken name
    if (!validName(name)) return { error: tr('nameBad') };
    let dir = root;
    for (const part of folder ? folder.split('/') : []) dir = await dir.getDirectoryHandle(part);
    let made = '';
    try {
      if (page) {
        try { await dir.getFileHandle(name + '.md'); return { error: tr('nameTaken') }; }
        catch (e) { // only reached when no file answers, so the write below can never land on an existing page
          if (!isNotFoundErr(e)) throw e;
          made = '---\ntitle: ' + name + '\ntags:\n---\n\n# ' + name + '\n'; // the shape every article already has, so the title, the search box and the breadcrumb are right before a single word is typed; the empty tags: line waits for them
          const w = await (await dir.getFileHandle(name + '.md', { create: true })).createWritable();
          await w.write(made); await w.close();
        }
      } else {
        try { await dir.getDirectoryHandle(name); return { error: tr('nameTaken') }; }
        catch (e) { if (!isNotFoundErr(e)) throw e; await dir.getDirectoryHandle(name, { create: true }); }
      }
    } catch (e) { return { error: tr('couldNotCreate') + e.message }; }
    return { ok: true, slug: (folder ? folder + '/' : '') + name, src: made }; // slug form, no .md — that's what routes and PAGES use; the next scan picks the entry up, empty folder included
  }
  async function deleteEntry(root, kind, path) { // page: remove the slug's .md file; file: the file as named; folder: it and, recursively, everything inside it
    if (!validName(path.split('/').pop())) return { error: tr('nameBad') };
    try {
      const parts = (kind === 'page' ? path + '.md' : path).split('/');
      let dir = root;
      for (const part of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(part);
      await dir.removeEntry(parts[parts.length - 1], kind === 'folder' ? { recursive: true } : undefined);
    } catch (e) { return { error: tr('couldNotDelete') + e.message }; }
    return { ok: true };
  }
  async function moveContents(from, to) { // every entry, unscanned files included: leaving one behind for the folder delete would destroy it
    const entries = []; for await (const e of from.values()) entries.push(e); // snapshot first: deleting while its own directory iterator walks is undefined territory
    for (const e of entries) {
      if (e.kind === 'directory') { await moveContents(e, await to.getDirectoryHandle(e.name, { create: true })); await from.removeEntry(e.name); } // empty by now, so the delete needs no recursive flag — a leftover would throw
      else {
        const w = await (await to.getFileHandle(e.name, { create: true })).createWritable();
        await w.write(await e.getFile()); await w.close(); // handed the File itself: the browser copies the bytes, whatever the encoding
        await from.removeEntry(e.name);
      }
    }
  }
  async function moveEntry(root, kind, path, dest, newName) { // drag-n-drop rearranging: copy at the destination then delete the original — the File System Access API has no move. A rename is the same move into the same folder under a new name
    const old = path.split('/').pop(), name = newName || old; // the source keeps its old name; the copy at the destination gets the new one
    if (!validName(name)) return { error: tr('nameBad') };
    if (kind === 'folder' && (dest === path || dest.indexOf(path + '/') === 0)) return { error: tr('moveIntoSelf') }; // a folder moving into its own subtree would copy itself forever
    try {
      const src = path.split('/');
      let srcDir = root, dstDir = root;
      for (const part of src.slice(0, -1)) srcDir = await srcDir.getDirectoryHandle(part);
      for (const part of (dest ? dest.split('/') : [])) dstDir = await dstDir.getDirectoryHandle(part);
      if (kind !== 'folder') {
        const ext = kind === 'page' ? '.md' : '';
        const fh = await srcDir.getFileHandle(old + ext);
        try { await dstDir.getFileHandle(name + ext); return { error: tr('nameTaken') }; } catch (e) { if (!isNotFoundErr(e)) throw e; } // never overwrite, same rule as create
        const w = await (await dstDir.getFileHandle(name + ext, { create: true })).createWritable();
        await w.write(await fh.getFile()); await w.close();
        await srcDir.removeEntry(old + ext);
      } else {
        try { await dstDir.getDirectoryHandle(name); return { error: tr('nameTaken') }; } catch (e) { if (!isNotFoundErr(e)) throw e; }
        const sd = await srcDir.getDirectoryHandle(old);
        await moveContents(sd, await dstDir.getDirectoryHandle(name, { create: true }));
        await srcDir.removeEntry(old); // empty by now: without recursive a leftover would throw instead of vanishing silently
      }
    } catch (e) { return { error: tr('couldNotMove') + e.message }; }
    return { ok: true };
  }
  function splitLines(text) { return text.match(/[^\n]*\n|[^\n]+$/g) || []; }
  function matchLines(a, b) {
    const match = new Array(a.length).fill(-1);
    let head = 0, tail = 0;
    while (head < a.length && head < b.length && a[head] === b[head]) { match[head] = head; head++; }
    while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) { match[a.length - 1 - tail] = b.length - 1 - tail; tail++; }
    const n = a.length - head - tail, m = b.length - head - tail;
    const maxCells = 25e6; // past this the table costs more memory than the merge saves: a whole-file rewrite on a huge page becomes one user-chosen conflict instead of a gigabyte allocation
    if ((n + 1) * (m + 1) > maxCells) return match;
    const len = new Uint32Array((n + 1) * (m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
      len[i * (m + 1) + j] = a[head + i] === b[head + j] ? len[(i + 1) * (m + 1) + j + 1] + 1 : Math.max(len[(i + 1) * (m + 1) + j], len[i * (m + 1) + j + 1]);
    }
    for (let i = 0, j = 0; i < n && j < m;) {
      if (a[head + i] === b[head + j]) { match[head + i] = head + j; i++; j++; }
      else if (len[(i + 1) * (m + 1) + j] >= len[i * (m + 1) + j + 1]) i++;
      else j++;
    }
    return match;
  }
  function merge3(base, mine, theirs) {
    const b = splitLines(base), my = splitLines(mine), th = splitLines(theirs);
    const toMine = matchLines(b, my), toTheirs = matchLines(b, th);
    const parts = [];
    function push(text, mineText) { parts.push({ text: text, mine: mineText }); }
    let i = 0, m = 0, t = 0;
    while (i < b.length || m < my.length || t < th.length) {
      if (i < b.length && toMine[i] === m && toTheirs[i] === t) { push(b[i], b[i]); i++; m++; t++; continue; }
      let next = i;
      while (next < b.length && (toMine[next] < 0 || toTheirs[next] < 0)) next++;
      const mEnd = next < b.length ? toMine[next] : my.length, tEnd = next < b.length ? toTheirs[next] : th.length;
      const was = b.slice(i, next).join(''), mineText = my.slice(m, mEnd).join(''), theirText = th.slice(t, tEnd).join('');
      if (mineText === was || mineText === theirText) push(theirText, mineText);
      else if (theirText === was) push(mineText, mineText);
      else {
        const myPart = my.slice(m, mEnd), thPart = th.slice(t, tEnd);
        let lead = 0, trail = 0;
        while (lead < myPart.length && lead < thPart.length && myPart[lead] === thPart[lead]) lead++;
        while (trail < myPart.length - lead && trail < thPart.length - lead && myPart[myPart.length - 1 - trail] === thPart[thPart.length - 1 - trail]) trail++;
        const agreed = function (lines) { const text = lines.join(''); if (text) push(text, text); };
        agreed(myPart.slice(0, lead));
        parts.push({ conflict: true, mine: myPart.slice(lead, myPart.length - trail).join(''), theirs: thPart.slice(lead, thPart.length - trail).join('') });
        agreed(myPart.slice(myPart.length - trail));
      }
      i = next; m = mEnd; t = tEnd;
    }
    return parts;
  }
  function kbIsWikiFolder(handle) { // true when the wiki page was opened from the very folder it points at (names must match; the picker never reveals the absolute path, so a same-named other folder is the one false positive — it trades a blob for a file-not-found page, and it is the rarest case)
    if (location.protocol !== 'file:' || !handle || !handle.name) return false;
    const dir = decodeURIComponent(location.pathname);
    return dir.slice(0, dir.lastIndexOf('/') + 1).endsWith(handle.name + '/');
  }
  function extRe(list, fallback) { // live-render image list (imageExts) and attachment list (fileExts) from config.js; junk entries dropped, empty falls back to the built-in list
    const ok = (Array.isArray(list) ? list : []).filter(function (s) { return /^[a-z0-9]+$/i.test(s); });
    return new RegExp('\\.(' + (ok.length ? ok.join('|') : fallback || 'png|jpg|jpeg|gif|svg|webp') + ')$', 'i');
  }
  const imgExtRe = extRe(WIKI.imageExts); // bundled mode has no filter at all — the browser paints any format it supports
  const chromeSaveTempFile = /\.crswap$/i;
  const binaryExtRe = extRe(null, 'zip|tar|gz|tgz|bz2|xz|7z|rar|msg|xls|xlsx|doc|docx|ppt|pptx|pdf|exe|dll|so|bin|iso|jar|class|mp3|mp4|mov|avi|wav|ico|bmp|tif|tiff|woff|woff2|ttf|otf|accdb|bar|crd|crl|dcf|flt|jck|kdb|mbr|mdb|rdb|rep|ret|savf|ser|snag|sth|sys|tbl|uec|xlsm');
  const textExtRe = extRe(null, 'txt|log|svg|csv|tsv|json|xml|yml|yaml|ini|cfg|conf|properties|sql|sh|bat|cmd|ps1|py|rb|pl|js|ts|css|html|htm|java|c|h|cpp|cs|go|rs|php|eml|tex|rst|toml|bsh|cae|ccp|dat|dsn|kmp|new|ows|rdp|rpgle|sam|tto|ws|wsp');
  function listsAsText(path) { return showAllText && !/\.md$/i.test(path) && !chromeSaveTempFile.test(path) && !/(^|\/)\./.test(path); }
  async function watchedFile(entry, path, row, rank, pace) {
    if (/\.md$/i.test(path)) return statOf(entry, row, rank, pace);
    try { return await statOf(entry, row, rank, pace); } catch (e) { return null; }
  }
  async function looksLikeText(f, row, pace) { return onShare('read first 4 KB', row, async function () { return isTextSample(new Uint8Array(await f.slice(0, 4096).arrayBuffer())); }, function (isText) { return isText ? 'text' : 'not text'; }, undefined, pace); }
  function isTextSample(bytes) {
    return window.WikiTextDetector.isTextSample(bytes);
  }
  const fileExtRe = extRe(WIKI.fileExts, 'zip|tar|gz|tgz|bz2|xz|7z|rar|msg|eml|xls|xlsx|doc|docx|csv|pdf'); // extensions offered as attachments: bundled hrefs point straight at the articles/ files, live mode reads the bytes only when the link is clicked
  function isIndexed(path) { return /\.md$/i.test(path) || listsAsText(path); }
  function placeListing(dir, entries, live, forgetsMissing) {
    const subs = [], files = [], here = Object.create(null);
    entries.forEach(function (e) {
      const path = dir.prefix + e.name;
      here[path] = true;
      if (e.kind === 'directory') { if (!live.folders[path]) { live.folders[path] = true; subs.push({ handle: e, prefix: path + '/' }); } return; }
      if (imgExtRe.test(e.name)) live.images[path] = live.images[path] || live.prevImg[path] || {}; // the listing already gave the name, so an image costs nothing to know about: it lands in the list the editor completes from, and an entry read by a page earlier keeps its bytes across the rescan
      if (!isIndexed(path)) return;
      files.push({ handle: e, path: path });
      if (/\.md$/i.test(path)) live.pages[path] = live.pages[path] || (live.prev[path] ? live.prev[path].page : pageNamed(path, 0));
      else {
        const match = /\.([^.\/]+)$/.exec(path), ext = match ? match[1].toLowerCase() : '';
        const verdict = textExtRe.test(path) ? true : binaryExtRe.test(path) || imgExtRe.test(path) ? false : ext ? live.extensions[ext] : undefined;
        if (typeof verdict === 'boolean') live.cache[path] = Object.assign({}, live.cache[path] || live.prev[path] || { isText: verdict }, { handle: e });
      }
    });
    if (forgetsMissing) forgetWhere(live, function (path) {
      if (path.indexOf(dir.prefix) !== 0) return false;
      const below = path.slice(dir.prefix.length), cut = below.indexOf('/');
      return !here[dir.prefix + (cut < 0 ? below : below.slice(0, cut))];
    });
    live.listed[dir.prefix] = true;
    return { subs: subs, files: files };
  }
  function forgotten(live, folder) { return !!folder && !live.folders[folder]; }
  function forgetWhere(live, gone) {
    [live.pages, live.images, live.folders, live.read, live.cache].forEach(function (known) {
      Object.keys(known).forEach(function (path) { if (gone(path)) delete known[path]; });
    });
  }
  function forgetFolder(live, folder) { forgetWhere(live, function (path) { return path === folder || path.indexOf(folder + '/') === 0; }); }
  function pageNamed(path, ms) { return { slug: path.replace(/\.md$/i, ''), path: path, mtime: Math.floor(ms / 1000) }; } // no src until pageText brings one: the whole-KB scan costs one stat per page, never a read
  function readBeforeItChanged(page, f) { return !!page.readStat && (page.readStat.ms !== f.lastModified || page.readStat.size !== f.size); }
  async function statFile(file, live, scan, rank, pace) {
    const path = file.path, row = { path: path, load: live.load, queuedAt: file.queuedAt }, isPage = /\.md$/i.test(path);
    if (!isPage && !textExtRe.test(path) && (binaryExtRe.test(path) || imgExtRe.test(path))) {
      const entry = { isText: false, ms: 0, handle: file.handle };
      if (shownPage === '/' + path) {
        const f = await watchedFile(file.handle, path, row, rank, pace);
        if (!pace.alive()) return;
        if (!f) { delete live.cache[path]; return; }
        entry.ms = f.lastModified; entry.size = f.size;
      }
      live.cache[path] = entry;
      return;
    }
    const f = await watchedFile(file.handle, path, row, rank, pace);
    if (!pace.alive()) return;
    if (!f) { delete live.cache[path]; return; }
    if (isPage && !live.pages[path]) return;
    const hit = live.cache[path] || live.prev[path];
    const entry = hit && hit.ms === f.lastModified && hit.size === f.size ? hit : { ms: f.lastModified, size: f.size }; // size joins the timestamp: a share that rounds mtimes still busts the cache on a rewrite; a changed file also loses the src its page carried, so the next view of it re-reads from disk
    live.cache[path] = entry;
    if (isPage) {
      const named = live.pages[path];
      if (!entry.page) { entry.page = hit || readBeforeItChanged(named, f) ? pageNamed(path, entry.ms) : named; entry.page.mtime = Math.floor(entry.ms / 1000); }
      live.pages[path] = entry.page;
    } else {
      entry.handle = file.handle;
      if (entry.isText === undefined && textExtRe.test(path)) entry.isText = true;
      if (entry.isText === undefined) live.unsampled.push({ prefix: path, file: f, entry: entry });
    }
    if (scan) scan.count();
  }
  const callsAtOnce = 4;
  const idleAfterMs = 1000;
  function pendingForeground() { return foregroundRead && foregroundRead.ended; }
  function cancelForegroundRead() {
    if (!foregroundRead) return;
    const mine = foregroundRead;
    foregroundRead = null;
    mine.resume();
  }
  async function readInFront(key, work) {
    let resume;
    const mine = { root: liveHandle, key: key, ended: new Promise(function (done) { resume = done; }) };
    mine.resume = resume;
    const before = foregroundRead;
    foregroundRead = mine;
    if (before) before.resume();
    try { return await work(); }
    finally { if (foregroundRead === mine) foregroundRead = null; resume(); wakeWalk(); }
  }
  function noteAction() { lastAction = Date.now(); }
  function idleIn() { return Math.max(0, lastAction + idleAfterMs - Date.now()); }
  function idleWork(work, pace) {
    if (!pace.alive()) return;
    const foreground = pace.foreground && pace.foreground();
    const wait = foreground ? 0 : pace.idleIn();
    if (!foreground && !wait) return work();
    if (pace.waiting !== undefined && !pace.waiting++) pace.since = Date.now();
    const step = logStep(foreground ? 'wait for page' : 'wait for idle', pace.path, pace.load);
    const pending = foreground || new Promise(function (done) { setTimeout(done, wait); });
    return pending.then(function () {
      endStep(step, pace.alive() ? '' : 'abandoned');
      if (pace.waiting !== undefined && !--pace.waiting) pace.waited += Date.now() - pace.since;
      return idleWork(work, pace);
    });
  }
  async function tokenWhenIdle(rank, pace, row) {
    while (pace.alive()) {
      if (pace.idleIn() || (pace.foreground && pace.foreground())) { await idleWork(function () {}, pace); continue; }
      const timing = await share.take(rank, row);
      if (pace.alive() && !pace.idleIn() && !(pace.foreground && pace.foreground())) return timing;
      share.give();
    }
    return false;
  }
  const showAgainAfterGrowth = 1.1;
  const wholeWalk = { alive: function () { return true; }, focus: function () { return ''; }, idleIn: function () { return 0; }, show: function () { return true; } };
  function nearFocus(prefix, focus) { return !!focus && ((focus + '/').indexOf(prefix) === 0 || prefix.indexOf(focus + '/') === 0); } // on the way down to the focused folder, or inside it
  function leadsToFocus(prefix, focus) { return (focus + '/').indexOf(prefix) === 0; }
  const inFront = 3, broughtByChange = 2;
  function closeness(prefix, focus) {
    const under = focus ? focus + '/' : '';
    if (leadsToFocus(prefix, focus) || (prefix.indexOf(under) === 0 && prefix.indexOf('/', under.length) === prefix.length - 1)) return inFront;
    return nearFocus(prefix, focus) ? 1 : 0;
  }
  function focusOn(folder) {
    folderFocus = folder;
    wakeWalk();
  }
  function wakeWalk() { if (loading && loading.walk && loading.walk.wake) loading.walk.wake(); }
  async function inTurn(folders, walk, work) {
    const waiting = folders.slice(), results = []; let failed = false;
    async function worker() {
      while (waiting.length && !failed && walk.alive()) {
        const focus = walk.focus(); let best = 0;
        for (let i = 1; i < waiting.length; i++) if (nearFocus(waiting[i].prefix, focus) && !nearFocus(waiting[best].prefix, focus)) best = i;
        try { results.push(await work(waiting.splice(best, 1)[0])); } catch (e) { failed = true; throw e; }
      }
    }
    await Promise.all(Array.from({ length: callsAtOnce }, worker));
    return results;
  }
  async function walkFolders(root, live, scan, walk) {
    const latestAsk = Object.create(null), arrivals = Object.create(null), frontScore = broughtByChange * 2;
    let queues = [], queuedFor = walk.focus(), jobsMade = 0, open = 0, inFlight = 0, frontInFlight = 0, failure = null, whole = null, waking = false, waitingForPage = null;
    let landed = 0, showAt = 0, shownFocus = walk.focus(), unshown = false, frontUnshown = false, showOwed = false, askers = [];
    function emptyQueues() { return Array.from({ length: (inFront + 1) * 2 }, function () { return []; }); }
    function nextTurn(prefix) { return latestAsk[prefix] = (latestAsk[prefix] || 0) + 1; }
    function newJob(dir, fromChange, asked) {
      open++;
      return { dir: dir, folder: dir.prefix.slice(0, -1), queuedAt: Date.now(), fromChange: fromChange, asked: !!asked, order: jobsMade++, turn: nextTurn(dir.prefix), files: null, statting: 0, closed: false };
    }
    function latest(job) { return latestAsk[job.dir.prefix] === job.turn; }
    function current(job) { return latest(job) && !forgotten(live, job.folder); }
    function close(job) { if (!job.closed) { job.closed = true; open--; } }
    function enqueue(job) {
      const score = Math.max(job.fromChange ? broughtByChange : 0, closeness(job.dir.prefix, queuedFor)), listing = job.files ? 0 : 1;
      queues[score < broughtByChange ? score * 2 + listing : frontScore + listing * 2 + score - broughtByChange].push(job);
    }
    function requeue() {
      const queued = [].concat.apply([], queues).sort(function (a, b) { return a.order - b.order; });
      queuedFor = walk.focus();
      queues = emptyQueues();
      queued.forEach(enqueue);
    }
    function nextCall() {
      if (walk.focus() !== queuedFor) requeue();
      for (let score = queues.length - 1; score >= 0; score--) {
        const queue = queues[score];
        while (queue.length && !current(queue[0])) close(queue.shift());
        if (queue.length) return { job: queue[0], queue: queue, front: score >= frontScore };
      }
      return null;
    }
    function frontQueued() { return queues.slice(frontScore).some(function (queue) { return queue.length; }); }
    function rankOf(job) { return job.fromChange || closeness(job.dir.prefix, walk.focus()) ? focusScan : 0; }
    function show() {
      if (!walk.show(live)) { unshown = showOwed = true; return; }
      showAt = Math.ceil(landed * showAgainAfterGrowth);
      shownFocus = walk.focus();
      unshown = frontUnshown = showOwed = false;
    }
    function showLanded(job) {
      if (!walk.alive()) return;
      const focus = walk.focus();
      if (job.asked || arrivals[job.dir.prefix] || ++landed >= showAt || focus !== shownFocus || leadsToFocus(job.dir.prefix, focus)) { show(); return; }
      unshown = true;
      if (job.fromChange || closeness(job.dir.prefix, focus) === inFront) frontUnshown = true;
    }
    function finish(job) {
      close(job);
      if (!current(job) || !walk.alive()) return;
      if (job.folder) live.read[job.folder] = true;
      showLanded(job);
    }
    function tellAskers(prefix, upToTurn) {
      const told = askers.filter(function (asker) { return asker.prefix === prefix && asker.turn <= upToTurn; });
      askers = askers.filter(function (asker) { return told.indexOf(asker) === -1; });
      told.forEach(function (asker) { asker.shown(); });
    }
    async function listNow(job) {
      try { await list(job); }
      finally { if (latest(job)) tellAskers(job.dir.prefix, job.turn); }
    }
    async function list(job) {
      if (scan) scan.enter(job.folder);
      let entries;
      try { entries = await entriesOf(job.dir.handle, { path: job.folder, load: live.load, queuedAt: job.queuedAt }, job.asked || leadsToFocus(job.dir.prefix, walk.focus()) ? userCall : rankOf(job), { alive: function () { return walk.alive() && current(job); }, idleIn: wholeWalk.idleIn, foreground: job.asked ? undefined : walk.foreground }); }
      catch (e) {
        if (!job.folder || !isNotFoundErr(e)) throw e;
        const vanished = current(job);
        close(job);
        if (vanished) { forgetFolder(live, job.folder); showLanded(job); }
        return;
      }
      if (!entries || !current(job) || !walk.alive()) { close(job); return; }
      const listed = placeListing(job.dir, entries, live, job.asked);
      const listedAt = Date.now();
      listed.files.forEach(function (file) { file.queuedAt = listedAt; });
      listed.subs.forEach(function (dir) { enqueue(newJob(dir, job.asked ? !!arrivals[dir.prefix] : job.fromChange)); });
      job.files = listed.files;
      if (job.files.length) enqueue(job);
      showLanded(job);
      if (scan) scan.listed(job.folder);
      if (!job.files.length) finish(job);
    }
    async function statOne(job, file) {
      job.statting++;
      try { await statFile(file, live, scan, rankOf(job), { alive: function () { return walk.alive() && current(job); }, idleIn: walk.idleIn, foreground: walk.foreground }); }
      catch (e) {
        if (current(job)) {
          if (!isNotFoundErr(e)) throw e;
          delete live.pages[file.path]; delete live.cache[file.path];
        }
      }
      finally { job.statting--; }
      if (!job.files.length && !job.statting) finish(job);
    }
    function start(front, call) {
      inFlight++;
      if (front) frontInFlight++;
      call.catch(function (e) { failure = failure || e; }).then(function () { inFlight--; if (front) frontInFlight--; pump(); });
    }
    function startCalls() {
      const foreground = walk.foreground && walk.foreground();
      if (foreground && walk.alive()) {
        if (waitingForPage !== foreground) {
          waitingForPage = foreground;
          const step = logStep('wait for page', root.name, live.load);
          foreground.then(function () { endStep(step, ''); if (waitingForPage === foreground) waitingForPage = null; pump(); });
        }
        return;
      }
      while (!failure && walk.alive() && inFlight < callsAtOnce + keptForUser) {
        let next = nextCall();
        if (!next) break;
        if (inFlight >= callsAtOnce) {
          next = null;
          for (let score = queues.length - 1; score >= 0 && !next; score--) {
            const queue = queues[score];
            const job = queue.find(function (job) { return !job.files && current(job) && leadsToFocus(job.dir.prefix, walk.focus()); });
            if (job) next = { job: job, queue: queue, front: true };
          }
          if (!next) break;
        }
        if (walk.idleIn() > 0 && (next.job.files || !next.front)) {
          next = null;
          for (let score = queues.length - 1; score >= frontScore && !next; score--) {
            const queue = queues[score], job = queue.find(function (job) { return !job.files && current(job); });
            if (job) next = { job: job, queue: queue, front: true };
          }
          if (!next) { wakeWhenIdle(); break; }
        }
        if (!next.job.files) { next.queue.splice(next.queue.indexOf(next.job), 1); start(next.front, listNow(next.job)); continue; }
        const file = next.job.files.shift();
        if (!next.job.files.length) next.queue.shift();
        start(next.front, statOne(next.job, file));
      }
      if (walk.alive() && unshown && (showOwed || (!inFlight && open) || walk.focus() !== shownFocus || (frontUnshown && !frontInFlight && !frontQueued()))) show();
    }
    function pump() {
      try { startCalls(); } catch (e) { failure = failure || e; }
      if (!whole) return;
      if (failure) whole.fail(failure);
      else if (drained()) whole.done();
    }
    function drained() { return !inFlight && (!open || !walk.alive()); }
    function wakeWhenIdle() {
      if (waking) return;
      waking = true;
      const step = logStep('wait for idle', root.name, live.load);
      setTimeout(function () { waking = false; endStep(step, walk.alive() ? '' : 'abandoned'); pump(); }, walk.idleIn());
    }
    async function whenIdle() { await idleWork(function () {}, { alive: walk.alive, idleIn: walk.idleIn, foreground: walk.foreground, path: root.name, load: live.load }); }
    function settled() { return new Promise(function (done, fail) { whole = { done: done, fail: fail }; pump(); }); }
    async function listAgain(folder, prefix, turn) {
      let handle = root;
      try { for (const part of folder ? folder.split('/') : []) handle = await handle.getDirectoryHandle(part); }
      catch (e) {
        if (latestAsk[prefix] !== turn) return;
        if (!isNotFoundErr(e)) throw e;
        forgetFolder(live, folder);
        if (walk.alive()) show();
        return;
      }
      if (folder) live.folders[folder] = true;
      await listNow(newJob({ handle: handle, prefix: prefix }, true, true));
    }
    walk.again = function (folders, arrivedFolder) {
      if (arrivedFolder) { forgetFolder(live, arrivedFolder); arrivals[arrivedFolder + '/'] = true; }
      return Promise.all(folders.map(function (folder) {
        return new Promise(function (shown) {
          const prefix = folder ? folder + '/' : '', turn = nextTurn(prefix);
          askers.push({ prefix: prefix, turn: turn, shown: shown });
          inFlight++;
          listAgain(folder, prefix, turn).catch(function (e) { failure = failure || e; }).then(function () {
            inFlight--;
            if (failure || latestAsk[prefix] === turn) tellAskers(prefix, turn);
            pump();
          });
        });
      }));
    };
    walk.showAll = function () { if (walk.alive()) show(); };
    walk.wake = pump;
    queues = emptyQueues();
    enqueue(newJob({ handle: root, prefix: '' }, false));
    try {
      for (;;) {
        await settled();
        if (!drained()) continue;
        const unsampled = live.unsampled.splice(0);
        if (!unsampled.length || !walk.alive()) break;
        show();
        await inTurn(unsampled, walk, async function (file) {
          await whenIdle();
          if (!walk.alive() || live.cache[file.prefix] !== file.entry || file.entry.isText !== undefined) return;
          const match = /\.([^.\/]+)$/.exec(file.prefix), ext = match ? match[1].toLowerCase() : '';
          try { file.entry.isText = await extensionVerdict(live, ext, file, { alive: walk.alive, idleIn: walk.idleIn, foreground: walk.foreground }); } catch (err) {}
        });
      }
    } finally {
      walk.again = walk.showAll = walk.wake = null;
      askers.splice(0).forEach(function (asker) { asker.shown(); });
    }
  }
  async function extensionVerdict(live, ext, file, pace) {
    for (let joined = ext && live.sampling[ext]; joined; joined = live.sampling[ext]) {
      try { return await joined; } catch (err) { if (live.sampling[ext] === joined) delete live.sampling[ext]; }
    }
    if (ext && typeof live.extensions[ext] === 'boolean') return live.extensions[ext];
    const named = window.WikiTextDetector.isText(file.prefix);
    if (typeof named === 'boolean') {
      if (ext) live.extensions[ext] = named;
      return named;
    }
    const own = looksLikeText(file.file, { path: file.prefix, load: live.load }, pace);
    if (!ext) return own;
    live.sampling[ext] = own;
    try { return live.extensions[ext] = await own; }
    finally { if (live.sampling[ext] === own) delete live.sampling[ext]; }
  }
  function pageText(p, ask) { // the lazy md load, imageBytes' pattern: the walk only statted the file, its text is fetched when a page is opened — one read per page per scan generation. A rescan that finds the file changed drops the text, so the next view reads the new one; the 5 s poll is what notices, a stat here would only duplicate it
    if (p.src !== undefined) return Promise.resolve();
    if (p.read) return p.read; // a second view while a read is in flight joins that read instead of hammering the share
    const folder = liveHandle;
    return p.read = logged('find page', p.path, function () { return fileAt(folder, p.path, { ask: ask }).then(function (h) { return logged('stat selected file', p.path, function () { return h.getFile(); }, bytesNote, undefined, ask, true); }); }, bytesNote, undefined, ask).then(function (f) { if (liveHandle !== folder) throw new Error('another folder was opened'); p.readStat = { ms: f.lastModified, size: f.size }; return readOf(f, { path: p.path, ask: ask }); }).then(function (t) { p.src = t; p.fullBytes = p.readStat.size; delete p.read; if (PAGES[p.slug] === p) buildIndex(ask); }, function () { delete p.read; }); // a newer scan already owns the index, its own view re-reads; gone between the walk and the view: the last-build copy stays on screen and the next poll redraws it away
  }
  function imageBytes(abs, entry) { // the walk never touches an image, so this is where one shows up: every view of it costs one stat, and the bytes are re-read only when that stat differs from the last view's — a picture someone replaced on the share appears the next time a page shows it, and an unchanged one costs nothing beside the stat; live mode has no articles/ URL to point at
    if (entry.p) return entry.p; // while a call for this image is in flight, the other <img> asking for it joins that one instead of starting another
    const p = fileAt(liveHandle, abs).then(function (h) { return h.getFile(); }).then(function (f) {
      if (entry.src && entry.ms === f.lastModified && entry.size === f.size) return entry.src; // same stat as the last view: what we hold are still its bytes, skip the read
      entry.ms = f.lastModified; entry.size = f.size;
      return logged('read image', abs, function () { return fileToDataURI(f, abs); }, function () { return bytesNote(f); }).then(function (uri) { entry.src = uri; return uri; });
    });
    entry.p = p;
    p.then(function () { delete entry.p; }, function () { delete entry.p; }); // a settled promise would freeze the freshness check, so only a call still in flight is shared
    return p;
  }
  function scanBadge(rootName, isCurrent) {
    let files = 0, entered = '';
    const directories = new Set();
    el('scanNote').textContent = 'Scanning ' + rootName + '\u2026';
    function show() {
      if (!isCurrent()) return;
      const progress = 'scanning\u2026 ' + files + (files === 1 ? ' file' : ' files') + ' \u00b7 ' + directories.size + (directories.size === 1 ? ' directory' : ' directories') + ' \u00b7 ' + (entered || rootName);
      el('mode').textContent = el('scanNote').textContent = progress;
    }
    return {
      enter(folder) { entered = folder; show(); },
      listed(folder) { directories.add(folder); show(); },
      count() { files++; show(); }
    };
  }
  async function fileToDataURI(f, name) {
    const ext = name.split('.').pop().toLowerCase();
    const mime = ext === 'svg' ? 'image/svg+xml' : ext === 'jpg' ? 'image/jpeg' : 'image/' + ext;
    return new Promise(function (res, rej) {
      const r = new FileReader();
      r.onload = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
      r.readAsDataURL(f.slice(0, f.size, mime));
    });
  }
  const dirKey = 'dir ' + location.pathname.replace(/[^/]*$/, ''); // file:// gives every local page one shared IndexedDB, so the one 'dir' slot used to make every wiki live-render the last folder picked; keying by this index.html's own folder keeps each wiki to its own
  const IDB = {
    db: null,
    open() {
      if (this.db) return Promise.resolve(this.db);
      return new Promise(function (res, rej) {
        const r = indexedDB.open('localwiki', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
        r.onsuccess = function () { IDB.db = r.result; res(IDB.db); };
        r.onerror = function () { rej(r.error); };
      });
    },
    async get(k) { const d = await this.open(); return new Promise(function (res) { const g = d.transaction('kv').objectStore('kv').get(k); g.onsuccess = function () { res(g.result); }; }); },
    async set(k, v) { const d = await this.open(); const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); },
    async del(k) { const d = await this.open(); const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); }
  };
  function showSoFar(h, soFar) { // what a first walk has read so far goes on screen; the stamp stays empty until the walk is whole, so nothing mistakes this for a finished scan
    const arriving = liveHandle !== h, fromAnotherFolder = arriving && !!liveHandle, key = shownPage || landingPage, pageWas = arriving ? undefined : PAGES[key], fileWas = !arriving && !!FILES[key];
    liveHandle = h; mode = 'live';
    const landed = landedOf(soFar);
    loggedNow('show folder list', landed.raw.length + ' pages, ' + landed.dirs.length + ' folders', function () {
    applyLive(landed);
    buildIndex(); renderTags(); renderSidebar();
    if (arriving) setMode('live');
    const reached = !key || !!PAGES[key] || !!FILES[key];
    if (reached ? arriving || !key || PAGES[key] !== pageWas || (!!FILES[key] && !fileWas) : !!pageWas || fileWas) showPage(shownPage, !arriving);
    else if (!reached && fromAnotherFolder) { el('page').innerHTML = '<p class="meta">' + tr('loadingFolder') + '</p>'; tocHtml = ''; el('backlinks').innerHTML = ''; placeToc(); }
    });
  }
  async function showFolder(h, showProgress, now, picked) {
    const firstWalk = h !== liveHandle;
    if (firstWalk) cancelForegroundRead();
    let ended;
    const mine = loading = { h: h, showProgress: showProgress, firstWalk: firstWalk, now: now, ended: new Promise(function (done) { ended = done; }) };
    el('refresh').classList.add('scanning'); // the ↻ turns and changes colour for as long as this scan owns the loading slot
    const load = mine.load = { steps: [], alive: function () { return loading === mine; } };
    if (firstWalk) clearLoadLog(); else { if (rereadLoad) dropFromLoadLog(rereadLoad.steps); rereadLoad = load; }
    if (picked) load.ask = startAsk('pick folder', shownPage, folderLabel(h));
    const wholeLoad = logStep(firstWalk ? 'open folder' : 'reread folder', folderLabel(h), load);
    let outcome = 'abandoned', walked = false;
    try {
      if ((await h.queryPermission({ mode: 'read' })) !== 'granted') { outcome = 'no permission'; return false; }
      if (loading !== mine) return false; // the permission check can be a round-trip; if Bundled or another pick took over meanwhile, this walk must not even decorate the screen it no longer owns
      const live = await loadLive(h, showProgress ? scanBadge(folderLabel(h), function () { return loading === mine; }) : null, mine.walk = {
        alive: function () { return loading === mine; },
        focus: function () { return folderFocus; },
        idleIn: now ? wholeWalk.idleIn : idleIn,
        foreground: pendingForeground,
        load: load,
        show: function (soFar) { if (firstWalk && editing) return false; if (firstWalk) showSoFar(h, soFar); return true; } // a rescan stays all-or-nothing: its stamp is what tells the poll nothing changed
      });
      walked = true;
      if (loading !== mine || (editing && !(firstWalk && editing.root === h))) return false;
      outcome = '';
      if (h === liveHandle && live.stamp === liveStamp && sameTextFiles(live.texts, TEXTRAW)) return true; // nothing changed: no redraw, so a folder you are browsing survives focus refreshes and live polls
      const sameFolder = h === liveHandle, scroll = sameFolder ? el('content').scrollTop : 0;
      const onlyListingChanged = sameFolder && live.stamp === liveStamp &&
        sameTextFiles(live.texts.filter(function (file) { return file.isText; }), TEXTRAW.filter(function (file) { return file.isText; }));
      liveHandle = h; applyLive(live); mode = 'live';
      buildIndex(); renderTags(); setMode('live');
      reconcileSnapshot(); // the walk just told us what the folder holds; the mirror finds out what changed and catches up
      if (editing) { loadFolderTexts(folderOf(editing.slug)); renderSidebar(); return true; }
      if (onlyListingChanged && PAGES[shownPage || landingPage]) { loadFolderTexts(PAGES[shownPage || landingPage].folder); renderSidebar(); return true; }
      await showPage(shownPage, sameFolder); // awaited so the walking note only drops once the page on screen is actually painted from disk
      el('content').scrollTop = scroll;
      return true;
    } catch (e) {
      outcome = 'failed';
      if (!walked && firstWalk && liveHandle === h && loading === mine && !editing) showBundled(); // a first walk that dies after showing its first folders takes them back: half a folder with no stamp is not a folder the poll can watch
      return false;
    } finally {
      if (loading === mine) {
        loading = null;
        el('refresh').classList.remove('scanning');
      }
      if (showProgress && !(loading && loading.showProgress)) setMode(mode);
      endStep(wholeLoad, outcome);
      if (outcome) endAsk(load.ask, outcome);
      ended();
    }
  }
  async function kbUnder(h) { // the picker points at the wiki folder: its articles/ subfolder is the KB when there is one, and the folder itself when there is not — which is what a handle remembered before this change still means, data.js out of reach
    try { return { wiki: h, kb: await h.getDirectoryHandle('articles') }; }
    catch (e) { return { wiki: null, kb: h }; }
  }
  async function chooseFolder() {
    if (editing) return;
    try {
      // Chrome only accepts short token-ish ids (≤32 chars), so hash this wiki's folder key rather
      // than slug it: the id makes the dialog reopen where this wiki last picked (a picker can't be
      // given a path directly) and stays distinct per wiki
      let hid = 7; for (const ch of dirKey) hid = (Math.imul(hid, 31) + ch.charCodeAt(0)) >>> 0;
      const h = await showDirectoryPicker({ mode: 'readwrite', id: 'w' + hid.toString(36) });
      const t = await kbUnder(h);
      wikiHandle = t.wiki;
      await snapshotFor(t.wiki); // the mirror starts over for the folder just picked, seeded from that folder's data.js: awaited so the first walk's reconcile already has it
      extensionSamples = Object.create(null);
      scanCache = Object.create(null);
      liveStamp = '';
      if (!await showFolder(t.kb, true, undefined, true)) return;
      if (liveHandle !== t.kb) return;
      closeNav();
      await IDB.set(dirKey, h); // the wiki folder is what gets remembered: the articles/ under it is derived again on every open
    } catch (e) { /* cancelled or permission denied */ }
  }
  function leaveLive() { // the way back out: bundled snapshot now, the folder forgotten, and then a reload so the view reads the data.js this session just wrote
    if (editing || mode !== 'live') return;
    loading = null; // a walk in flight must forfeit its slot: both walks re-check ownership before they land, so this stops it from silently putting live back under the click. ↻ spin is cleared here because the dead walk's finally skips its cleanup once it is no longer the owner
    el('refresh').classList.remove('scanning');
    const settled = snapSettled(); // the flush and the write in flight must land before the reload re-reads data.js, and snapSettled starts while the folder handle is still here
    const forget = IDB.del(dirKey).catch(function () {}); // best effort: if IDB is broken, the cost is just the folder reopening next time
    showBundled();
    Promise.all([settled, forget]).then(function () { location.reload(); });
  }
  function showBundled() {
    if (snapDirty) writeSnapshot(); // leaving live mode must not drop a queued snapshot: the folder handle still works, and the change is in the folder whatever data.js says
    cancelForegroundRead();
    endAsk(openAsk, 'back to bundled');
    liveHandle = null; wikiHandle = null; liveDirs = []; liveListed = null; liveUnread = Object.create(null); liveStamp = ''; scanCache = Object.create(null); extensionSamples = Object.create(null); mode = 'bundled'; // the cache goes too: it is a whole KB's worth of text, and the snapshot has its own
    loadBundled();
    buildIndex(); renderTags(); renderSidebar(); setMode('bundled');
    route(); // the live page on screen may not exist in the snapshot
  }
  async function showChange(folders, arrivedFolder) {
    const first = loading;
    if (first && first.firstWalk && first.h === liveHandle) {
      if (first.walk && first.walk.again) return first.walk.again(folders, arrivedFolder);
      await first.ended;
    }
    lastRefresh = 0;
    return refreshLive(false, true);
  }
  function refreshLive(showProgress, now) {
    if (mode !== 'live' || editing || (loading && (loading.h !== liveHandle || loading.firstWalk))) return false;
    const at = Date.now(); if (at - lastRefresh < 1500) return false; lastRefresh = at;
    return showFolder(liveHandle, showProgress, now || !!(loading && loading.now));
  }
  async function pollLive() {
    if (idleIn() > 0 || pendingForeground()) return;
    if (editing) {
      await checkEditedPage();
      if (mode === 'live' && !loading) {
        const mine = editing, acc = { dirs: [], files: Object.create(null), imgs: [] };
        const pace = { alive: function () { return editing === mine && !idleIn() && !pendingForeground(); }, idleIn: idleIn, foreground: pendingForeground, waiting: 0, waited: 0 };
        try { await walkStats(liveHandle, '', acc, pace); } catch (e) {}
        acc.imgs.forEach(function (p) { if (!IMAGES[p]) IMAGES[p] = {}; });
      }
      return;
    }
    if (mode !== 'live' || loading || document.hidden) return;
    const mine = loading = { h: liveHandle };
    el('refresh').classList.add('scanning'); // the stamp walk over a slow drive is the wait here, so the ↻ spins through it too
    let changed = false; const t0 = Date.now(), pace = { alive: function () { return loading === mine; }, idleIn: idleIn, foreground: pendingForeground, waiting: 0, waited: 0 };
    try { changed = (await folderStamp(liveHandle, pace)) !== liveStamp; } catch (e) {}
    pollEvery = Math.min(60000, 5000 + (Date.now() - t0 - pace.waited) * 2); // 5 s as usual, plus twice what this walk took: on a share where a walk costs 20 s, a fixed 5 s timer just queues walks back to back and slows down everyone on the drive
    if (loading !== mine) return;
    loading = null;
    el('refresh').classList.remove('scanning'); // the full re-read just below re-spins from showFolder, so no dead gap to worry about
    if (changed) { lastRefresh = 0; await refreshLive(); }
  }

  function editMsg(text) { const m = el('editMsg'); if (m) m.textContent = text; }

  let toastTimer = null;
  function toast(text, ms) { // centered overlay for the good-news messages; warnings stay inline by the editor
    let t = el('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    let x = t.querySelector('.toast-x');
    if (!x) {
      x = document.createElement('button'); x.type = 'button'; x.className = 'toast-x'; x.textContent = '×';
      x.setAttribute('aria-label', tr('close'));
      x.addEventListener('click', function () { clearTimeout(toastTimer); t.classList.remove('toast--on'); });
    }
    t.textContent = text; // in a real DOM this resets the card's children, so the × is re-appended under it every time
    t.appendChild(x);
    t.classList.add('toast--on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('toast--on'); }, ms || 6000); // the live-mode explainer passes a longer window of its own
  }
  function showModal(title, body, okKey, okMod, done) { // shared modal shell: done(true) only on the explicit ok action, false on Esc/backdrop/Cancel. Returns { el, accept }
    const ov = document.createElement('div');
    ov.className = 'modal-mask';
    ov.innerHTML = '<div class="modal-card" role="dialog" aria-modal="true"><h2>' + title + '</h2>' + body +
      '<div class="modal-btns"><button class="btn" type="button" data-act="0">' + tr('cancel') + '</button><button class="btn ' + okMod + '" type="button" data-act="1">' + tr(okKey) + '</button></div></div>';
    document.body.appendChild(ov);
    let closed = false; // double Enter/click races must not resolve twice
    const done2 = function (v) { if (closed) return; closed = true; document.removeEventListener('keydown', esc, true); ov.remove(); done(v); };
    const esc = function (e) { if (e.key === 'Escape') { e.stopPropagation(); done2(false); } }; // capture: the modal eats Esc before the drawer handler sees it
    document.addEventListener('keydown', esc, true);
    ov.addEventListener('click', function (e) {
      const b = e.target.closest('[data-act]');
      if (b) done2(b.getAttribute('data-act') === '1');
      else if (e.target === ov) done2(false); // backdrop click cancels, same idiom as the editor preview modal
    });
    return { el: ov, accept: function () { done2(true); } };
  }
  function askConfirm(title, risks, okKey) { // modal, not window.confirm: risks are a list a one-line confirm can't hold
    return new Promise(function (resolve) {
      const m = showModal(title, '<ul class="modal-risks">' + risks.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>', okKey, 'btn--red', resolve);
      m.el.querySelector('[data-act="1"]').focus();
    });
  }
  function renameRisks(kind, name) {
    if (kind === 'file') return [tr('riskRenameFile')];
    return kind === 'page' ? [tr('riskRenamePage').replace('%1', function () { return escapeHtml(name); })] : [tr('riskRenameFolder'), tr('riskTab')];
  }
  function askName(title, okKey, prefill, risks) { // the name modal: Enter accepts, cancel paths resolve null; rename pre-fills the old name and lists its risks
    return new Promise(function (resolve) {
      const body = '<input class="modal-input" type="text" spellcheck="false" aria-label="' + title + '">' + (risks ? '<ul class="modal-risks">' + risks.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>' : '');
      const m = showModal(title, body, okKey, 'btn--green', function (v) { resolve(v ? m.el.querySelector('.modal-input').value.trim() : null); });
      const inp = m.el.querySelector('.modal-input');
      inp.value = prefill || '';
      inp.focus();
      if (prefill) inp.select(); // so typing replaces the old name outright
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') m.accept(); });
    });
  }
  // EasyMDE (CodeMirror 5 inside) replaces the textarea with a highlighted one; no preview in its toolbar
  // because its preview renders with marked, not our markdown-it — [[links]] and ::: boxes would look wrong
  // there; the editor bar's Preview button uses the real wiki engine instead (previewEditor).
  // autoDownloadFontAwesome stops it pulling Font Awesome off a CDN — the wiki has to work offline.
  function wikiSnippets() { // what the wiki-only toolbar buttons insert: b + caret + a. The leading blank lines break out of the current block so the syntax renders even mid-paragraph; test-render.js checks each one really renders (the "then" marker)
    var bcols = window.MditExtras ? window.MditExtras.badgeColors() : {}; // one item per colour the renderer applies right now, config.js badgeColors included
    return [
      { name: 'ins-link', title: 'Insert link', items: [ // the caret lands before the ]( the wiki's page/image autocomplete triggers on — same shape as button-plain below
        { name: 'ins-link', title: 'Insert link', b: '[', a: '](url)', then: '<a href="url">' },
      ] },
      { name: 'ins-image', title: 'Insert image', items: [
        { name: 'ins-image', title: 'Insert image', b: '![', a: '](url)', then: 'src="url"' },
      ] },
      { name: 'alert', title: 'Callout box', items: [
        { name: 'note', title: 'note', b: '\n\n> [!NOTE]\n> ', a: '\n', then: 'markdown-alert-note' },
        { name: 'tip', title: 'tip', b: '\n\n> [!TIP]\n> ', a: '\n', then: 'markdown-alert-tip' },
        { name: 'important', title: 'important', b: '\n\n> [!IMPORTANT]\n> ', a: '\n', then: 'markdown-alert-important' },
        { name: 'warning', title: 'warning', b: '\n\n> [!WARNING]\n> ', a: '\n', then: 'markdown-alert-warning' },
        { name: 'caution', title: 'caution', b: '\n\n> [!CAUTION]\n> ', a: '\n', then: 'markdown-alert-caution' },
      ] },
      { name: 'fold', title: 'Foldable section', items: [
        { name: 'fold-closed', title: 'closed', b: '\n\n::: fold Title\n', a: '\n\n:::\n', then: '<details class="fold">' },
        { name: 'fold-open', title: 'open', b: '\n\n::: fold! Title\n', a: '\n\n:::\n', then: '<details class="fold" open' },
      ] },
      { name: 'block', title: 'Named container block', items: [ // own buttons: the wiki row breaks keep the toolbar tidy anyway (wiki-break)
        { name: 'block', title: 'block', b: '\n\n::: name\n', a: '\n\n:::\n', then: 'class="container name"' },
      ] },
      { name: 'tabs', title: 'Tabbed panels', items: [
        { name: 'tabs', title: 'tabs', b: '\n\n::: tabs\n::: tab: First\n', a: '\n:::\n::: tab: Second\n\n:::\n:::\n', then: 'class="container tabs"' },
      ] },
      { name: 'badges', title: 'Badge pill', items: [ // 'badges', not 'badge': EasyMDE puts the name on the button as a class, and the wiki's own .badge pill rules would grey it out and shrink its font. the colour items keep badge--x classes on purpose: that's what paints them
        { name: 'badge-plain', title: 'plain', b: '@{', a: '}', then: 'class="badge"' },
      ].concat(Object.keys(bcols).map(function (c) { // the colour NAME is what the renderer eats as a modifier, so clicking a colour inserts exactly that: @{green your text}
        return { name: 'badge-' + c, title: c, className: 'badge--' + c, b: '@{' + c + ' ', a: '}', then: 'badge--' + c }; // the renderer's own class rides along, so the menu entry wears the wiki's colour (user.css included)
      })) },
      { name: 'button', title: 'Button link', items: [
        { name: 'button-plain', title: 'plain', b: '@[', a: '](url)', then: 'class="btn"' },
      ].concat((window.MditExtras ? window.MditExtras.buttonColors : []).map(function (c) {
        return { name: 'button-' + c, title: c, className: 'btn--' + c, b: '@[', a: '](url){' + c + '}', then: 'btn--' + c };
      })) },
    ];
  }
  function insertSnip(cm, snip) {
    const sel = cm.getSelection(), at = cm.indexFromPos(cm.getCursor('from'));
    cm.replaceSelection(snip.b + sel + snip.a); // selected text ends up wrapped inside the snippet
    cm.setCursor(cm.posFromIndex(at + snip.b.length + sel.length));
    cm.focus();
  }
  function wikiButtons() { // EasyMDE's own custom-button + dropdown-group config, so vendor/easymde.min.js stays unpatched and swappable
    return wikiSnippets().map(function (g) {
      const kids = g.items.map(function (it) { return { name: it.name, title: it.title, className: it.className, action: function (ed) { insertSnip(ed.codemirror, it); } }; });
      return kids.length === 1 ? kids[0] : { name: g.name, title: g.title, children: kids };
    });
  }
  function hintTrigger(before) { // text from line start to caret: does it end in a half-typed link worth completing? [[word gives pages, ![alt](word gives the images, [x](word gives both
    var m = /\[\[([^\[\]|]*)$/.exec(before); // the | of [[slug|alias]] ends the completion word
    if (m) return { start: before.length - m[1].length, word: m[1], ext: '', close: ']]', list: 'pages' };
    m = /!\[[^\]\n]*\]\(([^()]*)?$/.exec(before);
    if (m) return { start: before.length - (m[1] || '').length, word: m[1] || '', ext: '', close: ')', list: 'media' };
    m = /\]\(([^()\s][^()]*)?$/.exec(before); // spaces allowed now: file names really carry them; a ( or ) still ends the target
    if (m) return { start: before.length - (m[1] || '').length, word: m[1] || '', ext: '.md', close: ')', list: 'both' };
    return null;
  }
  function attachLinkHint(cm, pagePath) { // the [[ / ]( / ![]( link autocomplete: a filterable list built from the live PAGES and IMAGES indexes, ranked around the edited page's folder
    const edDir = pagePath && pagePath.indexOf('/') !== -1 ? pagePath.slice(0, pagePath.lastIndexOf('/')) : ''; // folder of the page being edited, '' at the KB root
    let box = null, hits = [], sel = 0, trig = null;
    const close = function () { if (box) { box.remove(); box = null; } };
    const pick = function () {
      const cur = cm.getCursor();
      const hit = hits[sel];
      const tail = trig.ext && !IMAGES[hit] ? trig.ext : ''; // a page slug still needs its .md; a scanned image path already carries its extension (checked in IMAGES, not by regex: a slug can end in a dot)
      const lead = trig.close === ']]' ? '' : '/'; // [[ slugs are root-relative by nature (resolveSlug), but a ]( target without a / means the edited page's folder — only a leading / pins it to the KB root
      cm.replaceRange(lead + hit + tail + trig.close, { line: cur.line, ch: trig.start }, cur); // closing the pair finishes the link and keeps refresh from reopening the list around the just-picked word
      close();
    };
    const paint = function () {
      const pos = cm.cursorCoords(null, 'local'); // anchored to the caret, inside the CodeMirror wrapper: it rides the editor scroll for free
      box.style.left = Math.max(0, pos.left) + 'px';
      box.style.top = (pos.bottom + 3) + 'px';
      box.innerHTML = hits.map(function (h, n) { return '<div' + (n === sel ? ' class="cm-hint-sel"' : '') + '>' + escapeHtml(h) + '</div>'; }).join('');
      const cur = box.querySelector('.cm-hint-sel'); if (cur) cur.scrollIntoView({ block: 'nearest' }); // repaint put every row back at the top: follow the highlighted entry so arrow keys never walk the selection out of view
    };
    const refresh = function () { // cursorActivity: fires for typing, pasting and caret moves alike
      if (cm.getOption('readOnly')) return close();
      const cur = cm.getCursor();
      const t = hintTrigger(cm.getRange({ line: cur.line, ch: 0 }, cur));
      if (!t) return close();
      const lower = t.word.toLowerCase();
      const pool = t.list === 'pages' ? Object.keys(PAGES) : t.list === 'media' ? Object.keys(IMAGES) : Object.keys(PAGES).concat(Object.keys(IMAGES)); // a wikilink never points at an image, ![ ]( only ever does, a plain ]( takes either — page keys carry no extension, image keys always do, so nothing collides
      hits = pool.filter(function (p) { return p.toLowerCase().indexOf(lower) !== -1; })
        .map(function (p) { // ranked, not alphabetical: the edited page's folder first, then the file's own name over a folder name, then where the match starts — on a big KB the query alone leaves hundreds of hits and this decides which five you actually see
          const low = p.toLowerCase(), nm = low.slice(low.lastIndexOf('/') + 1);
          const inName = nm.indexOf(lower) !== -1;
          const hd = p.lastIndexOf('/') === -1 ? '' : p.slice(0, p.lastIndexOf('/'));
          const near = hd === edDir ? 0 : (edDir.indexOf(hd + '/') === 0 || hd.indexOf(edDir + '/') === 0) ? 1 : hd.split('/')[0] === edDir.split('/')[0] ? 2 : 3; // same folder, then touching it (ancestor/descendant), then the same top folder, then the rest
          return [near, inName ? 0 : 1, inName ? nm.indexOf(lower) : low.indexOf(lower), p];
        })
        .sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || (a[3] < b[3] ? -1 : 1); })
        .map(function (r) { return r[3]; });
      if (!hits.length) return close();
      if (!box) {
        box = document.createElement('div'); box.className = 'cm-hint';
        box.addEventListener('mousedown', function (e) { e.preventDefault(); const i = Array.prototype.indexOf.call(box.children, e.target); if (i !== -1) { sel = i; pick(); } }); // mousedown + preventDefault: the blur that would tear the list down never gets to precede the click
        cm.getWrapperElement().appendChild(box);
      }
      trig = t; sel = Math.min(sel, hits.length - 1); paint();
    };
    cm.on('cursorActivity', refresh);
    cm.on('blur', close);
    cm.on('keydown', function (ed, e) {
      if (!box) return;
      if (e.key === 'ArrowDown') sel = (sel + 1) % hits.length;
      else if (e.key === 'ArrowUp') sel = (sel + hits.length - 1) % hits.length;
      else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); pick(); return true; }
      else if (e.key === 'Escape') { e.preventDefault(); close(); return true; } // Esc is swallowed only while the list is up
      else return;
      e.preventDefault(); paint(); return true;
    });
  }
  function settledEditorBar() { // the hairline separates a hovering bar; once the bar rests at the editor's end the line goes away
    const bar = document.querySelector('.editor-bar');
    const ta = document.querySelector('.EasyMDEContainer .CodeMirror') || document.querySelector('.editor > textarea');
    if (bar) bar.classList.toggle('settled', !ta || el('content').getBoundingClientRect().bottom >= ta.getBoundingClientRect().bottom - 1);
  }
  function depositStamp() { // wall-clock stamp inside the name, seconds included: two drops inside one drag never collide
    const d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return '' + d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
  }
  function depositExt(file) { // the dropped name's own extension, MIME fallback for a name that carries none
    const m = /\.([a-z0-9]+)$/i.exec(file.name || '');
    if (m) return m[1];
    const sub = (file.type || '').split('/')[1] || 'bin';
    return sub.split('+')[0];
  }
  async function handleExists(dir, name) { try { await dir.getFileHandle(name); return true; } catch (e) { return false; } }
  function depositBusy(z, file, done) { // the bar's slot is the deposit's readout while the bytes are in flight, and keeps its own count on the element: a write that outlives the editor releases the ghost of a slot that is gone, instead of sticking the bar on the next editor's; done is the bytes the folder has accepted so far, so the fill is measured, not a timer
    if (!z) return;
    if (file) {
      if (done === 0) z.dep = (z.dep || 0) + 1; // a new deposit on top of any still in flight; the chunk updates below must not count
      z.classList.add('busy');
      z.textContent = tr('depositBusy').replace('%1', file.name + ' \u00b7 ' + bytesNote(file));
      z.style.setProperty('--dep', (file.size ? Math.min(100, Math.round(done * 100 / file.size)) : 100) + '%');
    } else if (z.dep > 0 && --z.dep === 0) { z.classList.remove('busy', 'sealing'); z.textContent = tr('dropZone'); }
  }
  async function depositFile(file, cb, errored) { // what a dropped or pasted file becomes: an image lands in img/ beside the page under a stamped name, everything else in attachments/ under the dropped name kept; the callback receives the markdown to insert
    const ed = editing;
    if (!ed || !ed.root || !file || !file.name) return;
    if (!file.type && !file.size) return; // an empty typeless entry is a dragged folder, not a file
    const isImg = file.type.indexOf('image/') === 0;
    const folder = ed.path.indexOf('/') === -1 ? '' : ed.path.slice(0, ed.path.lastIndexOf('/'));
    const fail = errored || function (m) { toast(m); };
    let dir = ed.root, name;
    try { // the walk and the write are one failure unit: a folder that can't be reached or written gets one toast, never a silent drop
      for (const part of folder ? folder.split('/') : []) dir = await dir.getDirectoryHandle(part);
      dir = await dir.getDirectoryHandle(isImg ? 'img' : 'attachments', { create: true });
      if (isImg) {
        const base = ed.path.slice(ed.path.lastIndexOf('/') + 1).replace(/\.md$/i, ''), stamp = depositStamp(), ext = depositExt(file);
        name = base + '_' + stamp + '.' + ext;
        for (let n = 2; await handleExists(dir, name); n++) name = base + '_' + stamp + '-' + n + '.' + ext; // the stamp is down to the second, but a same-second pair still gets a suffix rather than a silent loss
      } else {
        name = file.name;
        if (await handleExists(dir, name) && !(await askConfirm(tr('replaceTitle'), [tr('replaceRisk').replace('%1', escapeHtml(name))], 'replaceGo'))) return;
      }
      const z = el('editDrop'); depositBusy(z, file, 0); // createWritable, write and close are the seconds a slow share spends, and the editor shows nothing through them
      try {
        const w = await (await dir.getFileHandle(name, { create: true })).createWritable(); // create:true on an existing name is the overwrite the confirm just asked for
        for (let off = 0; off < file.size; off += 8388608) { // 8 MB at a time: big enough that a latency-prone share isn't drowned in write calls, small enough that the fill moves while the share bites; each write resolves when the folder has taken the chunk, which is the only byte-level truth the platform offers
          const end = Math.min(off + 8388608, file.size);
          await w.write(file.slice(off, end));
          depositBusy(z, file, end);
        }
        z.classList.add('sealing'); // close() still flushes after the last byte was accepted, and on a share that flush can block: the full bar pulses rather than the slot going silent again
        await w.close();
      } finally { depositBusy(z, null); }
    } catch (e) { fail(tr('depositFail')); return; }
    const rel = (isImg ? 'img/' : 'attachments/') + name;
    if (isImg) IMAGES[(folder ? folder + '/' : '') + rel] = {}; // the one move the folder scan makes when it finds an image: the autocomplete pool reads IMAGES per keystroke, so the entry is there at once
    const dirPath = (folder ? folder + '/' : '') + (isImg ? 'img' : 'attachments');
    if (liveDirs.indexOf(dirPath) === -1) { liveDirs = liveDirs.concat([dirPath]); renderSidebar(); } // the folder this deposit just made belongs in the tree at once: the poll that would otherwise re-scan is paused while editing, so showChange cannot run and the tree is told directly
    cb((isImg ? '![' + escapeHtml(file.name) + '](' : '[' + escapeHtml(file.name) + '](') + rel + ')'); // raw spaces stay raw in the source: renderMarkdown's encodeLinkSpaces is what makes markdown-it accept them
  }
  function insertDeposit(text) { // where a deposited file's markdown lands: at the caret — the CodeMirror one when the vendor is there, the plain textarea otherwise
    if (editing && editing.cm) { editing.cm.codemirror.replaceSelection(text); editing.cm.codemirror.focus(); }
    else {
      const ta = el('editText');
      ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.focus();
    }
  }
  function veilFiles(e) { const t = e.dataTransfer && e.dataTransfer.types || []; return Array.prototype.indexOf.call(t, 'Files') !== -1; } // a selection dragged inside the text is not a file drop and must not raise the veil
  function armSurfaceDrop(ed) { // the writing surface answers a hovering file drag with a veil naming the zone: the vendor catches the drop but shows nothing, and without it a plain textarea would hand the file to the browser
    if (!ed) return;
    let depth = 0;
    const veil = document.createElement('div');
    veil.className = 'drop-veil'; veil.textContent = tr('dropVeil'); veil.hidden = true;
    ed.appendChild(veil);
    ed.addEventListener('dragenter', function (e) { if (veilFiles(e)) { depth++; veil.hidden = false; } }, true); // capture: the vendor stops propagation of its own drag events, so a bubble-phase listener here never sees them
    ed.addEventListener('dragover', function (e) { if (veilFiles(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } }, true);
    ed.addEventListener('dragleave', function () { if (depth > 0 && --depth === 0) veil.hidden = true; }, true);
    ed.addEventListener('drop', function (e) {
      depth = 0; veil.hidden = true;
      if (e.target && e.target.closest && e.target.closest('#editDrop')) return; // the bar's slot deposits on its own; a second handler here would deposit twice
      const files = e.dataTransfer && Array.prototype.slice.call(e.dataTransfer.files || []);
      if (!files.length || !editing || editing.cm) return; // the vendor's own drop handler deposits when it is there; a plain textarea has none, and a drop it did not prevent the browser would open the file
      e.preventDefault();
      (async function () { for (let i = 0; i < files.length; i++) await depositFile(files[i], insertDeposit); })();
    }, true);
  }
  function attachDropZone() { // the bar's slot: the vendor's own drop/paste covers the editor surface, this covers the bar
    const z = el('editDrop');
    if (!z) return;
    z.addEventListener('dragover', function (e) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; z.classList.add('over'); });
    z.addEventListener('dragleave', function () { z.classList.remove('over'); });
    z.addEventListener('drop', function (e) {
      e.preventDefault(); z.classList.remove('over');
      const files = Array.prototype.slice.call(e.dataTransfer.files || []);
      (async function () { for (let i = 0; i < files.length; i++) await depositFile(files[i], insertDeposit); })();
    });
  }
  function makeEditor(ta, pagePath) {
    if (!window.EasyMDE) return null; // vendor/easymde.min.js missing: the plain textarea still edits
    const cm = new window.EasyMDE({
      element: ta, spellChecker: false, status: false, lineWrapping: wrapLines, minHeight: '50vh', autofocus: true,
      uploadImage: true, // only this flag makes the vendor bind its drop/paste handlers at all; the network upload itself stays off because imageUploadFunction is set and no endpoint is
      imageUploadFunction: function (file) { depositFile(file, insertDeposit); }, // the vendor's drop/paste pipeline, pointed at the folder; its own inserted() would wrap the argument in a ![](#url#) template and its errored() ends in alert(), so both callbacks stay ours
      autoDownloadFontAwesome: false, // EasyMDE's own link/image buttons are left out: they prompt for a URL in English and skip the wiki's page and image lists; ins-link/ins-image in wikiSnippets() replace them
      toolbar: ['bold', 'italic', 'strikethrough', 'heading', '|', 'quote', 'code', '|', 'unordered-list', 'ordered-list', 'table', '|', 'undo', 'redo',
        { name: 'wiki-break', title: '', action: function () {} }].concat(wikiButtons()) // the invisible break: the wiki buttons always start on their own row, so they never get cut in half by the wrap (and no separator dangles at the row end)
    });
    translateToolbar(cm);
    if (cm.codemirror) cm.codemirror.setOption('lineNumbers', lineNums); // the gutter opens in the state the button remembers, not the vendor default
    if (cm.codemirror && cm.codemirror.on) attachLinkHint(cm.codemirror, pagePath); // needs the real CodeMirror event API; a fallback editor just has no completion
    return cm;
  }
  function draftText(ed) { return ed.cm ? ed.cm.value() : el('editText').value; }
  function draftReadOnly(ed, locked) {
    if (!ed.cm) { el('editText').readOnly = locked; return; }
    ed.cm.codemirror.setOption('readOnly', locked);
    ed.cm.gui.toolbar.querySelectorAll('button').forEach(function (b) { b.disabled = locked; });
  }
  function lockEditor(locked) {
    draftReadOnly(editing, locked);
    el('editSave').disabled = locked; el('editCancel').disabled = locked;
  }
  async function openEditor() {
    const slug = shownPage || landingPage; const p = PAGES[slug]; const h = liveHandle;
    if (!p || !h || editing || p.fullBytes > heavyTextBytes) return;
    try {
      if ((await h.requestPermission({ mode: 'readwrite' })) !== 'granted') return;
      const opened = await readForEdit(h, p.path);
      if (liveHandle !== h || !PAGES[slug] || (shownPage || landingPage) !== slug || editing) return;
      if (opened.tooBig) { el('editNote').textContent = tr('pageTooBig').replace('%1', heavyTextBytes.toLocaleString()); return; }
      if (opened.text.indexOf('\uFFFD') !== -1) {
        el('editNote').textContent = tr('utf8Note');
        return;
      }
      if (loading && loading.h === h && loading.walk && loading.walk.showAll) loading.walk.showAll();
      editing = { root: h, slug: slug, path: p.path, version: opened.version, saving: false, incoming: null, conflict: null, cm: null };
      el('refresh').disabled = true; // ↻ can't re-render over an open draft, so it dims here instead of looking broken when a click does nothing
      cancelForegroundRead(); wakeWalk();
      endAsk(openAsk, 'editor opened');
      syncLeave();
      const page = el('page');
      page.innerHTML = crumbHtml(slug + '.md') + '<div class="editor"><div id="editAlert" class="edit-alert"></div><div id="editConflicts" class="edit-conflicts"></div>' +
        '<textarea id="editText"' + (wrapLines ? '' : ' class="nowrap"') + '></textarea>' + // no spellcheck="false": the browser's own spellcheck/autocorrect is what the EasyMDE surface already gets (the vendor sets spellcheck=true on its input textarea); markdown syntax underlines are the trade
        '<div class="editor-bar"><div id="editDrop" class="drop-zone">' + tr('dropZone') + '</div><button id="editPreview" class="btn btn--blue" type="button" data-edit="preview"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="8" cy="8" r="1.8" fill="currentColor"/></svg>' + tr('preview') + '</button>' +
        '<button id="editWrap" class="btn icon-btn" type="button" data-edit="wrap" title="' + tr('wrapLines') + '" aria-label="' + tr('wrapLines') + '" aria-pressed="' + wrapLines + '"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.5 4.5h10a2.5 2.5 0 0 1 0 5H7M9 7.5 7 9.5l2 2M2.5 9.5h2" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
        '<button id="editLineNums" class="btn icon-btn" type="button" data-edit="linenums" title="' + tr('lineNums') + '" aria-label="' + tr('lineNums') + '" aria-pressed="' + lineNums + '"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 2.5v11M8 5h5.5M8 8h5.5M8 11h5.5" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg></button>' +
        '<button id="editSave" class="btn btn--green" type="button" data-edit="save"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 3h8l2.5 2.5V13H3z" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linejoin="round"/><path d="M5.5 3v3.5h5V3M5.5 13V9.5h5V13" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linejoin="round"/></svg>' + tr('save') + '</button>' +
        '<button id="editCancel" class="btn btn--red" type="button" data-edit="cancel"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' + tr('cancel') + '</button>' +
        '<span id="editMsg" class="edit-msg"></span></div>' +
        '<div id="editPreviewBox" class="edit-preview" hidden></div></div>';
      const ta = el('editText');
      ta.value = opened.text;
      editing.cm = makeEditor(ta, p.path);
      el('editLineNums').disabled = !editing.cm; // the plain textarea has no gutter to show
      attachDropZone();
      armSurfaceDrop(el('page').querySelector('.editor')); // the veil's box is the editor's, vendor or plain text alike
      if (!editing.cm) ta.focus();
      tocHtml = ''; placeToc(); renderSidebar(); el('backlinks').innerHTML = ''; settledEditorBar();
    } catch (e) { toast(tr('couldNotOpen') + e.message); } // a dismissed permission prompt or a failed read used to leave the Edit click looking dead
  }
  async function saveEditor() {
    const ed = editing;
    if (!ed || ed.saving || ed.conflict) return;
    ed.saving = true; lockEditor(true); editMsg(tr('saving'));
    let r;
    try { r = await saveFile(ed.root, ed.path, draftText(ed), ed.version); }
    catch (e) { r = { error: e }; }
    if (r.ok) {
      snapshotSet(ed.slug, Math.floor(r.version.modified / 1000), r.version.raw);
      if (loading && loading.h === ed.root && !loading.firstWalk) loading = null;
      if (liveHandle === ed.root && PAGES[ed.slug]) { const p = PAGES[ed.slug]; delete scanCache[ed.path]; p.fullBytes = new Blob([r.version.raw]).size; if (p.fullBytes > heavyTextBytes) delete p.src; else p.src = r.version.raw; buildIndex(); liveStamp = null; } // the entry keeps the saved text as its lazy src (no re-read for the next view), but its stat pair predates our write, so the cache entry itself goes: the next scan rebuilds the file from disk, which is the only way a colleague's overlapping save is ever noticed
    }
    if (editing !== ed) return;
    if (!r.ok) {
      ed.saving = false; lockEditor(false);
      if (r.error) { editMsg(tr('couldNotSave') + r.error.message); return; }
      ed.incoming = null; el('editAlert').innerHTML = '';
      reconcile(ed, r.parts, r.version);
      editMsg(tr('conflictOnSave'));
      return;
    }
    renderTags(); showPage(shownPage);
    // the confirmation lands in a centered overlay over the re-rendered page: with the wiki folder in hand
    // the snapshot writes itself a moment later, and without it the only way others see the edit is a build
    toast(wikiHandle ? tr('savedSnapshot') : tr('savedToast'));
  }
  async function checkEditedPage() {
    const ed = editing;
    if (ed.saving || ed.conflict) return;
    const known = ed.incoming || ed.version;
    let f, raw;
    try { f = await (await fileAt(ed.root, ed.path)).getFile(); if (f.lastModified === known.modified || idleIn() > 0) return; raw = await f.text(); }
    catch (e) { return; }
    if (editing !== ed || ed.saving || ed.conflict) return;
    const now = versionOf(f.lastModified, raw);
    if (now.text === ed.version.text) { ed.version = now; ed.incoming = null; el('editAlert').innerHTML = ''; return; }
    if (ed.incoming && raw === ed.incoming.raw) { ed.incoming.modified = f.lastModified; return; }
    ed.incoming = now;
    el('editAlert').innerHTML = tr('someoneSaved') +
      ' <button class="btn" type="button" data-edit="merge">' + tr('mergeBtn') + '</button>' +
      ' <button class="btn" type="button" data-edit="changes">' + tr('changesBtn') + '</button>';
  }
  function changedLines(before, after) {
    const a = splitLines(before), b = splitLines(after), match = matchLines(a, b), out = [];
    let j = 0;
    a.forEach(function (line, i) {
      if (match[i] < 0) { out.push('- ' + line); return; }
      while (j < match[i]) out.push('+ ' + b[j++]);
      j++;
    });
    while (j < b.length) out.push('+ ' + b[j++]);
    return out.map(function (l) { return l.replace(/\n$/, ''); }).join('\n');
  }
  function showChanges() {
    const ed = editing;
    if (!ed || !ed.incoming || el('editAlert').innerHTML.indexOf('<pre>') !== -1) return;
    el('editAlert').innerHTML += '<pre>' + escapeHtml(changedLines(ed.version.text, ed.incoming.text)) + '</pre>';
  }
  function mergeIncoming() {
    const ed = editing;
    if (!ed || !ed.incoming || ed.saving || ed.conflict) return;
    const theirs = ed.incoming;
    ed.incoming = null; el('editAlert').innerHTML = '';
    reconcile(ed, merge3(ed.version.text, draftText(ed), theirs.text), theirs);
  }
  function reconcile(ed, parts, theirs) {
    if (!parts.some(function (p) { return p.conflict; })) { putMerged(ed, parts, theirs); return; }
    ed.conflict = { parts: parts, version: theirs, choices: {} };
    draftReadOnly(ed, true); el('editSave').disabled = true;
    showConflicts(ed);
    el('editConflicts').scrollIntoView({ block: 'start' });
  }
  function putMerged(ed, parts, theirs) {
    const cm = ed.cm && ed.cm.codemirror, box = el('editText');
    const typedAt = cm ? cm.indexFromPos(cm.getCursor()) : box.selectionStart;
    let mineAt = 0, outAt = 0, cursor = null;
    for (const p of parts) {
      const at = typedAt - mineAt, kept = p.text === p.mine;
      if (cursor === null && (kept ? at <= p.mine.length : at < p.mine.length)) cursor = kept ? outAt + at : outAt;
      mineAt += p.mine.length; outAt += p.text.length;
    }
    const merged = parts.map(function (p) { return p.text; }).join(''), to = cursor === null ? outAt : cursor;
    if (cm) {
      const scroll = cm.getScrollInfo();
      cm.setValue(merged); cm.clearHistory(); cm.setCursor(cm.posFromIndex(to)); cm.scrollTo(scroll.left, scroll.top);
    } else {
      const top = box.scrollTop;
      box.value = merged; box.setSelectionRange(to, to); box.scrollTop = top;
    }
    ed.version = theirs;
  }
  function showConflicts(ed) {
    const c = ed.conflict;
    el('editConflicts').innerHTML = '<p>' + tr('conflictsIntro') + '</p>' +
      c.parts.map(function (p, k) {
        if (!p.conflict || c.choices[k]) return '';
        const btn = function (side, label) { return '<button class="btn" type="button" data-edit="pick" data-k="' + k + '" data-side="' + side + '">' + label + '</button>'; };
        return '<div class="conflict"><div class="conflict-side">' + tr('theirs') + '</div><pre>' + escapeHtml(p.theirs) + '</pre>' +
          '<div class="conflict-side">' + tr('yours') + '</div><pre>' + escapeHtml(p.mine) + '</pre>' +
          '<div class="conflict-bar">' + btn('mine', tr('keepMine')) + btn('theirs', tr('keepTheirs')) + btn('both', tr('keepBoth')) + '</div></div>';
      }).join('');
  }
  function pickConflict(k, side) {
    const ed = editing, c = ed && ed.conflict;
    if (!c || !c.parts[k] || !c.parts[k].conflict) return;
    c.choices[k] = side;
    if (c.parts.some(function (p, i) { return p.conflict && !c.choices[i]; })) { showConflicts(ed); return; }
    const both = function (p) { return p.theirs && p.mine && !/\n$/.test(p.theirs) ? p.theirs + '\n' + p.mine : p.theirs + p.mine; };
    const parts = c.parts.map(function (p, i) {
      if (!p.conflict) return p;
      return { text: c.choices[i] === 'mine' ? p.mine : c.choices[i] === 'theirs' ? p.theirs : both(p), mine: p.mine };
    });
    ed.conflict = null; el('editConflicts').innerHTML = '';
    draftReadOnly(ed, false); el('editSave').disabled = false;
    putMerged(ed, parts, c.version);
    editMsg(tr('mergedMsg'));
  }
  function cancelEditor() { showPage(shownPage); lastRefresh = 0; refreshLive(); }
  function previewEditor() { // toggle: the draft rendered through the wiki's own engine as a modal over everything, so what you preview is what saving produces (EasyMDE's built-in preview speaks a different markdown flavour and would lie about [[links]], badges, ::: — see makeEditor)
    if (!editing) return;
    const box = el('editPreviewBox');
    if (!box.hidden) { box.hidden = true; return; }
    box.innerHTML = '<p class="edit-preview-hint">' + tr('previewHint') + '</p>' + renderMarkdown(parseFrontmatter(draftText(editing)).body); // strip the front matter first, exactly like build.sh's snapshot does — raw, its --- lines come out as setext headings
    box.hidden = false; // shown before the render pass below: runMermaid defers diagrams inside a still-hidden box, and this box is never "opened" by a tab or fold to trigger the deferred run — diagrams in tabs/folds inside the preview keep waiting and draw when opened, the page listeners cover them
    fixMdLinks(box, (PAGES[editing.slug] || {}).folder || '');
    highlightCode(box); runKaTeX(box); runMermaid(box);
  }

  function toggleWrap() { // the editor bar's switch for breaking the long lines: CodeMirror's own wrapping, remembered like the other editor habits; the plain textarea fallback answers with white-space
    wrapLines = !wrapLines;
    try { localStorage.setItem('editor-wrap', wrapLines ? '1' : '0'); } catch (e) {} // blocked storage: the choice stands for this session only
    if (editing && editing.cm) editing.cm.codemirror.setOption('lineWrapping', wrapLines);
    else el('editText').classList.toggle('nowrap', !wrapLines);
    el('editWrap').setAttribute('aria-pressed', String(wrapLines));
  }

  function toggleLineNums() { // the same switch pattern as toggleWrap: CodeMirror's own gutter, remembered like the other editor habits; the plain textarea fallback has no gutter, so the button is disabled there
    lineNums = !lineNums;
    try { localStorage.setItem('editor-line-nums', lineNums ? '1' : '0'); } catch (e) {} // blocked storage: the choice stands for this session only
    if (editing && editing.cm) editing.cm.codemirror.setOption('lineNumbers', lineNums);
    el('editLineNums').setAttribute('aria-pressed', String(lineNums));
  }

  // ---------- init ----------
  async function init() {
    document.documentElement.setAttribute('lang', tr('langCode')); // <html lang> follows the interface language tr() picked
    el('menuBtn').title = tr('menu'); el('menuBtn').setAttribute('aria-label', tr('menu'));
    el('search').placeholder = tr('search'); el('search').setAttribute('aria-label', tr('search'));
    el('clearSearch').title = tr('clearSearch');
    el('mode').title = tr('modeTitle');
    el('refresh').title = tr('refreshTitle'); el('refresh').setAttribute('aria-label', tr('refreshTitle'));
    el('leave').title = tr('btnBundledTitle'); el('choose').title = tr('btnLiveTitle');
    el('resizer').title = tr('resizer');
    el('refresh').addEventListener('click', function () { refreshLive(true); });
    document.addEventListener('pointerdown', noteAction, true);
    document.addEventListener('keydown', noteAction, true);
    document.addEventListener('wheel', noteAction, { capture: true, passive: true });
    document.addEventListener('touchmove', noteAction, { capture: true, passive: true });
    window.addEventListener('focus', function () { if (!loading) refreshLive(); }); // re-read live folder when the tab regains focus
    setInterval(function () { if (Date.now() >= nextPoll && !idleIn()) pollLive().finally(function () { nextPoll = Date.now() + pollEvery; }); }, 1000); // a 1 s heartbeat, not a 1 s poll: the next walk is due when nextPoll says so, and pollLive sets pollEvery to twice what the last stamp walk took, so a slow share gets a longer gap instead of a queue of walks
    el('search').addEventListener('input', function (e) { searchTyped(e.target.value); });
    const themeBtn = el('themeBtn');
    const showTheme = function (v) {
      themeBtn.dataset.theme = v;
      const names = { system: tr('themeSystem'), light: tr('themeLight'), dark: tr('themeDark') };
      themeBtn.title = tr('themeTitle').replace('%1', names[v]).replace('%2', names[nextTheme(v)]);
      themeBtn.setAttribute('aria-label', themeBtn.title);
    };
    showTheme(document.documentElement.style.colorScheme || 'system'); // the <head> script already applied the saved choice
    themeBtn.addEventListener('click', function () {
      const t = nextTheme(themeBtn.dataset.theme);
      document.documentElement.style.colorScheme = t === 'system' ? '' : t;
      showTheme(t); syncScheme(); redrawMermaid();
      try { localStorage.setItem('theme', t); } catch (e) {} // blocked storage: the choice lasts until reload
    });
    systemDark.addEventListener('change', function () { syncScheme(); redrawMermaid(); });
    const mac = /Mac|iPhone|iPad/.test(navigator.platform);
    el('searchKey').textContent = mac ? '\u2318K' : 'Ctrl K';
    document.addEventListener('keydown', function (e) {
      if (isSearchShortcut(e, mac)) { e.preventDefault(); el('search').focus(); el('search').select(); }
      else if (e.key === 'Escape' && editing && !el('editPreviewBox').hidden) previewEditor(); // Esc closes the preview modal
    });
    el('search').addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.target.value = ''; doSearch(''); } });
    el('search').addEventListener('click', function (e) { if (e.target.value) doSearch(e.target.value); }); // query still in the box → panel comes back
    document.addEventListener('click', function (e) { // any click outside box+panel dismisses the panel (text stays in the box)
      if (!e.target.closest('.search-wrap, #searchResults')) el('searchResults').classList.add('hidden');
    });
    el('searchResults').addEventListener('click', function () { el('search').blur(); });
    el('clearSearch').addEventListener('click', function () {
      el('search').value = ''; doSearch(''); el('search').focus();
    });
    el('page').addEventListener('toggle', function (e) { // capture phase: the toggle event does not bubble. a ::: fold opened by hand is where its waiting diagrams finally get a measured box
      if (e.target.tagName === 'DETAILS' && e.target.open) runPendingMermaid(e.target);
    }, true);
    el('page').addEventListener('click', function (e) { // delegated: page content is re-rendered constantly
      const tb = e.target.closest('.tabs-bar button'); // ::: tabs switching
      if (tb) {
        const bar = tb.parentElement, wrap = bar.parentElement;
        bar.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x === tb); });
        wrap.querySelectorAll('.tab-pane').forEach(function (p) { p.hidden = p.getAttribute('data-i') !== tb.getAttribute('data-i'); });
        runPendingMermaid(wrap); // diagrams that waited in the pane just opened get drawn now that the box has a size
        return;
      }
      const pa = e.target.closest('#editPreviewBox a'); // wiki links in the preview would route() away and close the editor; the box is a preview, so its links stay dead
      if (pa) { e.preventDefault(); return; }
      if (e.target.id === 'editPreviewBox') { previewEditor(); return; } // a click on the box itself or its ::before backdrop closes the preview modal (same idiom as the drawer backdrop)
      const ed = e.target.closest('[data-edit]');
      if (ed) {
        if (ed.dataset.edit === 'pick') pickConflict(Number(ed.dataset.k), ed.dataset.side);
        else ({ open: openEditor, save: saveEditor, cancel: cancelEditor, merge: mergeIncoming, changes: showChanges, preview: previewEditor, wrap: toggleWrap, linenums: toggleLineNums })[ed.dataset.edit]();
        return;
      }
      const fa = e.target.closest('a.file-link');
      if (fa) { // live mode has no articles/ URL: when the wiki sits in the picked folder the link becomes the plain relative file and the browser decides what to do with it — opens what it speaks, saves the rest, real name kept; a folder picked from elsewhere hides its absolute path, so its bytes come from the handle as a blob: URL; bundled mode falls through, the href is already the plain file
        if (mode !== 'live') return;
        const rel = fa.getAttribute('href').replace(/^articles\//, '');
        if (kbIsWikiFolder(liveHandle)) { fa.href = rel; return; }
        e.preventDefault();
        fileAt(liveHandle, rel).then(function (h) { return h.getFile(); }).then(function (f) {
          if (fa.dataset.blob) URL.revokeObjectURL(fa.dataset.blob); // one blob URL per link, not one per click
          fa.dataset.blob = URL.createObjectURL(f);
          fa.href = fa.dataset.blob;
          fa.click(); // re-dispatched inside the original click's transient-activation window, so the _blank tab opens like a normal link
        }, function () { toast(tr('couldNotOpen') + rel); }); // the file left the folder since this page was rendered
        return;
      }
      const b = e.target.closest('.copybtn');
      if (!b) return;
      const code = b.closest('pre').querySelector('code');
      copyText(code ? code.textContent : b.closest('pre').textContent, function () {
        b.classList.add('copied');
        setTimeout(function () { b.classList.remove('copied'); }, 1500);
      });
    });
    const tocScroll = function (e) {
      const a = e.target.closest('a.toclink');
      if (a) { e.preventDefault(); const t = document.getElementById(a.getAttribute('href').slice(1)); if (t) t.scrollIntoView({ behavior: 'smooth' }); closeNav(); } // inside the drawer, jumping into the article closes it
    };
    el('tree').addEventListener('click', tocScroll);
    el('tree').addEventListener('scroll', markTocPosition, true);
    let spyRaf = 0; // scroll-spy, rAF-throttled: one pass per frame at most
    el('content').addEventListener('scroll', function () { if (!spyRaf) spyRaf = requestAnimationFrame(function () { spyRaf = 0; markTocPosition(); settledEditorBar(); }); }, { passive: true });
    el('tree').addEventListener('click', function (e) { // clicking the current page's entry: same hash means no hashchange, so scroll the article back to the top
      const a = e.target.closest('a[data-slug]');
      if (a && a.dataset.slug === shownPage) { e.preventDefault(); closeNav(); el('content').scrollTo({ top: 0, behavior: 'smooth' }); }
    });
    el('tree').addEventListener('click', async function (e) { // live-mode sidebar buttons: + creates a page with the starter front matter and heading (then opens it) or a folder under the button's data-path, the rename button renames one in place, the trash removes one
      const n = e.target.closest('[data-new]'), d = e.target.closest('[data-del]'), m = e.target.closest('[data-ren]');
      if (!n && !d && !m) return;
      e.preventDefault(); // the folder-row buttons sit inside <summary>: the click must not toggle the folder open/closed
      if (m) {
        const kind = m.getAttribute('data-ren'), path = m.getAttribute('data-path') || '';
        const cur = path.split('/').pop();
        const risks = renameRisks(kind, cur);
        const nn = await askName(tr(kindKey('rename', kind, 'Title')).replace('%1', escapeHtml(cur)), 'renameGo', cur, risks);
        if (!nn || nn === cur) return; // nothing asked for
        const parent = path.lastIndexOf('/') === -1 ? '' : path.slice(0, path.lastIndexOf('/'));
        const rr = await moveEntry(liveHandle, kind, path, parent, nn);
        if (rr.error) { toast(rr.error); return; }
        const renamed = (parent ? parent + '/' : '') + nn;
        snapshotRekey(path, renamed); // the mirror follows the entry to its new slug before the rescan, so data.js never carries the old name
        await showChange([parent], kind === 'folder' ? renamed : undefined);
        if (kind === 'file' && shownPage === '/' + path) location.hash = '#' + encodeURIComponent(/\.md$/i.test(nn) ? renamed.slice(0, -3) : '/' + renamed);
        if (kind === 'page' && shownPage === path) location.hash = '#' + encodeURIComponent((parent ? parent + '/' : '') + nn); // the page on screen follows its new name
        return;
      }
      if (d) {
        const kind = d.getAttribute('data-del'), path = d.getAttribute('data-path') || '';
        const name = escapeHtml(path.split('/').pop()); // the modal title is HTML: escape before substituting %1
        const risks = kind === 'folder' ? [tr('riskNoUndo'), tr('riskDelFolder')] : [tr('riskNoUndo')];
        if (!(await askConfirm(tr(kindKey('del', kind, 'Title')).replace('%1', name), risks, 'deleteGo'))) return;
        const rd = await deleteEntry(liveHandle, kind, path);
        if (rd.error) { toast(rd.error); return; }
        snapshotForget(path); // a page, or a folder and everything under it
        await showChange([folderOf(path)]); // the folder is listed again without the entry: rows go, and a deleted page on screen reroutes to not-found
        return;
      }
      const page = n.getAttribute('data-new') === 'page';
      const name = (await askName(tr(page ? 'promptPageName' : 'promptFolderName'), 'createGo')) || '';
      if (!name) return;
      const r = await createEntry(liveHandle, page, n.getAttribute('data-path') || '', name);
      if (r.error) { toast(r.error); return; }
      if (page) snapshotSet(r.slug, Math.floor(Date.now() / 1000), r.src); // the rescan below puts the file's own mtime in; until then the mirror holds the text it wrote
      await showChange([n.getAttribute('data-path') || ''], page ? undefined : r.slug);
      if (page) { editNext = r.slug; location.hash = '#' + encodeURIComponent(r.slug); }
      else toast(tr('folderCreated'));
    });
    let dragEntry = null, dropEl = null; // dataTransfer.getData only works inside the drop event itself, so the dragged row rides here; dropEl is the folder currently highlighted
    el('tree').addEventListener('dragstart', function (e) {
      const m = e.target.closest('[data-move]');
      if (!m) { e.preventDefault(); return; } // only live-mode rows carry data-move at all: nothing else is draggable
      dragEntry = { kind: m.getAttribute('data-move'), path: m.getAttribute('data-path') || '' };
      e.dataTransfer.setData('text/plain', dragEntry.path); // for the drag image and other apps; the move itself reads dragEntry
      e.dataTransfer.effectAllowed = 'move';
    });
    el('tree').addEventListener('dragover', function (e) {
      if (!dragEntry) return;
      e.preventDefault(); e.dataTransfer.dropEffect = 'move';
      const t = e.target.closest('[data-drop-folder]') || this;
      if (t !== dropEl) { if (dropEl) dropEl.classList.remove('dropping'); dropEl = t; t.classList.add('dropping'); }
    });
    el('tree').addEventListener('dragleave', function (e) { if (dropEl && !this.contains(e.relatedTarget)) { dropEl.classList.remove('dropping'); dropEl = null; } });
    el('tree').addEventListener('drop', async function (e) {
      if (!dragEntry) return;
      e.preventDefault();
      if (dropEl) { dropEl.classList.remove('dropping'); dropEl = null; }
      const ent = dragEntry; dragEntry = null;
      const g = e.target.closest('[data-drop-folder]');
      const dest = g ? g.getAttribute('data-drop-folder') || '' : '';
      const cut = ent.path.lastIndexOf('/');
      if (dest === (cut === -1 ? '' : ent.path.slice(0, cut))) return; // dropped where it already lives
      if (ent.kind === 'folder' && (dest === ent.path || dest.indexOf(ent.path + '/') === 0)) { toast(tr('moveIntoSelf')); return; }
      const where = dest ? escapeHtml(dest.split('/').pop()) : tr('moveRoot'); // unquoted: the quote style that fits goes around %1 only, and 'the top level' reads better bare
      if (!(await askConfirm(tr(kindKey('move', ent.kind, 'Title')).replace('%1', escapeHtml(ent.path.split('/').pop())).replace('%2', where), [tr('riskLinks'), tr('riskTab')], 'moveGo'))) return;
      const r = await moveEntry(liveHandle, ent.kind, ent.path, dest);
      if (r.error) { toast(r.error); return; }
      snapshotRekey(ent.path, (dest ? dest + '/' : '') + ent.path.split('/').pop()); // a drag is a move to another folder: the mirror follows the slug, the text stays
      await showChange([folderOf(ent.path), dest], ent.kind === 'folder' ? (dest ? dest + '/' : '') + ent.path.split('/').pop() : undefined); // both folders are listed again, so the moved pages show at their new slugs; a page on screen keeps showing
    });
    el('tree').addEventListener('dragend', function () { if (dropEl) { dropEl.classList.remove('dropping'); dropEl = null; } dragEntry = null; });
    el('tocRail').addEventListener('click', tocScroll);
    // narrow screens: the hamburger opens the sidebar as an overlay drawer
    el('menuBtn').addEventListener('click', function () {
      const open = document.body.classList.toggle('nav-open');
      this.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', function (e) { // backdrop, or any click outside the drawer, closes it
      if (document.body.classList.contains('nav-open') && !e.target.closest('.sidebar, #menuBtn')) closeNav();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeNav(); if (el('treeRows').contains(document.activeElement)) document.activeElement.blur(); } }); // Esc in the tree drops its keyboard cursor: the ring is scoped to keyboard focus, so blurring unselects it
    narrowMq.addEventListener('change', function () { if (!narrowMq.matches) closeNav(); renderSidebar(); syncModeGroup(); }); // crossing the breakpoint moves the TOC between rail and tree, and the mode group between topbar and drawer
    el('tags').addEventListener('click', function (e) {
      const t = e.target.closest('.tag'); if (!t) return;
      activeTag = (activeTag === t.dataset.tag) ? '' : t.dataset.tag;
      renderTags(); renderSidebar();
      if (!location.hash.slice(1) && !editing) route();
    });

    // the folder picker entry's visibility is handled by setMode (shown where the File System Access API exists)

    // resizable sidebar: drag the strip, width clamped 140–480 and remembered
    const setSidebarW = function (w) { document.documentElement.style.setProperty('--sidebar-w', w + 'px'); };
    let savedW = NaN;
    try { savedW = parseInt(localStorage.getItem('sidebar-w'), 10); } catch (e) {} // blocked storage: default width
    if (savedW >= 140 && savedW <= 480) setSidebarW(savedW);
    el('resizer').addEventListener('pointerdown', function (e) {
      e.preventDefault();
      let w = 0;
      const move = function (ev) { w = Math.min(480, Math.max(140, ev.clientX)); setSidebarW(w); };
      const up = function () { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); if (w) { try { localStorage.setItem('sidebar-w', w); } catch (e) {} } };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });

    // resizable load log: drag the corner, size clamped to the viewport and remembered, like the sidebar's strip
    let savedLog = null;
    try { savedLog = JSON.parse(localStorage.getItem('loadlog-size')); } catch (e) {} // blocked storage or a bad value: default size
    if (savedLog && savedLog.w >= 280 && savedLog.h >= 120) Object.assign(el('loadLogBox').style, { width: savedLog.w + 'px', height: savedLog.h + 'px' });
    el('loadLogResize').addEventListener('pointerdown', function (e) {
      e.preventDefault();
      const box = el('loadLogBox'), startW = box.offsetWidth, startH = box.offsetHeight, x0 = e.clientX, y0 = e.clientY;
      const move = function (ev) {
        box.style.width = Math.max(280, Math.min(innerWidth - 36, startW + x0 - ev.clientX)) + 'px'; // the box is anchored right, so dragging left widens it
        box.style.height = Math.max(120, Math.min(innerHeight - 36, startH + y0 - ev.clientY)) + 'px';
      };
      const up = function () {
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
        try { localStorage.setItem('loadlog-size', JSON.stringify({ w: box.offsetWidth, h: box.offsetHeight })); } catch (e) {}
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });

    try { const saved = localStorage.getItem('sidebar-sort'); if (Object.keys(sidebarOrderSpecs()).indexOf(saved) !== -1) sidebarSort = saved; showAllText = localStorage.getItem('all-text') === '1'; wrapLines = localStorage.getItem('editor-wrap') !== '0'; lineNums = localStorage.getItem('editor-line-nums') === '1'; } catch (e) {}
    el('allText').checked = showAllText;
    loadBundled(); // the snapshot first: it is what the screen shows while a folder is being read
    el('mode').addEventListener('click', function () {
      const open = el('modeMenu').classList.toggle('hidden') === false;
      el('mode').setAttribute('aria-expanded', String(open));
      if (open) el('modeMenu').querySelector('.mode-item:not(.hidden)').focus();
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.mode-wrap')) closeModeMenu(); });
    el('modeMenu').addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closeModeMenu(); } });
    document.querySelector('.mode-wrap').addEventListener('focusout', function (e) { if (!e.currentTarget.contains(e.relatedTarget)) closeModeMenu(); });
    el('choose').addEventListener('click', function () { closeModeMenu(); chooseFolder(); });
    el('leave').addEventListener('click', function () { closeModeMenu(); leaveLive(); });
    el('showLoadLog').addEventListener('click', function () { closeModeMenu(); showLoadLog(); });
    el('loadLogClose').addEventListener('click', hideLoadLog);
    el('loadLogCopy').addEventListener('click', copyLoadLog);
    el('loadLogClear').addEventListener('click', function () { loadLog = []; el('loadLog').textContent = ''; }); // clear what you see: the scan's own bookkeeping (looseSteps, rereadLoad) stays
    el('sortBy').addEventListener('change', function (e) {
      sidebarSort = e.target.value;
      try { localStorage.setItem('sidebar-sort', sidebarSort); } catch (err) {}
      renderSidebar();
    });
    el('allText').addEventListener('change', function (e) {
      showAllText = e.target.checked;
      try { localStorage.setItem('all-text', showAllText ? '1' : ''); } catch (err) {}
      fillSortBy(); renderSidebar(); lastRefresh = 0; refreshLive();
    });

    buildIndex();
    renderSidebar(); renderTags(); syncModeGroup();
    setMode(mode);
    window.addEventListener('hashchange', function () { route(true); });
    if (expandOnPrint) { // CSS can't open <details>, so open every fold in the article for the paper, then restore
      let openedForPrint = [];
      window.addEventListener('beforeprint', function () {
        openedForPrint = Array.prototype.filter.call(document.querySelectorAll('#page details.fold'), function (d) { return !d.open; });
        openedForPrint.forEach(function (d) { d.open = true; });
      });
      window.addEventListener('afterprint', function () {
        openedForPrint.forEach(function (d) { d.open = false; });
        openedForPrint = [];
      });
    }
    route();
    lastRefresh = Date.now();
    try { // the auto-restore waits for the snapshot GUI to be on screen, then showFolder owns the whole walk: spin ↻ with a note, and flip the view to live once the folder has been read
      const h = await IDB.get(dirKey);
      if (h) { const t = await kbUnder(h); wikiHandle = t.wiki; await snapshotFor(t.wiki); await showFolder(t.kb, true); } // what is stored is the wiki folder: articles/ is looked for again every time
    } catch (e) {}
  }
  document.addEventListener('DOMContentLoaded', init);
})();
