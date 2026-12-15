# KPI et budget environnemental

**Unité fonctionnelle :** permettre à 1 utilisateur d'envoyer un PDF, de lancer la compression et de télécharger le document allégé, sur desktop ou mobile.

**Flux de référence :** ≈ 56 400 parcours de compression par heure. Calcul : 270,8 M visites par mois (Similarweb, novembre 2026) × 15 % de compressions (hypothèse) ÷ 720 h. Détail dans `mesures-ilovepdf.md`.

## Budget environnemental

> **Objectif : −20 % de GES et d'eau par unité fonctionnelle**, mesuré avec GreenIT-Analysis sur le parcours complet.

- **Site réel :** 7,94 → **≤ 6,35 gCO2e** et 11,90 → **≤ 9,52 cl** par parcours. À l'échelle annuelle, cela représente ≈ 780 tCO2e évitées.
  - Charger la publicité après l'action principale rapproche le parcours des mesures avec bloqueur, soit **≈ −12 %** (7,94 → 6,97 g).
  - Les **≈ −8 %** restants doivent venir de la réduction du DOM, du JavaScript et des pages annexes : suggestions et boutons de partage sur la page de téléchargement, éléments de la page d'accueil.
- **Repo miroir heavy-ops :** −20 % de GES et d'eau sur les écrans mesurés. C'est **là que le gain est démontré**, par des mesures avant et après chaque action.

Le site réel n'est pas modifiable. Ses objectifs sont donc des **cibles recommandées**, justifiées par les mesures. Le repo miroir sert de preuve.

## KPI : site réel (iLovePDF)

Toutes les valeurs de référence ont été mesurées le 14/12/2026.

| KPI | Outil | Actuel | Objectif | Écart |
|---|---|---|---|---|
| GES par parcours | GreenIT | 7,94 gCO2e | ≤ 6,35 gCO2e | −20 % |
| Eau par parcours | GreenIT | 11,90 cl | ≤ 9,52 cl | −20 % |
| EcoIndex moyen du parcours | GreenIT | 50,8 (D) | ≥ 60 (C) | +9 pts |
| Poids du parcours | GreenIT | 4,43 Mo | ≤ 2,5 Mo | −44 % |
| Requêtes du parcours | GreenIT | 208 | ≤ 130 | −38 % |
| Part de la publicité et des traceurs dans le poids | GreenIT avec et sans bloqueur | 56 % | ≤ 25 % | — |
| LCP mobile, page « Compresser PDF » | Lighthouse | 6,0 s | ≤ 2,5 s | −58 % |
| JavaScript inutilisé, page « Compresser PDF » | Lighthouse | 324 Kio | ≤ 100 Kio | −69 % |
| Scripts qui bloquent le rendu | Lighthouse | 4 (CSS + 3 polyfills) | 1 (CSS) | −3 |
| Durée de cache des fichiers versionnés | Lighthouse | 4 jours | 1 an | — |
| Information sur l'impact des niveaux de compression | Observation | Aucune | Gain en Mo et gCO2e affiché | — |

## KPI : repo miroir heavy-ops

Baseline GreenIT du 02/11/2026, reprise de `analyse-ecoindex.xlsx`. Elle sera **re-mesurée à l'étape 5** avec Lighthouse, `npm run analyze` et l'API Green Score.

| KPI | Outil | Actuel | Objectif | Écart |
|---|---|---|---|---|
| GES moyen par écran | GreenIT | 1,85 gCO2e | ≤ 1,48 gCO2e | −20 % |
| Eau moyenne par écran | GreenIT | 2,78 cl | ≤ 2,22 cl | −20 % |
| EcoIndex moyen | GreenIT | 57,4 (C) | ≥ 70 (B) | +13 pts |
| Requêtes, tableau de bord | GreenIT | 69 | ≤ 25 | −64 % |
| Poids, tableau de bord | GreenIT | 2 675 Ko | ≤ 1 000 Ko | −63 % |
| Requêtes, table de données | GreenIT | 85 | ≤ 25 | −71 % |
| Poids, table de données | GreenIT | 3 304 Ko | ≤ 800 Ko | −76 % |
| Appels API en arrière-plan (polling) | Onglet Réseau | 48 par minute (4 API toutes les 5 s) | 0 | −100 % |
| Poids de la réponse `/api/records` | curl | tout le dataset (à mesurer) | 10 éléments par page | ≥ −80 % |
| Ressources en cache ou 304 à la 2e visite | Onglet Réseau, Lighthouse | 0 % (no-store partout) | ≥ 80 % | — |
| Lignes de log par minute (bonus) | Console du backend | à mesurer | −90 % | — |

## Liens avec le plan d'action

| Mois | Actions | KPI visés |
|---|---|---|
| 1 | Polyfills conditionnels, JavaScript inutilisé, cache long | LCP, JavaScript inutilisé, scripts bloquants, poids |
| 2 | Éco-guidage et badge d'impact | Information sur l'impact |
| 3 | Publicité différée (site réel), SSE à la place du polling (repo miroir) | Part de la publicité, requêtes, appels API |
| 4 | Garde-fous d'upload | Poids transféré, CPU serveur |
| 5 | Pagination | Éléments par appel, poids de la table de données |
| 6 | Nouvelle mesure et Lighthouse CI | Tous |

## Résultats sur le repo miroir (14/12/2026)

La baseline du 02/11 avait été prise en mode développement. Elle a été refaite sur le build de production, avec une UF précise : **1 minute sur le tableau de bord**. Le détail est dans `mesures-miroir.md`.

| KPI | Avant (prod) | Après | Écart | Objectif |
|---|---|---|---|---|
| GES par UF | 1,74 gCO2e | 1,38 gCO2e | **−20,7 %** | −20 % ✅ |
| Eau par UF | 2,61 cl | 2,08 cl | **−20,3 %** | −20 % ✅ |
| EcoIndex | 62,9 (C) | 80,8 (A) | +17,9 pts | ≥ 70 ✅ |
| Requêtes par UF | 55 | 9 | −84 % | ≤ 25 ✅ |
| Données par UF | 1 999 Ko | 85 Ko | −96 % | ≤ 1 000 Ko ✅ |
| Appels API en arrière-plan | 52 par min | 0 | −100 % | 0 ✅ |
| Réponse « dossiers » | 142,1 Ko | 13,5 Ko | −90 % | ≥ −80 % ✅ |
| Revalidation à la 2e visite | 0 / 8 | 8 / 8 | — | ≥ 80 % ✅ |
| Lignes de log (2 chargements) | 12 | 0 | −100 % | −90 % ✅ |

**Budget de −20 % atteint sur le repo miroir.** Pour le site réel, les objectifs restent des cibles recommandées.
