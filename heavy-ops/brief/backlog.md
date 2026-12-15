# Backlog v2

*Mis à jour le 14/12/2026 d'après les mesures réelles. Les US sont triées par priorité. Résultats détaillés : `mesures-miroir.md`. Une CI (PR #5) protège les US1 à US3 contre les régressions.*

**Statuts :**
- ⬜ À faire
- 🔄 En cours
- ✅ Fait
- 📋 Recommandation : site réel, non implémentable

**Priorité** = impact × faisabilité, chacun noté de 1 à 3 (voir `acv-simplifiee.md`).

| # | User story | Périmètre | BP | KPI | Priorité | Statut |
|---|---|---|---|---|---|---|
| US1 | Arrêter le polling en arrière-plan | Repo miroir | BP1 | Requêtes API par minute au repos : 52 → 0 | 9 | ✅ PR #1 |
| US2 | Paginer la liste des dossiers | Repo miroir | BP2 | Réponse « dossiers » : 142 → 13,5 Ko | 9 | ✅ PR #2 |
| US3 | Mettre en cache les ressources et les API | Repo miroir | BP3 | Revalidées à la 2e visite : 0/8 → 8/8 | 6 | ✅ PR #3 |
| US4 | Des logs serveur sobres | Repo miroir | BP4 | Lignes de log : 12 → 0 pour 2 chargements | 6 | ✅ PR #4 |
| US5 | Informer avant l'envoi et afficher le CO2 évité | Site réel (maquette possible sur le repo miroir) | BP5 | Information visible avant envoi | 6 | 📋 |
| US6 | Charger la publicité après l'essentiel | Site réel | BP6 | Part de la publicité dans le poids | 6 | 📋 |
| US7 | Ne charger que le code utile | Site réel | BP7 | LCP mobile, JS inutilisé | 6 | 📋 |

---

## US1 : Arrêter le polling en arrière-plan

- **En tant que** utilisateur du tableau de bord, **je veux** que la page ne recharge pas toutes les données toutes les 5 secondes **afin de** ne pas consommer réseau, batterie et serveur pour rien.
- **Constat :** `OpsApp.tsx` appelle 4 API (`dashboard`, `records`, `settings`, `analytics`) toutes les 5 s, soit **48 requêtes par minute**, même onglet caché.
- **Bonne pratique :** BP1, ne pas interroger le serveur en boucle (RWEB0021, RWEB0047, RWEB0046).
- **KPI :** requêtes `/api/*` sur 60 s au repos : 48 → **0**.
- **Critères d'acceptation :**
  - Aucun appel quand l'onglet est caché.
  - Les données se mettent à jour seulement quand le serveur signale un changement (SSE) ou quand l'utilisateur le demande.
  - Les réglages (`settings`) ne sont chargés qu'une fois.
- **Test :** onglet Réseau, 60 s sans action, capture avant et après.
- **Livraison :** branche `perf/stop-polling`, PR 1 vers `dev`.

## US2 : Paginer la liste des dossiers

- **En tant que** utilisateur, **je veux** ne recevoir que les dossiers affichés **afin de** charger la page plus vite, avec moins de données.
- **Constat :** `/api/records` renvoie tout le fichier `records.json`. L'écran n'affiche que 18 lignes. Les compteurs sont calculés dans le navigateur à partir de toute la liste.
- **Bonne pratique :** BP2, paginer côté serveur (RWEB0013, RWEB0017).
- **KPI :** poids de la réponse `/api/records` : **−80 % minimum**.
- **Critères d'acceptation :**
  - `GET /api/records?page=1&limit=10` renvoie 10 éléments et le nombre total.
  - Un endpoint de synthèse renvoie les compteurs calculés côté serveur.
  - L'écran garde les mêmes informations.
- **Test :** `curl -s "http://localhost:4100/api/records?page=1" | wc -c`, avant et après. Mesure GreenIT de l'écran.
- **Livraison :** branche `perf/pagination`, PR 2 vers `dev`.

## US3 : Mettre en cache les ressources et les API

- **En tant que** utilisateur qui revient sur l'outil, **je veux** ne pas retélécharger ce qui n'a pas changé **afin de** gagner du temps et des données.
- **Constat :** le backend force `Cache-Control: no-store` partout et `maxAge: 0` sur les fichiers statiques. Il relit les JSON sur le disque à chaque requête. iLovePDF a un problème du même ordre : un cache de 4 jours seulement.
- **Bonne pratique :** BP3, mettre en cache (RWEB0074, RWEB0075, RWEB0072, RWEB0073).
- **KPI :** part des ressources servies depuis le cache ou en 304 à la 2e visite : **≥ 80 %**.
- **Critères d'acceptation :**
  - Fichiers statiques : cache long (1 an si le nom est versionné).
  - API : validation par ETag, avec une réponse 304 si rien n'a changé.
  - JSON lus une seule fois en mémoire.
- **Test :** onglet Réseau, recharger la page. Audit Lighthouse du cache.
- **Livraison :** branche `perf/http-cache`, PR 3 vers `dev`.

## US4 : Des logs serveur sobres *(bonus)*

- **En tant que** responsable de l'exploitation, **je veux** ne journaliser que l'utile **afin de** réduire le stockage et le traitement des logs.
- **Constat :** une ligne de log pour chaque requête.
- **Bonne pratique :** BP4, limiter les logs (RWEB0087, RWEB0023).
- **KPI :** lignes de log par minute en fonctionnement normal : **−90 %**.
- **Critères d'acceptation :**
  - Seules les erreurs et les requêtes lentes (> 500 ms) sont journalisées.
  - Le niveau est réglable par la variable `LOG_LEVEL`.
- **Test :** compter les lignes de la console sur 60 s.
- **Livraison :** branche `perf/sober-logs`, PR 4 vers `dev`.

## US5 : Informer avant l'envoi et afficher le CO2 évité 📋

- **En tant que** utilisateur d'iLovePDF, **je veux** savoir avant d'envoyer mon fichier combien je peux gagner **afin de** ne pas lancer une compression inutile, et de choisir le bon niveau.
- **Constat :**
  - Le gain mesuré va de −21 % (notice déjà optimisée) à −95 % (PDF avec photo). Rien n'est indiqué avant l'envoi.
  - Le gain en Mo est affiché après la compression (**déjà en place**), mais pas le CO2.
- **Bonne pratique :** BP5, informer l'utilisateur de l'impact (RGESN 4.11 ; fiches RWEB liées : RWEB0005, RWEB0108).
- **KPI :** information visible avant l'envoi (oui ou non). Part des compressions lancées pour un gain inférieur à 5 %.
- **Critères d'acceptation :**
  - Le gain typique est affiché sous chaque niveau.
  - Une alerte « fichier déjà léger » apparaît.
  - Les gCO2e évités sont affichés sur la page de résultat.
- **Test :** revue de l'interface, test utilisateur à 5 personnes.

## US6 : Charger la publicité après l'essentiel 📋

- **En tant que** utilisateur d'iLovePDF, **je veux** que l'outil s'affiche avant la publicité **afin de** compresser mon fichier sans attendre ni télécharger 2,5 Mo de publicité.
- **Constat :** la publicité et les traceurs représentent 56 % du poids du parcours. Avec eux, la note passe de C à D. Google Tag Manager est chargé avant le consentement.
- **Bonne pratique :** BP6, limiter les services tiers (RWEB0111, RWEB0046).
- **KPI :** part de la publicité et des traceurs dans le poids : 56 % → **≤ 25 %**.
- **Critères d'acceptation :**
  - Publicité chargée après l'action principale.
  - Aucun traceur avant le consentement.
  - Un seul outil d'audience.
- **Test :** GreenIT avec et sans bloqueur.

## US7 : Ne charger que le code utile 📋

- **En tant que** utilisateur sur un vieux smartphone, **je veux** que la page s'affiche vite **afin de** pouvoir utiliser le service sans changer d'appareil.
- **Constat :**
  - 324 Kio de JS inutilisé.
  - 3 polyfills qui bloquent l'affichage.
  - pdf.js (230 Ko) chargé pour une miniature.
  - Contenu principal affiché en 6 s sur mobile.
- **Bonne pratique :** BP7, ne charger que le code utile (RWEB0015, RWEB0046, RWEB0053, RWEB0058).
- **KPI :** LCP mobile 6 s → **≤ 2,5 s**. JS inutilisé 324 → **≤ 100 Kio**.
- **Critères d'acceptation :**
  - Polyfills chargés seulement pour les vieux navigateurs.
  - Code découpé par page.
  - Pas de pdf.js pour la miniature.
- **Test :** Lighthouse mobile.

---

## US retirées de la v1

| US v1 | Raison du retrait |
|---|---|
| Purge des fichiers à 60 min et bouton de suppression | **Déjà en place** sur iLovePDF : suppression sous 2 h et bouton « Supprimer maintenant » |
| Quotas : 50 Mo et 5 compressions par jour | **Déjà en place** : 2 fichiers et 200 Mo en gratuit, premium au-delà |
| Bilan d'impact après compression | **Partiellement en place** (gain en Mo). Le CO2 est intégré à l'US5 |
| Modernisation jQuery / Tippy | Remplacée par l'US7, basée sur les mesures Lighthouse |
