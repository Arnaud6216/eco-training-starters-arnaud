# Cadrage éco-conception : iLovePDF (site réel) et heavy-ops (repo miroir)

*Version 2, 14/12/2026. Corrigée à partir des mesures réelles (`mesures-ilovepdf.md`) et de l'ACV simplifiée (`acv-simplifiee.md`).*

---

## 1. Le service étudié et le rôle du repo miroir

- **Service réel :** iLovePDF, outil web de traitement de PDF. On étudie l'outil **« Compresser PDF »**.
- **Repo miroir :** `heavy-ops`, un tableau de bord de type SaaS interne.

On n'a pas accès au code d'iLovePDF. Le site réel est donc **mesuré et analysé de l'extérieur**, et nos recommandations restent des recommandations. Le repo miroir `heavy-ops` sert à **implémenter et mesurer** des optimisations sur des problèmes **du même type** que ceux d'un service web à fort trafic :
- requêtes réseau inutiles ;
- données envoyées en trop ;
- cache mal configuré ;
- journaux (logs) bavards.

⚠️ Le repo miroir ne reproduit pas iLovePDF à l'identique. Il n'a ni envoi de fichier ni compression. Ses problèmes (polling, absence de pagination) **n'ont pas été observés sur iLovePDF**. Ils servent à démontrer la démarche, mesures avant et après à l'appui.

---

## 2. Unité fonctionnelle

> **« Permettre à 1 utilisateur d'envoyer un PDF courant (de moins de 1 Mo à environ 15 Mo), de le compresser, puis de télécharger le PDF allégé, sur ordinateur ou sur mobile. »**

**Flux de référence :** environ 56 400 compressions par heure. Calcul : 270,8 M visites par mois (Similarweb) × 15 % de compressions (hypothèse).

---

## 3. Frontières du système

| Tiers | Inclus |
|---|---|
| **Appareil de l'utilisateur** | Navigateur sur ordinateur ou mobile, pendant les 4 pages du parcours |
| **Réseau** | Box, réseau mobile, fibre, CDN Cloudflare, cdnjs |
| **Serveurs** | Hébergement OVHcloud (déclaré par iLovePDF), serveurs de compression, stockage temporaire (2 h max), services tiers chargés par la page (publicité, Google) |

Exclus : les autres outils d'iLovePDF, les applications ordinateur et mobile, l'usage du PDF après téléchargement.

---

## 4. Constats (mesurés le 14/12/2026)

### Ce qui est déjà en place (à ne pas présenter comme une proposition)

| Point | Constat |
|---|---|
| Suppression des fichiers | Automatique sous 2 h, plus un bouton « Supprimer maintenant » sur la page de téléchargement |
| Limites d'usage | 2 fichiers et 200 Mo par traitement en gratuit, offre premium au-delà |
| Gain affiché après compression | « Vos PDF sont désormais 25 % plus petits, 14,69 MB → 11,11 MB » |
| Code minifié | Le JavaScript est minifié (Lighthouse) |
| Polices hébergées sur le site | Aucun appel à un service de polices externe |

### Problèmes identifiés

1. **Aucune information avant l'envoi.**
   - Les 3 niveaux de compression ne parlent que de qualité.
   - Le gain varie énormément selon le fichier : de −21 % à −95 % lors de nos tests. L'utilisateur ne peut pas le deviner.
   - Le CO2 n'est jamais mentionné, même après la compression.
2. **Publicité et traceurs lourds.**
   - Ils représentent 56 % du poids du parcours (2,5 Mo).
   - Avec eux, la page « Compresser PDF » passe de la note C à D.
   - Google Tag Manager (178 Ko) est chargé avant le consentement.
3. **Code inutile ou mal chargé.**
   - 324 Kio de JavaScript ne servent pas sur la page.
   - 3 polyfills retardent l'affichage. Le contenu principal met 6 s à s'afficher sur mobile.
   - pdf.js (230 Ko) est chargé pour une simple miniature.
   - Les fichiers statiques ne sont gardés en cache que 4 jours.
4. **Traitement inutile.** La compression est lancée même quand le fichier ne peut plus être réduit.

### Corrections par rapport à la version 1 du cadrage

| Affirmation de la v1 | Correction |
|---|---|
| « Bundle non minifié » | Faux : le JavaScript est minifié |
| « Polling toutes les 2 s sur iLovePDF » | Non observé lors des mesures. Le polling concerne le **repo miroir** |
| « Fichiers non purgés » | Faux : suppression sous 2 h, avec un bouton de suppression immédiate |
| « Absence de limitations d'usage » | Faux : 2 fichiers et 200 Mo en gratuit |
| « Aucune information sur les Mo économisés » | Partiellement faux : le gain en Mo s'affiche **après** la compression |

---

## 5. Parties prenantes et maturité

La maturité est **estimée de l'extérieur**, à partir de signaux observables. On n'a eu aucun échange avec iLovePDF.

| Partie prenante | Rôle | Maturité éco-conception estimée | Signaux observés | Contrainte principale |
|---|---|---|---|---|
| **Utilisateurs** (particuliers, professionnels) | Compressent leurs PDF | Faible | Choisissent un niveau sans connaître le gain | Veulent un service rapide et gratuit |
| **Équipe produit** | Décide des fonctionnalités | Moyenne | Gain affiché après compression, limites d'usage | Simplicité de l'interface |
| **Développeurs front et back** | Construisent le site | Moyenne | Code minifié, polices hébergées, mais JS inutilisé et polyfills | Compatibilité avec les vieux navigateurs |
| **Marketing / monétisation** | Gère la publicité et l'audience | Faible | 56 % du poids en publicité et traceurs, GTM avant consentement | **La publicité finance le service gratuit** |
| **Sécurité / données** | Protège les fichiers | Bonne | Suppression sous 2 h, bouton de suppression | Confidentialité des fichiers |
| **Hébergeur** (OVHcloud) | Fait tourner les serveurs | Inconnue | Origine de l'électricité non vérifiée | Contrat d'hébergement |

**Bilan :** la maturité est bonne sur la gestion des données, moyenne côté technique, faible côté monétisation et information des utilisateurs.

---

## 6. Plan d'accompagnement

| Étape | Pour qui | Action | Livrable |
|---|---|---|---|
| 1. Sensibiliser | Toute l'équipe | Atelier de 2 h : présentation des mesures (EcoIndex D, 56 % de publicité, 3 900 tCO2e par an) | Support d'atelier (ce deck) |
| 2. Former | Développeurs | RGESN et RWEB, lecture d'un rapport Lighthouse et GreenIT | Référentiel projet (`referentiel.md`) |
| 3. Outiller | Développeurs | Lighthouse CI dans GitHub Actions : chaque PR est mesurée automatiquement | Workflow CI (démontré sur le repo miroir) |
| 4. Arbitrer | Produit et marketing | Atelier : publicité différée **sans perte de revenus** (chargée après l'action principale) | Décision documentée |
| 5. Suivre | Produit | Revue trimestrielle du budget environnemental | Tableau de bord des KPI (`kpi-budget.md`) |

---

## 7. Objectifs et budget

- **Budget environnemental : −20 % de CO2e et d'eau par compression.** Le détail est dans `kpi-budget.md`.
- **Site réel :** cibles recommandées, sans implémentation possible.
- **Repo miroir :** cibles **mesurées** avant et après chaque optimisation.

### Arbitrages gains / efforts / contraintes

| Action | Gain attendu | Effort | Contrainte | Décision |
|---|---|---|---|---|
| Différer la publicité (site réel) | ≈ −12 % de CO2e par parcours | Moyen | Revenus publicitaires | **Recommandée** : chargement différé, pas de suppression |
| Supprimer la publicité | Plus fort | Faible | Fin du modèle gratuit | **Écartée** |
| Informer avant l'envoi (site réel) | Évite des envois et des traitements inutiles | Moyen | Estimer le gain sans envoyer le fichier | **Recommandée**, avec maquette possible |
| Polyfills conditionnels, JS inutilisé, cache 1 an (site réel) | LCP 6 s → 2,5 s visé, −324 Kio | Faible à moyen | Compatibilité avec les vieux navigateurs, conservée | **Recommandée** |
| Stopper le polling (repo miroir) | Requêtes en arrière-plan → 0 | Faible | Fraîcheur des données | **À implémenter** (PR 1) |
| Pagination serveur (repo miroir) | Poids des réponses API fortement réduit | Faible | Statistiques à calculer côté serveur | **À implémenter** (PR 2) |
| Cache HTTP (repo miroir) | Moins de requêtes et de Ko lors des visites suivantes | Faible | Invalider le cache au déploiement | **À implémenter** (PR 3) |
| Hébergeur 100 % renouvelable (site réel) | Potentiellement fort | Élevé | Migration d'infrastructure | **À étudier** |
