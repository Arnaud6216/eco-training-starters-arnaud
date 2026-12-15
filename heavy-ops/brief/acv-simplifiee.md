# ACV simplifiée : iLovePDF, outil « Compresser PDF »

## À quoi sert ce document

Une ACV (analyse du cycle de vie) cherche **où se trouve l'impact environnemental** d'un service, de la fabrication du matériel jusqu'à sa fin de vie. Une ACV complète prend des mois. Ici, c'est une **ACV simplifiée** :
- la phase d'utilisation est **chiffrée** à partir de mesures réelles (GreenIT, Lighthouse) ;
- les autres phases sont **estimées** à partir de sources officielles et de raisonnements expliqués.

Elle complète l'atelier Miro (`slides/acv-schema.pdf`) avec les mesures du 14/12/2026. Son but est de **savoir où agir en priorité**, pas de donner un chiffre exact.

## 1. Ce qu'on étudie

**Unité fonctionnelle**, c'est-à-dire le service rendu qu'on mesure : permettre à 1 utilisateur d'envoyer un PDF courant (de moins de 1 Mo à environ 15 Mo), de le compresser, puis de télécharger le PDF allégé, sur ordinateur ou sur mobile.

**Nombre de compressions** (flux de référence) : environ 40,6 millions par mois, soit environ 56 400 par heure.
- Source : 270,8 millions de visites par mois sur iLovePDF (Similarweb, novembre 2026).
- Hypothèse : 15 % de ces visites servent à compresser un PDF. Ce chiffre n'est pas public. On le fait varier entre 10 et 20 %.

| On compte | On ne compte pas |
|---|---|
| L'appareil de l'utilisateur pendant les 4 pages du parcours | Les autres outils d'iLovePDF (fusionner, convertir…) |
| Le réseau : box, opérateur, Cloudflare | Les applications iLovePDF pour ordinateur et mobile |
| Les serveurs d'iLovePDF : site web, compression, stockage pendant 2 h | Les bureaux et les déplacements des équipes |
| Les services extérieurs chargés par la page : publicité, Google | Le développement du site, traité sans chiffres |
| L'envoi et le téléchargement du PDF | Ce que l'utilisateur fait ensuite du PDF (envoi par e-mail, archivage) |

## 2. D'où viennent les chiffres

| Donnée | Valeur | Source | Type |
|---|---|---|---|
| Poids et nombre de requêtes des 4 pages | 4,4 Mo, 208 requêtes | Extension GreenIT-Analysis | **Mesuré** |
| CO2 et eau liés aux pages | 7,94 g de CO2e et 11,9 cl d'eau par compression | Formule EcoIndex de GreenIT | **Calculé** à partir des mesures |
| Part de la publicité et des traceurs | 56 % du poids des pages | GreenIT, avec et sans bloqueur de pub | **Mesuré** |
| Rapidité de la page de compression | Contenu principal affiché en 6 s sur mobile | Lighthouse | **Mesuré** |
| Visites | 270,8 millions par mois | Similarweb | **Estimé** par Similarweb |
| Part des visites qui compressent | 15 % | — | **Hypothèse** |
| Gros PDF : notice de 14,69 Mo | Basse : −21 % (11,68 Mo) · Recommandée : −25 % (11,11 Mo) · Hyper : −26 % (10,92 Mo) | Test réel sur iLovePDF, 14/12/2026 | **Mesuré** |
| Petit PDF : 668 Ko, une page avec texte et photo, généré pour le test | Basse : −27 % (493 Ko) · Recommandée : −81 % (127 Ko) · Hyper : −95 % (36 Ko) | Test réel sur iLovePDF, 14/12/2026 | **Mesuré** |
| Répartition de l'impact du numérique en France | Appareils 50 %, serveurs 46 %, réseaux 4 % | Étude ADEME-Arcep, mise à jour de janvier 2025 | **Source officielle** |
| Phase qui pèse le plus | La fabrication, devant l'utilisation | Étude ADEME-Arcep | **Source officielle** |

**Limites à connaître :**
- La formule EcoIndex ne mesure **que les pages** : ni la compression faite par le serveur, ni l'envoi et le téléchargement du PDF.
- La répartition ADEME-Arcep vaut pour **tout le numérique français**, pas pour iLovePDF en particulier.
- On **ne connaît pas l'infrastructure réelle** d'iLovePDF : nombre de serveurs, type d'énergie. Ce qui la concerne est déduit, jamais mesuré.

## 3. Combien de données circulent pour une compression

La taille du PDF change tout. On étudie donc **deux scénarios**.

### Scénario A : gros PDF (notice de 14,69 Mo, compression recommandée), mesuré

| Ce qui circule | Volume | Part |
|---|---|---|
| Envoi du PDF au serveur | 14,69 Mo | 49 % |
| Téléchargement du PDF compressé (−25 %) | 11,11 Mo | 37 % |
| Les 4 pages du site, dont 2,5 Mo de publicité et de traceurs | 4,4 Mo | 15 % |
| **Total** | **environ 30 Mo** | 100 % |

Le fichier représente 85 % des données, soit **environ 6 fois plus que les pages**.

### Scénario B : petit PDF (668 Ko, compression recommandée), mesuré

| Ce qui circule | Volume | Part |
|---|---|---|
| Envoi du PDF au serveur | 0,67 Mo | 13 % |
| Téléchargement du PDF compressé (−81 %) | 0,13 Mo | 2 % |
| Les 4 pages du site, dont 2,5 Mo de publicité et de traceurs | 4,4 Mo | 85 % |
| **Total** | **environ 5,2 Mo** | 100 % |

**Les pages pèsent environ 5,5 fois plus que le fichier.** La publicité seule (2,5 Mo) pèse 3 fois plus que le PDF envoyé et reçu.

### Écart entre les niveaux de compression

| Niveau | Gros PDF (notice, 14,69 Mo) | Petit PDF (texte et photo, 668 Ko) |
|---|---|---|
| Basse | 11,68 Mo (−21 %) | 493 Ko (−27 %) |
| **Recommandée** | 11,11 Mo (−25 %) | 127 Ko (−81 %) |
| Hyper | 10,92 Mo (−26 %) | 36 Ko (−95 %) |

**Ce qu'on en retient :**
- **Le gain dépend surtout du contenu du PDF**, pas de sa taille. La notice était déjà optimisée : les 3 niveaux donnent presque le même résultat (−21 à −26 %). Le petit PDF contient une photo peu optimisée : l'écart est énorme (−27 à −95 %). **L'utilisateur ne peut pas deviner le gain avant d'essayer.** Lui donner une estimation avant l'envoi a donc du sens.
- **Gros fichier :** le PDF représente 85 % des données. Compresser, ou ne pas compresser inutilement, est le premier levier.
- **Petit fichier :** les pages représentent 85 % des données. **Alléger le site**, et surtout la publicité, devient le premier levier. Pour un fichier déjà léger et déjà optimisé, il serait utile de **prévenir avant l'envoi** que le gain sera faible : on évite l'envoi, le calcul et le retour.
- **Limite :** le petit PDF a été généré pour le test, avec une photo volontairement lourde. Un document administratif scanné se comporterait sans doute de la même façon. Un PDF généré par un traitement de texte, déjà léger, beaucoup moins.
- **Dans les pages, la publicité et les traceurs représentent plus de la moitié du poids**, quel que soit le scénario.
- **Après compression, iLovePDF affiche déjà le gain en pourcentage et en Mo** (par exemple « 25 % plus petits, 14,69 MB → 11,11 MB »). C'est **déjà en place**. Il manque l'information **avant** le choix du niveau, et la traduction en CO2.
- **Compresser est utile pour l'environnement** : un PDF plus léger coûte moins à chaque envoi ou stockage ultérieur. Ce bénéfice est hors de notre périmètre.

## 4. Où est l'impact : phases du cycle de vie × équipements

Le tableau croise :
- **les 4 phases de vie** : fabriquer le matériel, transporter les données, utiliser le service, jeter le matériel et effacer les données ;
- **les 3 équipements du numérique** (appelés « tiers » dans les référentiels) : l'appareil de l'utilisateur, le réseau, les serveurs.

**Niveau :** ●●● fort · ●● moyen · ● faible. Chaque case précise **sur quoi repose l'estimation**.

### Phase 1 : Fabrication (construire le matériel)

| Équipement | Niveau | Explication | Base |
|---|---|---|---|
| Appareil de l'utilisateur | ●●● | Fabriquer ordinateurs et smartphones est le premier poste d'impact du numérique. Lien avec iLovePDF : un site lourd rame sur un vieil appareil, ce qui pousse à le remplacer, donc à en fabriquer un nouveau. Un site léger aide à garder son appareil plus longtemps. | ADEME-Arcep + mesures Lighthouse (6 s d'attente sur mobile) |
| Réseau | ● | Antennes, câbles de fibre et box servent à tout le monde et pour tout (vidéo, e-mails…). Une compression n'en utilise qu'une toute petite partie. | ADEME-Arcep (réseaux = 4 % du total) |
| Serveurs | ●● | iLovePDF doit avoir assez de serveurs pour les **heures de pointe**, quand le plus de monde compresse en même temps (par exemple un mardi matin). Le reste du temps, une partie tourne presque à vide, mais elle a dû être fabriquée. | Raisonnement général, infrastructure réelle inconnue |

### Phase 2 : Transport des données

| Équipement | Niveau | Explication | Base |
|---|---|---|---|
| Appareil de l'utilisateur | ● | L'appareil reçoit les fichiers du site : environ 790 Ko pour la page « Compresser PDF ». | Lighthouse |
| Réseau | ●● | Environ 30 Mo par compression pour un gros PDF (dont 25,8 Mo de fichier), environ 5 Mo pour un petit. La publicité ajoute 2,5 Mo dans les deux cas. | GreenIT + test réel |
| Serveurs | ● | Les fichiers du site sont copiés sur des serveurs proches des utilisateurs (Cloudflare) pour aller plus vite. | Observé dans les requêtes |

### Phase 3 : Utilisation (l'énergie consommée pendant le service)

| Équipement | Niveau | Explication | Base |
|---|---|---|---|
| Appareil de l'utilisateur | ●● | L'appareil reste allumé environ 4 min par visite. Il exécute du code inutile : Google Tag Manager occupe le processeur 157 ms, pdf.js est chargé juste pour afficher une miniature. | Similarweb (durée), Lighthouse |
| Réseau | ●● | Plus il y a de Mo à transporter, plus le réseau consomme. | GreenIT |
| Serveurs | ●●● | **Le calcul de compression** : le serveur ouvre le PDF, réduit les images et le réenregistre. C'est sans doute le gros poste, mais **il n'est pas mesuré**. Le serveur fait aussi ce travail quand le fichier ne peut plus être compressé (message « Ce fichier ne peut plus être compressé sans perte de qualité »). | **Estimé, non mesuré**. Message observé lors du test |

### Phase 4 : Fin de vie (jeter le matériel, effacer les données)

| Équipement | Niveau | Explication | Base |
|---|---|---|---|
| Appareil de l'utilisateur | ●● | Un appareil remplacé trop tôt devient un déchet électronique difficile à recycler. | ADEME |
| Réseau | ● | Même raison qu'en fabrication : la part liée à iLovePDF est infime. | ADEME-Arcep |
| Serveurs | ● | Les PDF sont déjà supprimés au bout de 2 h maximum, avec un bouton « Supprimer maintenant » (**déjà en place**). Les données de suivi d'audience sont gardées plus longtemps. | Page sécurité d'iLovePDF, observé |

## 5. Ordre de grandeur par équipement (pages seulement)

On applique la répartition officielle ADEME-Arcep aux 7,94 g de CO2e calculés pour les pages. **C'est un ordre de grandeur, pas une mesure.**

| Équipement | Part (ADEME-Arcep) | Par compression | Par an (environ 487 millions de compressions) |
|---|---|---|---|
| Appareils | 50 % | environ 4,0 g | environ 1 930 t de CO2e |
| Serveurs | 46 % | environ 3,7 g | environ 1 780 t de CO2e |
| Réseaux | 4 % | environ 0,3 g | environ 155 t de CO2e |
| **Total, pages seules** | 100 % | **7,94 g** | **environ 3 870 t de CO2e** |

La compression faite par le serveur et le transport du PDF s'ajoutent à ce total. Pour iLovePDF, **la part des serveurs est donc probablement plus grande que 46 %**.

## 6. Ce qui pèse dans la page

Mesures GreenIT et Lighthouse du 14/12/2026.

| Élément | Poids | Problème | Qui en subit l'impact |
|---|---|---|---|
| **Publicité et traceurs** (bannières, Google) | environ 2,5 Mo par compression, soit 56 % | La note EcoIndex passe de C à D. 88 requêtes en plus. | Réseau, appareil, serveurs des régies |
| Code principal du site (`app.js`) | 227 Ko | Les trois quarts ne servent pas sur cette page | Appareil |
| pdf.js (affichage de la miniature) | environ 230 Ko | Chargé uniquement pour montrer un aperçu du PDF | Appareil, réseau |
| Google Tag Manager | environ 178 Ko | Chargé avant que l'utilisateur accepte les cookies | Appareil, réseau |
| Polices Graphik (6 variantes) | environ 120 Ko | — | Réseau |
| Plupload (bibliothèque d'envoi de fichiers) | environ 38 Ko | Bibliothèque ancienne, en partie inutilisée | Appareil |
| 3 polyfills (es5, es6, es7-shim) | environ 30 Ko | Inutiles sur les navigateurs récents, et ils **retardent l'affichage** d'environ 0,9 s | Appareil |
| Mise en cache des fichiers | 4 jours seulement | Un visiteur qui revient retélécharge environ 85 Ko | Réseau |

## 7. Priorités

Chaque point est noté de 1 à 3 sur l'**impact** et sur la **faisabilité** (3 = facile). La priorité est le produit des deux.

| # | Problème | Impact | Faisabilité | Priorité | Où agir |
|---|---|---|---|---|---|
| 1 | Requêtes réseau répétées en arrière-plan (polling) | 3 | 3 | **9** | **Repo miroir** (à implémenter) |
| 2 | Listes envoyées en entier, sans pagination | 3 | 3 | **9** | **Repo miroir** (à implémenter) |
| 3 | Publicité et traceurs : 56 % du poids des pages | 3 | 2 | **6** | Site réel (recommandation) |
| 4 | Aucune information avant l'envoi : ni gain attendu, ni alerte si le fichier est déjà léger (le PDF = 85 % des données pour un gros fichier) | 3 | 2 | **6** | Site réel, maquette sur le repo miroir |
| 5 | Code inutile et polyfills qui retardent l'affichage | 2 | 3 | **6** | Site réel (recommandation) |
| 6 | Journaux serveur (logs) trop bavards | 2 | 3 | **6** | **Repo miroir** (à implémenter) |
| 7 | Compression lancée sur un fichier qui ne peut plus être réduit | 2 | 2 | 4 | Site réel (recommandation) |
| 8 | Mise en cache trop courte | 1 | 3 | 3 | Site réel (recommandation) |
| 9 | Électricité des serveurs, d'origine inconnue | 2 | 1 | 2 | Site réel (à étudier) |

**Points 1, 2 et 6 :** ils viennent du repo miroir heavy-ops. Ils n'ont **pas été observés sur iLovePDF**. Ce sont des problèmes du même type : requêtes inutiles, données envoyées en trop, données gardées côté serveur. Ils permettent de **démontrer le gain par des mesures avant et après**, ce qui est impossible sur le site réel puisqu'on n'a pas accès à son code.

**Retirés de l'atelier Miro**, car **déjà en place** sur iLovePDF :
- limite de nombre et de taille des fichiers : 2 fichiers et 200 Mo en gratuit ;
- suppression des fichiers après l'opération : sous 2 h, avec bouton ;
- compte premium.

## 8. Ce qu'il faut retenir

1. **Le plus gros impact du numérique est la fabrication des appareils.** Un site léger aide les utilisateurs à garder leur appareil plus longtemps.
2. **La taille du PDF change tout.** Pour un gros fichier, le PDF pèse environ 6 fois plus que les pages. Pour un petit, ce sont les pages qui dominent. Le gain dépend du contenu du PDF (−25 % pour une notice déjà optimisée, −81 % pour un PDF avec photo, en compression recommandée). L'utilisateur ne peut pas le deviner : l'informer **avant l'envoi** (gain attendu, fichier déjà léger) est le levier le plus utile.
3. **Dans les pages, la publicité et les traceurs dominent** : 56 % du poids.
4. **Sur le repo miroir, on corrige trois problèmes du même type** (polling, pagination, logs). Ils ont un fort impact, se corrigent facilement et le gain se mesure avant et après.

## Sources

- Étude ADEME-Arcep sur l'empreinte environnementale du numérique : https://www.arcep.fr/la-regulation/grands-dossiers-thematiques-transverses/lempreinte-environnementale-du-numerique/etude-ademe-arcep-empreinte-environnemental-numerique-2020-2030-2050.html
- Mise à jour 2025 (appareils 50 %, serveurs 46 %, réseaux 4 %), synthèse de la Banque des Territoires : https://www.banquedesterritoires.fr/lempreinte-environnementale-du-numerique-progresse-sous-limpulsion-de-lia
- Mesures détaillées : `brief/mesures-ilovepdf.md`
