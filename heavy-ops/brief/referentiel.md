# Référentiel projet : bonnes pratiques retenues

*Version 1, 14/12/2026.*

## Comment ce référentiel a été construit

1. **Sources :** référentiels reconnus.
   - **RGESN** : Référentiel général d'écoconception de services numériques (Arcom, CNIL, ADEME, Dinum).
   - **RWEB** : les 115 bonnes pratiques d'écoconception web de GreenIT.
   - **GR491** : guide de référence de conception responsable de l'INR.
2. **Sélection :** on garde les pratiques qui répondent à un **point chaud mesuré** (voir `acv-simplifiee.md`, section 7). On écarte celles qui sont **déjà appliquées** par iLovePDF.
3. **Adaptation :** chaque pratique est reformulée pour notre contexte. Elle précise :
   - le **périmètre** : site réel ou miroir ;
   - la **condition de réussite** : le seuil à atteindre ;
   - le **moyen de test simple** : comment vérifier, avec quel outil ;
   - la **stratégie de conformité** : quand et comment on vérifie dans la durée.

> ⚠️ Les numéros de critères (RGESN x.x, RWEB 00xx) sont repris des documents de travail. **Ils sont à contrôler sur la version en ligne de chaque référentiel avant le rendu.** Les intitulés font foi.

## Stratégie de conformité générale

| Moment | Vérification | Outil |
|---|---|---|
| À chaque PR (miroir) | Pas de régression de performance | **Lighthouse CI** dans GitHub Actions, avec seuils bloquants |
| À chaque PR (miroir) | Le test de la pratique concernée passe | Test manuel documenté dans la PR (onglet Réseau, `curl`) |
| À chaque jalon (tag Git) | EcoIndex du parcours | GreenIT-Analysis, même protocole que la baseline |
| Tous les trimestres (site réel) | Suivi du budget environnemental | GreenIT + Lighthouse sur le parcours de compression |

## Les bonnes pratiques retenues

### BP1 : Ne pas interroger le serveur en boucle

- **Source :** RWEB, « Limiter le nombre de requêtes HTTP ». GR491, rafraîchissements automatiques.
- **Point chaud :** le miroir recharge 4 API toutes les 5 s, même quand rien ne change et même quand l'onglet est caché.
- **Périmètre :** miroir `heavy-ops`, frontend (`OpsApp.tsx`) et backend.
- **Adaptation :** ne rafraîchir que si l'onglet est visible. Le serveur prévient le navigateur quand une donnée change (SSE), au lieu que le navigateur demande sans arrêt.
- **Condition de réussite :** 0 requête API en arrière-plan sur 60 s sans changement de données.
- **Test simple :** onglet Réseau du navigateur, page ouverte 60 s sans action, on compte les requêtes `/api/*`.
- **Conformité :** test décrit dans la PR, avec une capture avant et après.

### BP2 : Paginer les listes côté serveur

- **Source :** RWEB, « Paginer les résultats / ne charger que les données affichées ». RGESN, limiter les données transférées.
- **Point chaud :** `/api/records` renvoie tout le dataset alors que l'écran n'affiche que 18 lignes.
- **Périmètre :** miroir, backend (`index.ts`) et frontend.
- **Adaptation :** l'API renvoie 10 éléments par page. Les statistiques (compteurs par statut et par équipe) sont calculées **côté serveur** et envoyées à part.
- **Condition de réussite :** poids de la réponse `/api/records` réduit d'au moins 80 %.
- **Test simple :** `curl -s "http://localhost:4100/api/records?page=1" | wc -c`, avant et après.
- **Conformité :** test dans la PR et mesure GreenIT de l'écran « Table de données ».

### BP3 : Mettre en cache ce qui ne change pas

- **Source :** RWEB, « Mettre en cache les données et les ressources statiques ». C'est aussi un constat Lighthouse sur iLovePDF (cache de 4 jours seulement).
- **Point chaud :**
  - Le miroir envoie `Cache-Control: no-store` sur toutes les réponses et `maxAge: 0` sur les fichiers statiques.
  - Il relit les fichiers JSON sur le disque à chaque requête.
- **Périmètre :** miroir, backend.
- **Adaptation :** cache long pour les fichiers statiques. Validation par ETag pour les API, pour que le serveur réponde « 304, rien n'a changé » sans renvoyer les données. Données lues une seule fois en mémoire.
- **Condition de réussite :** lors d'une deuxième visite, au moins 80 % des ressources sont servies depuis le cache ou en 304.
- **Test simple :** onglet Réseau, recharger la page et compter les réponses « (cache) » et 304. Audit Lighthouse « Utiliser une stratégie de cache efficace ».
- **Conformité :** Lighthouse CI.

### BP4 : Des journaux (logs) sobres

- **Source :** RGESN, critère sur la limitation des données collectées et conservées. RWEB, « Limiter les logs ».
- **Point chaud :** le backend écrit une ligne de log pour **chaque** requête. Avec le polling, cela fait 48 lignes par minute et par utilisateur.
- **Périmètre :** miroir, backend.
- **Adaptation :** ne journaliser que les erreurs et les requêtes lentes. Niveau de log réglable par variable d'environnement.
- **Condition de réussite :** −90 % de lignes de log en fonctionnement normal.
- **Test simple :** compter les lignes de la console du backend sur 60 s.
- **Conformité :** test dans la PR. *Pratique bonus, implémentée si le temps le permet.*

### BP5 : Informer l'utilisateur avant l'envoi

- **Source :** RGESN, « Le service informe-t-il l'utilisateur de l'impact environnemental d'une fonctionnalité ? » et « informe-t-il avant le transfert des poids et formats attendus ? ».
- **Point chaud :** le gain varie de −21 % à −95 % selon le fichier. Rien n'est indiqué avant l'envoi. Le CO2 n'est jamais affiché.
- **Périmètre :** **site réel** (recommandation), maquette possible sur le miroir.
- **Adaptation :**
  - Avant l'envoi, afficher le gain typique par niveau.
  - Prévenir quand le fichier est déjà léger, par exemple sous 500 Ko et déjà optimisé.
  - Après la compression, traduire les Mo gagnés en gCO2e.
- **Condition de réussite :** information visible avant le bouton « Compresser », avec le CO2 sur la page de résultat.
- **Test simple :** revue d'interface sur le parcours ; test utilisateur à 5 personnes : « Savez-vous combien vous allez gagner ? ».
- **Conformité :** à intégrer à la définition de « terminé » des nouvelles fonctionnalités.

### BP6 : Charger la publicité et les traceurs après l'essentiel

- **Source :** RWEB, « Limiter les outils d'analytics et les données collectées ». RGESN, services tiers.
- **Point chaud :** 56 % du poids du parcours, note C → D. Google Tag Manager est chargé avant le consentement.
- **Périmètre :** **site réel** (recommandation).
- **Adaptation :** pas de suppression, car la publicité finance le service gratuit.
  - Chargement différé, après l'action principale.
  - Un seul outil d'audience.
  - Rien avant le consentement.
- **Condition de réussite :** publicité et traceurs ≤ 25 % du poids du parcours.
- **Test simple :** GreenIT-Analysis avec et sans bloqueur de publicité, puis calcul de l'écart.
- **Conformité :** mesure trimestrielle.

### BP7 : Ne charger que le code utile

- **Source :** RWEB, « Supprimer le code inutilisé », « Charger les scripts de façon asynchrone ». RGESN, compatibilité avec les anciens terminaux.
- **Point chaud :**
  - 324 Kio de JavaScript inutilisé.
  - 3 polyfills qui bloquent l'affichage.
  - pdf.js chargé pour une miniature.
  - Contenu principal affiché en 6 s sur mobile.
- **Périmètre :** **site réel** (recommandation), et bundle du miroir.
- **Adaptation :**
  - Polyfills chargés **seulement** pour les vieux navigateurs, pour garder la compatibilité.
  - Code découpé par page.
  - pdf.js remplacé par une icône, ou chargé à la demande.
- **Condition de réussite :** LCP mobile ≤ 2,5 s et JS inutilisé ≤ 100 Kio.
- **Test simple :** Lighthouse, page « Compresser PDF », mode mobile.
- **Conformité :** Lighthouse CI.

### BP8 : Choisir un hébergement à faible impact

- **Source :** RWEB, « Choisir un hébergeur éco-responsable ». RGESN, hébergement.
- **Point chaud :** l'origine de l'électricité des serveurs est inconnue. Le calcul de compression est sans doute le premier poste côté serveur.
- **Périmètre :** **site réel** (étude).
- **Condition de réussite :** électricité d'origine renouvelable ou bas carbone, documentée par l'hébergeur.
- **Test simple :** lecture des engagements publiés par l'hébergeur (PUE, origine de l'énergie).
- **Conformité :** revue annuelle.

## Pratiques écartées

| Pratique | Raison |
|---|---|
| Limiter la taille et le nombre de fichiers | **Déjà en place** : 2 fichiers, 200 Mo |
| Supprimer les fichiers après traitement | **Déjà en place** : sous 2 h, avec bouton |
| Minifier CSS et JS | **Déjà en place** pour le JS (Lighthouse) |
| Utiliser des polices système | Les polices sont hébergées sur le site (≈ 120 Ko) : gain faible par rapport à la publicité |
| Mode sombre | Gain marginal sur l'écran, sans rapport avec les points chauds mesurés |
