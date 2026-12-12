# AuditChain

Page d'accueil d'AuditChain : Hero 3D, « Our Security Ecosystem », « How It Works » et appel à l'action final.

## Lancer le site

Ouvrez `index.html` dans un navigateur. Aucun serveur local ni étape de build n'est nécessaire.
Une connexion Internet est requise pour les bibliothèques et les polices.

Pour travailler avec un serveur local (facultatif) :

    python3 -m http.server 8000

puis ouvrez http://localhost:8000.

## Structure

    AuditChain/
    ├── index.html      Structure HTML et chargement des ressources
    ├── css/style.css   Tous les styles
    ├── js/main.js      Scripts des quatre sections, dans l'ordre de la page
    └── README.md

Il n'y a pas de dossier `assets/` : le site n'utilise aucun fichier image, police ou modèle 3D local.
Les textures sont générées par le code (canvas) et les icônes sont des SVG intégrés au HTML.

## Dépendances externes

| Ressource | Version | Source |
|---|---|---|
| Three.js et post-traitement (bloom) | r128 / 0.128.0 | cdnjs, jsDelivr |
| GSAP et ScrollTrigger | 3.12.5 | cdnjs |
| Polices Sora et Inter Tight | — | Google Fonts |

L'ordre des balises `<script>` dans `index.html` est important : Three.js, puis ses extensions,
puis GSAP, puis `js/main.js`.

## À compléter avant la mise en ligne

Les liens `#start`, `#signin`, `#sample`, `#platform`, `#audits`, `#docs` et `#pricing`
ne mènent pas encore à une destination.
