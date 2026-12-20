---
title: Aller plus loin
tags:
  - approfondi
  - diagrammes
  - maths
---

# Aller plus loin

Le tour complet du wiki d'exemple : toutes les formes de liens, tous les
délimiteurs de maths, davantage de types de diagrammes, des astuces pour les notes de
bas de page et la possibilité d'insérer du HTML brut. Comme pour [[Mise-en-forme]], chaque
section montre d'abord le **code source**, puis le même texte rendu en direct.
Conteneurs, encadrés, onglets et badges sont documentés dans [[Mise-en-forme]]
et ne sont pas répétés ici.

## Les trois formes de liens

**Lien wiki, forme par nom** — n'importe quel nom de fichier fonctionne depuis
n'importe quel dossier, sans tenir compte de la casse ; l'alias après `|` définit
le texte du lien. Quand deux fichiers partagent un nom, celui qui se trouve le
plus près de la racine l'emporte.

```markdown
[[Bases]] [[Accueil|retour à l'accueil]] [[Plan-2026]]
```

[[Bases]] [[Accueil|retour à l'accueil]] [[Plan-2026]]

**Lien wiki, forme par chemin** — une barre oblique désigne un chemin exact depuis la
racine des articles, en respectant la casse, sans `..` pour remonter les dossiers. Les liens cassés
sont signalés, jamais ignorés silencieusement :

```markdown
[[Français/Guides/Mise-en-forme]] [[Français/Guides/Rien]]
```

[[Français/Guides/Mise-en-forme]] [[Français/Guides/Rien]]

**Lien Markdown simple** — relatif au dossier de *ce fichier* ; il faut le
suffixe `.md` pour que le lien soit reconnu. Les segments `./` et `../` fonctionnent, mais pas
les dossiers seuls ; une barre oblique en tête désigne un chemin absolu depuis la racine des articles :

```markdown
[Plan 2026](../Notes/Plan-2026.md) [l'article d'accueil](/Français/Accueil.md)
```

[Plan 2026](../Notes/Plan-2026.md) [l'article d'accueil](/Français/Accueil.md)

Chaque page rendue est aussi une URL directe — la partie après `index.html#`
dans la barre d'adresse (ici, `#Français/Guides/Avance`) — vous pouvez donc la
copier et la coller ailleurs ; elle ouvre exactement cette page.

## Les maths : tous les délimiteurs

Les expressions mathématiques en ligne utilisent le délimiteur dollar ou des parenthèses échappées —
cette dernière forme est plus sûre lorsque la phrase contient aussi de l'argent. Avec le délimiteur dollar,
la correspondance est gloutonne : un « $5 et $10 » isolé dans une phrase peut
inclure les mots entre les signes dans l'expression.

```markdown
Les maths en ligne utilisent des signes dollar — $e^{i\pi} + 1 = 0$ — ou des
parenthèses échappées : \(e^{i\pi}+1=0\).
```

Les maths en ligne utilisent des signes dollar — $e^{i\pi} + 1 = 0$ — ou des
parenthèses échappées : \(e^{i\pi}+1=0\).

Les expressions mathématiques en bloc occupent des lignes propres et sont délimitées par deux
signes dollar :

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

### Ce que KaTeX prend en charge

KaTeX complet est disponible : cas, matrices et étiquettes de texte.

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

Un code TeX invalide ne bloque jamais la page — il s'affiche en rouge au lieu
d'interrompre son affichage. Les expressions mathématiques dans les passages de code en ligne
et les blocs de code restent inchangées : `$x$` reste du texte.

## Les diagrammes

Encadrez un bloc Mermaid comme n'importe quel bloc de code — trois accents graves,
`mermaid` comme langage. D'abord le flux — voici le wiki en quatre boîtes :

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

Les diagrammes de séquence suivent le sens inverse :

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

Et les diagrammes en camembert acceptent de simples lignes `étiquette : valeur` :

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

`![alt](fichier)` avec un chemin relatif : le chemin se résout **par rapport au
dossier de la page**, selon la même règle que les liens `.md` simples. Les images sont
des fichiers ordinaires qui se trouvent à côté des articles et ne se chargent que
lorsqu'une page les affiche — `data.js` ne contient que du texte, donc une grosse image ne
coûte rien tant qu'on n'ouvre pas sa page. Formats pris en charge : `png` `jpg` `gif` `svg`
`webp`.

```markdown
![Une image d'exemple](logo-demo.svg)
```

![Une image d'exemple](logo-demo.svg)

Le fichier se trouve à côté de cet article : `articles/Français/Guides/logo-demo.svg`.
Si le chemin ne correspond à aucun fichier, le navigateur affiche le texte alternatif à la
place.

## Fichiers HTML locaux

Un lien se terminant par `.html` ou `.htm` est traité comme un **fichier à côté
des articles**, pas comme une page wiki : même règle de chemin que les images,
mais il s'ouvre dans un **nouvel onglet** (📄), hors du cadre du wiki, avec ses propres
styles et scripts. Non indexé : aucune entrée dans la barre latérale, aucune recherche,
aucun rétrolien.

```markdown
[Rapport de démo](report-demo.html) → [Rapport de démo](report-demo.html)
```

En direct : [Rapport de démo](report-demo.html)

Ce fichier n'est volontairement pas une page wiki : les rapports générés et les pages enregistrées
restent des fichiers simples.

## Fichiers hors de `articles/` (`file://`)

Les images et les liens peuvent utiliser une URI absolue `file:///…` — **trois barres
obliques** : `file://nom` est analysé comme un nom d'hôte, pas comme un chemin.
Son comportement dépend de la manière dont *le wiki lui-même* a été ouvert, et
aucune application ne peut modifier cela :

- ouvert directement (`file://`) : les images s'affichent et les liens s'ouvrent
  dans un nouvel onglet — par exemple `file:///chemin/vers/autre-wiki/index.html#Page`,
  qui ouvre **un autre wiki entièrement rendu** ou un rapport HTML hors de la base de connaissances
- servi en `http(s)` : le navigateur **bloque toute référence `file:`** — l'image
  retombe sur son texte alternatif et le lien ne s'ouvre pas. Il s'agit de la sécurité web,
  pas d'une limite du wiki
- un lien `file:///…md` n'est jamais rendu : les navigateurs n'ont pas de moteur
  Markdown, vous obtenez le texte brut. Pour une vraie page wiki, le fichier doit
  se trouver sous `articles/`

Formats d'image pris en charge : en mode Bundle, le wiki ne filtre rien — le navigateur
affiche `jpg` `png` `svg` `webp` `gif` et tout autre format qu'il prend en charge. Le mode
Rendu direct analyse le dossier choisi et ne retient que les extensions listées par `imageExts`
dans `config.js` (png jpg jpeg gif svg webp par défaut).

## Astuces de notes de bas de page

Les références se placent dans la phrase, les définitions en bas du fichier.
Citez le même identifiant autant de fois que vous voulez — chaque citation
réutilise le même numéro au lieu d'ajouter un doublon. Une définition s'étend sur
plusieurs lignes lorsque les lignes de continuation sont indentées, et son texte
est du Markdown lui-même :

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

Le HTML est transmis tel quel, donc vous pouvez ajouter ce qui manque au Markdown.
Une URL nue dans le texte est automatiquement liée et s'ouvre dans un nouvel onglet,
afin que le wiki reste à l'endroit où vous l'avez laissé :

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
`fileExts` des réglages reçoit la marque 📎 : le navigateur ouvre nativement
les formats qu'il sait afficher — `pdf`, `csv`… — dans un nouvel onglet et enregistre les autres. En Rendu
direct, le fichier n'est lu depuis le dossier qu'au clic sur le lien, donc une
grosse archive ne pèse jamais sur l'analyse.

```markdown
[le tableau d'exemple](files/sample-data.csv)
```

[le tableau d'exemple](files/sample-data.csv)

Les images ne sont pas des pièces jointes : `![alt](pic.png)` est une image de
page (voir plus haut), et un fichier `.html` est une page autonome (également plus
haut). Le 📎 concerne la troisième famille : les fichiers de données que l'on
lie au lieu de les coller dans l'article.

## Ajouter des fichiers (dépôt, mode Rendu direct)

En Rendu direct, déposez ou collez un fichier sur l'éditeur, ou sur le rectangle
pointillé de la barre de sauvegarde qui indique les formats acceptés. Les images
sont enregistrées dans un dossier `img/` à côté de la page, sous un nom horodaté
(`Bases_2026-12-14-1030.png`), le reste dans un dossier `attachments/`, sous le
nom déposé, et le lien Markdown correspondant — `![…](img/…)` ou
`[…](attachments/…)` — est inséré à la position du curseur. La completion
automatique des liens prend aussitôt en compte une image déposée. Si le nom d'une pièce jointe est déjà pris,
on vous demande d'abord si vous voulez la remplacer : cela détruit l'ancien fichier,
et le wiki ne garde aucun historique.

Le mode Rendu direct ajoute deux petits boutons **+** à côté de la liste des
pages — un au-dessus de l'arbre, un par dossier — qui créent une page ou un
dossier à partir d'une saisie dans une fenêtre modale, ainsi que des boutons
de renommage et de suppression à côté de chaque page et dossier.

## Recompilez en toute confiance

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

`data.js` est généré — une modification manuelle y est perdue lors de la compilation
suivante. Éditez les fichiers `.md` sous `articles/` à la place ; la date de
modification du fichier détermine la liste « modifications récentes » de
la page d'accueil. L'édition avec **Rendu direct** écrit ces mêmes fichiers depuis
le navigateur — une fois terminée, lancez une compilation ; les autres wikis ouverts
sans rendu direct chargeront alors le nouveau texte. Le bouton **Bundle** quitte le
rendu direct lorsque vous souhaitez revenir à l'instantané. Pour donner aux lecteurs accès
aux fichiers en direct sans bouton Éditer, réglez `editButton: false` dans
`config.js`.

Retour à [[Accueil]], ou consultez [[Bases]] et [[Mise-en-forme]].
