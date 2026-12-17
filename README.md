# OPLI TV · Espace client

Fiche de passation pour le développeur, mise à jour le 17 décembre 2026.

## 1. En bref

- **Site statique** : un seul fichier `index.html` (HTML, CSS et JavaScript intégrés), le dossier `img/` et `logo-oplitv.png`. Pas de build, pas de dépendance.
- **Hébergement** : Vercel, projet `opli3/espace-client`. La protection d'accès Vercel (Deployment Protection) est activée.
- **Déploiement** : automatique. Chaque commit sur la branche `main` du dépôt GitHub `juleqs/espace-client` met le site en ligne en une minute environ.
- **État** : le design est validé. Tout est cliquable, mais les données sont des **exemples** et rien n'est envoyé à un serveur.

## 2. Navigation

Routage par ancre (`#`) via la fonction `route()` :

| Ancre | Page |
|---|---|
| `#connexion` | Connexion par e-mail |
| `#accueil` | Accueil : Mon espace, raccourcis, présentation, canal Telegram |
| `#acces` | Mes accès : générer une nouvelle URL, identifiants, renouvellement, expiration |
| `#abonnement` | Mon abonnement : jours restants, utilisateur, formule, connexions |
| `#tutoriels` et `#tuto-<appareil>` | Tutoriels vidéo et pages par appareil (Smart TV, iPhone, Android, Fire TV…) |
| `#avenir` | À venir sur vos chaînes |
| `#depannage` | Bug : assistant de résolution pas à pas, et « Mes demandes » |
| `#assistance` | Assistance : Telegram, guide vidéo, diagnostic guidé, canal officiel |
| `#parrainage` | Parrainage : partage du code et suivi du dossier |

Éléments présents sur toutes les pages : la bulle « Conseiller OPLI » (activation d'adresse MAC, installation, renouvellement, parrainage, assistance), le mode sombre et le menu du profil (e-mail, photo, déconnexion).

## 3. Ce qui est en démo (à brancher)

Les points d'accroche sont déjà prévus dans le code, avec des commentaires « Production : … ».

| Élément | Aujourd'hui | Prévu pour la production |
|---|---|---|
| Connexion | E-mail gardé dans `sessionStorage` (`opli_email`) | `POST /api/auth/code` puis `POST /api/auth/verify` (code à 6 chiffres, cookie de session) |
| Comptes du client (même e-mail) | Deux comptes d'exemple | `window.OPLI_ACCOUNTS=[{user, exp:'AAAA-MM-JJ', created?, f, cu, cm}]` : menu du profil « Mes comptes » et carte Mon abonnement |
| Données du client | Valeurs d'exemple | Variables injectées par le serveur : `window.OPLI_EMAIL`, `OPLI_USER`, `OPLI_PASS`, `OPLI_EXPIRY` (AAAA-MM-JJ), `OPLI_EXP_REQ`, `OPLI_CREATED`, `OPLI_CONN_MAX`, `OPLI_CONN_USED` |
| Générer une nouvelle URL | Fenêtre de démonstration, adresses d'exemple | À définir |
| Activation d'adresse MAC | `localStorage` (`opli_mac`) | `POST /api/mac` {application, mac} |
| Demandes de contenu (film, série) | `localStorage` (`opli_demandes`) | `POST /api/demandes` |
| Suivi du parrainage | `localStorage` (`opli_dossiers_v2`) | À définir |
| Mode sombre, photo de profil | `localStorage` (`opli_theme`, `opli_avatar`) | Peut rester en local |
| À venir sur vos chaînes | Programme d'exemple | À définir |

Aucune de ces routes `/api/…` n'existe encore.

## 4. Contenus à fournir

- **Lien du canal Telegram officiel** : les deux boutons « Rejoindre » (`data-soon`) affichent pour l'instant « Lien du canal Telegram à ajouter ».
- **Vidéos** : les emplacements `data-video` (présentation, tutoriels) affichent « Vidéo à brancher ». Le guide vidéo Telegram de la page Assistance est une animation provisoire, à remplacer par la vraie vidéo.
- **Tutoriels à vérifier** : les étapes d'IBO Player, d'IBO Pro Player et de Smarters Player Lite (iPhone, Android, Fire TV) viennent des tutoriels OPLI. Celles de BOB Player, Zen IPTV, Apple TV, Android TV et PC n'ont pas été vérifiées.
- **Coordonnées utilisées** : WhatsApp +33 7 49 19 49 19 (`wa.me/33749194919`), Telegram `t.me/oplitv`, codes OPLI10 (parrainage) et FIDELE10 (renouvellement).

## 5. Avant la mise en production

- Passer le dépôt GitHub en **privé**.
- Ne jamais mettre de mot de passe, de clé ou de donnée client dans `index.html` : tout doit venir du serveur.
- Prévoir les mentions légales et la gestion des données personnelles (RGPD).
- Vérifier les droits d'utilisation des images d'affiches et des noms de chaînes affichés, ainsi que les droits de diffusion des contenus proposés.

## 6. Modifier le site

1. Modifier `index.html` (directement sur GitHub ou en local).
2. Faire un commit sur `main`.
3. Vercel met le site en ligne automatiquement.

Toutes les règles de style finales se trouvent dans les derniers blocs, juste avant `</body>` : `<style id="premium">` (version premium : fond, verre dépoli, carte jours restants, ajouter un appareil, mes comptes) suivi de son `<script>`.

Liens WhatsApp pré-remplis (wa.me/33749194919) : renouvellement, ajout d'un appareil (-10 %), ajout d'un compte.

## 7. Connexion réelle (Supabase)

- Configuration en haut de `index.html` : `window.OPLI_SB={url, anon}` (projet « Espace client admin »). Vide = mode démo.
- Avant d'envoyer le code, le site appelle la fonction `public.email_autorise(e)` : seules les adresses présentes dans `admin_abonnements` reçoivent un code (modèle d'e-mail « Magic link or OTP » de Supabase, envoyé via Resend).
- Après vérification du code, le site lit `admin_abonnements` (`identifiant`, `expiration`) ; la règle RLS `client_lit_son_abonnement` limite la lecture à la ligne du client connecté.
- Le compte à rebours est calculé à partir de `expiration` et de la date du jour.
- Les identifiants de playlist (mot de passe, URL) ne sont pas branchés : la page Mes accès affiche encore des valeurs d'exemple.
