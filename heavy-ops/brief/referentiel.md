# Référentiel projet : bonnes pratiques retenues

*Version 1, 14/12/2026.*

## Comment ce référentiel a été construit

1. **Sources :** référentiels reconnus.
   - **RGESN** : Référentiel général d'écoconception de services numériques (Arcom, CNIL, ADEME, Dinum).
   - **RWEB** : le référentiel de bonnes pratiques d'écoconception web de GreenIT (119 fiches, RWEB0001 à RWEB0119). Chaque fiche indique sa phase du cycle de vie, le tier impacté (utilisateur/terminal, réseau, datacenter) et sa correspondance RGESN.
   - **GR491** : guide de référence de conception responsable de l'INR.
2. **Sélection :** on garde les pratiques qui répondent à un **point chaud mesuré** (voir `acv-simplifiee.md`, section 7). On écarte celles qui sont **déjà appliquées** par iLovePDF.
3. **Adaptation :** chaque pratique est reformulée pour notre contexte. Elle précise :
   - le **périmètre** : site réel ou repo miroir ;
   - la **condition de réussite** : le seuil à atteindre ;
   - le **moyen de test simple** : comment vérifier, avec quel outil ;
   - la **stratégie de conformité** : quand et comment on vérifie dans la durée.

> Les numéros RWEB et leurs intitulés sont ceux de la liste officielle du RWEB. Les numéros RGESN indiqués sont les **correspondances données par chaque fiche RWEB**. Quand une fiche n'a pas de correspondance RGESN (NA), seule la fiche RWEB est citée.

## Stratégie de conformité générale

| Moment | Vérification | Outil |
|---|---|---|
| À chaque PR (repo miroir) | Pas de régression de performance | **Lighthouse CI** dans GitHub Actions, avec seuils bloquants |
| À chaque PR (repo miroir) | Le test de la pratique concernée passe | Test manuel documenté dans la PR (onglet Réseau, `curl`) |
| À chaque jalon (tag Git) | EcoIndex du parcours | GreenIT-Analysis, même protocole que la baseline |
| Tous les trimestres (site réel) | Suivi du budget environnemental | GreenIT + Lighthouse sur le parcours de compression |

## Les bonnes pratiques retenues

### BP1 : Ne pas interroger le serveur en boucle

- **Source :**
  - **RWEB0021** « Limiter le nombre d'appels aux API HTTP » (RGESN 6.2 et 7.1) ;
  - **RWEB0047** « Limiter le nombre de requêtes HTTP » (RGESN 6.1 et 4.9) ;
  - **RWEB0046** « Ne charger des données ou du code que lorsque c'est indispensable » : rien quand l'onglet est caché (RGESN 6.5) ;
  - GR491, rafraîchissements automatiques.
- **Point chaud :** le repo miroir recharge 4 API toutes les 5 s, même quand rien ne change et même quand l'onglet est caché.
- **Périmètre :** repo miroir `heavy-ops`, frontend (`OpsApp.tsx`) et backend.
- **Adaptation :** ne rafraîchir que si l'onglet est visible. Le serveur prévient le navigateur quand une donnée change (SSE), au lieu que le navigateur demande sans arrêt.
- **Condition de réussite :** 0 requête API en arrière-plan sur 60 s sans changement de données.
- **Test simple :** onglet Réseau du navigateur, page ouverte 60 s sans action, on compte les requêtes `/api/*`.
- **Conformité :** test décrit dans la PR, avec une capture avant et après.

### BP2 : Paginer les listes côté serveur

- **Source :**
  - **RWEB0013** « Préférer la pagination au défilement infini » (RGESN 4.2) ;
  - **RWEB0017** « Éviter le transfert de grandes quantités de données depuis le SGBD » (RGESN 3.1 et 8.10).
- **Point chaud :** `/api/records` renvoie tout le dataset alors que l'écran n'affiche que 18 lignes.
- **Périmètre :** repo miroir, backend (`index.ts`) et frontend.
- **Adaptation :** l'API renvoie 10 éléments par page. Les statistiques (compteurs par statut et par équipe) sont calculées **côté serveur** et envoyées à part.
- **Condition de réussite :** poids de la réponse `/api/records` réduit d'au moins 80 %.
- **Test simple :** `curl -s "http://localhost:4100/api/records?page=1" | wc -c`, avant et après.
- **Conformité :** test dans la PR et mesure GreenIT de l'écran « Table de données ».

### BP3 : Mettre en cache ce qui ne change pas

- **Source :**
  - **RWEB0074** « Utiliser un cache HTTP » ;
  - **RWEB0075** « Ajouter des entêtes Expires ou Cache-Control » (RGESN 6.2) ;
  - **RWEB0072** « Mettre en cache les réponses AJAX » : revalidation des API par ETag (RGESN 6.2) ;
  - **RWEB0073** « Mettre les caches entièrement en RAM » : JSON lus une seule fois en mémoire (RGESN 7.1).
  - C'est aussi un constat Lighthouse sur iLovePDF (cache de 4 jours seulement).
- **Point chaud :**
  - Le repo miroir envoie `Cache-Control: no-store` sur toutes les réponses et `maxAge: 0` sur les fichiers statiques.
  - Il relit les fichiers JSON sur le disque à chaque requête.
- **Périmètre :** repo miroir, backend.
- **Adaptation :** cache long pour les fichiers statiques. Validation par ETag pour les API, pour que le serveur réponde « 304, rien n'a changé » sans renvoyer les données. Données lues une seule fois en mémoire.
- **Condition de réussite :** lors d'une deuxième visite, au moins 80 % des ressources sont servies depuis le cache ou en 304.
- **Test simple :** onglet Réseau, recharger la page et compter les réponses « (cache) » et 304. Audit Lighthouse « Utiliser une stratégie de cache efficace ».
- **Conformité :** Lighthouse CI.

### BP4 : Des journaux (logs) sobres

- **Source :**
  - **RWEB0087** « Réduire au nécessaire les logs des serveurs » ;
  - **RWEB0023** « Réduire le volume de données stockées au strict nécessaire » (RGESN 5.8 et 7.2).
- **Point chaud :** le backend écrit une ligne de log pour **chaque** requête. Avec le polling, cela fait 48 lignes par minute et par utilisateur.
- **Périmètre :** repo miroir, backend.
- **Adaptation :** ne journaliser que les erreurs et les requêtes lentes. Niveau de log réglable par variable d'environnement.
- **Condition de réussite :** −90 % de lignes de log en fonctionnement normal.
- **Test simple :** compter les lignes de la console du backend sur 60 s.
- **Conformité :** test dans la PR. *Pratique bonus, implémentée si le temps le permet.*

### BP5 : Informer l'utilisateur avant l'envoi

- **Source :**
  - **RGESN 4.11** « Le service numérique informe-t-il l'utilisateur, avant le transfert, des poids et formats de fichier attendus ? » ;
  - le RWEB n'a pas de fiche dédiée à l'information de l'utilisateur. Fiches liées : **RWEB0005** « Optimiser le parcours utilisateur » (RGESN 4.3) et **RWEB0108** « Compresser les documents » (RGESN 5.2, 5.4, 5.6).
- **Point chaud :** le gain varie de −21 % à −95 % selon le fichier. Rien n'est indiqué avant l'envoi. Le CO2 n'est jamais affiché.
- **Périmètre :** **site réel** (recommandation), maquette possible sur le repo miroir.
- **Adaptation :**
  - Avant l'envoi, afficher le gain typique par niveau.
  - Prévenir quand le fichier est déjà léger, par exemple sous 500 Ko et déjà optimisé.
  - Après la compression, traduire les Mo gagnés en gCO2e.
- **Condition de réussite :** information visible avant le bouton « Compresser », avec le CO2 sur la page de résultat.
- **Test simple :** revue d'interface sur le parcours ; test utilisateur à 5 personnes : « Savez-vous combien vous allez gagner ? ».
- **Conformité :** à intégrer à la définition de « terminé » des nouvelles fonctionnalités.

### BP6 : Charger la publicité et les traceurs après l'essentiel

- **Source :**
  - **RWEB0111** « Limiter les outils d'analytics et les données collectées » (RGESN 1.6) ;
  - **RWEB0046** « Ne charger des données ou du code que lorsque c'est indispensable » : publicité après l'action principale (RGESN 6.5).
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

- **Source :**
  - **RWEB0015** « N'utilisez que les portions indispensables des bibliothèques JavaScript et frameworks CSS » (RGESN 6.5) ;
  - **RWEB0046** « Ne charger des données ou du code que lorsque c'est indispensable » : pdf.js à la demande (RGESN 6.5) ;
  - **RWEB0053** « Éviter les temps de blocage par des traitements JavaScript trop longs » : polyfills bloquants (RGESN 3.2 et 6.1) ;
  - **RWEB0058** « Assurer la compatibilité avec les anciens appareils et logiciels » (RGESN 2.2).
- **Point chaud :**
  - 324 Kio de JavaScript inutilisé.
  - 3 polyfills qui bloquent l'affichage.
  - pdf.js chargé pour une miniature.
  - Contenu principal affiché en 6 s sur mobile.
- **Périmètre :** **site réel** (recommandation), et bundle du repo miroir.
- **Adaptation :**
  - Polyfills chargés **seulement** pour les vieux navigateurs, pour garder la compatibilité.
  - Code découpé par page.
  - pdf.js remplacé par une icône, ou chargé à la demande.
- **Condition de réussite :** LCP mobile ≤ 2,5 s et JS inutilisé ≤ 100 Kio.
- **Test simple :** Lighthouse, page « Compresser PDF », mode mobile.
- **Conformité :** Lighthouse CI.

### BP8 : Choisir un hébergement à faible impact

- **Source :**
  - **RWEB0096** « Choisir un hébergeur éco-responsable » (RGESN 8.2, 8.3, 8.4) ;
  - **RWEB0095** « Privilégier un fournisseur d'électricité écoresponsable » (RGESN 8.5).
- **Point chaud :** l'origine de l'électricité des serveurs est inconnue. Le calcul de compression est sans doute le premier poste côté serveur.
- **Périmètre :** **site réel** (étude).
- **Condition de réussite :** électricité d'origine renouvelable ou bas carbone, documentée par l'hébergeur.
- **Test simple :** lecture des engagements publiés par l'hébergeur (PUE, origine de l'énergie).
- **Conformité :** revue annuelle.

## Pratiques écartées

| Pratique | Fiche RWEB | Raison |
|---|---|---|
| Limiter la taille et le nombre de fichiers | — (pas de fiche dédiée) | **Déjà en place** : 2 fichiers, 200 Mo |
| Supprimer les fichiers après traitement | RWEB0079 « Mettre en place une politique d'expiration et suppression des données » | **Déjà en place** : sous 2 h, avec bouton |
| Minifier CSS et JS | RWEB0077 « Minifier les fichiers CSS, JavaScript, HTML et SVG » | **Déjà en place** pour le JS (Lighthouse) |
| Utiliser un CDN | RWEB0070 « Utiliser un CDN » | **Déjà en place** : Cloudflare |
| Utiliser des polices système | RWEB0032 « Favoriser les polices standards » | Les polices sont hébergées sur le site (≈ 120 Ko) : gain faible par rapport à la publicité |
| Mode sombre | — (hors RWEB) | Gain marginal sur l'écran, sans rapport avec les points chauds mesurés |
