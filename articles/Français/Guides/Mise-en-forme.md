---
title: Mise en forme
tags: guide
---

# Mise en forme

Les extensions du Markdown standard : **conteneurs de bloc**,
**encadrés**, **panneaux à onglets** et **sections repliables**. Chaque section
montre la syntaxe, puis le même texte rendu en direct.

## Conteneurs de bloc

Tout ce qui se trouve entre une ligne d'ouverture nommée et une ligne de
fermeture devient une boîte. Le nom devient une classe CSS, donc n'importe
quel nom fonctionne :

````markdown
::: note
Texte encadré. Tout le markdown fonctionne à l'intérieur.
:::
````

::: note
Texte encadré. Tout le markdown fonctionne à l'intérieur — listes, code,
même des conteneurs imbriqués.
:::

Un conteneur nommé `foo` se ferme avec un `:::` seul ou avec `::: foo`. Un
conteneur non fermé s'étend jusqu'à la fin du fichier.

## Encadrés

Une citation dont la première ligne est `[!TYPE]` devient un encadré. Cinq
types : `note`, `tip`, `important`, `warning`, `caution` (sans tenir compte de la
casse). Le texte après le marqueur devient un titre personnalisé :

````markdown
> [!WARNING] Recompilez d'abord
> `data.js` est écrasé à chaque compilation.
````

> [!WARNING] Recompilez d'abord
> `data.js` est écrasé à chaque compilation.

Une citation sans marqueur `[!TYPE]` reste une citation ordinaire :

> Juste une citation, rien de spécial.

## Panneaux à onglets

Un conteneur `tabs` qui contient des conteneurs `tab: Nom` devient une barre
de boutons avec un panneau par onglet. Le premier onglet est actif par
défaut ; cliquer sur un bouton affiche un autre panneau. Le nom devient
l'étiquette du bouton, donc n'importe quel nom fonctionne :

````markdown
::: tabs
::: tab: JavaScript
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

::: tabs
::: tab: JavaScript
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

## Sections repliables

Un conteneur `fold` replie son contenu derrière un titre cliquable — cliquez
pour ouvrir ou fermer le contenu. `fold!` démarre ouvert ; sans titre, le
libellé par défaut du navigateur est utilisé. C'est un élément de repli natif,
donc le clavier et les lecteurs d'écran fonctionnent sans configuration supplémentaire :

````markdown
::: fold Notes d'implémentation
Tout s'affiche à l'intérieur — même ce bloc de code :
```js
console.log('caché jusqu'à l'ouverture');
```
:::
````

::: fold Notes d'implémentation
Tout s'affiche à l'intérieur — même ce bloc de code :
```js
console.log('caché jusqu'à l'ouverture');
```
:::

Les conteneurs `fold` s'imbriquent, et le titre accepte le Markdown en ligne (badges,
gras, …). L'impression ouvre chaque section repliable automatiquement, donc rien ne reste
caché sur papier — désactivez cette option avec `expandOnPrint: false` dans `config.js`.

## Badges en ligne

Entourez `@{ nom }` pour obtenir une petite pastille — pratique pour les
états, les versions ou tout libellé court au milieu d'une phrase :

```markdown
Cette page est @{draft} et le plugin est @{v1.0} stable.
```

Cette page est @{draft} et le plugin est @{v1.0} stable.

Certains mots d'état ont une couleur — c'est le premier mot qui décide :

@{draft} @{wip} @{review} · @{stable} @{done} @{passed} · @{error} @{broken} @{deprecated} · @{new} @{beta} · @{alpha} @{planned}

Tout le reste est une pastille grise neutre. La liste des mots est définie par le
réglage `badgeColors` dans `config.js` — ajoutez-y vos propres mots.

Un `@` solitaire (comme dans une adresse e-mail) est laissé tel quel — c'est
`{` qui déclenche le badge.

## Liens-boutons

Préfixez un lien avec `@` et il s'affiche comme un bouton — pratique pour
« commencer » ou pour les appels à l'action en fin d'article :

```markdown
@[retour aux bases](Bases.md) @[[Avance|essayez diagrammes et maths]]
```

@[retour aux bases](Bases.md) @[[Avance|essayez diagrammes et maths]]

Les cibles fonctionnent exactement comme n'importe quel autre lien : chemins
relatifs, liens wiki (le `@` se place juste avant le `[[`), URL externes,
fichiers `.html` locaux. L'étiquette conserve le Markdown en ligne (gras,
badges, …). Le `@` doit être collé au lien — un espace (`moi @ [x](u)`) ou une
barre oblique inversée (`moi\@[x](u)`) laissent un lien simple.

Un suffixe `{couleur}` juste après le lien choisit la couleur de remplissage
— même palette que les badges : `{green}`, `{yellow}`, `{red}`, `{blue}`
(défaut), `{purple}` :

@[un bouton vert](Bases.md){green} @[[Avance|et un rouge]]{red}

Les noms inconnus ne sont pas masqués : ils restent en texte brut juste après
le bouton, de sorte qu'une faute de frappe apparaît sur la page au lieu d'être
ignorée silencieusement.

Vous voulez d'autres couleurs ? Les classes sont `btn--green` … sur `#page a` —
modifiez-les (ou ajoutez-en d'autres) dans `user.css`.

## Liens qui ouvrent un nouvel onglet

Les liens externes — `https://…` et `mailto:…`, sous forme de lien ou d'URL nue — s'ouvrent
dans un nouvel onglet automatiquement, afin que le wiki reste à l'endroit où vous l'avez
laissé.

Une page wiki est une URL simple : la partie `#…` de la barre d'adresse
charge directement cette page. Copiez-la pour l'ouvrir dans un autre onglet
ou pour la partager.

## Ce qui reste normal

- Un paragraphe qui ne fait que mentionner `:::` n'est pas un conteneur — le
  marqueur doit ouvrir la ligne.
- Un groupe `::: tabs` sans enfants `tab:` s'affiche comme une boîte simple.
- L'imbrication fonctionne à toute profondeur : des conteneurs dans des conteneurs,
  des conteneurs dans des panneaux. (Les onglets dans des onglets fonctionnent
  aussi — mais ne faites pas cela.)

Ensuite : [[Bases]].
