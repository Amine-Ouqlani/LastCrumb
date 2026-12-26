# Cahier des charges : The LastCrumb

*Cook smart. Waste zero. Feed each other.*

| | |
|---|---|
| Projet | Projet d'engagement citoyen, par des étudiants, pour des étudiants |
| Version de l'application | 3 |
| Date du document | 26 décembre 2026 |
| Porteur | Ahmed Amine Ouqlani ; reste de l'équipe : *à compléter* |
| Encadrant, échéances, date de rendu | *à compléter* |

**État des exigences :** ✅ fait et testé dans le navigateur · 🟡 fait en partie · ⬜ à faire.

---

## 1. Contexte et problème

Beaucoup d'étudiants vivent seuls pour la première fois. Le projet part de trois constats :

1. **Gaspillage et doutes sur la sécurité.** On jette des aliments encore bons parce qu'on confond DLC et DDM, qu'on range mal un petit frigo ou qu'on ne sait pas si un reste est encore sûr.
2. **Dépendance au fast-food.** Sans bases de cuisine, sans temps ni idées pour de petits restes, on achète plus cher et moins équilibré.
3. **Précarité alimentaire.** Pendant que des aliments sont jetés, d'autres étudiants ont du mal à payer leurs courses.

> Ces constats sont des hypothèses de départ. Ils sont à appuyer par des chiffres sourcés ou une enquête sur le campus (voir § 11).

## 2. Objectifs

| Objectif | Comment on le mesure | Cible |
|---|---|---|
| Aider à décider si un aliment est encore bon | Temps pour trouver une réponse, sur un groupe de testeurs | *à fixer* |
| Faire cuisiner les restes | Recettes essayées, déclarées par les testeurs | *à fixer* |
| Aider à manger plus équilibré | Compréhension du bilan, avis des testeurs | *à fixer* |
| Soutenir les étudiants en difficulté | Kilos collectés, paniers distribués | *à fixer* |

L'application ne collecte aucune donnée. Ces mesures viendront donc de questionnaires et des actions sur le campus, pas de l'application.

## 3. Public

- **Principal :** étudiants qui cuisinent peu, avec un petit budget et un petit frigo.
- **Secondaire :** étudiants qui reçoivent un panier solidaire, participants aux ateliers.
- **Contexte d'usage :** téléphone à la main, dans la cuisine ou au supermarché, parfois sans réseau.

## 4. Périmètre

**Compris dans le projet**

- une application web gratuite, en français et en anglais ;
- des ateliers de cuisine d'une heure, « Cuisine étudiante à 1,50 € » ;
- des collectes solidaires, avec une carte de recettes à QR code dans chaque panier.

**Exclu volontairement**

- comptes utilisateurs, serveur, publicité et suivi des visiteurs ;
- avis médical, régime, objectif de poids, affichage de l'IMC ;
- durées de conservation inventées pour les produits crus : c'est l'étiquette qui décide ;
- règles sur les moisissures et liste d'aliments à éviter pendant la grossesse, tant qu'aucune page officielle n'a été relue.

## 5. Exigences fonctionnelles de l'application

### 5.1 Vérifier : « Encore bon ? »

| N° | Exigence | Critère d'acceptation | État |
|---|---|---|---|
| F1 | Chercher un aliment ou un reste, en français ou en anglais | 31 aliments, recherche instantanée, filtres par catégorie | ✅ |
| F2 | Donner une réponse claire par aliment | Durée ou type de date, zone du frigo, congélation, lavage, règles applicables | ✅ |
| F3 | Expliquer DLC et DDM | Les deux mentions de l'étiquette et leur sens sont affichés | ✅ |
| F4 | Dire quoi laver et quoi ne jamais laver | Deux listes, avec la raison et la source | ✅ |
| F5 | Citer la source de chaque règle | Lien visible ; « à revérifier » si la page n'a pas été lue directement | ✅ |

### 5.2 Cuisiner

| N° | Exigence | Critère d'acceptation | État |
|---|---|---|---|
| F6 | Proposer des recettes avec ce qu'on a | Choix de 2 à 4 ingrédients parmi 21 ; tri selon les ingrédients déjà là | ✅ |
| F7 | Rester rapide et peu cher | 21 recettes, 15 min maximum, 0,70 à 1,50 € par portion (prix estimés) | ✅ |
| F8 | Filtrer | Végétarien (15 recettes), 10 minutes maximum (7 recettes) | ✅ |
| F9 | Détailler chaque recette | Une page avec ingrédients et étapes numérotées | ✅ |
| F10 | Préparer les courses | Les ingrédients manquants vont dans une liste à cocher | ✅ |

### 5.3 Ma semaine

| N° | Exigence | Critère d'acceptation | État |
|---|---|---|---|
| F11 | Noter tous les plats de la semaine | 4 moments par jour ; 79 plats et les 21 recettes ; portion petite, normale ou grande | ✅ |
| F12 | Noter un plat absent de la liste | « Composer un plat » à partir de ses ingrédients | ✅ |
| F13 | Voir l'équilibre d'un coup d'œil | Une assiette par jour, remplie par groupe d'aliments ; semaines passées consultables | ✅ |
| F14 | Dire si les repères sont atteints | Repères du § 6.2, avec un état clair et la source | ✅ |
| F15 | Estimer si l'étudiant mange assez | Fourchette d'énergie et référence en protéines selon âge, taille, poids, sexe et activité | ✅ |
| F16 | Proposer des améliorations | 3 au maximum, sur des plats vraiment notés | ✅ |
| F17 | Rendre les plats plus intéressants | Une astuce pour chacun des 79 plats ; une variante si un plat revient souvent | ✅ |
| F18 | Garder la main sur ses données | Profil facultatif, calories masquables, bouton d'effacement | ✅ |

### 5.4 Mon frigo

| N° | Exigence | Critère d'acceptation | État |
|---|---|---|---|
| F19 | Montrer où ranger chaque aliment | Plan interactif ; l'étudiant indique où est sa zone la plus froide | ✅ |
| F20 | Suivre les restes et produits ouverts | Compte à rebours en jours, du plus urgent au moins urgent | ✅ |
| F21 | Voir ses progrès | Compteurs « Mangé » et « Jeté » | ✅ |

### 5.5 Plus

| N° | Exigence | Critère d'acceptation | État |
|---|---|---|---|
| F22 | Annoncer ateliers et collectes | Date, lieu et lien d'inscription | 🟡 emplacements prêts, dates et liens à remplir |
| F23 | Orienter vers une aide alimentaire | Indications sur les services étudiants et le CROUS | ✅ |
| F24 | Lister toutes les sources | 24 sources avec leur statut | ✅ |

## 6. Règles de calcul du bilan

### 6.1 Données de départ

- Un plat est une liste d'aliments en grammes. Énergie et protéines viennent de la **table Ciqual 2025 de l'ANSES** (115 aliments).
- **Les grammes par portion et la composition des plats sont des estimations de l'équipe**, pas des chiffres officiels. Petite portion : × 0,7. Grande portion : × 1,4. Un verre : 200 ml.

### 6.2 Repères (Manger Bouger, Santé publique France, pour les adultes)

| Repère | Valeur |
|---|---|
| Fruits et légumes | au moins 5 portions par jour (80 g l'une) |
| Légumes secs | au moins 2 fois par semaine |
| Féculents complets | au moins 1 fois par jour |
| Poisson | 2 fois par semaine, dont 1 poisson gras |
| Produits laitiers | 2 par jour |
| Fruits à coque non salés | 1 petite poignée par jour (30 g, estimation de l'équipe) |
| Viande hors volaille | 500 g par semaine au maximum |
| Charcuterie | 150 g par semaine au maximum |
| Boissons sucrées et jus | 1 verre par jour au maximum |

### 6.3 Besoins personnels

- **Énergie au repos** (Mifflin-St Jeor, 1990) : 10 × poids (kg) + 6,25 × taille (cm) − 5 × âge, puis + 5 pour un homme ou − 161 pour une femme.
- **Fourchette par jour** : ce résultat × niveau d'activité (FAO/OMS/UNU, 2004) : 1,40 à 1,69 surtout assis ; 1,70 à 1,99 actif ; 2,00 à 2,40 très intense. Sexe non précisé : la fourchette couvre les deux formules.
- **Protéines** : 0,83 g par kg et par jour (ANSES).

### 6.4 Règles de prudence

- Les résultats par jour n'utilisent que les jours cochés « J'ai tout noté ».
- Un minimum par semaine n'est déclaré manquant qu'une fois la semaine finie, avec des repas notés sur au moins 5 jours.
- Un maximum par semaine est signalé dès qu'il est dépassé.
- L'application dit seulement « probablement pas assez ». Au-dessus de la fourchette, elle reste neutre et ne conseille jamais de maigrir.
- Poids bas pour la taille : jamais « atteint » pour l'énergie ou les protéines, et un message oriente vers le service de santé étudiante.
- Moins de 18 ans : ni repères ni calcul, seulement des idées. Plus de 59 ans : pas de calcul d'énergie ni de protéines.
- Végétariens : aucune idée à base de viande ou de poisson, et pas de repère sur ces aliments.
- Le bilan ne s'applique pas en cas de grossesse, d'allaitement ou de maladie.

## 7. Exigences non fonctionnelles

| N° | Exigence | Critère | État |
|---|---|---|---|
| N1 | Gratuité | Site statique, hébergeable gratuitement | ✅ |
| N2 | Vie privée | Aucun compte, aucun cookie de suivi ; tout reste dans le navigateur | ✅ |
| N3 | Hors ligne | L'application s'ouvre sans réseau après une première visite | ✅ |
| N4 | Légèreté | Objectif de départ : moins de 50 Ko | 🟡 environ 172 Ko, 64 Ko compressés |
| N5 | Téléphone d'abord | Aucun débordement à 360 px de large ; affichage ordinateur soigné | ✅ |
| N6 | Bilingue | Tous les textes en français et en anglais | ✅ |
| N7 | Lisibilité | Aucun texte sous 13 px, modes clair et sombre | ✅ |
| N8 | Accessibilité | Audit complet (contrastes, clavier, lecteur d'écran) | ⬜ |
| N9 | Vrais téléphones | Essai sur Android et iPhone | ⬜ |

**Écart sur N4 :** le journal, les 79 plats et les dessins ont fait grossir l'application. L'équipe doit choisir entre relever l'objectif et réduire le contenu.

## 8. Contenus et sources

- Chaque règle d'hygiène doit citer une source officielle française (ANSES, Santé.fr, Santé publique France, DGCCRF).
- Une source est « lue » si sa page a été ouverte directement, sinon elle est « à revérifier ».

**Huit sources restent à relire à la main avant publication :**

| Source | Ce qui en dépend |
|---|---|
| ANSES, DLC et DDM | sens des deux dates |
| DGCCRF, DLC et DDM | sens des deux dates |
| ANSES, *Bacillus cereus* | riz, pâtes, soupes, purées : 48 h |
| ANSES, bonnes pratiques à la maison | 48 h, réchauffage au-dessus de 70 °C, viande hachée |
| Règlement (CE) n° 589/2008 | ne pas laver les œufs |
| UFC-Que Choisir, volaille | ne pas rincer la volaille crue |
| ANSES, protéines | 0,83 g par kg et par jour |
| Mifflin-St Jeor 1990 | énergie au repos |

**Point faible :** le conseil de ne pas rincer la volaille n'a pas de source officielle française qui le dise directement, les étoiles des congélateurs viennent d'UFC-Que Choisir, et la règle sur les œufs vient d'un règlement européen. Il faut trouver une page officielle française pour chacun, ou retirer ces conseils.

## 9. Design

- **Principe :** affiches d'épicerie de style suisse, avec une couleur pleine par rubrique et des aliments dessinés en formes découpées.
- **Image forte :** l'assiette qui se remplit selon ce qu'on mange, répétée sur les sept jours.
- **Couleurs :** vert forêt `#1E3A2F`, terracotta, sauge, ocre, charbon `#1F2421`, fond crème.
- **Typographie :** polices du système, titres condensés, rien à télécharger.
- **Navigation :** 5 onglets (Vérifier, Cuisiner, Ma semaine, Mon frigo, Plus).
- **Ton :** phrases courtes, tutoiement en français, jamais culpabilisant.

## 10. Architecture technique

HTML, CSS et JavaScript, sans framework ni dépendance extérieure.

| Fichier | Rôle |
|---|---|
| `index.html`, `app.css` | structure et style |
| `app.js` | navigation, Vérifier, Cuisiner, Mon frigo, Plus |
| `week.js` | journal, bilan, profil |
| `nutri.js` | calculs seuls, testables sans navigateur |
| `food.js` | aliments, plats, améliorations |
| `data.js` | règles d'hygiène, recettes, événements, sources |
| `ui.js`, `art.js` | textes et outils communs, dessins |
| `sw.js`, `manifest.webmanifest` | hors ligne et installation sur le téléphone |

**Données enregistrées :** langue, ingrédients choisis, liste de courses, suivi du frigo, repas, plats composés et profil. Tout est dans le `localStorage` du navigateur. Vider les données du navigateur efface tout, et rien n'est synchronisé entre deux appareils.

## 11. Actions sur le campus

| N° | Action | Contenu | État |
|---|---|---|---|
| A1 | Atelier « Cuisine étudiante à 1,50 € » | 1 heure : bases du couteau, rangement du frigo, hygiène, un repas à emporter | ⬜ |
| A2 | Collecte solidaire | Produits fermés et non périssables : pâtes, riz, lentilles, conserves, huile, épices | ⬜ |
| A3 | Carte de recettes à QR code | 5 repas faits seulement avec les produits du panier, et un lien vers l'application | ⬜ |
| A4 | Enquête auprès des étudiants | Vérifier les constats du § 1 et fixer les cibles du § 2 | ⬜ |

À organiser : salle, matériel, budget, partenaires, assurance, règles d'hygiène de l'atelier, gestion des allergènes. *Rien n'est engagé à ce jour.*

## 12. Vérifications

**Faites sur la version 3**

- Calculs testés automatiquement : semaine vide, jour partiel, semaine complète, végétarien, excès de charcuterie, 17 ans, 62 ans, profil vide, sexe non précisé, poids bas, changement d'heure.
- Navigateur : 360 px et ordinateur, français et anglais, clair et sombre, rechargement, hors ligne, ajout et suppression de plats, effacement des données.

**À faire**

- Essai sur de vrais téléphones, et installation sur l'écran d'accueil.
- Test avec quelques étudiants qui ne connaissent pas l'application.
- Relecture du bilan par un professionnel de santé ou un diététicien.
- Audit d'accessibilité.

## 13. Risques

| Risque | Conséquence | Réponse |
|---|---|---|
| Règle d'hygiène fausse ou périmée | Intoxication | Sources officielles, relecture avant publication, « dans le doute, on jette » |
| Bilan pris pour un avis médical | Inquiétude, restriction alimentaire | Règles du § 6.4, avertissement, renvoi vers le service de santé étudiante |
| Portions mal estimées | Bilan inexact | Fourchettes, estimations annoncées dans l'application |
| Journal trop long à remplir | Abandon | Plats récents, copie de la veille, profil facultatif |
| Peu de participants aux actions | Impact faible | Associations étudiantes et CROUS à contacter |

## 14. Livrables

| Livrable | État |
|---|---|
| Application web, version 3 | ✅ dans le dépôt local, pas encore publiée |
| README technique | ✅ |
| Cahier des charges | ✅ ce document |
| Carte de recettes à QR code | ⬜ |
| Déroulé de l'atelier | ⬜ |
| Bilan de la collecte et des ateliers | ⬜ |

## 15. Reste à faire, par ordre de priorité

1. Relire les 8 sources du § 8 et régler le point faible.
2. Essayer l'application sur de vrais téléphones, puis avec quelques étudiants.
3. Publier l'application : le QR code a besoin de son adresse définitive.
4. Créer la carte de recettes et le déroulé de l'atelier.
5. Fixer les dates et les lieux, puis les ajouter dans l'application.
6. Compléter ce document : équipe, encadrant, échéances, cibles et budget.
