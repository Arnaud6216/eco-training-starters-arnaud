# Éco-conception d'un service numérique : iLovePDF, outil « Compresser PDF »

Dossier projet : appliquer une démarche d'éco-conception pour réduire l'empreinte environnementale d'un service numérique.

Arnaud Guevaer · Décembre 2026 · Repo : github.com/Arnaud6216/eco-training-starters-arnaud (dossier `heavy-ops`)

## Sommaire

1. Résumé
2. Contexte et parties prenantes
3. ACV simplifiée
4. Cadrage et budget environnemental
5. Référentiel projet
6. Optimisations réalisées sur le repo miroir heavy-ops
7. Mesure et analyse
8. Conclusion et suite
9. Annexes

## 1. Résumé exécutif

iLovePDF est un outil web de traitement de PDF, avec environ 270,8 millions de visites par mois (source : Similarweb, novembre 2026). On étudie l'outil « Compresser PDF ». Je n'ai pas accès à son code. Le site réel est donc **mesuré de l'extérieur**, et les optimisations sont **implémentées et mesurées sur un repo miroir**, heavy-ops, un tableau de bord SaaS qui présente des défauts du même type.

**Unité fonctionnelle :** Permettre à 1 utilisateur d'envoyer un fichier PDF, de le compresser, puis de télécharger le PDF allégé, sur ordinateur ou sur mobile.

**Impacts majeurs mesurés sur le site réel :**

- Parcours de 4 pages : 4,4 Mo, 208 requêtes, **EcoIndex D (50,8)**, **7,94 gCO2e et 11,9 cl d'eau par compression**. Cela représente environ **3 900 tCO2e par an**, avec l'hypothèse que 15 % des visites servent à compresser un PDF.
- **La publicité et les traceurs représentent 56 % du poids du parcours.** Avec eux, la page de compression passe de la note C à D.
- **324 Kio de JavaScript inutilisé** sur la page de compression. 3 polyfills bloquent l'affichage : le contenu principal met 6 s à s'afficher sur mobile.
- **La taille du PDF change tout.** Pour un fichier de 15 Mo, le PDF représente 85 % des données. Pour un fichier de 668 Ko, ce sont les pages du site qui en représentent 85 %. Le gain de compression va de −21 % à −95 % selon le fichier, et **l'utilisateur ne peut pas le deviner avant d'essayer**.

**Décisions prises :**

- Ne pas présenter comme proposition ce qu'iLovePDF fait déjà : suppression des fichiers sous 2 h, limites d'usage, gain affiché après compression, code minifié.
- **Site réel :** 3 recommandations chiffrées :
  - charger la publicité après l'action principale, sans la supprimer, car elle finance le service gratuit ;
  - ne charger que le code utile ;
  - informer l'utilisateur avant l'envoi.
- **Repo miroir :** 4 optimisations implémentées, une PR chacune, plus une CI d'éco-conception qui bloque les régressions.

**Gains obtenus sur le repo miroir**, pour une UF « 1 minute sur le tableau de bord » :

- **GES −20,7 %** (1,74 → 1,38 gCO2e) et **eau −20,3 %** : **le budget de −20 % est atteint** ;
- données transférées **−96 %** (1 999 → 85 Ko) ;
- EcoIndex **C → A** (62,9 → 80,8) ;
- appels API en arrière-plan **52 par minute → 0**.

## 2. Contexte et parties prenantes

### 2.1 Le service et le rôle du repo miroir

iLovePDF propose une vingtaine d'outils PDF. Ses usagers sont des particuliers (documents administratifs) et des professionnels. L'hébergement déclaré est OVHcloud, avec Cloudflare en CDN.

N'ayant pas accès au code, j'ai séparé deux périmètres :

| Périmètre                   | Ce qu'on y fait                                              | Statut des propositions             |
| --------------------------- | ------------------------------------------------------------ | ----------------------------------- |
| **Site réel** (iLovePDF)    | Mesures GreenIT et Lighthouse, tests de compression, analyse | Recommandations chiffrées           |
| **Repo miroir** (heavy-ops) | Mesures avant et après, implémentation, PR, CI               | Optimisations réalisées et mesurées |

Le repo miroir **ne reproduit pas iLovePDF à l'identique** : il n'a ni envoi de fichier ni compression. Ses défauts (polling, absence de pagination, pas de cache, logs bavards) sont **du même type** que ceux d'un service à fort trafic : requêtes inutiles, données envoyées en trop, données gardées côté serveur. Ils n'ont pas été observés sur iLovePDF.

### 2.2 Ce qui est déjà en place sur iLovePDF

| Point                          | Constat (14/12/2026)                                                  |
| ------------------------------ | --------------------------------------------------------------------- |
| Suppression des fichiers       | Automatique sous 2 h, avec un bouton « Supprimer maintenant »         |
| Limites d'usage                | 2 fichiers et 200 Mo par traitement en gratuit, offre premium au-delà |
| Gain affiché après compression | « Vos PDF sont désormais 25 % plus petits, 14,69 MB → 11,11 MB »      |
| Code minifié                   | JavaScript minifié (vérifié avec Lighthouse)                          |
| Polices                        | Hébergées sur le site, sans service externe                           |

Ma première version du cadrage contenait 4 affirmations fausses et 1 partiellement fausse (bundle non minifié, polling sur iLovePDF, fichiers non purgés, pas de limites d'usage, aucune information sur les Mo économisés). Je les ai corrigées après mesure.

### 2.3 Parties prenantes et maturité en éco-conception

La maturité indique **à quel point chaque acteur prend déjà en compte l'environnement** dans ses choix : faible (le sujet n'est pas pris en compte), moyenne (quelques bonnes pratiques, sans démarche suivie), bonne (pratiques en place et visibles). Elle est **estimée de l'extérieur**, à partir de signaux observables.

| Partie prenante          | Maturité estimée | Signaux observés                                                              | Contrainte principale                    |
| ------------------------ | ---------------- | ----------------------------------------------------------------------------- | ---------------------------------------- |
| Utilisateurs             | Faible           | Choisissent un niveau de compression sans connaître le gain                   | Service rapide et gratuit                |
| Équipe produit           | Moyenne          | Gain affiché après compression, limites d'usage                               | Simplicité de l'interface                |
| Développeurs             | Moyenne          | Code minifié, polices hébergées, mais JS inutilisé et polyfills               | Compatibilité avec les vieux navigateurs |
| Marketing / monétisation | Faible           | 56 % du poids en publicité et traceurs, Google Tag Manager avant consentement | La publicité finance la gratuité         |
| Sécurité / données       | Bonne            | Suppression sous 2 h, bouton de suppression                                   | Confidentialité des fichiers             |
| Hébergeur                | Inconnue         | Origine de l'électricité non vérifiée                                         | Contrat d'hébergement                    |

## 3. ACV simplifiée

### 3.1 Méthode

ACV simplifiée : une évaluation rapide, qui sert à repérer les principaux points d'impact (les « points chauds ») plutôt qu'à calculer une empreinte exacte. Concrètement :

- la phase d'usage est **chiffrée** à partir de mesures réelles : GreenIT-Analysis, Lighthouse, tests de compression ;
- les autres phases sont **estimées** à partir de l'étude ADEME-Arcep et de raisonnements explicités.

Le but est donc de **prioriser les actions**, pas de produire un chiffre absolu.

**Flux de référence :** environ 40,6 millions de compressions par mois, soit environ 56 400 par heure. Calcul : 270,8 M visites (source : Similarweb) × 15 % (hypothèse, testée entre 10 et 20 %).

**Frontières :**

- **Inclus :** appareil de l'utilisateur pendant les 4 pages, réseau (box, opérateur, Cloudflare), serveurs (web, compression, stockage 2 h), services tiers chargés par la page, envoi et téléchargement du PDF.
- **Exclus :** autres outils, applications natives, usage du PDF après téléchargement.

### 3.2 Données et limites

| Donnée                               | Valeur                                               | Type                                   |
| ------------------------------------ | ---------------------------------------------------- | -------------------------------------- |
| Poids et requêtes du parcours        | 4,4 Mo, 208 requêtes                                 | Mesuré (GreenIT)                       |
| CO2 et eau des pages                 | 7,94 gCO2e, 11,9 cl                                  | Calculé (formule EcoIndex)             |
| Part de la publicité et des traceurs | 56 % du poids                                        | Mesuré (GreenIT avec et sans bloqueur) |
| Affichage de la page de compression  | LCP 6 s sur mobile                                   | Mesuré (Lighthouse)                    |
| Visites                              | 270,8 M par mois                                     | Estimé (Similarweb)                    |
| Part des visites qui compressent     | 15 %                                                 | Hypothèse                              |
| Compression d'un PDF de 14,69 Mo     | −21 % / −25 % / −26 %                                | Mesuré                                 |
| Compression d'un PDF de 668 Ko       | −27 % / −81 % / −95 %                                | Mesuré                                 |
| Répartition du numérique en France   | Terminaux 50 %, centres de données 46 %, réseaux 4 % | ADEME-Arcep, mise à jour de 2025       |

**Limites :**

- L'EcoIndex ne couvre que les pages : ni le calcul de compression, ni le transfert du PDF.
- La répartition ADEME-Arcep vaut pour tout le numérique français.
- L'infrastructure d'iLovePDF est inconnue.

### 3.3 Résultats par UF : deux scénarios

| Ce qui circule                                      | Gros PDF (14,69 Mo) | Petit PDF (668 Ko) |
| --------------------------------------------------- | ------------------- | ------------------ |
| Envoi du PDF                                        | 14,69 Mo            | 0,67 Mo            |
| Téléchargement du PDF compressé (niveau recommandé) | 11,11 Mo            | 0,13 Mo            |
| Pages du site, dont 2,5 Mo de publicité             | 4,4 Mo              | 4,4 Mo             |
| **Part du fichier / part des pages**                | **85 % / 15 %**     | **15 % / 85 %**    |

Pour un petit PDF, la publicité seule pèse 3 fois plus que le fichier envoyé et reçu.

### 3.4 Résultats par phase du cycle de vie et par équipement

Niveau : ●●● fort, ●● moyen, ● faible.

| Phase       | Appareil                                                                                      | Réseau                                     | Serveurs                                           |
| ----------- | --------------------------------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------- |
| Fabrication | ●●● Premier poste du numérique. Un site lourd accélère le renouvellement des vieux appareils. | ● Équipements partagés par tous les usages | ●● Serveurs dimensionnés pour les heures de pointe |
| Transport   | ● 790 Kio sur la page de compression                                                          | ●● 5 à 30 Mo par UF selon le fichier       | ● CDN                                              |
| Usage       | ●● 4 min par visite, JS inutile (GTM 157 ms, pdf.js)                                          | ●● Proportionnel aux Mo                    | ●●● Calcul de compression, **estimé, non mesuré**  |
| Fin de vie  | ●● Déchet électronique si renouvellement anticipé                                             | ●                                          | ● Fichiers supprimés sous 2 h (déjà en place)      |

Ordre de grandeur par équipement, en appliquant la répartition ADEME-Arcep aux 7,94 g des pages : environ 4,0 g pour les appareils, 3,7 g pour les serveurs et 0,3 g pour les réseaux par compression. Le calcul de compression s'y ajoute, donc la part des serveurs est sans doute plus élevée pour iLovePDF.

### 3.5 Résultats par composant de la page

| Composant                      | Poids                        | Problème                                    |
| ------------------------------ | ---------------------------- | ------------------------------------------- |
| Publicité et traceurs          | ≈ 2,5 Mo par parcours (56 %) | Note C → D, 88 requêtes de plus             |
| `app.js`                       | 227 Ko                       | Les trois quarts ne servent pas sur la page |
| pdf.js                         | ≈ 230 Ko                     | Chargé uniquement pour une miniature        |
| Google Tag Manager             | ≈ 178 Ko                     | Chargé avant le consentement                |
| Polyfills es5, es6 et es7-shim | ≈ 30 Ko                      | Retardent l'affichage d'environ 0,9 s       |
| Cache des fichiers statiques   | 4 jours                      | 85 Ko retéléchargés à chaque retour         |

![Mesure GreenIT de la page Compresser PDF sans bloqueur : EcoIndex 49,57, note D, 59 requêtes, 1 350 Ko, 759 éléments de DOM, 2,01 gCO2e, 3,01 cl d'eau. Une bannière publicitaire « Cliquez ici pour télécharger » est visible sous le bouton.](../annexes/greenit-ilovepdf/sans-bloqueur-2-compresser.png)

_Figure 1. Page « Compresser PDF » sans bloqueur : note D, 59 requêtes, 1 350 Ko._

![Mesure GreenIT de la même page avec bloqueur de publicité : EcoIndex 69,97, note C, 22 requêtes, 484 Ko, 529 éléments de DOM, 1,60 gCO2e, 2,40 cl d'eau.](../annexes/greenit-ilovepdf/avec-bloqueur-2-compresser.png)

_Figure 2. Même page avec bloqueur : note C, 22 requêtes, 484 Ko. La publicité représente 64 % du poids._

### 3.6 Priorisation

Priorité = impact × faisabilité, chacun noté de 1 à 3.

| #   | Point chaud                                        | Impact | Faisabilité | Priorité | Où agir             |
| --- | -------------------------------------------------- | ------ | ----------- | -------- | ------------------- |
| 1   | Requêtes répétées en arrière-plan (polling)        | 3      | 3           | 9        | Repo miroir         |
| 2   | Listes envoyées sans pagination                    | 3      | 3           | 9        | Repo miroir         |
| 3   | Publicité et traceurs (56 % du poids)              | 3      | 2           | 6        | Site réel           |
| 4   | Aucune information avant l'envoi                   | 3      | 2           | 6        | Site réel           |
| 5   | Code inutile et polyfills bloquants                | 2      | 3           | 6        | Site réel           |
| 6   | Logs serveur bavards                               | 2      | 3           | 6        | Repo miroir         |
| 7   | Compression lancée sur un fichier non compressible | 2      | 2           | 4        | Site réel           |
| 8   | Cache trop court                                   | 1      | 3           | 3        | Site réel et repo miroir |
| 9   | Origine de l'électricité inconnue                  | 2      | 1           | 2        | Site réel (étude)   |

## 4. Cadrage et budget environnemental

### 4.1 Objectifs et budget

> **Budget : −20 % de GES et d'eau par unité fonctionnelle**, mesuré avec la formule EcoIndex sur le parcours complet.

- **Site réel :** 7,94 → **6,35 gCO2e par compression**, soit environ 780 tCO2e évitées par an.
  - Différer la publicité apporte environ −12 % : c'est l'écart mesuré avec et sans bloqueur.
  - Le reste doit venir du DOM et du JavaScript.
- **Repo miroir :** −20 % sur l'UF du repo miroir, **démontré par des mesures**.

| KPI (site réel)                      | Actuel   | Objectif  |
| ------------------------------------ | -------- | --------- |
| GES par parcours                     | 7,94 g   | ≤ 6,35 g  |
| EcoIndex moyen                       | 50,8 (D) | ≥ 60 (C)  |
| Poids du parcours                    | 4,4 Mo   | ≤ 2,5 Mo  |
| Part de la publicité et des traceurs | 56 %     | ≤ 25 %    |
| LCP mobile                           | 6,0 s    | ≤ 2,5 s   |
| JavaScript inutilisé                 | 324 Kio  | ≤ 100 Kio |

### 4.2 Arbitrages

| Action                                        | Gain                      | Effort         | Contrainte               | Décision      |
| --------------------------------------------- | ------------------------- | -------------- | ------------------------ | ------------- |
| Différer la publicité                         | ≈ −12 % par parcours      | Moyen          | Revenus                  | Recommandée   |
| Supprimer la publicité                        | Plus fort                 | Faible         | Fin de la gratuité       | **Écartée**   |
| Informer avant l'envoi                        | Évite des envois inutiles | Moyen          | Estimer sans envoyer     | Recommandée   |
| Polyfills conditionnels, JS utile, cache 1 an | LCP 6 → 2,5 s visé        | Faible à moyen | Compatibilité, conservée | Recommandée   |
| SSE, pagination, cache, logs (repo miroir)    | −20,7 % de GES            | Faible         | Fraîcheur des données    | **Réalisées** |
| Hébergement bas carbone                       | Potentiellement fort      | Élevé          | Migration                | À étudier     |

### 4.3 Plan d'accompagnement

| Étape        | Public               | Action                                                                              |
| ------------ | -------------------- | ----------------------------------------------------------------------------------- |
| Sensibiliser | Toute l'équipe       | Atelier de 2 h avec les mesures : EcoIndex D, 56 % de publicité, 3 900 tCO2e par an |
| Former       | Développeurs         | RGESN et RWEB, lecture des rapports Lighthouse et GreenIT                           |
| Outiller     | Développeurs         | CI d'éco-conception à chaque PR (démontrée sur le repo miroir)                           |
| Arbitrer     | Produit et marketing | Publicité différée sans perte de revenus                                            |
| Suivre       | Produit              | Revue trimestrielle du budget environnemental                                       |

## 5. Référentiel projet

Sources :

- **RGESN** (Arcom, CNIL, ADEME, Dinum) ;
- **RWEB**, les 119 fiches de bonnes pratiques web de GreenIT (RWEB0001 à RWEB0119), chacune reliée au RGESN ;
- **GR491** (INR).

On n'a retenu que des pratiques qui répondent à un **point chaud mesuré**, et on a écarté celles qu'iLovePDF applique déjà.

| BP  | Pratique adaptée                              | Fiches RWEB (RGESN)                           | Périmètre   | Condition de réussite                    | Test simple                              |
| --- | --------------------------------------------- | --------------------------------------------- | ----------- | ---------------------------------------- | ---------------------------------------- |
| BP1 | Ne pas interroger le serveur en boucle (SSE)  | RWEB0021, 0047, 0046 (6.1, 6.2, 6.5, 7.1)     | Repo miroir | 0 requête API sur 60 s au repos          | Onglet Réseau, 60 s                      |
| BP2 | Paginer côté serveur                          | RWEB0013, 0017 (3.1, 4.2, 8.10)               | Repo miroir | Réponse « dossiers » −80 %               | `curl … \| wc -c`                        |
| BP3 | Mettre en cache, revalider par ETag           | RWEB0074, 0075, 0072, 0073 (6.2, 7.1)         | Repo miroir | ≥ 80 % de 304 ou cache à la 2e visite    | Onglet Réseau, rechargement              |
| BP4 | Logs sobres                                   | RWEB0087, 0023 (5.8, 7.2)                     | Repo miroir | −90 % de lignes                          | Console du backend, 60 s                 |
| BP5 | Informer avant l'envoi, afficher le CO2 évité | RGESN 4.11 ; liées : RWEB0005, 0108           | Site réel   | Information visible avant « Compresser » | Revue d'interface, test à 5 utilisateurs |
| BP6 | Publicité et traceurs après l'essentiel       | RWEB0111, 0046 (1.6, 6.5)                     | Site réel   | ≤ 25 % du poids                          | GreenIT avec et sans bloqueur            |
| BP7 | Ne charger que le code utile                  | RWEB0015, 0046, 0053, 0058 (2.2, 3.2, 6.1, 6.5) | Site réel | LCP ≤ 2,5 s, JS inutilisé ≤ 100 Kio      | Lighthouse mobile                        |
| BP8 | Hébergement bas carbone                       | RWEB0096, 0095 (8.2 à 8.5)                    | Site réel   | Origine de l'électricité documentée      | Engagements de l'hébergeur               |

**Stratégie de conformité :**

- **À chaque PR :** CI GitHub Actions avec budget API et Lighthouse CI bloquants.
- **À chaque jalon :** mesure EcoIndex du parcours.
- **Chaque trimestre :** GreenIT et Lighthouse sur le site réel.

**Pratiques écartées**, car déjà en place ou hors des points chauds :

- limites de taille (pas de fiche RWEB dédiée) ;
- suppression des fichiers (RWEB0079) ;
- minification (RWEB0077) ;
- CDN (RWEB0070) ;
- polices système (RWEB0032) ;
- mode sombre (hors RWEB).

Le détail est dans `brief/referentiel.md`.

## 6. Optimisations réalisées sur le repo miroir heavy-ops

Chaque optimisation suit le même schéma : **avant → choix → après**. Elle est livrée dans une PR documentée et testée.

**Prérequis.** Le build de production du repo miroir était cassé : le bundle Vite était servi sous `/assets`, chemin redirigé vers le backend. Je l'ai déplacé sous `/static`, pour pouvoir mesurer le build réel plutôt que le mode développement.

### 6.1 US1 : remplacer le polling par des notifications serveur (PR #1)

- **Avant :** le front rechargeait 4 API toutes les 5 s, même sans changement et même onglet caché, soit environ 156 Ko par cycle.
- **Choix :**
  - un flux SSE `/api/events` : le serveur surveille `data/` et prévient le navigateur quand un fichier change ;
  - les réglages sont chargés une seule fois ;
  - quand l'onglet est caché, la mise à jour attend le retour de l'utilisateur.
- **Après :** 55 → 7 requêtes et 1 999 → 214 Ko sur 1 minute (**−89 %**).
- **Test :** 60 s sans action, aucun appel `/api/*`. Une modification de `data/` déclenche un seul rechargement.

### 6.2 US2 : paginer côté serveur (PR #2)

- **Avant :** `/api/records` renvoyait les 180 dossiers (142 Ko) pour en afficher 18. Les compteurs étaient calculés dans le navigateur.
- **Choix :**
  - `?page=&limit=` renvoie 10 dossiers ;
  - `/api/records/summary` renvoie les compteurs calculés côté serveur ;
  - la page « File active » propose une pagination Précédent / Suivant.
- **Après :** réponse « dossiers » de 142,1 → 13,5 Ko (**−90 %**). Données API par chargement de 153,7 → 25,1 Ko.
- **Blocage et adaptation :** la première version chargeait deux fois la page de dossiers, à cause d'un déclencheur de rafraîchissement mal placé. Je l'ai corrigé avant mesure.

### 6.3 US3 : cache HTTP et revalidation (PR #3)

- **Avant :**
  - `Cache-Control: no-store` partout, donc tout était retéléchargé à chaque visite ;
  - les JSON étaient relus sur le disque à chaque requête ;
  - la date du tableau de bord changeait à chaque appel.
- **Choix :**
  - JSON lus une fois en mémoire, cache vidé quand `data/` change ;
  - `/assets` gardé 7 jours en cache ;
  - API en `no-cache` avec un ETag fort, réponse 304 sans corps si rien n'a changé ;
  - date stable tant que les données ne changent pas.
- **Après :** à la 2e visite, 8 réponses sur 8 sont revalidées. Les données passent d'environ 27 Ko à 2,3 Ko (**−91 %**).
- **Blocage et adaptation :** le tableau de bord n'était jamais revalidé, car sa date changeait à chaque appel. J'ai rendu la date stable.

### 6.4 US4 : logs sobres (PR #4, bonus)

- **Avant :** une ligne de log par requête, soit environ 160 lignes en 3 minutes avec l'ancien polling.
- **Choix :**
  - `LOG_LEVEL=warn` par défaut : seules les erreurs et les requêtes de plus de 500 ms sont journalisées ;
  - `debug` réactive le journal complet ;
  - le flux SSE n'est pas compté comme requête lente.
- **Après :** 12 → 0 ligne pour 2 chargements de page.

### 6.5 CI d'éco-conception (PR #5)

Le workflow GitHub Actions `eco-ci.yml` se déclenche sur chaque PR qui touche `heavy-ops/`. Il :

1. construit le front et démarre les serveurs ;
2. lance le **budget API** (`npm run eco-budget`) :
   - pagination ≤ 15 Ko ;
   - synthèse ≤ 10 Ko ;
   - pas de `no-store` ;
   - ETag → 304 ;
   - aucun `setInterval` ;
3. lance **Lighthouse CI** : performance ≥ 0,9 et poids ≤ 300 Ko, bloquants.

**Premier run :** tout est vert. Lighthouse donne 100 en performance, LCP 0,3 s, 60 Kio.

- **Blocage et adaptation :** `fetch` de Node ajoute un en-tête `Cache-Control: no-cache` aux requêtes conditionnelles, ce qui empêchait le 304. Le script utilise `node:http` à la place.

## 7. Mesure et analyse

### 7.1 Protocole

| Élément         | Site réel                                                                                                                 | Repo miroir                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| UF / parcours   | Accueil → Compresser → fichier ajouté → téléchargement                                                                    | 1 minute sur le tableau de bord                                      |
| Outils          | GreenIT-Analysis (Firefox), Lighthouse 13.7 (mobile), Similarweb                                                          | API `performance` + formule EcoIndex, `curl`, console, Lighthouse CI |
| Environnement   | Site en production, cache vidé avant chaque mesure, bloqueur désactivé (série officielle) puis activé (série comparative) | Build de prod, Chrome desktop, rechargement sans cache               |
| Déclencheurs CI | —                                                                                                                         | Chaque PR qui touche `heavy-ops/`                                    |

### 7.2 Résultats : site réel (baseline)

| Étape          | Requêtes | Poids      | EcoIndex     | GES        | Eau         |
| -------------- | -------- | ---------- | ------------ | ---------- | ----------- |
| Accueil        | 33       | 513 Ko     | 55,7 (C)     | 1,89 g     | 2,83 cl     |
| Compresser PDF | 59       | 1 350 Ko   | 49,6 (D)     | 2,01 g     | 3,01 cl     |
| Fichier ajouté | 66       | 1 589 Ko   | 46,2 (D)     | 2,08 g     | 3,11 cl     |
| Téléchargement | 50       | 978 Ko     | 51,8 (D)     | 1,96 g     | 2,95 cl     |
| **Parcours**   | **208**  | **4,4 Mo** | **50,8 (D)** | **7,94 g** | **11,9 cl** |

Lighthouse sur la page « Compresser PDF », en mobile : performance 76, **LCP 6,0 s**, 324 Kio de JS inutilisé, ≈ 0,9 s de rendu bloqué.

### 7.3 Résultats : repo miroir (avant / après)

| Indicateur (1 min sur le tableau de bord) | Avant       | Après       | Écart       |
| ----------------------------------------- | ----------- | ----------- | ----------- |
| Requêtes                                  | 55          | 9           | −84 %       |
| Données transférées                       | 1 999 Ko    | 85 Ko       | −96 %       |
| EcoIndex                                  | 62,9 (C)    | 80,8 (A)    | +17,9 pts   |
| **GES**                                   | **1,74 g**  | **1,38 g**  | **−20,7 %** |
| **Eau**                                   | **2,61 cl** | **2,08 cl** | **−20,3 %** |
| Appels API en arrière-plan                | 52 par min  | 0           | −100 %      |

### 7.4 Lecture des résultats

- **Par équipement (où le gain se produit) :**
  - **Réseau :** c'est le gain le plus fort. Sur une journée de 8 h, l'ancien polling transférait environ 900 Mo par poste.
  - **Serveur :** la charge ne dépend plus du temps passé sur la page. Il n'y a plus de lecture disque par requête ni de log en fonctionnement normal.
  - **Appareil :** il ne décode plus 156 Ko de JSON toutes les 5 s, et le DOM de la file active baisse (274 → 198 éléments).
- **Par phase du cycle de vie (à quel moment le gain se produit) :**
  - **Usage :** gain direct sur l'énergie.
  - **Fabrication :** moins de serveurs à dimensionner pour les heures de pointe.
  - **Fin de vie :** moins de logs à stocker puis à effacer.
- **Pourquoi +18 points d'EcoIndex « seulement » pour −96 % de données :** la formule donne le plus de poids au DOM (coefficient 3), qui varie peu. Elle mesure aussi un instant donné. Sur 5 minutes, l'écart devient 9,5 Mo contre 85 Ko.

### 7.5 Limites

- Une mesure par scénario, sur une machine.
- EcoIndex du repo miroir calculé avec la formule officielle, pas avec l'extension.
- La baseline GreenIT initiale du repo miroir (02/11) avait été prise en mode développement. Elle a été refaite en production.
- Lighthouse CI mesure l'écran de connexion du repo miroir.
- Pour iLovePDF : part des visites qui compressent supposée (15 %), calcul serveur non mesuré, répartition desktop / mobile non disponible.

## 8. Conclusion et suite

La mesure a permis de **cibler les vrais leviers** d'iLovePDF : publicité et traceurs, JavaScript inutile, et taille très variable des fichiers. Elle a aussi permis d'écarter ce que le service fait déjà bien : suppression des fichiers sous 2 h, limites d'usage, gain affiché après compression, code minifié.

Sur le repo miroir, 4 optimisations simples, mesurées et protégées par une CI atteignent le **budget de −20 %**.

**Suite recommandée :**

- **Repo miroir :**
  - ajouter la compression gzip ou brotli des réponses API (RWEB0076) ;
  - ne charger les dossiers que sur l'écran concerné (RWEB0046).
- **iLovePDF, à 3 mois :**
  - publicité différée ;
  - polyfills conditionnels et JS utile.
- **iLovePDF, à 6 mois :**
  - maquette et test utilisateur de l'information avant envoi ;
  - nouvelle mesure du parcours.
- **iLovePDF, à 12 mois :** étude d'hébergement bas carbone.

## 9. Annexes

### 9.1 Repo, PR et jalons

- Repo : github.com/Arnaud6216/eco-training-starters-arnaud
- Tags : `v0.2-cadrage` (cadrage), `v1.0-impact` (résultats)
- PR #1 : US1, SSE à la place du polling
- PR #2 : US2, pagination serveur
- PR #3 : US3, cache HTTP et ETag
- PR #4 : US4, logs sobres
- PR #5 : CI d'éco-conception (budget API et Lighthouse CI)
- PR #6 : documentation des résultats

### 9.2 Documents du dossier `heavy-ops/brief/`

| Fichier               | Contenu                                                          |
| --------------------- | ---------------------------------------------------------------- |
| `mesures-ilovepdf.md` | Mesures détaillées du site réel                                  |
| `acv-simplifiee.md`   | ACV complète                                                     |
| `cadrage.md`          | Cadrage v2, parties prenantes, plan d'accompagnement, arbitrages |
| `kpi-budget.md`       | KPI, budget et résultats                                         |
| `referentiel.md`      | 8 bonnes pratiques avec tests et conformité                      |
| `backlog.md`          | Backlog v2 : 7 user stories priorisées, avec statut              |
| `roadmap-v2.md`       | Jalons atteints et re-priorisation                               |
| `mesures-miroir.md`   | Protocole et résultats du repo miroir                            |
| `annexes/`            | Captures GreenIT, rapports Lighthouse                            |

### 9.3 Sources

- Étude ADEME-Arcep sur l'empreinte environnementale du numérique (2020-2030-2050) et mise à jour de 2025 : 4,4 % de l'empreinte carbone de la France ; appareils 50 %, serveurs 46 %, réseaux 4 %.
- Similarweb, page publique ilovepdf.com, consultée en décembre 2026.
- GreenIT-Analysis et formule EcoIndex (ecoindex.fr).
- RGESN, RWEB (GreenIT), GR491 (INR).

### 9.4 Accessibilité de ce document

Ce PDF est généré depuis du HTML structuré :

- langue déclarée (français) ;
- titres hiérarchisés, utilisables comme signets ;
- tableaux avec en-têtes ;
- texte alternatif sur chaque image ;
- contraste élevé et police sans empattement ;
- balisage pour les lecteurs d'écran.

Pagination continue, sans page blanche, pour limiter le nombre de pages imprimées.
