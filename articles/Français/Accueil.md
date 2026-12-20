---
title: Accueil
tags: méta, démarrage
---

# Accueil

Bienvenue dans votre wiki local. Tout est **hors ligne** : un cadre HTML statique
([`index.html`](index.html)) qui lit du markdown et le rend dans le navigateur. Pas
de serveur, pas d'internet une fois la compilation faite.

Ce wiki d'exemple embarque **deux sections de langue** — `English/` et `Français/` —
avec les mêmes visites guidées dans les deux langues : choisissez la vôtre dans la
barre latérale, ou renvoyez un anglophone vers le groupe `English`. Le contenu suit
le dossier ; l'interface suit le navigateur.

## Par où commencer

- [[Bases]] — comment tout fonctionne
- [[Mise-en-forme]] — conteneurs, encadrés et panneaux à onglets
- [[Avance|le grand bain]] — diagrammes et maths
- Le fichier derrière Bases est [`Français/Guides/Bases.md`](Guides/Bases.md) (un lien `.md` relatif).

## Les maths fonctionnent en ligne et en block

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

Démo de note de bas de page : cette affirmation a une source.[^note1]

[^note1]: Les notes de bas de page s'écrivent en bas du fichier sous la forme `[^id]: texte`.

## Un lien wiki cassé ressemble à ça

[[CettePageNExistePas]]
