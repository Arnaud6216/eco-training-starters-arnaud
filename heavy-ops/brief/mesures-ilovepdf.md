# Mesures du site réel iLovePDF (outil « Compresser PDF »)

- **Date :** 14/12/2026
- **Outil officiel :** extension GreenIT-Analysis sur Firefox desktop, cache vidé avant chaque mesure, bloqueur de publicité désactivé
- **Fichier de test :** `acv-schema.pdf`
- **Captures :** `Pictures/Screenshots/Capture d'écran 2026-12-14 141934` à `142024`, à mettre en annexe du dossier

## 1. Baseline officielle (sans bloqueur, ce que reçoit un visiteur ordinaire)

| Étape du parcours | Requêtes | Poids (Ko) | DOM | EcoIndex | Note | GES (gCO2e) | Eau (cl) |
|---|---|---|---|---|---|---|---|
| 1. Accueil `/fr` | 33 | 513 | 921 | 55,66 | C | 1,89 | 2,83 |
| 2. Page « Compresser PDF » | 59 | 1 350 | 759 | 49,57 | D | 2,01 | 3,01 |
| 3. Fichier ajouté, choix du niveau | 66 | 1 589 | 783 | 46,20 | D | 2,08 | 3,11 |
| 4. Page de téléchargement | 50 | 978 | 821 | 51,83 | D | 1,96 | 2,95 |
| **Moyenne par page** | **52** | **1 108** | **821** | **50,82** | **D** | **1,99** | **2,98** |
| **Total du parcours (1 unité fonctionnelle)** | **208** | **4 430** | — | — | — | **7,94** | **11,90** |

## 2. Même parcours avec bloqueur de publicité actif (pour isoler le poids de la publicité et des traceurs)

Captures `142216` à `142243`, même protocole : cache vidé avant chaque mesure.

| Étape | Requêtes | Poids (Ko) | DOM | EcoIndex | Note | GES (gCO2e) | Eau (cl) |
|---|---|---|---|---|---|---|---|
| 1. Accueil `/fr` | 30 | 312 | 920 | 57,29 | C | 1,85 | 2,78 |
| 2. Page « Compresser PDF » | 22 | 484 | 529 | 69,97 | C | 1,60 | 2,40 |
| 3. Fichier ajouté, choix du niveau | 35 | 722 | 556 | 65,24 | C | 1,70 | 2,54 |
| 4. Page de téléchargement | 33 | 433 | 799 | 59,15 | C | 1,82 | 2,73 |
| **Moyenne par page** | **30** | **488** | **701** | **62,91** | **C** | **1,74** | **2,61** |
| **Total du parcours** | **120** | **1 951** | — | — | — | **6,97** | **10,45** |

### Ce que pèsent la publicité et les traceurs (sans bloqueur − avec bloqueur)

| Étape | Requêtes | Poids | EcoIndex |
|---|---|---|---|
| Accueil | +3 | +201 Ko (×1,6) | C → C (−1,6 pt) |
| Compresser PDF | +37 (×2,7) | +866 Ko (×2,8) | C → D (−20,4 pts) |
| Fichier ajouté | +31 (×1,9) | +867 Ko (×2,2) | C → D (−19,0 pts) |
| Téléchargement | +17 (×1,5) | +545 Ko (×2,3) | C → D (−7,3 pts) |
| **Parcours complet** | **+88 (+73 %)** | **+2 479 Ko (×2,3)** | **moyenne 62,9 (C) → 50,8 (D)** |

**Constat principal :**
- Sur l'ensemble du parcours, la publicité et les traceurs représentent **56 % du poids** (2,5 Mo sur 4,4 Mo) et **42 % des requêtes** (88 sur 208).
- Sur la page « Compresser PDF », c'est **64 % du poids** et **63 % des requêtes**.
- Sans eux, les 4 pages seraient toutes notées **C**. Avec eux, 3 pages sur 4 passent en **D**.

Les émissions par parcours passent de 6,97 à 7,94 gCO2e (+14 %), et l'eau de 10,45 à 11,90 cl (+14 %). Cette hausse est bien plus faible que celle du poids (×2,3). La formule EcoIndex donne en effet le plus de poids au DOM (coefficient 3, contre 2 pour les requêtes et 1 pour le poids). Or la publicité ajoute peu d'éléments au DOM et beaucoup de données. Ce point est à expliquer au jury.

La page affiche une bannière publicitaire « Cliquez ici pour télécharger », avec un bouton « Ouvrir ». On peut la confondre avec le bouton du service.

## 3. Détail technique (Chrome, API `performance`, avant acceptation des cookies)

| Ressource | Poids transféré | Poids décompressé | Remarque |
|---|---|---|---|
| Google Tag Manager / gtag (`G-44KQ8HETWT`) | ≈ 178 Ko | ≈ 531 Ko | Chargé avant tout consentement |
| Script applicatif principal | ≈ 227 Ko | — | |
| pdf.js + pdf.worker (aperçu du fichier) | ≈ 49 + 181 = 230 Ko | — | Chargé à l'ajout du fichier, pour afficher une miniature |
| 3 polyfills es5 / es6 / es7-shim (cdnjs) | ≈ 29 Ko | ≈ 124 Ko | Chargés pour tous les navigateurs, même récents |
| Plupload | ≈ 38 Ko | — | Bibliothèque d'upload ancienne |
| Polices Graphik (5 à 6 variantes woff2) | ≈ 120 Ko | — | Hébergées sur le site |
| Gestionnaire de consentement (bundle, vendor-list, partners) | ≈ 42 Ko | — | |

Après acceptation des cookies, le script publicitaire Google `securepubads.g.doubleclick.net/tag/js/gpt.js` s'ajoute, puis les bannières qu'il charge.

## 4. Lighthouse : page « Compresser PDF »

Rapport : `www.ilovepdf.com-fr-compresser_pdf_2026-12-14_14-26-54.json`. Lighthouse 13.7, émulation mobile, session vierge : 28 requêtes, 790 Kio, sans publicité, car aucun consentement n'a été donné.

| Catégorie | Score |
|---|---|
| Performance | **76** |
| Accessibilité | 88 |
| Bonnes pratiques | 81 |
| SEO | 100 |

| Métrique | Valeur | Appréciation |
|---|---|---|
| FCP (premier affichage) | 1,8 s | correct |
| **LCP (élément principal)** | **6,0 s** | **mauvais** (seuil « bon » : 2,5 s) |
| TBT (blocage du thread principal) | 90 ms | bon |
| Speed Index | 2,0 s | bon |
| CLS | 0,003 | bon |
| Time to Interactive | 6,0 s | moyen |

Pistes détectées par Lighthouse, qui recoupent le diagnostic :

| Piste | Gain estimé | Ressources en cause |
|---|---|---|
| **JavaScript inutilisé** | **324 Kio** | `app.js` (174 Kio non utilisés sur 227), Plupload (77 sur 122), Google Tag Manager (73 sur 178) |
| **Ressources bloquant le rendu** | **≈ 0,9 s sur le LCP** | CSS principal (79 Ko) et **les 3 polyfills es5, es6 et es7-shim**, chargés de façon synchrone |
| CSS inutilisé | 74 Kio | `app.css` |
| Cache trop court sur les fichiers versionnés | 85 Kio | `app.js`, `app.css`, Plupload, polices : cache de 4 jours seulement, alors que leur nom change à chaque version (un an possible) |
| JavaScript ancien (legacy) | 21 Kio | es6-shim, `app.js`, es7-shim |
| Scripts tiers | — | Google Tag Manager : 183 Ko, 157 ms de calcul sur le thread principal |

À retenir :
- **Les polyfills ne font pas que peser (≈ 30 Ko). Ils bloquent l'affichage**, ce qui contribue au LCP de 6 s. Les charger de façon conditionnelle ou différée (`defer`) est un gain simple.
- **324 Kio de JavaScript sont téléchargés sans être utilisés** sur cette page, soit 41 % du poids total de la page (790 Kio). Les trois quarts du script applicatif principal sont inutilisés.

## 5. Test de compression d'un vrai PDF

Fichier : notice publique de 14,69 Mo. Captures `2026-12-14 160037` à `160118`.

| Niveau | Taille obtenue | Gain affiché |
|---|---|---|
| Basse | 11,68 Mo | 21 % |
| Recommandée | 11,11 Mo | 25 % |
| Hyper | 10,92 Mo | 26 % |

- Les 3 niveaux donnent presque le même résultat : 0,76 Mo d'écart entre basse et hyper.
- La page de résultat **affiche déjà le gain** en pourcentage et en Mo. Le CO2 n'est pas affiché, et rien n'est indiqué avant l'envoi.
Petit PDF : 668 Ko, une page avec texte et photo, généré pour le test sans donnée personnelle.

| Niveau | Taille obtenue | Gain affiché |
|---|---|---|
| Basse | 492,77 Ko | 27 % |
| Recommandée | 127,09 Ko | 81 % |
| Hyper | 35,65 Ko | 95 % |

- Pour ce petit PDF, l'écart entre niveaux est très fort. Le gain dépend du contenu du fichier : une photo peu optimisée se compresse beaucoup, une notice déjà optimisée très peu.

## 5 bis. Observations fonctionnelles

- Les 3 niveaux de compression (hyper, recommandée, basse) n'indiquent ni le gain en Mo ni l'impact. Cela justifie l'éco-guidage.
- Sur un fichier déjà optimal, le site affiche « Ce fichier ne peut plus être compressé sans perte de qualité ». Mais l'envoi et le traitement serveur ont déjà eu lieu.
- La page la plus lourde du parcours est celle de l'ajout du fichier (1,6 Mo, 66 requêtes) : la publicité s'y ajoute à pdf.js, qui ne sert qu'à afficher la miniature.
- Le bouton de suppression est bien présent sur la page de téléchargement, ce qui confirme qu'il est déjà en place.

## 6. Flux de référence

**Source :** Similarweb, page publique `similarweb.com/website/ilovepdf.com`, consultée le 14/12/2026. Données estimées pour novembre 2026.

| Donnée | Valeur |
|---|---|
| Visites mensuelles (monde) | **270,8 millions** (+5,09 % sur un mois) |
| Pages par visite | 4,33 (cohérent avec notre parcours de 4 pages) |
| Durée moyenne d'une visite | 4 min 21 s |
| Taux de rebond | 20,06 % |
| Premiers pays | Inde 16,15 %, Brésil 10,48 %, Indonésie 6,23 %, Colombie 4,77 %, Mexique 4,42 % |
| Part desktop / mobile | non disponible gratuitement, **à compléter** |
| Part de l'outil « Compresser PDF » | non disponible gratuitement, **hypothèse : 15 %** |

### Calcul

- Visites par heure : 270,8 M ÷ 720 h = **≈ 376 000 visites/h**
- Compressions par heure, avec l'hypothèse de 15 % : **≈ 56 400 parcours/h**, soit ≈ 40,6 M par mois
- Impact du parcours, par la baseline GreenIT sans bloqueur : 7,94 gCO2e et 11,9 cl d'eau

| Échelle | GES | Eau |
|---|---|---|
| Par heure | ≈ 448 kgCO2e | ≈ 6 700 L |
| Par mois | ≈ 323 tCO2e | ≈ 4,8 millions de L |
| **Par an** | **≈ 3 900 tCO2e** | **≈ 58 millions de L** |
| Dont la part de la publicité et des traceurs (+0,97 g et +1,45 cl par parcours), par an | ≈ 470 tCO2e | ≈ 7 millions de L |

Points à signaler au jury :
- La part de 15 % est une **hypothèse**. On peut présenter une fourchette de 10 à 20 %, soit 2 600 à 5 200 tCO2e par an.
- L'EcoIndex estime l'impact des pages (terminal, réseau, serveur web). Il **ne compte pas le calcul de compression côté serveur** ni le transfert du PDF lui-même. Ces chiffres sont donc une borne basse.

## 7. Limites

- Une seule mesure GreenIT par page, sur desktop. Les bannières publicitaires varient d'un chargement à l'autre.
- Lighthouse a tourné sans consentement aux cookies, donc sans publicité. Avec publicité, les scores seraient plus bas.
