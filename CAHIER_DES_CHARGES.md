# Cahier des charges : The LastCrumb

*Cook smart. Waste zero. Feed each other.*

| | |
|---|---|
| Projet | Projet d'engagement citoyen : fait par trois étudiants, pour les étudiants |
| Application | <https://amine-ouqlani.github.io/LastCrumb/>, version 11 en ligne depuis le 1er janvier 2027 |
| Date du document | 1er janvier 2027 |
| Porteur | Ahmed Amine Ouqlani ; équipe de trois étudiants, noms et rôles des deux autres : *à remplir, avec leur accord* |
| Structure qui porte le projet (association, école) | *à remplir* |
| Encadrant, barème, date de rendu | *à remplir* |

**État :** ✅ fait et testé dans le navigateur · 🟡 fait en partie · ⬜ à faire.

> **Où en est le projet.** L'application est en ligne. Sur le terrain, rien n'est encore fait : ni atelier, ni collecte, ni enquête, ni partenaire. Le § 11 dit comment agir et mesurer, le § 15 par quoi commencer.

---

## 1. Contexte et problème

1. **Gaspillage.** On jette des aliments encore bons parce qu'on confond DLC et DDM, qu'on range mal un petit frigo ou qu'on doute d'un reste. *Hypothèse, à vérifier.*
2. **Repas achetés tout prêts.** Sans bases de cuisine, sans temps ni idées, on mange plus cher et moins équilibré. *Hypothèse, à vérifier.*
3. **Précarité.** En 2024, 29,6 % des étudiants étaient en insécurité alimentaire. 11,7 % ont demandé une aide sans l'obtenir ou en auraient eu besoin ([OVE, *Cahiers*, juillet 2026, p. 71](https://www.enseignementsup-recherche.gouv.fr/sites/default/files/2026-09/OVE%20-%20Cahiers%20de%20l%27OVE%20-%20juillet%202026%20-%20Bien-e%CC%82tre%20et%20sante%CC%81%20des%20e%CC%81tudiants_0.pdf), 5 242 étudiants pour cette partie). *Hypothèse, à vérifier :* savoir où sa liste de courses coûte moins cher aide un étudiant à petit budget. Celui qui n'a plus rien a besoin d'une aide, pas d'un comparateur : la page des prix renvoie donc vers le repas à 1 € et les aides.

**Lien avec les objectifs de développement durable.** Le projet agit à petite échelle pour la cible 12.3 : d'ici 2030, diviser par deux les déchets alimentaires par habitant dans la distribution et la consommation ([ministère de la Transition écologique](https://www.statistiques.developpement-durable.gouv.fr/edition-numerique/economie-circulaire/9-gaspillage-alimentaire)).

## 2. Objectifs

| Objectif | Comment on le mesure (§ 11.2) | Cible (proposition, à valider par l'équipe) |
|---|---|---|
| Moins jeter | Observation de ses propres restes, avant et après | 3 volontaires vont au bout des deux semaines d'observation |
| Décider seul si un aliment est encore bon | Test avec des étudiants | au moins 4 testeurs sur 5 trouvent la réponse sans aide |
| Apprendre à cuisiner ses restes | Atelier | 1 atelier, 8 participants |
| Soutenir les étudiants en difficulté | Bénévolat, puis collecte | 1 séance avec une association existante ; kilos : à fixer avec elle |
| Vérifier nos hypothèses | Questionnaire | 20 réponses |

Ces nombres ne viennent d'aucune norme. L'application ne collecte rien : toutes les mesures viennent du terrain.

## 3. Public

- **Principal :** étudiants qui cuisinent peu, avec un petit budget et un petit frigo.
- **Aussi :** étudiants qui reçoivent un panier solidaire, participants aux ateliers, étudiants étrangers (tout existe en anglais et en espagnol ; les fiches à imprimer, en français et en anglais).
- **Usage :** téléphone à la main, dans la cuisine ou au supermarché, parfois sans réseau.

## 4. Périmètre

**Compris :** une application web gratuite, en français, en anglais et en espagnol, avec les prix réels et les magasins de 225 villes ; des ateliers d'une heure, « Cuisine étudiante à 1,50 € » ; des collectes solidaires, avec une carte de recettes dans chaque panier.

**Exclu volontairement :**

- comptes, serveur, publicité, suivi des visiteurs ;
- avis médical, régime, objectif de poids, IMC ;
- durées inventées pour les produits crus : l'étiquette décide, ou la règle officielle quand il n'y a pas d'étiquette ;
- règles sur les moisissures ; liste complète des aliments à éviter pour les personnes fragiles : l'application prévient et renvoie à la page officielle ;
- remplacer les associations : l'application aide après le panier (quoi cuisiner, combien de temps garder) et renvoie vers elles.

## 5. Exigences fonctionnelles

Version 9 : 209 recettes, 39 aliments dans le guide, 141 aliments dans la table nutritionnelle (version 8 : 190, 38 et 141). F48 à F51 datent de la version 10, F52 à F69 de la version 11. Les états ci-dessous sont ceux de la version 11 : elle a les mêmes 209 recettes, toutes relues une par une comme en cuisine.

### 5.1 Ce soir et « Encore bon ? »

| N° | Exigence et critère | État |
|---|---|---|
| F25 | Le frigo de l'accueil montre les restes, du plus urgent au moins urgent | ✅ |
| F44 | Première visite : une phrase dit à quoi sert l'appli ; toucher 2 ou 3 aliments donne trois recettes | ✅ |
| F45, F46 | Un compte à rebours par plat ; rien ne disparaît sans un choix ; « Annuler » pendant 8 secondes | ✅ |
| F26 | « Tout juste cuit » : restes au frigo avant 2 heures, sinon on jette | 🟡 rappel par le calendrier à essayer sur téléphone |
| F27 | « C'est au frigo » ajoute le reste au suivi, avec sa durée | ✅ |
| F28 | Notification par un relais en ligne (`relais/`) | 🟡 prototype, pas relié |
| F1, F2 | Chercher un aliment et lire une réponse claire : durée ou type de date, zone du frigo, congélation, lavage | ✅ |
| F3, F4 | Expliquer DLC et DDM ; dire quoi laver et quoi ne jamais laver, avec la raison | ✅ |
| F5 | Chaque règle montre sa source, et chaque page citée a été lue | ✅ |

### 5.2 Cuisiner

| N° | Exigence et critère | État |
|---|---|---|
| F6 | « Tu as quoi ? » : les recettes les plus proches d'abord, avec ce qui manque ; jamais de réponse vide | ✅ |
| F7 | Recettes courtes (35 min au plus) et peu chères (prix estimés par portion, pas un total en caisse) | ✅ |
| F8 | Filtres : matériel, 10 minutes, végétarien, végan, sans porc, favoris ; collections | ✅ |
| F9, F30 | Une page par recette, portions de 1 à 4 ; tout ce qu'une étape demande est listé | ✅ |
| F29 | Pas à pas avec minuteurs, retrouvé après fermeture | ✅ |
| F10 | Liste de courses avec quantités et rayons | ✅ |
| F52 | Ajouter un article libre à la liste (lessive, café…) ; il n'entre pas dans le calcul du prix, et la page le dit | ✅ |
| F53 | Envoyer sa liste par un lien : tout est dans l'adresse, rien ne passe par un serveur ; celui qui l'ouvre choisit de l'ajouter ou non | ✅ |
| F54 | « J'évite… » : écarter les recettes qui contiennent, ou peuvent contenir, un allergène choisi. Dans le doute, la recette est écartée ; l'application ne dit jamais qu'un plat est sans danger et renvoie aux étiquettes | ✅ |
| F55 | « Il te manque quelque chose ? » : par quoi remplacer un ingrédient, sans contredire le régime ou les allergènes choisis | ✅ idées de l'équipe, pas cuisinées |
| F56 | Filtres « un seul feu » et « peu de vaisselle » | ✅ |
| F57 | Dîners prévus avec un budget : le coût est recalculé en paquets entiers ; si c'est impossible, la page le dit | ✅ |
| F58 | Une note personnelle par recette ; lecture des étapes à voix haute par le téléphone | ✅ voix à essayer sur téléphone |
| F59 | « Premiers pas » : dix fiches pour qui n'a jamais cuisiné | ✅ |
| F60 | « Le placard de départ » : quoi acheter en arrivant, avec les prix relevés | ✅ |
| F61 | « Recettes du panier » : cocher ce qu'un colis contient, voir les plats possibles et ce qu'il en restera | ✅ |
| F62 | Prix qui monte ou qui baisse, sur les mêmes produits, quand l'écart dépasse 2 % | ✅ |
| F48 | « Où l'acheter ? » : l'étudiant choisit sa ville ; seuls les magasins situés dans les limites de la commune apparaissent (225 villes ayant un lieu Crous, 11 enseignes ou formats comparés, plus Aldi et Lidl sans classement) | ✅ |
| F49 | Comparer les enseignes sur des produits au même code-barres, puis le coût de la liste dans un magasin ou dans deux, en paquets entiers, prix au kilo affiché | ✅ |
| F50 | Chaque prix est un relevé réel : produit, lieu, date, lien vers le relevé. Un prix absent est dit, jamais estimé ; un prix de plus de six mois disparaît ; aucune promotion sans date de fin | ✅ |
| F51 | Mettre les prix à jour sans saisie à la main | ✅ tâche GitHub chaque lundi (`.github/workflows/prix.yml`), premier passage vérifié le 28 décembre 2026 ; à la main : `outils/prix.py` |
| F31, F42 | Dîners prévus et idées qui finissent les boîtes ouvertes | ✅ |
| F38 | Nutrition et allergènes de chaque recette ; calories masquables partout | ✅ |
| F39, F41 | Cuisiner en avance : 5 midis, ou midis et soirs ; chaque boîte est suivie | ✅ |
| F40 | Aucune boîte ne dépasse 48 heures (féculents, soupes, purées) ou 3 jours ; au-delà, congélateur ★★★★ | ✅ |
| F43 | Passeport de cuisine par pays | ✅ |

### 5.3 Journal des repas (facultatif)

| N° | Exigence et critère | État |
|---|---|---|
| F11, F12 | Noter ses plats, ou en composer un | ✅ |
| F13, F14 | Voir l'équilibre du jour et les repères du § 6.2, avec leur source | ✅ |
| F15 | Estimer une fourchette d'énergie et une référence en protéines | ✅ |
| F16, F17 | 3 améliorations au plus, sur des plats vraiment notés | ✅ |
| F18 | Profil facultatif, calories masquables, bouton d'effacement | ✅ |

### 5.4 Frigo

| N° | Exigence et critère | État |
|---|---|---|
| F19 | Plan du frigo ; l'étudiant indique sa zone la plus froide | ✅ |
| F20 | Suivi des restes et produits ouverts. Plat cuit : la durée du guide. Produit acheté : la date de l'emballage ou les jours après ouverture, la plus proche gagne. Nom inconnu : aucune durée inventée | ✅ |
| F21 | Compteurs « Mangé » et « Jeté » | ✅ |
| F32 | « Tu pars ? » : la liste de ce qui n'attendra pas | ✅ |
| F63 | Ajouter un reste courant en un appui | ✅ |
| F64 | Bilan du mois : ce qui a été mangé et jeté, sur ce téléphone seulement ; aucun total d'argent inventé | ✅ |

### 5.5 Bons plans et projet

| N° | Exigence et critère | État |
|---|---|---|
| F33, F34 | Repas à 1 € (conditions, source) ; lieux Crous par nom ou distance, la position reste dans le téléphone | ✅ |
| F35 | Invendus, aides et remises : conditions, source et date de vérification ; une offre finie disparaît ; liens vers les promos officielles d'Aldi, Lidl et Auchan | ✅ relu le 31 décembre 2026 |
| F65 | Affiche A4 avec QR code, étiquettes de frigo et règles d'hygiène en dessins, à imprimer | ✅ français et anglais |
| F66 | Espagnol, avec les mêmes nombres et les mêmes durées que l'anglais (contrôlé par un test) | 🟡 à relire par une personne hispanophone ; l'application le dit |
| F67 | « Ce que l'appli sait de toi » : la liste de tout ce qui est gardé, et un bouton pour tout effacer | ✅ |
| F68 | Contrôle de tous les liens chaque semaine | 🟡 prêt, tournera après la publication |
| F69 | Garde-fou des prix : le fichier du lundi est refusé s'il change trop d'un coup | ✅ testé avec de faux fichiers abîmés |
| F36 | Produits de saison (ADEME) | ✅ |
| F23 | Orienter vers une aide : service social du Crous d'abord, puis les associations | ✅ Crous en premier (aide ponctuelle, téléphone, source lue le 27 décembre 2026), puis Cop1, Linkee, AGORAé |
| F22 | Ateliers et collectes : date, lieu, inscription | 🟡 aucune date, et l'appli le dit : « Rien n'est encore fixé » ; les trois fiches du `kit/` sont reliées |
| F47 | Dire l'état réel du projet ; donner un aliment, donner du temps, partager l'appli | ✅ « Donner un aliment » (HopHopFood), « Donner deux heures » (Cop1), « Demander de l'aide » |
| F24, F37 | Toutes les sources avec leur statut ; copie de ses données dans un fichier | ✅ |

## 6. Règles de calcul du bilan

### 6.1 Données de départ

- Énergie, protéines, glucides, lipides et fibres : **table Ciqual 2025 de l'ANSES**.
- **Estimations de l'équipe, pas des chiffres officiels :** grammes par portion, poids d'une pièce ou d'une boîte, aliment sec une fois cuit, composition des plats. Petite portion × 0,7, grande × 1,4, un verre 200 ml. Le sel n'est pas affiché.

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
- **Fourchette par jour** : ce résultat × activité (FAO/OMS/UNU, 2004) : 1,40 à 1,69 surtout assis ; 1,70 à 1,99 actif ; 2,00 à 2,40 très intense. Sexe non précisé : la fourchette couvre les deux formules.
- **Protéines** : 0,83 g par kg et par jour (ANSES).

### 6.4 Règles de prudence

- Les résultats par jour n'utilisent que les jours cochés « J'ai tout noté ».
- Un minimum par semaine n'est déclaré manquant qu'une fois la semaine finie, avec des repas notés sur au moins 5 jours. Un maximum est signalé dès qu'il est dépassé.
- L'application dit seulement « probablement pas assez ». Au-dessus de la fourchette, elle reste neutre et ne conseille jamais de maigrir.
- Poids bas pour la taille : jamais « atteint » pour l'énergie ou les protéines, et un message oriente vers le service de santé étudiante.
- Moins de 18 ans : ni repères ni calcul. Plus de 59 ans : pas de calcul d'énergie ni de protéines.
- Végétariens : aucune idée à base de viande ou de poisson, et pas de repère sur ces aliments.
- Le bilan ne s'applique pas en cas de grossesse, d'allaitement ou de maladie.

## 7. Exigences non fonctionnelles

| N° | Exigence | Critère | État |
|---|---|---|---|
| N1 | Gratuité | Site statique, hébergé gratuitement | ✅ |
| N2 | Vie privée | Ni compte ni suivi ; tout reste dans le navigateur ; la page n'a le droit de charger que ses propres fichiers (règle CSP) | ✅ |
| N3 | Hors ligne | S'ouvre sans réseau après une première visite | ✅ |
| N4 | Légèreté | Objectif de départ : moins de 50 Ko. À l'équipe de choisir : relever l'objectif ou réduire le contenu | 🟡 version 11 : environ 1 400 Ko, 600 Ko compressés, dont 145 Ko pour les trois photos et 65 Ko pour l'espagnol (version 10 : environ 1 300 Ko, 570 Ko compressés). Les magasins ne sont plus chargés que pour la ville choisie : 5 à 45 Ko |
| N5 | Téléphone d'abord | Aucun débordement à 360 px | ✅ |
| N6, N7 | Trois langues, lisible | Tout en français, en anglais et en espagnol ; rien sous 13 px ; clair et sombre | ✅ |
| N8 | Accessibilité | Contrastes, noms des boutons, titres, tailles des cibles, clavier, texte deux fois plus grand | 🟡 contrôlé par un test sur 24 pages, dans les trois langues ; essai avec un vrai lecteur d'écran à faire, aucune conformité déclarée |
| N9 | Vrais téléphones | Essai sur Android et iPhone | ⬜ |

## 8. Contenus et sources

Chaque règle d'hygiène cite sa source, lue directement. **Deux règles à connaître :**

- **48 h pour riz, pâtes, soupes et purées.** Le [recueil des associations de consommateurs](https://www.cher.gouv.fr/sites/default/files/contenu/telechargement/6809/40087/file/GBPH-conso.pdf), validé par l'ANSES (2013, p. 36), dit « 2 ou 3 jours » pour un plat chaud, sans nommer le riz. L'application garde le plus court, à cause de [*Bacillus cereus*](https://agriculture.gouv.fr/les-bacillus-cereus) (ministère de l'Agriculture).
- **Ne pas rincer la volaille crue.** Aucune page officielle française trouvée : la source est une association de consommateurs, UFC-Que Choisir, et l'application le dit.

Contrôle complet le 28 décembre 2026 : les règles ont été comparées aux pages officielles, et la plus prudente a été retenue. Corrigé dans la version 10.1 : œufs 2 semaines au plus, œuf sale ou fêlé jeté ; préparation aux œufs crus au frigo tout de suite ; congélation seulement en ★★★★ ; produits à la coupe 72 h, poisson et viande hachée 24 h ; conserve ouverte sans indication 48 h ; 1 heure au lieu de 2 par forte chaleur ; plats avec viande, poisson ou œuf dans la zone la plus froide ; toutes les personnes fragiles citées. Ce contrôle ne remplace pas la relecture par un professionnel de santé.

**Réglage actuel, à confirmer par l'équipe :** les restes d'un plat acheté chaud. Ici, l'application ne suit pas le texte le plus strict. Santé publique France admet 3 jours pour un plat cuisiné sans date ; un recueil validé par l'ANSES (2013) conseille de les jeter. L'application suit Santé publique France, donne 3 jours et dit que le plus prudent est de ne pas les garder.

**Offres et aides, relues le 31 décembre 2026 :** la remise d'Intermarché est retirée, car aucune page officielle lisible n'en donne le montant ; celle des Supermarchés Match est confirmée par son site jusqu'au 30 septembre 2027. Le repas à 1 € et l'aide ponctuelle renvoient à etudiant.gouv.fr. Le site lescrous.fr était en maintenance, retour annoncé le 4 janvier 2027.

**Prix et magasins :** Open Prices (Open Food Facts) et OpenStreetMap, licence ODbL ; contours des communes et adresses manquantes : services publics, Licence Ouverte. Les sites des enseignes et les comparateurs ne sont jamais copiés : leurs règles l'interdisent. **Contrôle du 28 décembre 2026 :** les 644 prix de la version 10 ont été relus un par un ; 14 étaient faux (mauvais produit ou mauvaise taille) et sont retirés. Le script refuse maintenant un relevé quand le texte de l'étiquette ou du ticket contredit le produit, ou quand le prix s'écarte trop du prix habituel du même code-barres. Au 1er janvier 2027, le fichier compte 737 prix pour 58 aliments ; les relevés arrivés depuis le contrôle ont été relus seulement par leur nom, leur taille et leur prix. Ces nombres changent chaque lundi. **Limites :** ce contrôle prouve la copie, pas le prix du jour ; les relevés viennent surtout de Lyon, Nancy et Grenoble ; le 28 décembre 2026, 22 villes sur 225 ont au moins un prix relevé sur place, pas Toulouse ; presque rien pour Aldi et Lidl ; entre deux enseignes à moins de 5 % d'écart, l'ordre n'est pas sûr.

## 9. Design

- **Principe :** la lumière du frigo la nuit. Fond aubergine, frigo ouvert et éclairé avec les vrais restes, une couleur franche par rubrique et par famille de plats.
- **Couleurs :** aubergine `#2B1238`, beurre `#FFCB3D`, tomate `#D23411`, glace `#BDE4F1`, rose radis `#FFB0C4`, vert `#17693F`. **Lettres :** Bagel Fat One et Figtree, licences libres.
- **Images :** chaque recette a son dessin, fait par le code à partir de ses ingrédients. **Exception, trois photos :** des gens ou des choses vraies, jamais un plat ; une pour l'atelier et une pour les dons dans « Le projet », une dans « Les aides ». Licences libres (Unsplash, Pexels) ; l'auteur et « Photo d'illustration » sont écrits dessous. Aucune autre ailleurs.
- **Règles :** phrases courtes, tutoiement, jamais culpabilisant ; boutons sur une ligne ; urgence écrite en mots ; rien ne bouge si le téléphone demande moins d'animations.
- **Fiches imprimées (`kit/`) :** même style, une page A4 par langue ; noir sur blanc, sauf l'affiche et les règles en dessins.

## 10. Architecture technique

HTML, CSS et JavaScript, sans framework ni dépendance extérieure. Le `README.md` décrit chaque fichier. Tout ce que l'étudiant saisit reste dans le `localStorage` de son navigateur : l'effacer supprime tout, et rien n'est synchronisé entre deux appareils.

## 11. Le terrain : agir, mesurer, transmettre

### 11.1 Actions

| N° | Action | Prêt | Manque | Faite |
|---|---|---|---|---|
| A1 | Atelier « Cuisine étudiante à 1,50 € », 1 heure, 8 personnes | [Fiche d'une page](https://amine-ouqlani.github.io/LastCrumb/kit/atelier.html), modèle jamais essayé | salle, date, équipe, assurance, accord de l'établissement, essai à blanc | ⬜ |
| A2 | Collecte de produits fermés et non périssables | liste « Quoi donner » dans l'appli, [affiche](https://amine-ouqlani.github.io/LastCrumb/kit/affiche.html) de l'application | association qui reçoit, lieu, date | ⬜ |
| A3 | Carte de recettes pour les paniers, avec QR code et adresse écrite | [Carte d'une page](https://amine-ouqlani.github.io/LastCrumb/kit/panier.html), 5 recettes de placard, modèle ; QR code vérifié sur l'impression | recettes à cuisiner par l'équipe, à accorder aux produits donnés | ⬜ |
| A4 | Enquête auprès des étudiants | [Questionnaire](https://amine-ouqlani.github.io/LastCrumb/kit/questionnaire.html), 6 questions, jamais distribué | essai sur 3 personnes, puis une promo | ⬜ |

Budget : *à remplir*. L'équipe commence par aider une association existante avant d'organiser sa propre collecte : elle connaît les règles des dons.

### 11.2 Mesurer

**a) Ses propres déchets, avant et après.** Méthode de l'ADEME, [« Ma recette anti-gaspi »](https://librairie.ademe.fr/ged/7342/transcription-infographie-recette-anti-gaspillage-methode-de-mesure.pdf), niveau débutant :

1. Pendant 7 jours, à chaque repas, noter dans un agenda ce qu'on a préparé et qu'on va jeter : une croix pour peu, plusieurs pour beaucoup.
2. Choisir un geste et le tenir une à deux semaines. Ici : suivre ses restes dans l'application.
3. Refaire les 7 jours de la même façon, dans une semaine de cours comparable, puis comparer.

Plus précis : la pesée, 14 jours avant et 14 jours après. Le niveau débutant ne compte pas les produits oubliés jamais cuisinés : les noter à part. Avec quelques volontaires et sans groupe de comparaison, on décrit ce qui a changé, on ne prouve pas que l'application en est la cause. Un volontaire peut aussi donner lui-même ses compteurs « Mangé » et « Jeté ».

| Volontaire | Croix avant | Croix après | Geste choisi | Dates |
|---|---|---|---|---|
| *à remplir* | | | | |

**b) Questionnaire anonyme.** Il doit pouvoir nous donner tort. Règles fixées avant de lire les réponses *(proposition)* :

- Question 2 : si « oublié », « pas le temps », « trop préparé » et « plus envie » dépassent ensemble « je ne savais pas » et « la date était passée », le constat 1 est faux ou secondaire.
- Question 3 : si la plupart choisissent « encore bon s'il est intact », la DDM est déjà comprise.
- Question 4 : si « pas le temps » et « pas envie » dominent « je ne sais pas quoi faire », les bases de cuisine ne sont pas le frein principal du constat 2.
- Question 5 : si « Non, aucune » arrive en tête, il faut changer le projet, pas la question.
- Tâche 3 du test (d) : si aucun testeur n'ouvre « Où l'acheter ? » de lui-même, ou si aucun ne changerait de magasin après l'avoir lu, le comparateur ne sert pas : on le retire ou on le réduit à la liste des magasins.

Date : *à remplir*. Nombre de réponses : *à remplir*. Toujours donner les deux avec le résultat : une promo n'est pas « les étudiants ».

**c) Atelier et collecte.**

| | À compter le jour même | Un mois après |
|---|---|---|
| Atelier | participants, portions mangées, boîtes emportées, kilos jetés, ticket de caisse, réponses aux 2 questions | « As-tu refait un plat ? Ranges-tu tes restes autrement ? » |
| Collecte | kilos reçus, kilos refusés, paniers remis par l'association | à l'association : « Qu'est-ce qui manquait ou n'a pas servi ? » |

Pour la question à un mois, le moyen de contact est volontaire, séparé des réponses, puis effacé : *à remplir*.

**d) Test avec 3 à 5 étudiants** qui ne connaissent pas l'application, un par un, sur leur téléphone. On ne les aide pas et on note : réussi seul, réussi avec aide, abandonné, et leurs mots exacts.

1. Regarde l'accueil dix secondes. À quoi ça sert ?
2. Il te reste du riz cuit hier soir. Jusqu'à quand peux-tu le manger ?
3. Trouve un plat avec ce que tu as chez toi. Où achèterais-tu ce qui manque, et pourquoi ?
4. Tu n'as plus d'argent pour manger. Où l'appli t'envoie-t-elle ?
5. Qu'est-ce que tu enlèverais ?

| Date | Avis reçu | Ce qu'on a changé |
|---|---|---|
| *à remplir* | | |

### 11.3 Passation

Responsable après l'équipe actuelle : *à remplir*. Accès à lui transmettre : dépôt du code, adresse du site, résultats des mesures.

**À vérifier à chaque rentrée :**

1. conditions et téléphone des aides, repas à 1 €, remises, puis la date de vérification dans `deals.js` ;
2. données : lieux Crous (`ru.json`, CNOUS) ; magasins (`outils/magasins.py`, une ou deux fois par an) ; prix (`prix.json`, refait chaque lundi par une tâche GitHub : regarder dans l'onglet Actions qu'elle passe) ;
3. sources du § 8 et tous les liens (`outils/liens.py`, lancé aussi chaque mercredi ; une dizaine de sites refusent les robots : les ouvrir à la main) ;
4. dates des ateliers et collectes (`EV` dans `data.js`), fiches du `kit/` ;
5. un parcours complet sur un téléphone, avec et sans réseau.

**Reprendre le projet :** copier le dépôt, lire le `README.md`, publier sur un hébergeur statique gratuit. Dans une copie (« fork »), la tâche du lundi est arrêtée : l'activer dans l'onglet Actions. Les avis d'échec vont à la dernière personne qui a modifié son horaire. Si elle s'arrête, l'application prévient au bout d'un mois et cache les prix de plus de six mois. Sans responsable, retirer les offres et les aides plutôt que laisser des informations périmées.

## 12. Vérifications

**Sur ordinateur seulement.** Depuis la version 11, tous les tests sont dans le dépôt (`tests/`, une seule commande : `node tests/lancer.mjs`) ; GitHub les relancera à chaque changement, une fois la version publiée.

- version 11 : 209 recettes relues comme en cuisine et corrigées ; allergènes, remplacements, budget, liens de liste et panier sur des cas fixes ; espagnol comparé à l'anglais phrase par phrase ; accessibilité (N8) ; mise à jour depuis la version 10.1 sans perte ; 66 liens, 56 vérifiés par le script, 10 à ouvrir à la main, aucun mort ;
- version 10.1 : règles d'hygiène comparées aux pages officielles et prix relus (détail au § 8), mêmes tests que la version 10, 743 relevés et 3 816 magasins ;
- version 10 : calculs du comparateur sur des cas fixes, 644 relevés et 3 871 magasins contrôlés, parcours cliqué, prix périmés, hors ligne, mise à jour depuis la version 9 sans perte ;
- version 9 : tests de données, parcours cliqués, mise à jour depuis la version 8 sans perte, 209 recettes imprimées sur une page, écrans de 320 à 1280 px, clair et sombre, dans les deux langues ;
- version 8 : tests de données (durées du guide pour ses 38 aliments, recettes proposées, ingrédients et temps des étapes), parcours cliqués, mise à jour depuis la version 7 sans perte ;
- version 7 : 5 040 semaines de boîtes tirées au sort, sans dépassement de durée ; pages contrôlées de 320 à 1280 px, dans les deux langues ; hors ligne.

**Faites sur le kit :** impression en PDF, une page A4 par langue ; quantités calculées par l'application elle-même.

**À faire :** vrais téléphones ; test avec des étudiants (§ 11.2) ; recettes cuisinées par l'équipe ; relecture du bilan par un professionnel de santé ; lecteur d'écran.

## 13. Risques

| Risque | Réponse |
|---|---|
| Règle d'hygiène fausse ou périmée | Sources officielles, statut affiché, « dans le doute, on jette » |
| Allergie ou intoxication pendant un atelier | Allergies demandées à l'accueil, étiquettes affichées, règles de la fiche, accord de l'établissement |
| Bilan pris pour un avis médical | Règles du § 6.4, renvoi vers le service de santé étudiante |
| Recette ratée, prix faux | Recettes à cuisiner par l'équipe, prix annoncés comme estimés |
| Offre ou aide périmée | Date de vérification affichée, contrôle à chaque rentrée |
| Prix d'une autre ville pris pour celui du magasin | « Vu à… le… » sous chaque prix, « à titre indicatif » ; relevé de la ville utilisé en priorité |
| Allergène oublié par le filtre | Le doute écarte la recette ; « lis toujours les étiquettes » ; jamais le mot « sans danger » |
| Espagnol mal traduit | Nombres et durées contrôlés par un test ; avertissement affiché ; relecture à prévoir |
| Produits confondus | Règles par aliment (nom, catégorie, taille du paquet), liste relue à la main le 28 décembre 2026 ; à relire après chaque changement de règle |
| Peu de participants | Commencer avec une association existante |
| Personne pour reprendre | § 11.3 |

## 14. Livrables

| Livrable | État |
|---|---|
| Application web | ✅ version 11 en ligne |
| README et cahier des charges | ✅ |
| Fiche d'atelier | 🟡 modèle écrit, atelier jamais animé |
| Questionnaire | 🟡 modèle écrit, jamais distribué |
| Carte de recettes pour les paniers | 🟡 modèle écrit, recettes pas encore cuisinées |
| Affiche, étiquettes de frigo, règles en dessins | ✅ prêtes à imprimer |
| Poster, diapositives, oral de 3 minutes, résumé de 2 pages | ✅ préparés, hors du dépôt ; noms et résultats à compléter par l'équipe |
| Tableur des mesures | ✅ vide, prêt à remplir |
| Bilan des actions et des mesures | ⬜ |

## 15. Reste à faire

**Première semaine, tout à distance**

| Jour | Action | Fait |
|---|---|---|
| 1 | Demander à l'encadrant : critères, date de rendu, preuve attendue | ⬜ |
| 1 | Essayer la méthode d'observation dans sa propre cuisine pendant 7 jours. Le vrai « avant » se fait en semaine de cours (§ 11.2) | ⬜ |
| 2 | Équipe de trois : écrire les noms et un rôle par personne, avec leur accord | ⬜ |
| 3 | Écrire à **une** association, par exemple [Cop1](https://cop1.fr/devenir-benevole/) : « Peut-on vous aider une fois ? Que manque-t-il dans vos paniers ? » | ⬜ |
| 4 | Essayer le questionnaire sur 3 personnes, corriger, puis l'envoyer à une promo. À distance : recopier les 6 questions dans l'outil d'enquête de l'établissement, sans demander ni nom ni adresse | ⬜ |
| 5 | Rouvrir [lescrous.fr](https://www.lescrous.fr/) après le 4 janvier et vérifier que le lien marche | ⬜ |
| 6 | Cuisiner le dahl de la fiche pour deux, garder le ticket, noter le temps réel | ⬜ |
| 7 | Préparer le message pour la salle : assurance, règles d'hygiène, accessibilité | ⬜ |

**Ensuite, dans l'ordre**

1. Une séance de bénévolat avec l'association.
2. Le test avec 3 à 5 étudiants, puis les changements dans l'application.
3. L'atelier : essai à blanc pour 8, puis date et lieu dans l'application.
4. La carte de recettes, avec des plats déjà cuisinés, puis la collecte.
5. Le bilan, avec les nombres du § 11.2, même s'ils nous donnent tort.
