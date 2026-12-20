---
title: Mise en forme
tags: guide
---

# Mise en forme

Les extras par-dessus le markdown standard : **conteneurs de bloc**,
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

Un conteneur nommé `foo` se ferme par un `:::` nu ou par `::: foo`. Un
conteneur non fermé s'étend jusqu'à la fin du fichier.

## Encadrés

Une citation dont la première ligne est `[!TYPE]` devient un encadré. Cinq
types : `note`, `tip`, `important`, `warning`, `caution` (insensible à la
casse). Le texte après le marqueur devient un titre personnalisé :

````markdown
> [!WARNING] Recompilez d'abord
> `data.js` est écrasé à chaque compilation.
````

> [!WARNING] Recompilez d'abord
> `data.js` est écrasé à chaque compilation.

Une citation simple (sans marqueur `[!TYPE]`) reste une citation simple :

> Juste une citation, rien de spécial.

## Panneaux à onglets

Un conteneur `tabs` qui contient des conteneurs `tab: Nom` devient une barre
de boutons avec un panneau par onglet. Le premier onglet est actif par
défaut ; cliquer sur un bouton change de panneau. Le nom est l'étiquette du
bouton, donc tout fonctionne :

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

Un conteneur `fold` replie son contenu derrière un titre cliquable — cliquer
pour ouvrir, cliquer pour fermer. `fold!` démarre ouvert ; sans titre, le
libellé par défaut du navigateur sert. C'est un disclosure natif, donc le
clavier et les lecteurs d'écran fonctionnent gratuitement :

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

Les folds s'imbriquent, et le titre accepte le markdown en ligne (badges,
gras, …). L'impression ouvre chaque fold automatiquement, donc rien ne reste
caché sur papier — désactivez ça avec `expandOnPrint: false` dans `config.js`.

## Badges en ligne

Entourez `@{ nom }` pour obtenir une petite pastille — pratique pour les
états, les versions ou tout libellé court au milieu d'une phrase :

```markdown
Cette page est @{draft} et le plugin est @{v1.0} stable.
```

Cette page est @{draft} et le plugin est @{v1.0} stable.

Certains mots d'état ont une couleur — c'est le premier mot qui décide :

@{draft} @{wip} @{review} · @{stable} @{done} @{passed} · @{error} @{broken} @{deprecated} · @{new} @{beta} · @{alpha} @{planned}

Tout le reste reste une pastille grise neutre. La liste des mots est le
réglage `badgeColors` dans `config.js` — ajoutez-y les vôtres.

Un `@` solitaire (comme dans une adresse e-mail) est laissé tel quel — c'est
`{` qui déclenche le badge.

## Liens-boutons

Préfixez un lien par `@` et il se rend comme un bouton — pratique pour
« commencer » ou les appels à l'action de fin d'article :

```markdown
@[retour aux bases](Bases.md) @[[Avance|essayez diagrammes et maths]]
```

@[retour aux bases](Bases.md) @[[Avance|essayez diagrammes et maths]]

Les cibles fonctionnent exactement comme n'importe quel lien : chemins
relatifs, liens wiki (le `@` se met juste avant le `[[`), URL externes,
fichiers `.html` locaux. L'étiquette garde le markdown en ligne (gras,
badges, …). Le `@` doit coller au lien — un espace (`moi @ [x](u)`) ou un
antislash (`moi\@[x](u)`) laisse un lien simple.

Un suffixe `{couleur}` juste après le lien choisit la couleur de remplissage
— même palette que les badges : `{green}`, `{yellow}`, `{red}`, `{blue}`
(défaut), `{purple}` :

@[un bouton vert](Bases.md){green} @[[Avance|et un rouge]]{red}

Les noms inconnus ne sont pas avalés : ils restent en texte brut juste après
le bouton, donc une faute de frappe apparaît sur la page au lieu d'être
ignorée en silence.

Vous voulez d'autres couleurs ? Les classes sont `btn--green` … sur `#page a` —
restyléez-les (ou ajoutez-en) dans `user.css`.

## Liens qui ouvrent un nouvel onglet

Les liens externes — `https://…` et `mailto:…`, écrits ou nus — s'ouvrent
dans un nouvel onglet automatiquement, pour que le wiki reste où vous l'avez
laissé.

Une page wiki est une URL simple : la partie `#…` de la barre d'adresse
charge cette page directement, copiez-la pour l'ouvrir dans un autre onglet
ou la partager.

## Ce qui reste normal

- Un paragraphe qui mentionne juste `:::` n'est pas un conteneur — le
  marqueur doit ouvrir la ligne.
- Un groupe `::: tabs` sans enfants `tab:` se rend comme une boîte simple.
- L'imbrication fonctionne à toute profondeur : conteneurs dans conteneurs,
  conteneurs dans des panneaux. (Des onglets dans des onglets fonctionnent
  aussi — mais ne le faites pas.)

Ensuite : [[Bases]].
