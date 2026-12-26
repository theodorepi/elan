# Sportpagnan

PWA de suivi sportif : muscu, calisthénie, explosivité et mobilité pour le volley. Sans compte, sans serveur, utilisable hors ligne. Les données restent dans le navigateur (`localStorage`, clé `elan.v1`).

- `js/exos.js` : bibliothèque d'exercices, séances modèles, figures. Ne pas renommer un exercice sans garder son identifiant.
- `js/logic.js` : calculs (records, 1RM, enchaînement des séries).
- `js/store.js` : état et sauvegarde. `js/app.js` : écrans. `js/charts.js` : graphiques.

Lancer : `npx http-server`. Tester : `npm test`. Après chaque modification : `npm run build`, qui régénère `sw.js`. Mise en ligne : servir ce dossier tel quel en HTTPS.

## Noms anglais et circuits

- `js/en.js` donne le nom anglais de chaque exercice (`identifiant|nom affiché / autres appellations`). Tout nouvel exercice de `js/exos.js` doit y avoir sa ligne, un test le vérifie.
- Une séance avec un champ `circ` (`m`, `rounds`, `on`, `off`, `pause`) se lance comme un circuit chronométré. Le calcul des étapes est dans `circSteps` (`js/logic.js`).
- Une séance classique peut avoir un `fin` (`circ` et `items`) : un circuit lancé après les séries. Dans un bilan, ses exercices portent `c: 1`.
- `r` sur une série est la marge notée (0 à 3, 3 voulant dire 3 ou plus). `suggest` et `suggestNow` en tirent la charge conseillée, `goalState` suit les objectifs.
