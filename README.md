# Tetris

Implémentation du jeu Tetris en JavaScript vanilla (Canvas API), sans framework.

## Démo

Ouvrir `tetris.html` dans un navigateur, ou héberger les 3 fichiers (`tetris.html`, `tetris.js`, `style.css`) sur un serveur statique.

## Fonctionnalités

- 7 pièces classiques (T, Z, S, L, J, O, I) avec leurs états de rotation
- Détection de collision (bords, sol, pièces déjà posées)
- Suppression de lignes complètes avec décalage automatique
- Système de score aligné sur les règles Tetris classiques (points selon le nombre de lignes supprimées simultanément et le niveau)
- Progression de niveau : la vitesse de chute augmente et les couleurs des pièces changent tous les 10 lignes
- Aperçu de la pièce suivante
- Effets de particules à la suppression d'une ligne
- Musique de fond et affichage lignes/niveau/points en temps réel

## Contrôles

- **Flèches gauche/droite** : déplacer la pièce
- **Flèche bas** : accélérer la descente
- **Flèche haut** : faire pivoter la pièce

## Stack

`JavaScript` (Canvas API, POO pour les particules) `HTML5` `CSS3`

## Améliorations possibles

- Contrôles tactiles pour mobile
- Pause / reprise de partie
- Système de "wall kick" lors de la rotation près des bords
- Sauvegarde du meilleur score (localStorage)

## Auteur

Raphaël Navarro
# Tetris
