# SBD.re — classements et records du powerlifting réunionnais

Site statique publiant les classements et records de force athlétique (squat,
développé couché, soulevé de terre) de La Réunion, à partir des seuls résultats
officiels de compétition.

- **Techno** : [Astro](https://astro.build) en sortie statique, TypeScript, CSS écrit à la main.
- **Données** : le jeu public d'[OpenPowerlifting](https://www.openpowerlifting.org), vérifié chaque jour et régénéré dès qu'il change.
- **Hébergement** : mutualisé OVH, alimenté par GitHub Actions en SFTP (rsync sur SSH).

---

## Comment ça marche, en une image

```
   Dump OpenPowerlifting (168 Mo, 4 millions de lignes)
                    │
                    │  cron quotidien, 8 h à La Réunion, si l'empreinte a changé
                    ▼
        GitHub Actions ── update-data.mjs ──> src/data/results.json
                    │                                │
                    │                         commit SI changement
                    ▼                                │
        GitHub Actions ── astro build ──> dist/ ─────┘
                    │
                    │  rsync sur SSH (port 22)
                    ▼
          OVH /sbd-re/  ──>  https://sbd.re
```

Point important : **OVH ne fait aujourd'hui que servir des fichiers HTML**.
Aucun code ne s'exécute sur le serveur. Le mutualisé ne sait faire tourner que
du PHP, jamais du Node — c'est GitHub qui fait tout le travail, gratuitement.

Cela changera avec la partie communauté, qui ajoutera une petite API PHP devant
une base MySQL. Le classement **officiel** restera, lui, entièrement statique et
en lecture seule : ni panne de base ni faille de l'API ne peuvent l'altérer.
Voir [docs/communaute.md](docs/communaute.md).

---

## Démarrer en local

### Prérequis

- [Node.js](https://nodejs.org) 20 ou plus (le projet a été développé sur la 24).
- Git.

### Installation

```bash
npm install
```

### Lancer le site

```bash
npm run dev
```

Le site est alors sur <http://localhost:4321>. Toute modification de fichier se
répercute immédiatement dans le navigateur.

### Toutes les commandes

| Commande | Ce qu'elle fait |
|---|---|
| `npm run dev` | Serveur de développement, rechargement automatique |
| `npm run build` | Génère le site final dans `dist/` |
| `npm run preview` | Sert `dist/` comme le ferait OVH — à faire avant tout déploiement |
| `npm run check` | Vérifie les types TypeScript et les composants Astro |
| `npm run data:update` | Régénère `src/data/results.json` depuis OpenPowerlifting |
| `npm run data:explore` | Analyse le dump sans rien produire (outil de diagnostic) |
| `npm run fonts:update` | Retélécharge les polices et régénère `src/styles/fonts.css` |
| `node scripts/recap-scores.mjs --depuis <commit>` | Résume les nouveaux scores depuis un commit : résultats, records battus, nouveaux athlètes |

---

## Les données

### D'où elles viennent

Un unique fichier CSV public, téléchargé depuis OpenPowerlifting : environ
168 Mo compressés, 815 Mo une fois décompressé, 4 millions de lignes. Le script
le lit **en flux**, ligne par ligne : la mémoire du processus reste autour de
100 Mo quelle que soit la taille du fichier. Le charger entièrement ferait
saturer la machine.

Le dump est mis en cache dans `.cache/` (ignoré par git) et n'est retéléchargé
qu'au bout de 20 jours, ou avec `--force` :

```bash
node scripts/update-data.mjs --force
```

### Comment une compétition est reconnue comme réunionnaise

**C'est le cœur du projet, et il n'y a pas de solution automatique.** Le jeu de
données ne contient aucune information de région : le champ `MeetState` est
vide sur la totalité des 45 697 résultats de la fédération française. Vérifié,
pas supposé — c'est exactement ce que `npm run data:explore` a servi à établir.

Deux règles, dans cet ordre :

1. **Le nom contient « Réunion »** (sans tenir compte des accents ni de la
   casse). Couvre la majorité des championnats départementaux et régionaux.
2. **La compétition figure dans `data/meets-include.json`**, liste tenue à la
   main. Indispensable : *Open de la Fournaise*, *Bench Cup 974* ou
   *Fanm Kapab Contest* sont incontestablement réunionnais sans jamais nommer
   l'île. Sans cette liste, le site perdrait 14 compétitions sur 61.

**La ville n'inclut jamais une compétition à elle seule.** Saint-Denis,
Saint-Louis, Saint-Paul et Saint-Pierre existent aussi en métropole. Une
compétition organisée dans une commune réunionnaise mais dont le nom ne le dit
pas est simplement *signalée* dans `data/meets-candidates.json`, pour que tu
tranches.

### Les fichiers de `data/`

| Fichier | Qui l'écrit | Rôle |
|---|---|---|
| `meets-include.json` | **toi** | Compétitions à inclure que la règle du nom ne trouve pas |
| `meets-exclude.json` | **toi** | Compétitions à écarter, quoi qu'il arrive. A toujours le dernier mot |
| `meets-candidates.json` | le script | Compétitions à examiner. **Ne pas modifier** : réécrit à chaque exécution |
| `exterieur-exclude.json` | **toi** | Faux appariements dans les résultats hors de l'île (voir ci-dessous) |

### Les compétitions disputées hors de La Réunion

Les athlètes de l'île se déplacent, en métropole comme à l'étranger. Le script
récupère aussi ces résultats, dans `src/data/results-exterieur.json`, et les
affiche sur `/exterieur/` ainsi que sur chaque fiche d'athlète.

**Ils n'entrent jamais dans le classement ni dans les records**, qui
récompensent des barres soulevées sur un plateau réunionnais.

Techniquement, cela demande **deux passes** sur le dump : on ne connaît la liste
des athlètes réunionnais qu'après avoir parcouru l'ensemble du fichier, et
garder 4 millions de lignes en mémoire en attendant serait exclu.

**La limite à connaître.** Le rattachement se fait par le nom exact tel
qu'OpenPowerlifting l'écrit. Le projet distingue les homonymes par un suffixe
« #2 », mais il lui arrive de ne pas les avoir repérés. Un cas réel a été
constaté : des tournois lycéens texans attribués à un athlète réunionnais du
même nom. `data/exterieur-exclude.json` sert à corriger ces cas, par nom, par
fédération ou par date.

### Routine quotidienne

Le workflow s'occupe de tout, chaque matin. Ta seule tâche, occasionnelle :
trier les compétitions de `data/meets-candidates.json`. Tu n'as pas à aller
les chercher : dès qu'il y en a, une issue **« Compétitions à trier »** s'ouvre
sur GitHub et t'arrive par courriel. Pour chacune :

- **réunionnaise** → recopie l'entrée dans `meets-include.json` ;
- **métropolitaine** → recopie-la dans `meets-exclude.json` pour ne plus la revoir ;
- **doute** → laisse-la, elle n'est pas publiée.

Tu peux le faire directement sur github.com, avec le crayon du fichier. Dès
que le fichier arrive dans `main`, les données se régénèrent, le site se
redéploie, et l'issue se ferme quand la liste est vide.

Chaque lundi, s'il y a eu de nouveaux scores, une issue
**« Nouveaux scores »** les résume : voir [Automatisations](#automatisations).

### Périmètre retenu

- **Classement au total** : full power uniquement (`SBD`). Sur une compétition
  d'un seul mouvement, le « total » publié par OpenPowerlifting n'est que cette
  barre-là — le retenir mettrait un développé couché de 130 kg en concurrence
  avec un vrai total de 700 kg.
- **Records par mouvement** : tous les formats (`SBD`, `B`, `S`, `D`). Une barre
  compte dès lors qu'elle a été soulevée devant des juges. Le développé couché
  seul représente 26 des 61 compétitions de l'île.
- **Record au total** : full power uniquement, pour la raison ci-dessus.
- **Écartés** : disqualifications (dont dopage) et forfaits.

Le périmètre se règle en une ligne : la constante `EVENTS_RETENUS`, en tête de
`scripts/update-data.mjs`.

### Annoncer la prochaine compétition

Édite `src/data/next-meet.json` et passe `"annonce": true`. Le bloc disparaît
tout seul une fois la date passée. Ce fichier n'est jamais touché par le script :
les compétitions à venir n'existent pas dans OpenPowerlifting, qui ne publie que
des résultats passés.

---

## Déployer sur OVH

À faire une seule fois. Les étapes 1 à 3 sont de ton ressort : elles touchent à
ton compte OVH et à tes identifiants.

### 1. Créer un dossier et un utilisateur FTP dédiés chez OVH

Le site vit dans **son propre dossier** (`sbd-re`), pas à la racine de
l'hébergement. Deux avantages : il reste isolé de tout autre site hébergé sur le
même compte, et l'utilisateur FTP peut être enfermé dedans.

1. Crée le dossier `sbd-re` à la racine de ton espace FTP.
2. Espace client OVH → **Hébergements** → ton hébergement → onglet
   **FTP - SSH** → **Ajouter un utilisateur**, avec pour racine ce dossier.

L'utilisateur est alors *chrooté* : quand le déploiement se connecte, la racine
qu'il voit **est** le dossier `sbd-re`. C'est pourquoi `deploy.yml` dépose dans
`./` et non dans `./www/`. Se tromper ici ne provoque aucune erreur — les
fichiers atterrissent simplement dans un sous-dossier fantôme et le site reste
introuvable.

N'utilise pas ton compte FTP principal : si ce mot de passe fuite un jour, tu ne
révoques que cet accès-là, sans rien casser d'autre.

Note trois informations : **serveur** (`ftp.cluster0XX.hosting.ovh.net`),
**identifiant**, **mot de passe**.

### 2. Enregistrer les secrets sur GitHub

Dépôt GitHub → **Settings** → **Secrets and variables** → **Actions** →
**New repository secret**. Trois secrets à créer :

| Nom | Valeur |
|---|---|
| `FTP_SERVER` | `ssh.cluster0XX.hosting.ovh.net` — l'hôte **SSH**, pas l'hôte FTP |
| `FTP_USERNAME` | l'identifiant de l'utilisateur dédié |
| `FTP_PASSWORD` | son mot de passe |

**Pourquoi SFTP et non FTPS.** Le mutualisé OVH n'implémente pas le FTPS : le
serveur répond `500 This security scheme is not implemented` à la commande
`AUTH TLS`. Le SSH, lui, est disponible — sur un hôte **dédié**,
`ssh.cluster0XX.hosting.ovh.net`, port 22, à ne pas confondre avec l'hôte FTP.

**La clé du serveur est épinglée** dans `.github/ssh_known_hosts`. Le
déploiement refuse tout serveur qui présente une autre clé, et le mot de passe
ne part pas. Le nom d'hôte y est haché, il reste donc absent du dépôt public.
La clé est la même que celle que ta machine a enregistrée à ta première
connexion SSH, empreinte ED25519 `SHA256:N4DQHF8Pzfs8s5/QgV8tEx5NgKZeghhkDfpnO+ZG7Fo`,
vérifiée le 5 novembre 2026.

Si OVH change un jour cette clé, le déploiement échoue à l'étape « Repérer le
dossier cible », avec `Host key verification failed`. Vérifier d'abord la
nouvelle empreinte par un second chemin, ta propre connexion SSH par exemple.
Puis remplacer le fichier, depuis le dossier du projet :

```bash
ssh-keyscan -t ed25519 ssh.cluster0XX.hosting.ovh.net > .github/ssh_known_hosts
ssh-keygen -lf .github/ssh_known_hosts
ssh-keygen -H -f .github/ssh_known_hosts
```

La deuxième commande affiche l'empreinte à comparer. La troisième hache le nom
d'hôte et laisse une copie `.old` à supprimer. Le nom d'hôte doit être écrit
exactement comme dans le secret `FTP_SERVER`.

**Pourquoi lftp et non rsync.** rsync exige d'être installé des deux côtés de la
connexion : il lance son propre programme sur le serveur distant, ce qu'un
hébergement mutualisé ne permet pas. `lftp` parle directement le protocole SFTP,
que le serveur SSH implémente nativement, et ne demande donc rien en face. Son
mode `mirror` ne transfère que les fichiers modifiés et prend correctement les
fichiers commençant par un point — ce qui n'est pas un détail : beaucoup
d'outils SFTP ignorent silencieusement `.htaccess`, et le site fonctionnerait
alors « presque », sans redirection HTTPS ni page 404.

**Pourquoi pas une action toute faite du Marketplace.** Celles qui existent pour
OVH clonent le dépôt git *sur le serveur*. Ici le dépôt contient le code source,
pas le site : `dist/` est généré au build et volontairement exclu de git. Il
faudrait committer le site construit à chaque mise à jour, ce qui alourdirait
l'historique sans fin. S'ajoute le fait qu'on confierait le mot de passe de
l'hébergement à une action tierce épinglée sur un tag modifiable.

Un secret GitHub n'est jamais réaffichable : garde-les aussi dans ton
gestionnaire de mots de passe.

### 3. Brancher le domaine et activer HTTPS

Le domaine `sbd.re` étant déjà chez OVH, tout se passe au même endroit.

1. Espace client → **Hébergements** → ton hébergement → onglet **Multisite** →
   **Ajouter un domaine**.
2. Domaine `sbd.re`, **dossier racine `sbd-re`** — le même que celui du
   déploiement, sinon le domaine servirait un dossier vide. Réponds **non** à
   « Le domaine est-il un alias ? ».
3. Ajoute également `www.sbd.re` sur le même dossier — le `.htaccess` le
   redirigera vers `sbd.re`.
4. Toujours dans **Multisite**, active le **certificat SSL** (Let's Encrypt,
   gratuit). Comptez jusqu'à une heure avant qu'il soit délivré.

La propagation DNS peut prendre jusqu'à 24 h. Tant qu'elle n'est pas terminée,
le site peut sembler injoignable — c'est normal, ce n'est pas un problème de
déploiement.

### 4. Premier déploiement

Avant de brancher le DNS, lance le déploiement à la main pour vérifier que les
fichiers arrivent bien : onglet **Actions** → **Construire et déployer sur OVH**
→ **Run workflow**. Puis vérifie par FTP que `/www/` contient bien `index.html`,
`.htaccess` et le dossier `_astro/`.

Ensuite, chaque envoi sur `main` déclenche un déploiement automatique.

---

## Automatisations

Six workflows dans `.github/workflows/`. Aucun ne demande d'intervention
pour tourner ; trois réglages sont à faire une fois, plus bas.

| Workflow | Quand | Ce qu'il fait |
|---|---|---|
| `update-data.yml` | Chaque jour, 8 h à La Réunion | Lit l'empreinte du fichier OpenPowerlifting. Si elle est nouvelle, régénère les données, vérifie et construit le site, commite s'il y a du nouveau, puis lance le déploiement. Tient à jour l'issue « Compétitions à trier ». |
| `recap-hebdo.yml` | Le lundi, 8 h à La Réunion | S'il y a de nouveaux scores depuis le dernier récapitulatif, ouvre une issue qui les résume (compétitions, records battus, nouveaux athlètes, hors de l'île), et ferme la précédente. GitHub l'envoie par courriel. |
| `verifier.yml` | À chaque pull request vers `main` | Types, chargement du PHP, construction complète. |
| `fusion-auto.yml` | Quand `verifier.yml` passe au vert | Fusionne la pull request puis lance le déploiement, **seulement** si elle vient de ce dépôt et de son propriétaire, n'est pas un brouillon, ne porte pas l'étiquette `pas-de-fusion-auto`, et ne touche aucun fichier sensible. Sinon, elle attend une fusion à la main. |
| `relecture-claude.yml` | À chaque pull request qui touche un fichier sensible | Claude relit le diff et commente, en français : autorisation PHP, injections, secrets, consentement, droits des workflows. |
| `deploy.yml` | À chaque push sur `main`, ou à la demande des autres | Vérifie, construit, dépose chez OVH en SFTP. |

**Les fichiers sensibles** sont listés, avec la raison de chacun, dans
[`.github/fichiers-sensibles.txt`](.github/fichiers-sensibles.txt) : l'API
PHP, la base, les workflows, les scripts, le CMS, la configuration d'Astro, le
middleware, le consentement, `.gitignore`. Les dépendances y comptent dès que
`package.json` change au-delà du numéro de version. Mesuré sur les 30
dernières pull requests : 8 seraient parties seules, 22 auraient attendu.

**Pour empêcher une fusion automatique**, ouvre la pull request en brouillon,
ou pose-lui l'étiquette `pas-de-fusion-auto`.

### Les trois réglages à faire une fois

1. **La clé de Claude, pour la relecture.** Crée une clé sur
   [platform.claude.com](https://platform.claude.com), puis sur GitHub :
   *Settings → Secrets and variables → Actions → New repository secret*, nom
   `ANTHROPIC_API_KEY`. Fixe aussi un plafond de dépense dans la console.
   Sans ce secret, tout le reste fonctionne : la relecture est seulement sautée.
2. **Recevoir les issues par courriel.** Sur GitHub : ton avatar → *Settings →
   Notifications*, vérifie que *Email* est coché pour *Participating,
   @mentions and custom*. Les issues du robot t'assignent et te mentionnent.
3. **Le droit de fusionner.** Sur le dépôt : *Settings → General → Pull
   Requests*, laisse *Allow merge commits* coché, c'est la méthode employée.

### Ce que le jeton de GitHub ne déclenche pas

Une action faite avec le jeton d'un workflow (`GITHUB_TOKEN`) ne déclenche
aucun autre workflow. D'où trois appels explicites : `update-data.yml` lance
`deploy.yml` après son commit ; `fusion-auto.yml` lance `deploy.yml` après
une fusion, et `update-data.yml` si la pull request a modifié le tri des
compétitions. Voir [docs/parcours.md](docs/parcours.md), section 15.

---

## Structure du projet

```
├── .github/workflows/     Automatisation : données, récapitulatif, vérification, fusion, déploiement
├── .github/scripts/       Scripts appelés par les workflows
├── .github/fichiers-sensibles.txt  Ce qui n'est jamais fusionné automatiquement
├── data/                  Listes de compétitions (include / exclude / candidates)
├── db/                    Schéma MySQL de la partie communauté (pas encore branché)
├── scripts/
│   ├── lib/opl.mjs        Téléchargement, cache, lecture en flux du dump
│   ├── explore-meets.mjs  Diagnostic : ce que contient vraiment le dump
│   ├── update-data.mjs    Pipeline de production
│   └── recap-scores.mjs   Résumé des nouveaux scores entre deux commits
├── public/                Copié tel quel dans dist/ : .htaccess, robots.txt
└── src/
    ├── data/              results.json (généré) et next-meet.json (à la main)
    ├── lib/               Logique métier : classements, records, catégories
    ├── components/        Composants d'affichage
    ├── layouts/           Gabarit commun
    ├── styles/tokens.css  TOUTES les couleurs et espacements du site
    └── pages/             Une page = un fichier
```

### Les pages du site

| Adresse | Nombre | Contenu |
|---|---|---|
| `/` | 1 | Top 10 aux points Dots, compétitions récentes |
| `/classement/` | 1 | 266 athlètes, filtrable et triable |
| `/records/` | 1 | Grille par sexe et par équipement |
| `/categories/…` | 20 | Une page par catégorie, avec l'histoire de ses records |
| `/competitions/…` | 95 | Liste, regroupements par nom, une page par édition |
| `/exterieur/` | 1 | Résultats obtenus hors de l'île |
| `/athlete/…` | 312 | Une fiche par athlète |
| Autres | 5 | Communauté, à propos, confidentialité, mentions légales, 404 |

Les adresses de compétition regroupent les éditions successives d'un même
événement : `/competitions/open-de-la-fournaise/2025-02-15/`. Retirer la date
mène à la liste des éditions. Les anciennes adresses de la forme `date-nom`
redirigent, grâce à une table générée dans `astro.config.mjs`.

### Mesure d'audience

Microsoft Clarity fournit cartes de chaleur et relectures de session, **derrière
un consentement explicite**. Le script n'est jamais posé directement : seule la
fonction `window.sbdChargerMesure()` est définie dans le gabarit, et elle n'est
appelée qu'après acceptation.

Tant que rien n'est accepté, aucune requête ne part vers `clarity.ms` et aucun
cookie n'est déposé. Le refus s'exerce en un clic et se révoque depuis
`/confidentialite/`.

Après l'accord, le site le transmet à Clarity par `clarity('consentv2')` :
mesure accordée, stockage publicitaire refusé. Sans ce signal, Clarity compte
chaque page d'un visiteur européen comme une nouvelle session. Un refus après
coup efface ses cookies `_clck` et `_clsk`. Voir docs/audit-ux-telephone.md.

Le choix s'enregistre par `enregistrerChoix()`, dans `src/lib/consentement.ts`,
qu'appellent la bannière et `/confidentialite/`. La fonction émet l'événement
`sbd:consentement`, que les deux écoutent pour se mettre à jour. Écrire la clé
`sbd-mesure` directement laisserait l'autre interface dans un état périmé.

**Avant de brancher tout autre service externe**, vérifier dans l'onglet réseau
du navigateur qu'aucune requête ne part avant l'accord du visiteur.

### Partage sur les réseaux sociaux

La plomberie OpenGraph attend le logo. Dans `BaseLayout.astro`, la constante
`IMAGE_PARTAGE_DEFAUT` vaut `null` et aucune balise `og:image` n'est émise :
une balise pointant vers un fichier absent serait mise en cache durablement par
les réseaux sociaux.

Dès que le logo existe, déposer une image de 1200 × 630 pixels en PNG ou JPEG
dans `public/`, renseigner la constante, et toutes les pages en héritent. Une
page peut aussi fournir sa propre image via les propriétés `image` et
`imageAlt`.

### Changer l'apparence

Tout est dans `src/styles/tokens.css`. Les couleurs y sont déclarées **une seule
fois** en haut du fichier, puis référencées partout ailleurs. Changer l'accent
orange du site, c'est modifier deux lignes (`--p-light-accent` et
`--p-dark-accent`), pas chercher dans quinze composants.

### Typographie

Deux polices Google, **hébergées par le site lui-même** dans `public/fonts/` :

- **Oswald** — titres et grands chiffres. Condensée, donc un total à quatre
  chiffres tient dans une colonne étroite.
- **Inter** — texte courant et chiffres de tableau.

Elles ne sont **pas** chargées depuis `fonts.googleapis.com`. Ce lien
transmettrait l'adresse IP de chaque visiteur à Google sans son consentement, ce
que le tribunal de Munich a jugé contraire au RGPD en 2022. Les deux polices
étant sous licence SIL Open Font, les redistribuer soi-même est autorisé — et
plus rapide, puisqu'on économise une connexion vers un domaine tiers.

Elles sont récupérées en **version variable** : un seul fichier par famille
couvre toutes les graisses de 400 à 700. Résultat, 170 Ko sur le disque et
environ 68 Ko réellement transférés à un visiteur francophone, contre 600 Ko
avec des fichiers figés.

**Le piège à connaître avant de toucher aux polices.** Oswald n'a pas de chiffres
à largeur fixe : la propriété CSS `tabular-nums` y est purement ignorée. Mesuré
sur le site : en Oswald 700, « 111 » occupe 18,5 px là où « 888 » en occupe 26,4.
Dans une colonne de 266 lignes, les totaux se décaleraient visiblement d'une
ligne à l'autre. D'où deux classes CSS distinctes :

| Classe | Police | Quand l'utiliser |
|---|---|---|
| `.num` | Oswald | Chiffre **isolé** et grand : statistique d'accueil, record mis en avant |
| `.num-tab` | Inter | Chiffre **dans une colonne** de tableau |

Pour changer de police, modifie l'URL en tête de `scripts/fetch-fonts.mjs` puis
lance `npm run fonts:update`. Vérifie ensuite que la nouvelle police de titrage
gère bien `tabular-nums` avant de l'employer dans un tableau.

---

## Choix techniques, et pourquoi

**Pas de Tailwind.** Six pages et un système visuel qui tient en quinze
variables CSS. Le thème clair/sombre se fait en deux lignes avec des variables,
là où Tailwind impose sa mécanique `dark:` sur chaque classe.

**Presque pas de JavaScript.** Le classement envoie ses 266 lignes directement
dans le HTML, et les filtres tiennent en une trentaine de lignes de JavaScript
natif. Conséquences : les athlètes sont indexables par les moteurs de recherche,
et aucun framework n'est téléchargé.

**Les graphiques sont du SVG calculé au build.** Une courbe de progression, ce
sont des coordonnées — pas une raison d'embarquer une librairie de plusieurs
dizaines de kilo-octets.

**Le thème est appliqué avant le premier rendu**, par un court script inline dans
`<head>`. Un fichier externe serait chargé trop tard et la page clignoterait en
blanc avant de basculer en sombre.

**Le script de données est idempotent.** Deux exécutions sur le même dump,
même à des jours différents, produisent des fichiers rigoureusement identiques,
à l'octet près. C'est ce qui permet au workflow quotidien de ne commiter que
s'il y a réellement du nouveau.

---

## Limites connues

- **Pas de lien direct vers la fiche d'une compétition** sur OpenPowerlifting :
  leur jeu de données téléchargeable ne contient pas d'identifiant de meet.
  Fabriquer une URL reviendrait à inventer un lien mort. Les fiches *athlètes*,
  elles, sont bien liées.
- **La date d'aujourd'hui est celle du build.** Le site n'est reconstruit qu'à
  l'arrivée de données ou de code : une compétition passée peut rester
  annoncée quelques jours.
- **Les corrections de données passent par OpenPowerlifting.** Une performance
  fausse ou manquante doit leur être signalée : elle sera reprise ici à la mise
  à jour suivante.

---

## À venir

Le **classement communauté** : performances déclarées en salle et compétitions
non homologuées, avec comptes Google et e-mail, lien vidéo obligatoire,
modération avant publication, et catégorisation par tranches de poids et de
taille. Il vivra strictement séparé du classement officiel, qui restera en
lecture seule.

Il reposera sur une **API PHP devant une base MySQL**, toutes deux sur
l'hébergement OVH. Le plan initial prévoyait Supabase ; le choix et ses
conséquences sont expliqués dans [docs/communaute.md](docs/communaute.md), avec
le modèle de données et le modèle de sécurité. Le schéma de base est prêt dans
[db/schema.sql](db/schema.sql), le code ne l'est pas.

---

## Crédits

Données issues du projet [OpenPowerlifting](https://www.openpowerlifting.org).

Le dump employé par `npm run data:update` vient du miroir GitLab du projet,
`openpowerlifting.gitlab.io/opl-csv/files/openpowerlifting-latest.zip`, qui est
l'adresse vivante. Le domaine `data.openpowerlifting.org` ne répond plus et a
été retiré du site le 3 août 2026.

Site indépendant, non affilié à la FFForce ni à SBD Apparel.
