# Élan

PWA de suivi sportif : muscu, calisthénie, explosivité et mobilité pour le volley. Sans compte, sans serveur, utilisable hors ligne. Les données restent dans le navigateur (`localStorage`, clé `elan.v1`).

- `js/exos.js` : bibliothèque d'exercices, séances modèles, figures. Ne pas renommer un exercice sans garder son identifiant.
- `js/logic.js` : calculs (records, 1RM, enchaînement des séries).
- `js/store.js` : état et sauvegarde. `js/app.js` : écrans. `js/charts.js` : graphiques.

Lancer : `npx http-server`. Tester : `npm test`. Après chaque modification : `npm run build`, qui régénère `sw.js`. Mise en ligne : servir ce dossier tel quel en HTTPS.
