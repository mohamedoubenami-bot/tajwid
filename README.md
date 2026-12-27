# Tajwid essentiel

Web app d'apprentissage des règles essentielles du tajwid (lecture Hafs), en français.

- **Bases** : chaque notion expliquée depuis zéro
- **Cours** : six leçons, avec versets colorés et exemples à écouter
- **Exercice** : six questions corrigées

Toutes les lettres et tous les signes sont cliquables.

L'app s'installe sur téléphone et ordinateur, fonctionne hors connexion après la première visite et garde la progression dans le navigateur.

## Lancer en local

```
npm start    # puis http://localhost:8000
npm test     # vérifie sons, contenu et copie hors connexion
```

La page demande aux moteurs de recherche de ne pas l'afficher (balise `robots` dans `index.html`).

Aucune dépendance ni étape de construction. Les chemins sont relatifs : le dossier peut être servi tel quel par GitHub Pages.

## Organisation

- `js/contenu.js` : leçons, questions, notions, signes, lettres, grammaire
- `js/app.js` : affichage, écoute, bulles, exercice
- `js/suivi.js` : progression
- `sw.js` : hors connexion. Ajouter tout nouveau fichier à sa liste, et changer `VERSION` quand un son, une police ou une icône change.
- `audio/`, `polices/`, `icones/`

## Sources et réserves

- Récitation : cheikh Mahmoud Khalil Al-Husary, version d'enseignement, via everyayah.com. Aucune licence claire trouvée pour une rediffusion publique (vérifié le 26/12/2026). Aucun droit n'est accordé ici sur ces enregistrements.
- Minutage des mots : quran.com.
- Explications à faire relire par un enseignant de tajwid.
- Polices Amiri Quran, Noto Naskh Arabic et Figtree : licence OFL, textes dans `polices/`.
