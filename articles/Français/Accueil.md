---
title: Accueil
tags: méta, démarrage
---

# Accueil

Bienvenue dans votre wiki local. Tout est **hors ligne** : un cadre HTML statique
([`index.html`](index.html)) qui lit du Markdown et le rend dans le navigateur. Pas
de serveur et pas de connexion Internet après la compilation.

Ce wiki d'exemple embarque **deux sections de langue** — `English/` et `Français/` —
avec le même parcours guidé dans chacune : choisissez le vôtre dans la
barre latérale, ou dirigez les anglophones vers le groupe `English`.

## Par où commencer

- [[Bases]] — comment tout fonctionne
- [[Mise-en-forme]] — conteneurs, encadrés et panneaux à onglets
- [[Avance|le grand bain]] — diagrammes et maths
- Le fichier correspondant à Bases est [`Français/Guides/Bases.md`](Guides/Bases.md) (un lien relatif en `.md`).

## Autour du cadre

Le Markdown n'est que la moitié du wiki — le cadre assure ces fonctions sans configuration supplémentaire :

- **Recherche** — <kbd>Ctrl K</kbd> (ou <kbd>⌘K</kbd> sur Mac) pour aller à la boîte de recherche ; les correspondances sont surlignées dans la liste affichée
- **Étiquettes** — la ligne `tags:` de l'en-tête génère le nuage en bas de l'accueil ; cliquez sur une étiquette pour la filtrer
- **Rétroliens** — sous chaque page, les pages qui renvoient vers elle sont indiquées ici
- **Sommaire** — la table des matières de chaque page, dans la barre latérale (`tocSide: 'left'`) ou à droite (`'right'`)
- **Thème et impression** — le bouton de la barre supérieure cycle entre Système, Clair et Sombre ; l'impression utilise toujours des couleurs claires, mais les diagrammes Mermaid conservent les couleurs de leur dessin. Passez en mode Clair avant d'imprimer une page avec des diagrammes
- **Largeur de la barre** — glissez la bande entre la barre et l'article ; la largeur est mémorisée dans le navigateur

## Les maths fonctionnent en ligne et en bloc

En ligne : $E = mc^2$ et $a^2 + b^2 = c^2$.

$$\int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}$$

## Le code est coloré

```python
def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
```

Démo de note de bas de page : cette affirmation est sourcée.[^note1]

[^note1]: Les notes de bas de page s'écrivent en bas du fichier sous la forme `[^id]: texte`.

## À quoi ressemble un lien wiki cassé

[[CettePageNExistePas]]
