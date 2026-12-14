# Roadmap v2

*Mise à jour le 14/12/2026. La v1 est le plan d'action sur 6 mois (`slides/plan-action-6mois.pdf`).*

## Jalons atteints

| Jalon | Contenu | Trace |
|---|---|---|
| ✅ **v0.2-cadrage** | Mesures du site réel, ACV simplifiée, cadrage v2, référentiel, KPI et budget, backlog v2 | Tag `v0.2-cadrage` |
| ✅ Optimisation 1 | US1 : SSE à la place du polling, −89 % de données par minute | PR #1 |
| ✅ Optimisation 2 | US2 : pagination serveur, −90 % sur la réponse « dossiers » | PR #2 |
| ✅ Optimisation 3 | US3 : cache HTTP et ETag, −91 % à la 2e visite | PR #3 |
| ✅ Optimisation 4 (bonus) | US4 : logs sobres, −100 % de lignes en fonctionnement normal | PR #4 |
| ✅ Industrialisation | CI éco-conception : budget API et Lighthouse CI à chaque PR | PR #5 |
| ✅ **v1.0-impact** | Mesure finale : −20,7 % de GES sur l'UF du miroir, budget atteint | Tag `v1.0-impact`, `mesures-miroir.md` |

## Re-priorisation par rapport à la v1

| Élément de la v1 | Décision v2 | Raison |
|---|---|---|
| Mois 3 : « Supprimer le fichier au téléchargement » | **Retiré** | Déjà en place sur iLovePDF (suppression sous 2 h + bouton) |
| Mois 4 : « Refuser les fichiers trop lourds dès l'en-tête » (miroir) | **Retiré** | Le miroir n'a pas d'envoi de fichier. Et iLovePDF limite déjà à 200 Mo |
| Mois 4 : « Limiter CPU et RAM » (miroir) | **Remplacé** par US3 (cache, lecture en mémoire) et US4 (logs) | Gain mesurable sur le miroir |
| Mois 1 : « Minifier les assets » (site réel) | **Retiré** | Le JS d'iLovePDF est déjà minifié |
| Mois 3 : publicité (site réel) | **Monté en priorité** | Mesuré : 56 % du poids du parcours |
| Éco-guidage (site réel) | **Recentré** sur l'information **avant l'envoi** | Le gain varie de −21 % à −95 % selon le fichier, et le gain en Mo est déjà affiché après |
| Lighthouse CI (mois 6) | **Avancé et réalisé** | Garantit les gains dès maintenant |

## Suite : prochains jalons

| Horizon | Action | Périmètre | KPI |
|---|---|---|---|
| Court terme | Fusionner les PR #1 à #5 dans `dev`, puis dans `main` | Miroir | CI verte |
| Court terme | Compression gzip/brotli des réponses API | Miroir | Poids des réponses −70 % visé |
| Court terme | Ne charger la page de dossiers que sur l'écran « File active » | Miroir | 1 requête de moins par écran |
| 3 mois | Atelier produit et marketing : publicité différée (US6) | Site réel | Publicité ≤ 25 % du poids |
| 3 mois | Polyfills conditionnels, JS inutilisé, cache 1 an (US7) | Site réel | LCP mobile ≤ 2,5 s |
| 6 mois | Maquette de l'éco-guidage avant envoi (US5), test utilisateur | Site réel | Information visible avant envoi |
| 6 mois | Nouvelle mesure GreenIT du parcours iLovePDF | Site réel | GES ≤ 6,35 g par compression |
| 12 mois | Étude d'hébergement bas carbone (BP8) | Site réel | Origine de l'électricité documentée |
