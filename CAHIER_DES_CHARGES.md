# Cahier des charges : The LastCrumb

*Cook smart. Waste zero. Feed each other.*

| | |
|---|---|
| Projet | Projet d'engagement citoyen, par des étudiants, pour des étudiants |
| Version de l'application | 8 |
| Date du document | 27 décembre 2026 |
| Porteur | Ahmed Amine Ouqlani ; reste de l'équipe : *à compléter* |
| Encadrant, échéances, date de rendu | *à compléter* |

**État des exigences :** ✅ fait et testé dans le navigateur · 🟡 fait en partie · ⬜ à faire.

---

## 1. Contexte et problème

Beaucoup d'étudiants vivent seuls pour la première fois. Le projet part de trois constats :

1. **Gaspillage et doutes sur la sécurité.** On jette des aliments encore bons parce qu'on confond DLC et DDM, qu'on range mal un petit frigo ou qu'on ne sait pas si un reste est encore sûr.
2. **Dépendance au fast-food.** Sans bases de cuisine, sans temps ni idées pour de petits restes, on achète plus cher et moins équilibré.
3. **Précarité alimentaire.** Pendant que des aliments sont jetés, d'autres étudiants ont du mal à payer leurs courses.

Le troisième constat est appuyé par une enquête nationale : 29,6 % des étudiants étaient en insécurité alimentaire en 2024, et 11,7 % se sont vu refuser une aide alimentaire ou en auraient eu besoin (OVE, *Cahiers*, juillet 2026, 5 670 étudiants).

> Les deux premiers constats restent des hypothèses, à vérifier par une enquête sur le campus (voir § 11).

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

### 5.0 Ce soir (accueil)

| N° | Exigence | Critère d'acceptation | État |
|---|---|---|---|
| F25 | Dire quoi finir en premier, sans rien chercher | Le frigo ouvert montre les restes, du plus urgent au moins urgent | ✅ |
| F44 | Servir dès la première visite | Une phrase dit à quoi sert l'appli ; frigo vide : toucher 2 ou 3 aliments, trois recettes apparaissent juste dessous. 14 recettes se font avec seulement deux à quatre de ces huit aliments | ✅ |
| F45 | Suivre plusieurs plats à la fois | Un compte à rebours par plat ; aucun plat ni aucune boîte ne disparaît sans un choix | ✅ |
| F46 | Réparer un faux appui | « Annuler » pendant 8 secondes après « Mangé » ou « Jeté », avec la date et le compteur d'avant | ✅ |
| F26 | Prévenir avant la question | « J'ai cuisiné », puis compte à rebours : restes au frigo avant 2 heures, sinon on jette | 🟡 compte à rebours testé ; rappel par le calendrier à essayer sur téléphone |
| F27 | Suivre le reste sans le saisir | « C'est au frigo » l'ajoute au suivi avec sa durée | ✅ |
| F28 | Envoyer une vraie notification | Relais en ligne (`relais/`) | 🟡 prototype testé sur ordinateur, pas relié à l'application |

### 5.1 Vérifier : « Encore bon ? »

| N° | Exigence | Critère d'acceptation | État |
|---|---|---|---|
| F1 | Chercher un aliment ou un reste, en français ou en anglais | 38 aliments, recherche instantanée, filtres par catégorie ; depuis l'accueil, réponse visible sans défiler à 375 × 760 px | ✅ |
| F2 | Donner une réponse claire par aliment | Durée ou type de date, zone du frigo, congélation, lavage, règles applicables | ✅ |
| F3 | Expliquer DLC et DDM | Les deux mentions de l'étiquette et leur sens sont affichés | ✅ |
| F4 | Dire quoi laver et quoi ne jamais laver | Deux listes, avec la raison et la source | ✅ |
| F5 | Citer la source de chaque règle | Lien visible ; « à revérifier » si la page n'a pas été lue directement | ✅ |

### 5.2 Cuisiner

| N° | Exigence | Critère d'acceptation | État |
|---|---|---|---|
| F6 | Proposer des recettes avec ce qu'on a | « Tu as quoi ? », parmi 76 ingrédients : les recettes les plus proches d'abord, avec ce qui manque ; jamais de réponse vide avec un ingrédient choisi | ✅ |
| F7 | Rester rapide et peu cher | 190 recettes, dont 149 en 20 min ou moins (35 min maximum) ; 0,40 à 2,70 € par portion, 2 € ou moins pour 179 d'entre elles (prix estimés) | ✅ |
| F8 | Filtrer | Matériel (plaque, micro-ondes, rien), 10 minutes maximum, attente au frigo comprise (46 recettes), végétarien (122), végan, sans porc, favoris ; 8 collections (fin de mois, veille d'examen, protéines, fibres, à emporter…) | ✅ |
| F9 | Détailler chaque recette | Une page avec ingrédients et étapes numérotées ; tout ce qu'une étape demande est listé, dans le placard annoncé, ou « si tu en as » | ✅ |
| F10 | Préparer les courses | Une page à elle (`#/cook/list`), ouverte par un bouton présent sur toutes les pages ; quantités, rayons, partage | ✅ |
| F29 | Cuisiner pas à pas | Une étape par écran, quantités à portée de main, minuteurs, écran allumé si le téléphone le permet ; fermer et rouvrir retrouve l'étape et le minuteur | ✅ |
| F30 | Adapter les portions | De 1 à 4 : les quantités changent aussi dans les étapes | ✅ |
| F31 | Prévoir ses dîners | 3, 5 ou 7 dîners qui partagent les ingrédients pour finir les boîtes ouvertes | ✅ |

| F38 | Donner les informations nutritionnelles | Énergie, protéines, glucides, lipides, fibres et allergènes de chaque recette, ingrédient par ingrédient ; table de 141 aliments et 79 plats avec recherche ; calories masquables partout | ✅ |
| F39 | Cuisiner en avance (meal prep) | 5 midis, ou midis et soirs ; équilibre, prix ou protéines ; coût, nutrition, sessions de cuisine et liste de courses | ✅ |
| F40 | Ne jamais dépasser les durées de conservation dans ce plan | 48 heures (féculents, soupes, purées) ou 3 jours ; au-delà, congélateur ★★★★ seulement | ✅ testé sur des milliers de semaines tirées au sort, et avec une 2ᵉ session cuisinée jusqu'à 2 jours trop tôt ou trop tard |
| F41 | Suivre les boîtes | Le compte à rebours part au premier plat cuit ; pas de boîte pour un plat pas encore cuisiné, et l'accueil mène au plat suivant ; puis chaque boîte dans le suivi ; « ce soir, sors du congélateur » la veille | ✅ |
| F42 | Finir ce qui est ouvert | Sur une recette, d'autres recettes qui utilisent la même boîte ou brique entamée | ✅ |
| F43 | Donner envie de varier | Passeport de cuisine : 30 pays, tamponnés quand un plat est cuisiné jusqu'au bout | ✅ |

### 5.3 Journal des repas

| N° | Exigence | Critère d'acceptation | État |
|---|---|---|---|
| F11 | Noter tous les plats de la semaine | 4 moments par jour ; 79 plats et les 190 recettes ; portion petite, normale ou grande | ✅ |
| F12 | Noter un plat absent de la liste | « Composer un plat » à partir de ses ingrédients | ✅ |
| F13 | Voir l'équilibre d'un coup d'œil | Une assiette par jour, remplie par groupe d'aliments ; semaines passées consultables | ✅ |
| F14 | Dire si les repères sont atteints | Repères du § 6.2, avec un état clair et la source | ✅ |
| F15 | Estimer si l'étudiant mange assez | Fourchette d'énergie et référence en protéines selon âge, taille, poids, sexe et activité | ✅ |
| F16 | Proposer des améliorations | 3 au maximum, sur des plats vraiment notés, sans ajouter ce que le plat contient déjà | ✅ |
| F17 | Rendre les plats plus intéressants | Une astuce pour chacun des 79 plats ; une variante si un plat revient souvent | ✅ |
| F18 | Garder la main sur ses données | Profil facultatif, calories masquables, bouton d'effacement | ✅ |

### 5.4 Mon frigo

| N° | Exigence | Critère d'acceptation | État |
|---|---|---|---|
| F19 | Montrer où ranger chaque aliment | Plan interactif ; l'étudiant indique où est sa zone la plus froide | ✅ |
| F20 | Suivre les restes et produits ouverts | Compte à rebours en jours. Un seul ordre partout : à jeter, ce soir, date passée à vérifier, produit sans date, demain, puis par date ; rien des quatre premiers rangs n'est caché. Nom non reconnu : aucune durée, l'étudiant dit « Je l'ai cuit » ou « Acheté » avant d'ajouter. Nom reconnu : le nom choisit la durée, la même que dans « Encore bon ? » (riz, pâtes, soupe : 48 h ; mayo ou mousse maison : 24 h ; plat cuit : 3 jours), affichée avant l'ajout. Produit acheté : la date de l'emballage, les jours après ouverture, ou les deux (la plus proche gagne) ; sans l'un des deux, pas d'ajout. Date déjà passée : pas d'ajout, « À jeter » si elle est stricte, sinon la règle du guide. Un choix à la main plus long que le guide est gardé, avec un avertissement | ✅ |
| F21 | Voir ses progrès | Compteurs « Mangé » et « Jeté » | ✅ |
| F32 | Partir sans rien perdre | « Tu pars ? » : la date de retour donne la liste de ce qui n'attendra pas | ✅ |

### 5.5 Bons plans

| N° | Exigence | Critère d'acceptation | État |
|---|---|---|---|
| F33 | Expliquer le repas à 1 € | Conditions et source officielle | ✅ |
| F34 | Trouver un resto U | 961 lieux Crous, par nom ou par distance ; la position ne quitte pas le téléphone | ✅ |
| F35 | Lister invendus, aides et remises | Conditions, source et date de vérification pour chaque offre ; une offre finie disparaît | 🟡 deux remises de supermarché restent à vérifier |
| F36 | Montrer les produits de saison | Par mois, avec des recettes (ADEME) | ✅ |

### 5.6 Plus

| N° | Exigence | Critère d'acceptation | État |
|---|---|---|---|
| F22 | Annoncer ateliers et collectes | Date, lieu et lien d'inscription | 🟡 « Le projet » dit que rien n'a encore de date ; dates et liens à remplir |
| F47 | Montrer l'engagement et le faire circuler | Devise, qui, pourquoi, état réel ; donner dès maintenant par HopHopFood (déjà cité dans Bons plans) ; partager l'appli en une touche | ✅ |
| F23 | Orienter vers une aide alimentaire | Indications sur les services étudiants et le CROUS | ✅ |
| F24 | Lister toutes les sources | 24 sources d'hygiène et de nutrition avec leur statut | ✅ |
| F37 | Garder une copie de ses données | Un fichier à enregistrer, puis à restaurer sur un autre téléphone | ✅ |

## 6. Règles de calcul du bilan

### 6.1 Données de départ

- Un plat est une liste d'aliments en grammes. Énergie, protéines, glucides, lipides et fibres viennent de la **table Ciqual 2025 de l'ANSES** (141 aliments, valeurs relues une par une).
- Le poids d'une pièce, d'une boîte ou d'une cuillère, et celui d'un aliment sec une fois cuit, sont des estimations de l'équipe. Le sel n'est pas affiché : il dépend de la main et du cube de bouillon.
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
| N4 | Légèreté | Objectif de départ : moins de 50 Ko | 🟡 environ 710 Ko, 280 Ko compressés |
| N5 | Téléphone d'abord | Aucun débordement à 360 px de large ; affichage ordinateur soigné | ✅ |
| N6 | Bilingue | Tous les textes en français et en anglais | ✅ |
| N7 | Lisibilité | Aucun texte sous 13 px, modes clair et sombre | ✅ |
| N8 | Accessibilité | Audit complet (contrastes, clavier, lecteur d'écran) | 🟡 contrastes mesurés ; clavier testé sur l'accueil, le frigo et le lien d'évitement ; lecteur d'écran à faire |
| N9 | Vrais téléphones | Essai sur Android et iPhone | ⬜ |

**Écart sur N4 :** la liste des lieux Crous (156 Ko), les deux polices (43 Ko), le journal, les 190 recettes et les dessins ont fait grossir l'application. L'équipe doit choisir entre relever l'objectif et réduire le contenu.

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

- **Principe :** la lumière du frigo la nuit. Un fond aubergine, un frigo ouvert et éclairé, et une couleur franche par rubrique.
- **Image forte :** le frigo de l'accueil, avec les vrais restes de l'étudiant sur les étagères.
- **Couleurs :** aubergine `#2B1238`, fond aubergine très clair `#F7F4F8`, beurre `#FFCB3D`, tomate `#D23411`, glace `#BDE4F1`, rose radis `#FFB0C4`, vert `#17693F`.
- **Images des plats :** chaque recette a sa propre illustration vue du dessus, dessinée par le code à partir de ses vrais ingrédients (`dish.js`). Pas de photo : rien à télécharger, pas de question de droits, tout marche hors ligne. Les produits du frigo restent dessinés de face (`art.js`).
- **Une couleur par famille de plats :** la nappe sous l'assiette et la page de la recette. Pâtes en tomate, riz en vert, légumes secs en violet, œufs en bleu, pain en rose, patates et soupes en orange, petit-déjeuner en jaune.
- **Mise en page :** les listes n'ont pas de cadre, seulement un filet. Les cadres sont réservés aux formulaires, aux alertes et aux grandes images. Trois arrondis (28, 16 et pilule). Les offres ont la forme d'un ticket de repas, le prix sur le talon.
- **Mouvement :** la lumière du frigo s'allume, l'assiette touchée s'ouvre en page. Rien d'autre ne bouge seul, et tout s'arrête si le téléphone demande moins d'animations.
- **Lisibilité :** aucun défilement de côté, boutons sur une seule ligne, petits textes en graisse 500 au moins, urgence écrite en mots (« Ce soir », « À jeter »), anneau de focus toujours contrasté. L'aperçu de partage est `apercu.jpg`.
- **Typographie :** Bagel Fat One pour les titres, Figtree pour le texte (licences libres, fichiers dans l'application).
- **Navigation :** 5 onglets (Ce soir, Cuisiner, Frigo, Bons plans, Plus). Le « Journal des repas » (l'ancienne « Ma semaine ») est dans Plus, facultatif et sans rappel.
- **Ton :** phrases courtes, tutoiement en français, jamais culpabilisant.

## 10. Architecture technique

HTML, CSS et JavaScript, sans framework ni dépendance extérieure.

| Fichier | Rôle |
|---|---|
| `index.html`, `app.css` | structure et style |
| `app.js` | navigation, Encore bon ?, Plus |
| `today.js` | accueil, compte à rebours |
| `cook.js` | « Tu as quoi ? », recettes, pas à pas, dîners prévus, courses |
| `recipes.js` | recettes 37 à 189, une ligne chacune, et prix à l'unité |
| `portion.js`, `nutrition.js` | grammes, nutrition, allergènes ; affichage |
| `boxes.js`, `prep.js` | meal prep : calcul avec les durées limites ; page |
| `world.js` | passeport de cuisine |
| `fridge.js` | suivi des restes, plan du frigo, départ |
| `deals.js`, `ru.json` | bons plans, lieux Crous, saisons |
| `relais/` | prototype des notifications, pas encore relié |
| `week.js` | journal, bilan, profil |
| `nutri.js` | calculs seuls, testables sans navigateur |
| `food.js` | aliments, plats, améliorations |
| `data.js` | règles d'hygiène, recettes, événements, sources |
| `ui.js`, `art.js`, `dish.js` | textes et outils communs, dessins des produits, illustrations des 190 plats, dans l'assiette et en boîte |
| `sw.js`, `manifest.webmanifest` | hors ligne et installation sur le téléphone |

**Données enregistrées :** langue, ingrédients choisis, liste de courses, suivi du frigo, repas, plats composés, profil, favoris, dîners prévus, semaine en boîtes, boîtes au congélateur, plats déjà cuisinés et resto U choisi. Tout est dans le `localStorage` du navigateur. Vider les données du navigateur efface tout, et rien n'est synchronisé entre deux appareils.

## 11. Actions sur le campus

| N° | Action | Contenu | État |
|---|---|---|---|
| A1 | Atelier « Cuisine étudiante à 1,50 € » | 1 heure : bases du couteau, rangement du frigo, hygiène, un repas à emporter | ⬜ |
| A2 | Collecte solidaire | Produits fermés et non périssables : pâtes, riz, lentilles, conserves, huile, épices | ⬜ |
| A3 | Carte de recettes à QR code | 5 repas faits seulement avec les produits du panier, et un lien vers l'application | ⬜ |
| A4 | Enquête auprès des étudiants | Vérifier les constats du § 1 et fixer les cibles du § 2 | ⬜ |

À organiser : salle, matériel, budget, partenaires, assurance, règles d'hygiène de l'atelier, gestion des allergènes. *Rien n'est engagé à ce jour.*

## 12. Vérifications

**Faites sur la version 8 (ordinateur seulement, 27 décembre 2026)**

- Cinq tests de données, dont un nouveau (`test-v8`) : durée déduite du nom pour toutes les recettes et comparée au guide pour ses 38 aliments (76 noms, 243 mots-clés), recettes proposées pour les 84 combinaisons de 2 ou 3 aliments de l'accueil, ingrédients des étapes et des titres, temps des étapes suivies dans l'ordre (à 2 min près), aucun nom coupé.
- 30 parcours cliqués nouveaux (`test-parcours`), les 15 et les 8 anciens, et les 5 décalages de la 2ᵉ session. Les anciens scripts ont suivi deux changements voulus : la liste a sa page, et chaque plat d'une session se valide seul.
- Mise à jour depuis la version 7 sans perte : riz enregistré à 3 jours ramené à 48 heures, mayo à 24 heures, jambon ou lait sans date inventée (l'appli demande l'étiquette), boîtes en attente, liste et session gardées.
- Pas encore vu sur un vrai téléphone.

**Faites sur la version 7 (ordinateur seulement, 27 décembre 2026)**

- Les 190 recettes contrôlées automatiquement : valeurs identiques à la table Ciqual, cohérence de l'énergie, prix, cuisson de la viande et des œufs, mêmes nombres en français et en anglais, dessin présent.
- 5 040 semaines de meal prep tirées au sort (végétarien, végan, sans porc, sans plaque, avec et sans congélateur) : aucune boîte mangée après sa limite.
- 13 scénarios nouveaux (session, 2ᵉ session décalée, rangement, congélateur, boîte du jour, retard de plus de 2 heures, recette du plan, collections, aliments) et les 15 anciens.
- Pages à 320, 360, 820 et 1280 px, français et anglais ; mise à jour depuis la version 6 sans perte de données ; hors ligne.
- Page des recettes avec un processeur ralenti 4 fois : environ 0,1 s, contre près d'1 s avant.
- Les recettes n'ont pas été cuisinées par l'équipe, et rien n'a encore été vu sur un vrai téléphone.

**Faites sur les finitions, version 6 (ordinateur seulement, 26 décembre 2026)**

- Textes français et anglais relus : guillemets, espaces insécables, pluriels, traductions littérales. Contrôle automatique des 79 adresses de pages dans les deux langues.
- 80 pages contrôlées comme en version 5, plus 13 pages à 320 px ; les 15 scénarios repassent ; mise à jour depuis la version 5 sans perte de données.
- Au clavier : l'anneau de focus a un contraste d'au moins 3 pour 1, en clair et en sombre.
- Animations avec un processeur ralenti 4 fois : 29 à 59 images par seconde en moyenne. Le retour à la liste des recettes garde un à-coup.
- Pas encore vu sur un vrai téléphone. L'aperçu de partage se vérifie une fois en ligne.

**Faites sur la refonte visuelle, version 5 (ordinateur seulement, 26 décembre 2026)**

- 80 pages contrôlées (360, 820 et 1280 px, français et anglais) : aucun débordement, aucun texte superposé, aucune image manquante, aucune erreur.
- Les 15 scénarios de la version 4 repassent, animations actives ; contraste en clair et en sombre ; mise à jour depuis la version 4.2 en ligne sans perte de données ; hors ligne.
- Pas encore vu sur un vrai téléphone.

**Faites sur la version 4 (ordinateur seulement)**

- 19 adresses de pages, en français à 360 et 1280 px, en anglais à 360 et 820 px, en mode clair : aucun débordement.
- Mode sombre : contrastes mesurés sur 13 pages en français, plus quelques captures.
- Plat fait avec des restes : jamais suivi une deuxième fois depuis une recette.
- Semaine prévue : jours entre deux usages d'une même boîte ouverte ; « Tu pars ? » avec un retour avant, entre et après les dates.
- Compte à rebours avant, pendant et après 2 heures ; reste périmé ; minuteur ; portions × 2 et × 4 pour les 37 recettes.
- Passage de la version 3 à la 4 sans perte de données ; hors ligne ; position refusée ou acceptée ; sauvegarde et restauration.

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
| Recette nouvelle ratée ou prix faux | Perte de confiance | Recettes à cuisiner par l'équipe, prix annoncés comme estimés |
| Portions mal estimées | Bilan inexact | Fourchettes, estimations annoncées dans l'application |
| Journal trop long à remplir | Abandon | Plats récents, copie de la veille, profil facultatif |
| Offre périmée ou resto U fermé | Déplacement inutile, perte de confiance | Date de vérification affichée, date de fin, relecture à chaque rentrée |
| Peu de participants aux actions | Impact faible | Associations étudiantes et CROUS à contacter |

## 14. Livrables

| Livrable | État |
|---|---|
| Application web, version 4 | ✅ en ligne sur GitHub Pages |
| Refonte visuelle, versions 5 et 6 | ✅ en ligne sur GitHub Pages |
| Recettes, nutrition et meal prep, version 7 | ✅ en ligne sur GitHub Pages |
| Corrections après une relecture critique, version 8 | ✅ en ligne sur GitHub Pages |
| README technique | ✅ |
| Cahier des charges | ✅ ce document |
| Carte de recettes à QR code | ⬜ |
| Déroulé de l'atelier | ⬜ |
| Bilan de la collecte et des ateliers | ⬜ |

## 15. Reste à faire, par ordre de priorité

1. Cuisiner quelques recettes nouvelles et comparer les prix à de vrais tickets de caisse.
2. Relire les 8 sources du § 8 et régler le point faible ; vérifier les deux remises de supermarché.
3. Essayer l'application sur de vrais téléphones, puis avec quelques étudiants.
4. Publier l'application : le QR code a besoin de son adresse définitive.
5. Créer la carte de recettes et le déroulé de l'atelier.
6. Fixer les dates et les lieux, puis les ajouter dans l'application.
7. Compléter ce document : équipe, encadrant, échéances, cibles et budget.
