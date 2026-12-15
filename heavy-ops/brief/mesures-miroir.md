# Mesures du repo miroir heavy-ops : protocole et résultats avant / après

*Mesures du 14/12/2026.*

## 1. Protocole

| Élément | Choix | Pourquoi |
|---|---|---|
| **Unité fonctionnelle du repo miroir** | Superviser l'activité pendant **1 minute** sur le tableau de bord, puis consulter la file active | Un tableau de bord reste ouvert longtemps : ce qui compte est ce qu'il consomme **pendant** la consultation, pas seulement au chargement |
| **Environnement** | Build de production (`npm run build --workspace frontend` + `vite preview`), backend `tsx`, Chrome desktop, machine locale | Le mode dev de Vite charge des dizaines de modules non minifiés et fausse les mesures |
| **Mesure** | API `performance` du navigateur (requêtes, octets transférés, DOM) | Même données que GreenIT-Analysis |
| **Score** | Formule officielle EcoIndex (quantiles GreenIT), GES et eau associés | Comparable aux mesures GreenIT du site réel |
| **Cache** | Rechargement forcé sans cache (Ctrl+Maj+R) avant chaque session | Comparer les 1res visites entre elles |
| **Compléments** | `curl` (taille des réponses API), console du backend (lignes de log), Lighthouse CI | Indicateurs propres à chaque bonne pratique |
| **Déclencheurs CI** | GitHub Actions `eco-ci.yml` sur chaque PR touchant `heavy-ops/` : budget API (`npm run eco-budget`) et Lighthouse CI | Empêcher les régressions |

**Prérequis corrigé :** le build de production était cassé, car le bundle Vite était servi sous `/assets`, chemin redirigé vers le backend. Il est désormais servi sous `/static` (commit `chore(frontend)`), sans effet sur les mesures.

**Note sur la baseline GreenIT du 02/11** (`analyse-ecoindex.xlsx`) : 69 requêtes, 2 675 Ko, note C. Elle a été prise en **mode développement** (`npm run dev`), qui charge chaque module séparément. Pour une comparaison juste, la baseline est refaite ici sur le build de production.

## 2. Résultats par optimisation

| PR | Optimisation | Indicateur | Avant | Après | Écart |
|---|---|---|---|---|---|
| #1 | **US1** : SSE à la place du polling | Requêtes sur 1 min | 55 | 7 | **−87 %** |
| | | Données sur 1 min | 1 999 Ko | 214 Ko | **−89 %** |
| #2 | **US2** : pagination serveur | Réponse « dossiers » | 142,1 Ko | 13,5 Ko (page 8,1 + synthèse 5,4) | **−90 %** |
| | | Données API par chargement | 153,7 Ko | 25,1 Ko | **−84 %** |
| #3 | **US3** : cache HTTP + ETag | Réponses revalidées à la 2e visite | 0 / 8 | 8 / 8 | — |
| | | Données à la 2e visite | ≈ 27 Ko | 2,3 Ko | **−91 %** |
| #4 | **US4** : logs sobres | Lignes de log pour 2 chargements | 12 | 0 | **−100 %** |
| #5 | **CI** : budget et Lighthouse | Contrôles automatiques à chaque PR | 0 | 6 contrôles budget + Lighthouse | — |

## 3. Résultat global : unité fonctionnelle du repo miroir (1 min sur le tableau de bord)

| Indicateur | Avant | Après | Écart | Objectif (`kpi-budget.md`) |
|---|---|---|---|---|
| Requêtes | 55 | 9 | **−84 %** | ≤ 25 ✅ |
| Données transférées | 1 999 Ko | 85 Ko | **−96 %** | ≤ 1 000 Ko ✅ |
| EcoIndex | 62,9 (C) | 80,8 (A) | **+17,9 pts** | ≥ 70 (B) ✅ |
| **GES** | 1,74 gCO2e | 1,38 gCO2e | **−20,7 %** | −20 % ✅ |
| **Eau** | 2,61 cl | 2,08 cl | **−20,3 %** | −20 % ✅ |
| Appels API en arrière-plan | 52 par min | 0 | **−100 %** | 0 ✅ |

**Le budget environnemental de −20 % est atteint sur le repo miroir.**

### Lighthouse CI (build de prod, desktop, run GitHub Actions du 14/12/2026)

| Performance | Accessibilité | Bonnes pratiques | SEO | LCP | TBT | Poids total |
|---|---|---|---|---|---|---|
| 100 | 100 | 96 | 82 | 0,3 s | 0 ms | 60 Kio |

Rapport complet : `annexes/lighthouse-ci-miroir.html`. Lighthouse mesure l'écran de connexion (voir limites).

## 4. Lecture des résultats

**Par équipement (où le gain se produit) :**
- **Réseau :** c'est là que le gain est le plus fort, avec −96 % de données sur une minute. Le polling transférait 156 Ko toutes les 5 s. Sur une journée de 8 h, cela fait **≈ 900 Mo par poste**, contre moins de 100 Ko aujourd'hui.
- **Serveur :**
  - 52 requêtes par minute et par utilisateur évitées ;
  - fichiers JSON lus une seule fois au lieu de 4 fois toutes les 5 s ;
  - plus aucune ligne de log en fonctionnement normal.

  La charge serveur ne dépend plus du temps passé sur la page, seulement des changements de données.
- **Appareil :** le navigateur ne décode plus 156 Ko de JSON toutes les 5 s, et n'agrège plus 180 dossiers à chaque fois. Le DOM de la file active passe de 274 à 198 éléments.

**Par phase :**
- **Usage :** gain direct sur l'énergie consommée par le réseau, les serveurs et l'appareil.
- **Fabrication :** moins de charge serveur par utilisateur, donc moins de serveurs à dimensionner pour les heures de pointe.
- **Fin de vie :** moins de logs à stocker puis à effacer.

**Pourquoi l'EcoIndex ne gagne « que » 18 points alors que les données baissent de 96 % :** l'EcoIndex donne le plus de poids au DOM (coefficient 3), qui ne change presque pas. Il mesure aussi un instant donné. Sur une session plus longue, l'écart grandit : en 5 minutes, l'ancienne version transfère environ 9,5 Mo, la nouvelle toujours 85 Ko.

## 5. Limites

- Une seule mesure par scénario, sur une seule machine. Les résultats sont des ordres de grandeur fiables, pas des moyennes statistiques.
- Le score EcoIndex est calculé avec la formule officielle à partir de l'API `performance`, et non avec l'extension GreenIT. Les valeurs peuvent différer de quelques points.
- Lighthouse CI mesure l'écran de connexion : l'application demande une session stockée dans le navigateur. Le budget API couvre les écrans connectés.
- Le repo miroir n'a ni envoi de fichier ni compression : les gains portent sur des problèmes **du même type** que ceux d'un service à fort trafic comme iLovePDF, pas sur iLovePDF lui-même.
