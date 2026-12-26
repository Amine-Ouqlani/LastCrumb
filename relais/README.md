# Relais des rappels : étape 1 de la v4

Prototype séparé de l'application. Il répond à une seule question : **un rappel programmé arrive-t-il à l'heure sur un Android et un iPhone, écran verrouillé ?**

**Réussi si** au moins 9 rappels sur 10 arrivent avec moins de 10 minutes de retard, sur chaque téléphone.

## Comment ça marche

1. Le téléphone garde ses messages et envoie au relais son adresse de notification et une liste d'heures.
2. À l'heure dite, le relais envoie un signal **vide** à Google, Apple, Mozilla ou Microsoft.
3. Le téléphone se réveille et affiche le message qu'il avait gardé.

| Le relais connaît | Le relais ne connaît pas |
|---|---|
| L'adresse de notification du téléphone et les heures d'envoi | Le texte, le plat, le nom, l'e-mail |

Après le dernier rappel, il efface l'adresse et les heures. Il garde seulement le code de la dernière réponse et sa date, rangés sous une empreinte de l'adresse. Comme tout site, Cloudflare voit aussi l'adresse IP des téléphones.

## Mise en ligne

1. Créer un compte gratuit sur https://dash.cloudflare.com/sign-up. L’offre gratuite suffit : si une carte bancaire est demandée, ne pas la donner et s’arrêter là.
2. Dans PowerShell, depuis ce dossier `relais` :
   - `npx.cmd wrangler@4.177.0 login` ouvre le navigateur pour autoriser l'accès ;
   - `npx.cmd wrangler@4.177.0 deploy` met en ligne et affiche l'adresse du site.
3. Au premier envoi, Cloudflare peut demander un sous-domaine `….workers.dev`. Il est public : ne pas y mettre son nom. Il se change dans « Workers & Pages », puis « Change » à côté de « Your subdomain ».

Aucune clé à recopier : le relais crée la sienne au premier usage et la garde.

## Essai sur les téléphones

1. Ouvrir l'adresse sur le téléphone. Android : Chrome. iPhone (iOS 16.4 ou plus) : Partager, « Sur l'écran d'accueil », puis ouvrir depuis l'icône.
2. « Autoriser les rappels », puis « Un rappel dans 1 minute ». Verrouiller l'écran et vérifier que le message est bien **visible** sur l'écran verrouillé : la page mesure la réception, pas ce que tu vois.
3. « La série : 10 rappels en 3 heures ». Verrouiller le téléphone et ne plus y toucher.
4. À la fin, « Copier les résultats » et les noter ici.

| Téléphone | Date | Reçus à moins de 10 min | Plus grand retard | Boutons visibles dans la notification ? |
|---|---|---|---|---|
| Android | | /10 | | |
| iPhone | | /10 | | |

Si un essai échoue sur Android, regarder d'abord l'économie de batterie de Chrome et le mode « Ne pas déranger ».

## Déjà vérifié sur ordinateur (26/12/2026)

- Relais en local : heures respectées, signature valide, envoi vide, annulation, remplacement, téléphone disparu, reprise après une panne, adresses étrangères refusées (`test.mjs`).
- Page : autorisation, série de 10, réponse par bouton, effacement, signal perdu sans décaler les suivants, largeur 360 px.
- Un vrai rappel reçu dans Edge, par le service de Microsoft, 1 seconde après l'heure prévue.
- **Pas encore vérifié :** Android, iPhone, écran verrouillé, relais en ligne.

## Limites du prototype

- 12 rappels au maximum par téléphone, 8 jours à l'avance au plus. Un signal non livré est abandonné après 1 heure.
- Pas de limite globale contre les abus : à ajouter avant un usage public.
- Pour tout supprimer en ligne : `npx.cmd wrangler@4.177.0 delete`.
