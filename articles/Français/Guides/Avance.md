---
title: Aller plus loin
tags:
  - approfondi
  - diagrammes
  - maths
---

# Aller plus loin

Le grand bain du wiki d'exemple : toutes les formes de lien, toutes les
délimiteurs de maths, plus de types de diagrammes, les astuces de notes de
bas de page et l'échappatoire HTML brut. Comme pour [[Mise-en-forme]], chaque
section montre d'abord le **source**, puis le même texte rendu en direct.
Conteneurs, encadrés, onglets et badges sont documentés dans [[Mise-en-forme]]
et ne sont pas répétés ici.

## Les liens, dans ses trois formes

**Lien wiki, forme nom** — n'importe quel nom de fichier fonctionne depuis
n'importe quel dossier, sans sensibilité à la casse ; l'alias après le tube
fixe le texte du lien. Quand deux fichiers partagent un nom, celui qui est
au niveau le plus haut l'emporte.

```markdown
[[Bases]] [[Accueil|retour à l'accueil]] [[Plan-2026]]
```

[[Bases]] [[Accueil|retour à l'accueil]] [[Plan-2026]]

**Lien wiki, forme chemin** — une barre oblique fait du chemin exact depuis la
racine des articles, sensible à la casse, sans traversal `..`. Les liens cassés
sont signalés, jamais supprimés en silence :

```markdown
[[Français/Guides/Mise-en-forme]] [[Français/Guides/Rien]]
```

[[Français/Guides/Mise-en-forme]] [[Français/Guides/Rien]]

**Lien markdown simple** — relatif au dossier de *ce fichier* ; il lui faut le
suffixe `.md` pour être attrapé. Les marches `./` et `../` fonctionnent, les
dossiers seuls non ; une barre oblique de tête est absolue depuis la racine :

```markdown
[Plan 2026](../Notes/Plan-2026.md) [l'article d'accueil](/Français/Accueil.md)
```

[Plan 2026](../Notes/Plan-2026.md) [l'article d'accueil](/Français/Accueil.md)

Chaque page rendue est aussi une URL directe — la partie après `index.html#`
dans la barre d'adresse (ici, `#Français/Guides/Avance`) — donc vous pouvez la
copier depuis la barre d'adresse et la coller n'importe où ; elle ouvre
exactement cette page.

## Les maths : tous les délimiteurs

Les maths en ligne utilisent des signes dollar, ou des parenthèses échappées —
plus sûres quand la phrase contient aussi de l'argent : la forme dollar s'apparie
de façon gourmande, donc un « $5 et $10 » isolé dans une phrase peut avaler les
mots entre les signes.

```markdown
Les maths en ligne utilisent des signes dollar — $e^{i\pi} + 1 = 0$ — ou des
parenthèses échappées : \(e^{i\pi}+1=0\).
```

Les maths en ligne utilisent des signes dollar — $e^{i\pi} + 1 = 0$ — ou des
parenthèses échappées : \(e^{i\pi}+1=0\).

Les maths en block prennent leurs propres lignes, encadrées par des doubles
dollars :

````markdown
$$
\begin{aligned}
\sum_{n=1}^{\infty} \frac{1}{n^2} &= \frac{\pi^2}{6} \\[6pt]
\int_0^\infty e^{-x^2}\,dx &= \frac{\sqrt{\pi}}{2}
\end{aligned}
$$
````

$$
\begin{aligned}
\sum_{n=1}^{\infty} \frac{1}{n^2} &= \frac{\pi^2}{6} \\[6pt]
\int_0^\infty e^{-x^2}\,dx &= \frac{\sqrt{\pi}}{2}
\end{aligned}
$$

### Ce que KaTeX avale

KaTeX complet est disponible : cas, matrices, étiquettes de texte —

```markdown
$$ P(X=k)=\begin{cases}\tfrac12 & k=0\\[2pt] \tfrac12 & k=1\end{cases} $$
```

$$
P(X=k)=\begin{cases}\tfrac12 & k=0\\[2pt] \tfrac12 & k=1\end{cases}
\qquad
\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}
\qquad
\mu_{\text{sample}} = \frac1n\sum_{i=1}^{n} x_i
$$

Un TeX cassé n'est jamais fatal — il s'imprime en rouge au lieu de tuer la
page. Les maths dans des spans et blocs de code sont laissées telles quelles :
`$x$` reste du texte.

## Les diagrammes

Encadrez un bloc mermaid comme n'importe quel bloc de code — trois backticks,
`mermaid` comme langue. D'abord le flux — le wiki en quatre boîtes :

````markdown
```mermaid
graph LR
  A[Fichiers markdown] -- build.sh --> B[Instantané data.js]
  B -- lu au chargement --> C[index.html + app.js]
  C --> D[Page rendue]
```
````

```mermaid
graph LR
  A[Fichiers markdown] -- build.sh --> B[Instantané data.js]
  B -- lu au chargement --> C[index.html + app.js]
  C --> D[Page rendue]
```

Les diagrammes de séquence lisent dans l'autre sens :

````markdown
```mermaid
sequenceDiagram
  lecteur->>index.html: l'ouvre (file:// fonctionne)
  index.html->>data.js: lit l'instantané
  data.js-->>index.html: tableau de pages
  index.html-->>lecteur: article + barre latérale + table des matières
```
````

```mermaid
sequenceDiagram
  lecteur->>index.html: l'ouvre (file:// fonctionne)
  index.html->>data.js: lit l'instantané
  data.js-->>index.html: tableau de pages
  index.html-->>lecteur: article + barre latérale + table des matières
```

Et les camemberts prennent de simples lignes `étiquette : valeur` :

````markdown
```mermaid
pie title De quoi le wiki est fait
  "Markdown" : 70
  "HTML + CSS" : 20
  "JS" : 10
```
````

```mermaid
pie title De quoi le wiki est fait
  "Markdown" : 70
  "HTML + CSS" : 20
  "JS" : 10
```

## Images locales

`![alt](fichier)` avec un chemin relatif : le chemin se résout **contre le
dossier de la page**, même règle que les liens `.md` simples. Les images sont
des fichiers ordinaires qui vivent à côté des articles et ne se chargent que
quand une page les montre — `data.js` reste texte seul, donc une grosse image ne
coûte rien tant qu'on n'ouvre pas sa page. Supportés : `png` `jpg` `gif` `svg`
`webp`.

```markdown
![Une image d'exemple](logo-demo.svg)
```

![Une image d'exemple](logo-demo.svg)

Le fichier se trouve à côté de cet article : `articles/Français/Guides/logo-demo.svg`.
Si le chemin ne correspond à aucun fichier, le navigateur affiche le texte alt à la
place.

## Fichiers HTML locaux

Un lien se terminant par `.html` ou `.htm` est traité comme un **fichier à côté
des articles**, pas comme une page wiki : même règle de chemin que les images,
mais il s'ouvre dans un **nouvel onglet** (📄) — il quitte le cadre du wiki, avec
ses propres styles et scripts. Non indexé : pas d'entrée dans la barre latérale,
pas de recherche, pas de rétroliens.

```markdown
[Rapport de démo](report-demo.html) → [Rapport de démo](report-demo.html)
```

En direct : [Rapport de démo](report-demo.html)

Volontairement pas une page wiki — les rapports générés et les pages enregistrées
restent des fichiers simples.

## Fichiers hors de `articles/` (`file://`)

Les images et liens peuvent utiliser une URI absolue `file:///…` — **trois barres
obliques** : `file://nom` est analysé comme un nom d'hôte, pas comme un chemin.
Son comportement dépend de la façon dont *le wiki lui-même* a été ouvert, et
aucune application ne peut changer ça :

- ouvert directement (`file://`) : les images se peignent, les liens s'ouvrent
  dans un nouvel onglet — y compris `file:///chemin/vers/autre-wiki/index.html#Page`,
  qui ouvre un **autre wiki entier, rendu**, ou un lien vers un rapport HTML hors KB
- servi en `http(s)` : le navigateur **bloque toute référence `file:`** — l'image
  retombe sur son texte alt, le lien refuse de s'ouvrir. Sécurité web, pas une
  limite du wiki
- un lien `file:///…md` n'est jamais rendu : les navigateurs n'ont pas de moteur
  markdown, vous obtenez le texte brut. Pour une vraie page wiki, le fichier doit
  vivre sous `articles/`

Formats d'image supportés : en mode Bundle, le wiki ne filtre rien — le navigateur
peint `jpg` `png` `svg` `webp` `gif` et tout autre format qu'il supporte. Le mode
Rendu direct scanne le dossier choisi pour les extensions listées par `imageExts`
dans `config.js` (png jpg jpeg gif svg webp par défaut).

## Astuces de notes de bas de page

Les références se mettent dans la phrase, les définitions en bas du fichier.
Citez le même identifiant autant de fois que vous voulez — chaque citation
réutilise le même numéro au lieu d'ajouter un doublon. Une définition s'étend sur
plusieurs lignes quand les lignes de continuation sont indentées, et son texte
est du markdown lui-même :

```markdown
Deux affirmations prennent des notes ici,[^astuce] et la même est citée
encore ici même.[^astuce]

[^astuce]: Citez le même identifiant autant de fois que vous voulez ; chaque
  citation pointe vers la même entrée numérotée en bas. Notez que cette
  définition s'étend elle-même sur deux lignes : les lignes de continuation
  sont indentées de deux espaces.
```

Deux affirmations prennent des notes ici,[^astuce] et la même est citée
encore ici même.[^astuce]

[^astuce]: Citez le même identifiant autant de fois que vous voulez ; chaque
  citation pointe vers la même entrée numérotée en bas. Notez que cette
  définition s'étend elle-même sur deux lignes : les lignes de continuation
  sont indentées de deux espaces.

## HTML brut et URL nues

Le HTML passe tel quel, donc vous pouvez saisir ce qui manque au markdown.
Une URL nue dans le texte est auto-liée et s'ouvre dans un nouvel onglet, pour
que le wiki reste où vous l'avez laissé :

```html
appuyez sur <kbd>Ctrl</kbd>+<kbd>F</kbd> pour chercher dans une page

<details>
<summary>C'est quoi vraiment l'instantané (cliquez pour replier)</summary>

`data.js` est un simple tableau JavaScript d'enregistrements `{slug, mtime, content}`
avec le markdown encodé en base64.

</details>

Une URL nue — https://example.com — est auto-liée.
```

appuyez sur <kbd>Ctrl</kbd>+<kbd>F</kbd> pour chercher dans une page

<details>
<summary>C'est quoi vraiment l'instantané (cliquez pour replier)</summary>

`data.js` est un simple tableau JavaScript d'enregistrements `{slug, mtime, content}`
avec le markdown encodé en base64.

</details>

Une URL nue — https://example.com — est auto-liée.

## Pièces jointes (📎)

Un lien vers un fichier sous `articles/` dont l'extension est dans la liste
`fileExts` des réglages reçoit une marque 📎 : le navigateur ouvre ce qu'il sait
parler — `pdf`, `csv`… — dans un nouvel onglet et enregistre le reste. En Rendu
direct le fichier n'est lu depuis le dossier qu'au clic sur le lien, donc une
grosse archive ne pèse jamais sur le scan.

```markdown
[le tableau d'exemple](files/sample-data.csv)
```

[le tableau d'exemple](files/sample-data.csv)

Les images ne sont pas des pièces jointes : `![alt](pic.png)` est une image de
page (voir plus haut), et un fichier `.html` est une page autonome (aussi plus
haut). Le 📎 est pour la troisième famille : les fichiers de données que l'on
lie au lieu de coller dans l'article.

## Amener des fichiers (dépôt, mode Rendu direct)

En Rendu direct, déposez ou collez un fichier sur l'éditeur, ou sur le rectangle
pointillé de la barre de sauvegarde qui nomme ce qu'il accepte. Les images
atterrissent dans un dossier `img/` à côté de la page sous un nom estampillé
(`Bases_2026-12-14-1030.png`), le reste dans un dossier `attachments/` sous le
nom déposé, et le lien markdown correspondant — `![…](img/…)` ou
`[…](attachments/…)` — est inséré au curseur. L'autocomplétion de lien connaît
aussitôt une image déposée. Une pièce jointe dont le nom est déjà pris est
demandée d'abord : la remplacer détruit l'ancien fichier, le wiki ne garde aucun
historique.

Le mode Rendu direct ajoute deux petits boutons **+** à côté de la liste des
pages — un au-dessus de l'arbre, un par dossier — qui créent une page ou un
dossier depuis une saisie modale, et un bouton renommer et un bouton corbeille
à côté de chaque page et dossier.

## Recompilez en confiance

```bash
./build.sh    # Linux / macOS — bash pur, hors ligne
build.bat     # Windows — double-clic, hors ligne (build.js via cscript)
```

```markdown
> [!WARNING]
> Recompiler **écrase** `data.js`. Gardez-le sous contrôle de version et
> recompilez après chaque changement des articles.
```

> [!WARNING]
> Recompiler **écrase** `data.js`. Gardez-le sous contrôle de version et
> recompilez après chaque changement des articles.

`data.js` est généré — une édition à la main y est perdue à la compilation
suivante. Éditez les fichiers `.md` sous `articles/` à la place ; l'heure de
modification du fichier est ce qui pilote la liste « modifications récentes » de
la page d'accueil. Éditer avec **Rendu direct** écrit ces mêmes fichiers depuis
le navigateur — quand vous avez fini, lancez une compilation et les wikis ouverts
sans rendu direct reprennent le nouveau texte. Le bouton **Bundle** quitte le
rendu direct quand vous voulez l'instantané de retour. Pour donner les fichiers
vivants aux lecteurs sans bouton Éditer, réglez `editButton: false` dans
`config.js`.

Retour à [[Accueil]], ou revisitez [[Bases]] et [[Mise-en-forme]].
