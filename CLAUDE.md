# Instructions pour Claude Code

Ce fichier est lu automatiquement au démarrage d'une session. Il existe pour
qu'un nouveau contexte reprenne le projet sans repartir de zéro.

## Le projet

**sbd.re** : site statique de classements et records de force athlétique à
La Réunion, en ligne sur <https://sbd.re>, dépôt
<https://github.com/loremipsum-re/sbd-re>.

Astro en sortie statique, TypeScript, CSS écrit à la main. Données publiques
d'OpenPowerlifting vérifiées chaque jour. Hébergement mutualisé OVH alimenté
par GitHub Actions.

**À lire avant toute modification structurante :**

- [README.md](README.md) : comment le projet fonctionne, comment le lancer, comment déployer.
- [docs/parcours.md](docs/parcours.md) : **pourquoi** il est ce qu'il est. Décisions, découvertes et pièges rencontrés. C'est le document qui fait gagner le plus de temps.
- [docs/communaute.md](docs/communaute.md) : la conception de la partie communauté, à lire avant d'y toucher. Architecture, et surtout le modèle de sécurité qui remplace les politiques RLS.
- [docs/comptes.md](docs/comptes.md) : le plan de travail des comptes, profils et chat, arrêté le 6 novembre 2026. Modèle de données, règles d'accès, parcours, phases pas à pas. Il remplace une partie de communaute.md.
- [docs/forum.md](docs/forum.md) : le plan du forum, du fil, des notifications et du chat revu, préparé le 7 novembre 2026. Catégories proposées et questions ouvertes, rien de construit.
- [docs/architecture.md](docs/architecture.md) : la forme d'ensemble du système, ses points fragiles classés, et les signaux qui imposeront de la revoir.
- [docs/audit-sumi.md](docs/audit-sumi.md) : l'audit de design Sumi du 18 décembre 2026, 68/100. Feuille de route numérotée de 1 à 60, trois décisions à reconsidérer, motifs systémiques. Un commit qui corrige un constat cite son numéro.
- [docs/audit-ux-telephone.md](docs/audit-ux-telephone.md) : l'audit UX du 28 décembre 2026, tablette puis téléphone, par un œil simulé et l'export Clarity de soixante jours. 90 % des visites viennent d'un téléphone, aucune d'une tablette. Constats T1 à T11 et C1, mesures avant et après.

## Attentes de travail

L'auteur est développeur WordPress et Elementor. sbd.re est son premier projet
en développement assisté par IA. Il connaît le web et le CSS, mais pas
l'écosystème Node, ni git en ligne de commande, ni les plateformes
d'intégration continue.

- Expliquer les choix techniques **au fil de l'eau**, de façon pédagogique.
- Commits **atomiques**, messages en **français**, en minuscules, préfixés par le domaine : `données :`, `classement :`, `déploiement :`, `docs :`.
- **Poser une question** dès qu'une décision est ambiguë, plutôt que de trancher à sa place.
- Annoncer et justifier tout écart par rapport à ce qui était prévu.
- **Vérifier par la mesure avant d'affirmer.** Idempotence prouvée par empreinte, contrastes calculés, comportements testés dans le navigateur.
- Toute la rédaction du site est en **français**.
- **Chaque mise à jour livrée fait monter la version**, demande de l'auteur du
  18 septembre 2026. Une rubrique ou une fonction visible nouvelle monte le
  deuxième chiffre (1.1 vers 1.2). Des corrections ou des dépendances seules
  montent le troisième (1.1 vers 1.1.1). Commande :
  `npm version 1.2.0 --no-git-tag-version`, qui met à jour `package.json` et
  `package-lock.json` sans créer d'étiquette git. Le pied de page affiche v1.2
  tant que le troisième chiffre vaut zéro.

## Automatisations GitHub

Depuis le 28 décembre 2026 (README, « Automatisations » ; docs/parcours.md,
section 15) :

- **Une pull request part seule** dès que `verifier.yml` passe au vert, si
  elle ne touche aucun fichier de `.github/fichiers-sensibles.txt` :
  fusion, puis déploiement. **Une pull request pas encore prête s'ouvre donc
  en brouillon**, sans quoi elle est en ligne quelques minutes plus tard.
- Une pull request qui touche un fichier sensible est relue par Claude
  (`relecture-claude.yml`) et attend l'auteur. Un nouveau type de fichier
  dont une erreur ne se verrait pas à la génération (PHP, configuration
  serveur, script lancé par un workflow) **s'ajoute à cette liste dans la
  même pull request**.
- `package.json` n'est sensible qu'au-delà du numéro de version : monter
  la version ne bloque pas la fusion, changer une dépendance si.
- Les données se vérifient **chaque jour** (`update-data.yml`), par
  l'empreinte ETag du fichier d'OpenPowerlifting. Un fichier ajouté à
  `scripts/update-data.mjs` s'ajoute le même jour à la liste `FICHIERS` du
  workflow, et à `scripts/recap-scores.mjs` s'il porte des résultats.
- Le récapitulatif des nouveaux scores part le lundi en issue
  (`recap-hebdo.yml`), assignée au propriétaire, que GitHub prévient par
  courriel. `recap-scores.mjs` reprend `recordsPour()` du site par
  `runnerImport` de Vite : un record se définit à un seul endroit.
- Une action faite avec `GITHUB_TOKEN` ne déclenche aucun autre workflow :
  tout workflow qui commite ou fusionne lance lui-même `deploy.yml`.

## Règles de contenu du site

- **Pas de tirets longs** dans la prose. Le tiret reste autorisé comme marqueur de valeur absente dans un tableau.
- **Ne jamais désigner La Réunion par « 974 »**, sauf lorsque c'est le nom propre d'une compétition (*Bench Cup 974*).
- **Tournures affirmatives.** Éviter d'empiler les négations et les comparaisons.
- **Interdit : le combo noir et rouge**, qui est l'identité de la marque SBD Apparel. L'accent du site est le **jaune** du drapeau réunionnais : `#d1d100` en sombre, `#676700` pour un texte en clair, `#d6d600` en aplat. Valeurs et contrastes dans `tokens.css`.
- Mentions obligatoires en pied de page : source OpenPowerlifting, et non-affiliation à la FFForce comme à SBD Apparel.

## Vie privée

**Aucun script tiers ne se charge sans consentement.** Microsoft Clarity est
posé derrière une bannière, et la fonction `window.sbdChargerMesure()` n'est
appelée qu'après acceptation. Avant de brancher quoi que ce soit d'externe,
vérifier dans le navigateur qu'aucune requête ne part avant l'accord.

**L'accord est transmis à Clarity** par `clarity('consentv2')`, dans
`sbdChargerMesure()` : mesure accordée, stockage publicitaire refusé. Sans
ce signal, Clarity traite une visite européenne sans cookie et compte chaque
page comme une nouvelle session (docs/audit-ux-telephone.md, C1). Un refus
après coup efface `_clck` et `_clsk` avant de recharger la page.

Tout choix passe par `enregistrerChoix()` de `src/lib/consentement.ts`, jamais
par une écriture directe de la clé `sbd-mesure`. La fonction émet
`sbd:consentement`, qui garde la bannière et `/confidentialite/` d'accord entre
elles.

Deux pages encadrent cela : `/confidentialite/` et `/mentions-legales/`. La
première documente aussi la publication des noms et performances des athlètes,
qui est un traitement de données personnelles à part entière, avec droit
d'opposition.

Ne jamais inventer de donnée légale : SIRET, adresse et forme juridique portent
la mention « à compléter » tant que l'auteur ne les a pas fournis.

## Structure des pages

| Adresse | Contenu |
|---|---|
| `/` | Accueil : top 10 aux Dots, les Dots en chiffre dominant ; records battus dans l'année ; compétitions récentes |
| `/classement/` | Les athlètes classés, en cartes, filtres et tri derrière le bouton « Filtres » |
| `/records/` | Grille par sexe et équipement, catégories en lignes, et l'année de chaque record en cours. Sur téléphone, un mouvement à la fois (choix de l'auteur du 14 novembre 2026) : la commande Squat, DC, SDT, Total, collée sous l'en-tête, montre une ligne par catégorie ; boutons radio et `:has()`, sans script pour l'affichage, le choix lu et écrit dans l'adresse (`?mouvement=bench`). Dès 60rem, le tableau garde ses quatre colonnes. Sur téléphone, les filtres se replient et l'âge des records passe sous les grilles : le premier record est dans le premier écran (audit UX, T1) |
| `/categories/` | Les catégories en pastilles avec leur effectif, les trois plus fournies de chaque sexe en jaune, puis `/categories/hommes/93/` et sa courbe du record |
| `/competitions/` | Liste, puis `/competitions/<nom>/<date>/` et ses records battus ce jour-là. Trois médailles par compétition, aux trois meilleurs Dots du full power (choix de l'auteur du 12 novembre 2026) ; la place dans la catégorie reste en chiffres. Une compétition d'un seul mouvement n'a pas de médaille. La liste vit dans `components/ListeCompetitions.astro`, partagée avec les saisons et les communes |
| `/saisons/`, `/saisons/<année>/` | Depuis le 12 novembre 2026. Une ligne par année, puis chaque saison : chiffres, les dix premiers aux Dots de l'année (`topDots(…, false)`, sans évolution, qui n'a pas de sens sur une seule année), records battus et toujours en cours, compétitions. Calculs dans `lib/saisons.ts` |
| `/communes/`, `/communes/<commune>/` | Depuis le 12 novembre 2026. Les communes qui ont accueilli une compétition (champ `meetTown`), puis chaque commune : chiffres, records établis sur place et toujours en cours, compétitions, salles actives de la collection `salles`. Calculs et accord « à / au » (`aLaCommune`) dans `lib/communes.ts` |
| `/exterieur/` | Résultats obtenus hors de La Réunion |
| `/athlete/<slug>/` | Une fiche par athlète. Un membre connecté y réclame la sienne, « C'est votre fiche ? » en bas de page, et l'admin relie ou refuse depuis `/compte/admin/` : relié, le profil mène à la fiche et la fiche au profil (`components/FicheMembre.astro`, `api/revendication.php`, `lib/revendications.php`). Trois rangs nommés : aux Dots, au total, par sexe aux Dots (audit Sumi, n° 1). `/api/athletes.json`, généré avec le site, dit au serveur quelles fiches existent, et à la recherche de `/classement/` lesquelles n'y ont pas de ligne |
| `/communaute/` | L'entrée de la communauté depuis l'ouverture du 7 novembre 2026 : le forum, le fil, les barres à vérifier, le compte, puis la vitrine du 9 novembre (trois dernières actualités, top des membres en raw, dernières barres, par `api/communaute.php` et `lib/vitrine.php`), le fonctionnement, et un bouton qui ouvre le chat. `/communaute/chat/` renvoie à `/communaute/#chat`, qui l'ouvre aussi. **Le chat flotte sur toutes les pages** depuis le 9 novembre, bouton « Chat » dans le coin (`components/Chat.astro`, posé par `BaseLayout.astro`) : il n'interroge le serveur que fenêtre ouverte, et ses styles vivent sous `.chat-flottant` |
| `/membres/`, `/membres/<pseudo>/` | L'annuaire, rendu par `api/annuaire.php` depuis le gabarit `/membres/-annuaire/` : les membres en cartes, les plus actifs d'abord, recherche par pseudo hors index. Profil public, rendu par `api/profil-page.php` depuis le gabarit `/membres/-gabarit/` (repères `%%NOM%%`), réécrit par le `.htaccess`. D'un coup d'œil depuis le 9 novembre : deux colonnes dès 56rem, la carte du membre (faits en icônes, chiffres) et les records en tuiles ; les icônes viennent de sprites posés par le gabarit, que PHP appelle par `<use>`. `noindex` tant que le profil n'a pas de performance. Plan des profils à `/sitemap-membres.xml` |
| `/compte/`, `/compte/reglages/`, `/compte/a-verifier/`, `/compte/inscription/`, `/compte/connexion/`, `/compte/mot-de-passe/`, `/compte/recapitulatif/`, `/communaute/charte/` | Les comptes, servis par `public/api/*.php`. `/compte/` est le tableau de bord du membre depuis le 9 novembre : quatre chiffres, raccourcis en tuiles, puis deux colonnes dès 56rem (performances ; position au classement d'après `/api/positions.json`, fiche, sujets). Les réglages derrière l'engrenage, en cartes avec un sommaire collé à gauche, le récapitulatif par courriel coupé depuis le lien du courriel à `/compte/recapitulatif/`, le fil des barres à vérifier à `/compte/a-verifier/`. Prop `prive` de `BaseLayout` : `noindex`, hors plan de site, jamais de Clarity. Hors du menu : on y entre par Communauté |
| `/forum/`, `/forum/<adresse>/`, `/forum/<adresse>/<sujet>/`, `/forum/recherche/` | Le forum, rendu par `api/forum-page.php` depuis le gabarit `/forum/-gabarit/`, comme les profils. La recherche dans les titres est une adresse réservée, hors index. Indexé depuis l'ouverture (`FORUM_OUVERT` de `lib/forum.php`), plan à `/sitemap-forum.xml`. Écritures par `api/forum.php`, plan dans docs/forum.md. « J'aime » sur les messages (table `appreciation`). « @ » propose des pseudos au forum comme au chat (`lib/suggestions-pseudo.ts`, `api/pseudos.php`) |
| `/forum/fil/`, `/compte/admin/`, `/avatars/<pseudo>.webp` | Le fil d'activité (adresse réservée du forum), l'espace de modération (404 à qui n'est pas admin, `api/admin.php`), les avatars gardés en base et servis par `api/avatar.php` : le déploiement efface tout fichier absent du site généré |
| `/compte/notifications/` | Les notifications (`api/notifications.php`), page `prive`. Une icône et une étiquette par nature (`lib/natures-notification.ts`), la barre vérifiée en vert avec la coche, et en tête du récapitulatif. La cloche fait aussi partir le récapitulatif par courriel de quinzaine (`lib/recapitulatif.php`), faute de tâche planifiée possible. Le chat (`api/chat.php`) vit dans `/communaute/`. La cloche de l'en-tête ne paraît qu'avec le cookie lisible `sbdre-connecte`, posé à la connexion |
| `/suggestions/` | Boîte à suggestions anonyme, servie par `public/api/suggestion.php` |
| `/mises-a-jour/` | Journal des changements : chiffres des données calculés, entrées du site écrites dans `src/lib/journal.ts` |
| `/accessibilite/` | Audit d'accessibilité mené par la mesure, méthode, résultats et limites |
| `/confidentialite/`, `/mentions-legales/` | Pages légales |

**Aucun effectif n'est écrit ici**, et c'est volontaire : les données sont
régénérées chaque jour où la source change, si bien qu'un nombre cité dans un document est périmé à
la première mise à jour. Trois chiffres l'étaient déjà. `npm run build` annonce
le nombre de pages, et la page de classement affiche son effectif.

Les URL de compétition sont bâties par `meetPath(date, nom)` et regroupent les
éditions sous le nom de l'événement. Les anciennes adresses `date-nom`
redirigent, via une table générée dans `astro.config.mjs`.

**La navigation se déclare dans `src/lib/navigation.ts`, source unique**,
choix de l'auteur du 27 octobre 2026. Dès 48rem, la barre porte Classement,
Records et Catégories (champ `barre`), puis le bouton Menu. De 48 à 54rem,
les onglets perdent leur icône pour laisser la place à « Connexion », mesuré
le 18 décembre 2026. Le panneau range
les rubriques en trois familles, Classements, Outils et Le site, sur deux
colonnes dès 22,5rem. `/exterieur/` s'y appelle « Hors de l'île ». Saisons et
Communes suivent Compétitions dans Classements, choix de l'auteur du
12 novembre 2026. Communauté
et Forum ferment Le site depuis l'ouverture ; le champ `etiquette` reste
pour une prochaine rubrique « Bientôt ». Mises à jour et pages
légales vivent au pied de page seulement (`piedSeulement`), qui suit le même
plan. Les identifiants de `FAMILLES` nomment des zones de grille dans
`BaseLayout.astro` et `SiteFooter.astro` : une famille ajoutée demande sa zone
dans les trois mises en page. Le menu se referme quand le focus le quitte, et
`aria-current` vaut `page` sur une rubrique, `true` sur une page intérieure.

## Contrat des tableaux interactifs

`InteractiveTable.astro` pilote recherche, filtres et tri de **toutes** les
listes. Tout passe par des attributs `data-`, il n'y a aucun framework.

```html
<table data-tableau>
  <thead class="sr-only">
    <th data-tri data-cle="total" data-type="nombre">Total</th>
  </thead>
  <tbody>
    <tr data-recherche="Nom" data-total="782.5" data-sexe="M">
```

Points à ne pas casser :

- **`data-cle` fait lire la valeur sur la LIGNE**, pas dans la cellule. C'est
  indispensable en affichage par cartes, où plusieurs valeurs cohabitent dans
  une cellule et où l'index de colonne ne veut plus rien dire.
- **La recherche porte sur `data-recherche` seul**, jamais sur toute la ligne.
  Chercher partout ferait remonter « 93 » aussi bien pour une catégorie qu'un
  total ou une année.
- **Le tri réécrit `.rang-num`, jamais la cellule `.rang`**, qui contient aussi
  la coupe du podium.
- **Ne jamais utiliser le même nom d'attribut pour un tri et un filtre.** D'où
  `data-tri-categorie` pour le tri numérique et `data-categorie` pour le filtre,
  qui porte « 120+ ».
- `barreDeTri` remplace les en-têtes cliquables quand la liste s'affiche en
  cartes. Les deux mécanismes partagent la même logique.
- Les filtres se lisent et s'écrivent dans l'adresse, ce qui rend un état
  partageable et permet aux badges d'une fiche de pointer vers un classement
  déjà filtré. Le composant garde les paramètres qu'il ne pilote pas, comme
  le mouvement choisi sur `/records/`.
- **Une seule barre de filtres pour tout le site**, `src/styles/filtres.css`,
  partagée par `InteractiveTable`, la carte des salles, `/comparer/` et
  `/simulateur/`. Dans l'ordre : la recherche sur toute la largeur, le bouton
  « Filtres » au bout ; le panneau, filtres sur une grille `auto-fit` puis le
  tri ; la rangée d'état, compteur « N sur M » à gauche, `.bouton-reinitialiser`
  à droite. Tout changement s'y remesure sur les onze pages à barre.
- **`replier`** range filtres et tri derrière le bouton « Filtres », qui compte
  les filtres actifs : `'toujours'` sur `/classement/`, `'telephone'` (sous
  40rem) sur les compétitions, `/exterieur/` et `/records/` (depuis le
  28 décembre 2026 : ouverts, ses filtres prenaient 399 px du premier écran
  d'un téléphone). `/categories/` n'a pas de barre,
  ses pastilles sont une navigation. **`feminin`** accorde l'état vide :
  « Aucune catégorie ». L'événement **`sbd:filtres`** prévient les commandes
  propres à une page, comme les bascules de `/records/`.
- **Échap** ferme le panneau depuis un menu ou un bouton. Dans une recherche
  saisie, il garde son sens natif et vide le champ, un second Échap ferme le
  panneau : déplacer le focus pendant la touche laissait Chromium vider le
  champ sans émettre `input`.
- **Après une remise à zéro, le focus ne vise jamais un champ**, qui ferait
  surgir le clavier : le bouton « Filtres », sinon le compteur.
- **Le tri s'écrit dans l'adresse** (`?tri=nom&sens=croissant`), et une
  étiquette « Trié par … » apparaît sous le compteur dès que l'ordre affiché
  diffère de l'ordre servi, avec un bouton qui y ramène. Décision de l'auteur
  du 28 octobre 2026 : un tri caché renumérotait la liste sans le dire. Aucune
  page ne déclare son tri par défaut, le script reconnaît la colonne qui
  reproduit l'ordre du HTML. Une page qui change l'ordre servi change donc
  aussi le libellé du bouton, sans rien d'autre à faire.
- **`data-ordre`** : quand l'ordre affiché diffère de l'ordre servi, le
  script pose sur le bloc la clé de la colonne de tri. `RankingTable` s'y
  accorde : triée aux Dots, la liste fait dominer les Dots, et les flèches
  d'évolution, comptées sur l'ordre au total, se taisent dans tout autre
  ordre (audit Sumi, n° 12 et 13).
- **`horsClassement`**, sur `/classement/` seulement : dès deux caractères,
  la recherche cherche aussi le nom dans `/api/athletes.json` et propose,
  sous la liste, les fiches qui n'ont pas de ligne au classement, faute de
  total en full power. Sous un filtre, seulement sur une liste vide, le
  fichier ne portant que les noms. Le compteur les annonce en lien vers le
  bloc, et l'état vide attend la réponse pour paraître (audit Sumi, n° 2).
- **Un état choisi porte l'aplat `--accent-fill` sous un filet `--accent`**,
  jamais l'aplat seul. En clair, l'aplat ne se détache de son voisin qu'à
  1,39:1, sous les 3:1 du critère 1.4.11 ; le filet tient 5,34:1.
- **`.liste .intitule` n'est masqué que dans `td[data-libelle]`.** Écrit plus
  large, il a masqué SQ, DC et SDT de tous les résultats de compétition.
- **Un en-tête de tri masqué sort du parcours du clavier**, `tabindex="-1"`,
  tant que son `thead` est rogné : sous 60rem, et partout en `thead.sr-only`.
  Laissés à 0, six arrêts invisibles précédaient le classement.
- **Tout tableau porte un nom**, `aria-label` ou `<caption>` : `RankingTable`
  exige sa prop `legende`. Vingt-deux tableaux en manquaient le 10 novembre
  2026.

## Infographies

Vingt et une infographies, écrites en HTML et CSS dans `src/components/infographies/`,
autour d'un cadre commun, `Infographie.astro`. Une par page qui demande une
explication : les mentions légales, la page 404, la liste des actualités,
`/communaute/` et les pages du forum n'en ont pas. Celle des tranches de la
communauté est partie avec elles, à l'ouverture.

- **Dans un article** : le champ `infographie` du frontmatter la pose entre le
  chapeau et le texte. Le catalogue `lib/infographies.ts` liste celles qu'un
  article peut choisir, et nourrit le schéma, le menu du CMS et l'aiguillage
  `InfographieArticle.astro`. L'infographie `competition` lit le champ
  `competition` de l'article, et la génération échoue s'il manque.
- **Sur une page de données** : dans une pastille repliée, `Repli.astro`, qui
  partage la classe `.repli` du glossaire. Plusieurs pastilles se rangent dans
  `.rangee-replis`. Une infographie propre à une page (consentement,
  partenariats, fiche d'athlète…) est appelée directement par la page, hors
  catalogue.
- **Les chiffres se lisent dans les données**, jamais recopiés. Les calculs
  lourds vivent dans `src/lib/infographie-<nom>.ts`. Trois exemples sont
  construits, et leur légende le dit : les neuf essais, le comparateur, le
  calcul des Dots. Une seule recopie des dates, faute de donnée : le calendrier
  2027 (`lib/calendrier-2027.ts`), qui nomme sa source, la version du
  calendrier FFForce ; ses éditions passées se lisent dans les données.
  L'infographie de la vérification lit ses seuils dans `autorisation.php`,
  par `lib/communaute.ts`. L'infographie des suggestions lit ses limites dans
  `public/api/suggestion.php` lui-même : modifier ce fichier peut arrêter la
  génération, et c'est voulu.
- `InfographieCategories` accepte `sexe` et `classe` pour mettre en avant la
  catégorie de la page.
- **Les classes globales `.note` et `.bloc`** de `tokens.css` s'appliquent aussi
  dans une infographie. Une classe locale du même nom en hérite.

Pour en ajouter une : un composant, et pour un article une ligne au catalogue
et une entrée dans l'aiguillage. Vérifier comme les autres : débordement par
élément, contraste calculé, captures à 375 et 1 280 px dans les deux thèmes,
coût vertical mesuré contre la version précédente, chiffres recomptés par un
script indépendant.

**Les visuels de données** suivent le même contrat, hors du cadre des
infographies, parce qu'ils sont la donnée elle-même et restent dépliés :

- `CourbeRecord.astro`, l'escalier du record au total en raw sur chaque page
  de catégorie, à partir de trois dates de record (`escalierLisible()`).
  L'axe s'arrête au dernier jour où le record était en jeu
  (`derniereMiseEnJeu()`). La liste détaillée, `ChronologieRecord.astro`, se
  replie dessous et sert de version texte.
- `GrilleRecords.astro`, les records en cours rangés par athlète et par
  mouvement, avec l'écart au record de la veille : l'accueil y montre les
  records battus dans l'année, chaque compétition les siens.
  `recordsEnCours()` distingue un record battu d'une première marque, qui n'a
  rien battu.
- `AnneesRecords.astro`, l'année de chaque record en cours, sur `/records/`.
- `RankingTable` accepte `dominante="dots"`, que seul l'accueil emploie : son
  top 10 est trié aux Dots, le chiffre dominant doit l'être aussi.
- La répartition des totaux de `/simulateur/`, un bloc par athlète de la
  catégorie et de l'équipement choisis, avec le visiteur et le record. Chaque
  athlète y compte pour son meilleur total DANS la catégorie et l'équipement :
  avec le classement général filtré, la page annonçait « 1er » sous le record
  de la catégorie. Tout se calcule dans le navigateur, et le formulaire comme
  le résultat portent `data-clarity-mask`.

## Partage sur les réseaux sociaux

La plomberie OpenGraph existe dans `BaseLayout.astro` mais reste inactive : la
constante `IMAGE_PARTAGE_DEFAUT` vaut `null`, et aucune balise `og:image` n'est
émise tant qu'aucune image n'existe. Une balise pointant vers un fichier absent
serait mise en cache durablement par les réseaux sociaux.

**Dès que le logo arrive** : déposer une image de 1200 × 630 en PNG ou JPEG
dans `public/`, renseigner la constante, et toutes les pages en héritent.

## Invariants à ne pas casser

**Le total n'a de sens qu'en full power.** Sur une compétition d'un seul
mouvement, OpenPowerlifting renseigne quand même `totalKg`, avec la valeur de
l'unique barre. Tout classement au total part de `fullPowerResults`, jamais de
`results`.

**Les ex aequo au total se départagent par la date**, le plus ancien
d'abord et le plus récent en dernier, décision de l'auteur du 19 décembre
2026 : `meilleurTotalParAthlete()` garde la première fois qu'un total est
atteint et trie sur la date, le nom ne départageant qu'un même jour. Un
membre (`/compte/`) ou un visiteur (`/simulateur/`) qui égale un total
passe après.

**Le meilleur total et le meilleur Dots sont deux choses distinctes**, chacune
avec sa date et sa compétition. En descendant de catégorie, un athlète obtient
un meilleur Dots avec un total inférieur.

**La ville n'inclut jamais une compétition à elle seule.** Saint-Denis,
Saint-Louis et Saint-Paul existent aussi en métropole. Elle sert uniquement à
signaler des candidats à vérifier à la main.

**Les résultats hors de La Réunion n'entrent ni au classement ni aux records.**
Ils figurent sur `/exterieur/` et sur les fiches d'athlètes.

**Une seule police, Archivo, depuis juillet 2026.** Elle a des chiffres
tabulaires, contrairement à Oswald qu'elle remplace. `.num` et `.num-tab` gardent
des rôles typographiques : `.num` pour un chiffre isolé et grand, `.num-tab`
pour un chiffre dans une colonne.

**Tout contrôle fait au moins 44 px**, jeton `--cible-min`, règle globale dans
`tokens.css`. Une exception, choix de l'auteur du 10 novembre 2026 : les
liens des listes de données (noms, compétitions, catégories, détenteurs et
dates des records) visent 24 px, le minimum AA, jeton `--cible-aa` ; à
44 px, le classement s'allongeait de 10 %. Un lien seul sur sa ligne garde
44 px (`.fil a`, global). Un nouveau bouton en hérite sans rien demander. Employer
`min-height` et jamais `height` : le texte doit rester libre de grandir. Les
cinq exclusions sont écrites dans `tokens.css`, ne pas en ajouter sans
mesurer. La quatrième est le terme souligné du lexique, une cible dans une
phrase que le critère 2.5.8 des WCAG 2.2 exempte.

**Aucun champ sous 16 px**, sinon Safari zoome sur iPhone dès qu'on le touche.
Le jeton `--police-champ` vaut `max(16px, var(--step-0))` et une règle globale
de `tokens.css` l'applique. Un composant qui redéclare `font` écrit
`font-size: var(--police-champ)` juste après. Jamais `maximum-scale` ni
`user-scalable=no`, qui empêcheraient aussi le zoom volontaire.

**Ordre d'empilement** : bannière de consentement et infobulle du glossaire 20,
lien d'évitement, panneau du menu et panneau du compte 10, voile du menu 9,
carte « Nouveau sur sbd.re » 8, fenêtre du chat 7, en-tête 6, bulles du
lexique et voile du chat sur téléphone 5, boutons flottants et choix du mouvement des records 4. Les quatre boutons flottants, du bas vers le
haut « Chat », « Proposer », « Accessibilité » et retour en haut, sont réglés ensemble dans
`BaseLayout.astro` : quand ils empiètent sur la colonne du contenu, ils se
retirent à la descente et reviennent à la remontée. « Chat », « Proposer » et
« Accessibilité » paraissent dès le haut de page ; sous 100rem, les deux
derniers sont ronds et montrent leur mot au survol et au clavier
(`flottants.css`) ; tous s'effacent chat ouvert, et tant que la bannière de consentement, qui
les recouvre, est affichée ; le retour en haut, sous la carte des nouveautés
sur téléphone.

**Une couche fixe ne cache jamais le focus** (WCAG 2.4.11, audit Sumi du
18 décembre 2026). La bannière et la carte « Nouveau sur sbd.re » sont
rendues juste après le lien d'évitement, et `reserverEnBas()` de
`lib/couches.ts` réserve leur hauteur, au défilement (`scroll-padding-bottom`)
et en fin de page (rembourrage de `body`), tant qu'elles sont visibles.
Une couche qui paraît sur l'élément qui a le focus clavier le fait remonter
au-dessus d'elle. Effacée pour une autre, elle porte `data-retour` et
garde sa place en fin de page, pour que la lecture ne saute pas ; une place
se rend avec 300 ms de retard, et un lecteur arrivé en bas y reste. La
commande collée de `/records/` porte `scroll-padding-top` à la hauteur de
l'en-tête plus la sienne. Sous 40rem, le chat ouvert rend main, footer et le
lien d'évitement inertes, sous un voile ; l'en-tête reste utilisable.
**Une couche à la fois** : ouvrir un menu de l'en-tête ferme le chat ; la
bannière s'efface, sans choix enregistré, tant que le chat ou un menu est
ouvert ; la carte, tant que la bannière, le chat ou un menu est là ; sur
téléphone, le retour en haut s'efface sous la carte. Une nouvelle couche
fixe entre dans ce contrat, et se remesure au vrai clavier à 320 et 375 px,
bannière affichée ou non. **Un Échap ne ferme qu'une chose** : la carte et
le chat ne se ferment depuis la page que si `echapLibre()` le permet ;
toute commande qui prend Échap (menus de l'en-tête, fenêtre du chat, bulles
du lexique et du glossaire, panneau des filtres) appelle `preventDefault`,
et un `<dialog>` ouvert la garde pour lui. Une bulle laisse passer un Échap
déjà pris, et Échap ferme d'abord la bulle qui a le focus ou le pointeur.

**L'en-tête d'un membre connecté** porte, avec la cloche, le menu du compte
(`lib/entete-compte.ts`) : espace, profil, notifications, réglages, avatar,
déconnexion, et pour l'équipe la modération et ses signalements en attente
(`data-droit-entete`). Un visiteur y trouve « Connexion », au filet et sans aplat comme le
bouton « Chat » (audit UX, T2 : pleins, ils prenaient les premières
fixations de chaque page), et le panneau
du menu « Se connecter » ou « Créer un compte » : la classe `connecte`,
posée sur `<html>` avant le premier dessin d'après le cookie lisible, les
masque à un membre.

**Les rangs** (`lib/autorisation.php`, depuis le 9 novembre 2026) : admin,
modérateur (signalements, bannir, jamais un admin ni un autre modérateur),
juge (le badge « Vérifiée par SBD.re »), donateur (aucun droit), membre.
L'admin les donne depuis `/compte/admin/` ; le rang d'admin se donne à la
main en base, nulle part ailleurs. Chaque geste de `api/admin.php` exige
son rang. Seuls l'admin et le modérateur portent un badge, au forum et au
chat (`.badge-rang`, `tokens.css` ; jamais `.rang`, que portent déjà la
colonne du rang des classements et quatre infographies).
Une seule lecture par minute les nourrit, celle de la cloche
(`etatEntete` de `lib/notifications.php`, évènement `sbd:compte`), qui
allume aussi le point rouge du bouton « Chat ». **La carte « Nouveau sur
sbd.re »** (`components/Nouveautes.astro`) lit le journal : toute entrée
`fonction` qui porte une version s'y annonce par son titre, une fois par
visiteur : montrée sur une page, elle est vue, et ne suit pas sur la
suivante. Un titre de journal doit donc se lire seul.

**L'en-tête est collante, deux conséquences sur les ancres.** Une ancre de
retour en haut ne doit jamais viser un élément collant : sa boîte étant déjà en
haut de la fenêtre, le navigateur ne défile pas et le lien paraît mort. D'où le
`<span id="top">` en tête de document. Et `scroll-padding-top` doit rester posé
sur `:root`, sans quoi toute ancre dépose la cible sous l'en-tête.

**Un seul jeu d'icônes : Tabler, variante `outline`**, licence MIT, tracé dans
`Icone.astro`. Trait de 2 sur grille de 24. Ne jamais mélanger deux packs, c'est
la première cause d'icônes dépareillées. Pour en ajouter une, reprendre le tracé
depuis `tabler/tabler-icons`, `icons/outline/`, et conserver la mention de
copyright en tête du composant, que la licence MIT impose.

**Les partenaires sont DIRECTS, jamais une régie.** Une image et un lien
hébergés sur le site : aucun script tiers, aucun pistage, aucun consentement à
demander. Une régie type AdSense tomberait derrière la bannière, serait
invisible pour qui refuse, et contredirait la posture du site. Trois règles,
appliquées dans `lib/sponsors.ts` et non laissées à la vigilance des gabarits :
**une seule place de contenu par page**, le bandeau du pied de page étant
compté à part, **jamais dans une donnée** (ni entre deux lignes de classement,
ni dans un tableau de résultats), **jamais au-dessus du contenu**. Deux
obligations en plus : `rel="sponsored nofollow"` sur le lien, qu'exige Google,
et un intitulé « Partenaire » visible, qu'exige la loi française sur
l'identification de la publicité. La fiche d'athlète n'a ni place ni bandeau :
y afficher une marque prêterait à l'athlète une caution qu'il n'a pas donnée.

**Les formats des partenaires sont fixes**, choix de l'auteur du 27 octobre
2026, et se lisent dans `lib/formats-partenaires.ts` : bannière fournie en
1 200 × 300 et affichée sur 600 px au plus (articles, compétitions), carte logo
fournie en 400 × 200 et affichée en 96 × 48 avec une accroche de 80 caractères
(catégories, records, classement, salles), logo du pied de page en 80 × 40.
Rien ne s'affiche, pas même un cadre vide, sans partenaire actif. Une place
posée deux fois ou sur une fiche arrête la génération. Une image SVG porteuse
de script ou de ressource extérieure est refusée par `content.config.ts`.

**Ne jamais écrire que le site est « sans publicité ».** La promesse qui tient
est l'absence de RÉGIE et de script tiers. Le pied de page dit donc « sans
régie publicitaire », ce qui reste vrai avec des partenaires directs.

**Tout lien sortant porte une flèche ↗**, posée automatiquement par une règle
de `tokens.css` sur `a[href^="http"]`. Ne pas l'ajouter à la main dans le
balisage : un nouveau lien externe l'obtient sans rien demander. Les adresses
`mailto:` en sont exclues, un courriel n'étant pas un site externe.

**Les espaces insécables de la ponctuation sont posées à la génération.**
`src/middleware.ts` appelle `poserEspacesInsecables()` de
`lib/espaces-insecables.ts` : l'espace déjà écrite avant « : ; ! ? » et à
l'intérieur des guillemets devient U+00A0, dans les nœuds de texte seulement,
jamais dans un attribut, un script, un style ou du code. Elle n'en ajoute
aucune, ce qui protège adresses, heures et rapports comme « 4,5:1 ». Ne pas en
écrire à la main. Seul le texte fabriqué en JavaScript ou en PHP y échappe,
comme le « Total : » de `/simulateur/` : il écrit ses `\u00a0`, ce que fait
`dateHeureFr()` au forum. `dateLongue()` écrit « 1er » le premier du mois.
**Un nombre garde son unité**, depuis le 10 novembre 2026 : « 18 ans »,
« 24 px », « 100 kg », « 60 % », « 8 h ». La liste des unités est fermée,
dans le même fichier.

**Tout lien sortant s'ouvre dans un nouvel onglet et s'annonce**, demande de
l'auteur du 24 octobre 2026. `src/middleware.ts` réécrit le HTML de chaque page
à la génération : `target="_blank"`, `rel` complété de `noopener`, et
`aria-describedby` vers la phrase unique « Nouvel onglet, quitte sbd.re »,
posée masquée dans `BaseLayout.astro`. Ne rien écrire de tout cela à la main.
Seul un lien fabriqué en JavaScript échappe au traitement : lui appeler
`marquerLienSortant()` de `lib/liens-sortants.ts`, comme la carte des salles.

**Une exception au pack unique : `Coupe.astro` et `Medaille.astro`.** Ce sont
des tracés maison et PLEINS, antérieurs à Tabler, et ils le restent. Deux
raisons. Ils marquent un état dans la donnée, pas une navigation, et le plein
est ce qui porte cette distinction. Et Tabler n'a pas de médaille pleine,
vérifié : `filled/trophy` et `filled/crown` existent, `filled/medal` et
`filled/medal-2` non. Migrer donnerait un podium moitié Tabler, moitié maison,
donc pire que deux tracés maison cohérents entre eux.

**Les icônes du menu sont décoratives**, `aria-hidden="true"`, et accompagnent
toujours un libellé texte. Une icône seule redeviendrait la seule information et
donc un problème d'accès. Le contour sert à naviguer, le plein signale un état
dans la donnée : d'où le trophée en contour dans le menu et la coupe pleine de
`Coupe.astro` dans les tableaux.

**Ne jamais tronquer du texte porteur de sens.** Pas de `text-overflow:
ellipsis` sur un nom d'athlète, de compétition ou de commune : ce sont les
informations que les cartes existent pour donner. Le texte passe à la ligne.
`white-space: nowrap` reste bon pour une valeur courte et insécable, une date,
un poids, un effectif.

**Un élément de grille ou de flex vaut `min-width: auto`.** Il peut donc
dépasser sa colonne pour loger son contenu, et un enfant en `nowrap` suffit à
déclencher le débordement. Poser `min-width: 0` sur l'élément, et écrire les
grilles en `minmax(min(15rem, 100%), 1fr)` plutôt qu'en `minmax(15rem, 1fr)`.
C'est ce qui faisait sortir l'effectif d'athlètes de l'écran sur l'accueil.

**Le débordement de page n'est pas le bon indicateur.** Un conteneur en
`overflow: hidden` coupe sans que `scrollWidth` de la page ne bouge d'un pixel.
Mesurer par élément : `scrollWidth > clientWidth`, et la largeur de la boîte
comparée à celle de `.wrap`.

**Le thème SOMBRE est le défaut, et le réglage du système n'est plus consulté.**
Les rôles sombres vivent sur `:root`, le clair uniquement dans
`:root[data-theme='light']`. Deux conséquences à ne pas casser. Sans
JavaScript, aucun attribut n'est posé sur `<html>` : c'est `:root` qui
s'applique, donc le défaut doit y vivre. Et le repli du bouton de bascule vaut
`'dark'`, pas `'light'`.

**Le contour d'un champ de saisie porte `--bord-champ`, jamais `--border`.**
Le filet décoratif `--border` ne se détache qu'à 1,51:1 ; un champ demande
3:1 (critère 1.4.11). `--bord-champ` en fait 3,17 au moins, dans les deux
thèmes, sur le fond comme sur la surface. Mesuré le 9 novembre 2026 : un
nouveau champ le reprend.

**L'en-tête tient à 320 px, connecté ou non.** Sous 22,5rem, le bouton du
menu perd son mot et garde ses trois traits. Tout ajout à la barre se
remesure à 320 ET à 360 px dans les deux états : « Connexion » l'a fait
déborder de 38 px, la cloche et l'avatar de 23 px. À 360 px, la largeur de
téléphone la plus courante, la barre d'un visiteur demandait 344 px pour
328 : le menu touchait le bord de l'écran. De 22,5 à 24rem, les boutons
resserrent leur blanc. Sous 48rem, la barre passe à la ligne plutôt que de
sortir de l'écran, pour un texte agrandi ou espacé par le lecteur.

**Le contenu d'une page démarre à 32 px sous l'en-tête**, choix de l'auteur
du 10 novembre 2026 : c'est le `padding-top` de `main`, et aucune page n'en
ajoute. Seuls l'accueil, 64 px avec son bloc d'ouverture, et la page 404 y
dérogent. **Une page de texte se cale à gauche**, `margin-inline:
var(--bord-colonne) auto` : étroite pour la lecture, elle se centrait, et
son titre démarrait à 280 px du bord contre 88 ailleurs. Les listes de
texte prennent 24 px de retrait, `--space-6`, jamais les 40 du navigateur.

**La colonne du site s'élargit avec l'écran**, choix de l'auteur du
24 décembre 2026 : `--width-content` vaut 68rem plus 12 % de la fenêtre,
48 px de marge gardés de chaque côté. Une page de texte tient dans
`--width-texte`, 48rem.

**Le mode Amateur ou Pro, la taille et l'espacement du texte** (24 décembre
2026) vivent en attributs sur `<html>`, `data-niveau`, `data-texte` et
`data-espace`, posés avant le premier dessin comme le thème. Amateur est le
défaut et montre tout. Une explication que le Pro ne veut pas lire porte
`data-explication`, sur un élément entier : jamais sur une légende, une
source, un chiffre ou une information légale. Les valeurs sont dans
`lib/reglages-options.ts`, les effets dans `tokens.css`, les boutons dans
`ChoixReglage.astro` : barre du haut dès 64rem, menu en dessous, fenêtre
« Accessibilité » partout. Une taille de texte passe par un jeton `--step-*`,
qui suit le réglage ; un graphe porte `taille-fixe`, ses libellés ayant leur
place comptée, et la barre du haut garde la sienne. Une nouvelle page se
mesure aussi à 130 % et « Plus espacé », à 320 px.

**Seul le bloc d'ouverture de l'accueil s'anime**, choix de l'auteur du
24 décembre 2026 : fondu en cascade, 0,86 s, rien sous
`prefers-reduced-motion`.

**Deux sections se séparent de `--ecart-section`**, 64 px sur téléphone,
70 px sur tablette et 96 px dès 1 280 px, demandes de l'auteur des 14 novembre
et 24 décembre 2026, qui trouvait les pages trop serrées : `.bloc` le porte, une page qui écrit sa propre marge
de section le reprend. Un `h2` laisse 24 px sous lui, l'en-tête de page
48 px, 64 dès 48rem. Les cadres serrés (chat, confirmation, nouveautés, forum) fixent la
marge de leur titre eux-mêmes. L'accueil garde son rythme, ses blocs ayant
leur propre rembourrage. Les lignes des listes de données restent denses.

**Une icône dans une colonne de tableau porte `max-width: none`.** La règle
commune `svg { max-width: 100% }` la rend compressible : le navigateur
l'ignore en dimensionnant la colonne, et elle déborde sur la voisine. C'est
ce qui faisait mordre la coupe d'un record dans l'historique d'une fiche,
corrigé le 12 novembre 2026 (`.liste .coupe svg`).

**Un `dd` naît avec 40 px de marge à gauche.** `.chiffres-cles dd` la
retire ; un autre `dl` l'écrit lui-même. Oubliée, elle décalait les barres
de la fiche d'athlète de leur intitulé.

**`--accent` est un accent de TEXTE, `--accent-fill` est l'aplat.** Poser
`--accent` en fond sous `--on-accent` donne 2,78:1 en thème clair. L'erreur a
déjà été commise une fois, sur le lien d'évitement. Le thème sombre ne la
révèle pas, les deux jetons y valant la même couleur : toujours vérifier en
clair.

**Astro supprime l'espace avant une balise inline.** Écrire `{' '}` explicitement.
Un script de détection existe, voir docs/parcours.md.

**Le lexique souligné a une source unique, `src/lib/glossaire.ts`**, choix de
l'auteur du 27 octobre 2026 : `definition` sert au glossaire repliable,
`phrase` à la bulle, `formes` aux articles. Seul le PREMIER emploi d'un terme
est souligné, par page et par article. Dans une page, poser
`<Terme cle="…">mot</Terme>` en prose seulement, jamais dans un titre, un lien,
un tableau, une étiquette ou un bouton. Les articles sont soulignés seuls par
le greffon `lib/lexique-markdown.ts`, chapeau compris depuis la décision de
l'auteur du 28 octobre 2026 ; une empreinte du
glossaire calculée dans `astro.config.mjs` vide leur cache quand il change. Le
comportement vit dans `lib/bulles-lexique.ts`, qui sert aussi les pastilles
du glossaire repliable (`Infobulle.astro`, trouvées par `.glossaire .terme`) :
Échap, la garde de la dernière bulle tant que le pointeur reste dans le
glossaire (`data-survol`), une seule bulle à la fois (`data-cede`), audit
Sumi n° 9. Balisage à ne pas casser :
`span.lexique` insécable, qui contient la bulle (`span.lexique-bulle`,
`role="tooltip"`, `hidden`) PUIS le mot (`span.lexique-mot`, `role="button"`,
`tabindex="0"`). Jamais un `<button>` ni un `inline-block`, qui ouvrent une
coupure de ligne après eux. Une définition masquée reste dans `textContent` :
tout script qui lit le texte d'un paragraphe écarte les `.lexique-bulle`. Un
mot à deux sens peut recevoir la mauvaise définition : relire chaque nouvel
article généré, les tours connus étant écartés dans `formes`.

**La carte de l'île vient de l'IGN**, Admin Express COG 2018, par
`scripts/generer-carte-ile.mjs`, qui écrit `src/data/ile-reunion.json`. La
projection vit dans le générateur, et `projeter` de `src/lib/carte.ts` la
recopie pour placer les salles. Toute carte de l'île affiche la clé `source` et
la Licence Ouverte ; l'attribution OpenStreetMap reste pour les positions des
salles. Le placement des noms de commune est mesuré sur Archivo : à remesurer
si la police change. Sur la carte des salles, le focus clavier est UN anneau
de 3 px peint en dernier, avec le nom de la salle recopié au-dessus ; la
salle atteinte au clavier revient dans la vue, hors des boutons de zoom, et
la page défile jusqu'à l'anneau, au-dessus des boutons flottants (audit
Sumi, n° 11).

**Le MySQL d'OVH n'est pas en mode strict.** Mesuré : MySQL 8.4.10, `sql_mode`
réduit au seul `NO_ENGINE_SUBSTITUTION`. Une charge saisie à 1500 kg entrerait
donc à 999,99 kg, une contrainte `CHECK` étant évaluée **après** ce rabotage.
**Chaque connexion PHP impose son `sql_mode`** dès l'ouverture, sans exception.
Voir docs/communaute.md, section 11.

## Commandes

```bash
npm run dev           # serveur de développement
npm run build         # génération dans dist/
npm run check         # types TypeScript et composants Astro
npm run data:update   # régénère les données depuis OpenPowerlifting
npm run data:explore  # diagnostic du dump, ne produit rien
npm run fonts:update  # retélécharge les polices auto-hébergées
npm run clarity:relever # relève la veille dans Clarity, à lancer chaque jour
node scripts/recap-scores.mjs --depuis <commit> # nouveaux scores depuis un commit
node scripts/generer-carte-ile.mjs # redessine la carte de l'île depuis l'IGN
```

Le générateur de carte se lance seulement pour changer de source ou
d'édition, jamais chaque mois. `--source <fichier>` lit une copie locale,
`--mesurer` compare les tolérances sans rien écrire. Il redit aussi si chaque
salle tombe dans sa commune.

**Clarity ne s'exporte pas, il se relève.** Son API ne rend que les 1 à 3
derniers jours, agrégés, à 10 appels par jour. `scripts/relever-clarity.mjs`
écrit la veille dans `clarity/releves.jsonl`, dossier ignoré par git où vit
aussi le jeton. Un mois de données demande un mois de relevés. Les cartes de
chaleur et l'élément d'un clic mort ne passent pas par l'API : captures d'écran.


Pour la partie communauté, **PHP 8.4 est installé en local** et disponible dans
le PATH utilisateur. Aucun PHP ne doit être livré sans être passé par le
contrôle de syntaxe : deux allers-retours ont été perdus le 30 juillet 2026
faute de l'avoir fait. **Un point d'entrée charge ses bibliothèques par
`require_once`, jamais `require`** : une bibliothèque en charge d'autres, et
un second chargement est une erreur fatale que `php -l` ne voit pas. Le
forum et la modération ont répondu 500 du 9 au 12 novembre 2026 pour
cette raison.

```bash
php -l <fichier>                    # contrôle de syntaxe
php -d extension=gd db/verifier-autorisation.php  # règles sans base ; GD pour les avatars
php db/verifier-chargement.php     # chaque point d'entrée se charge, aussi en CI
node scripts/verifier-smileys.mjs   # autotest des smileys d'époque du chat
```

MySQL, lui, n'est **pas** installé en local. Tout ce qui touche à la base
s'éprouve sur le serveur OVH, par `php db/verifier.php` en SSH, **avec le
login principal**, depuis `~/sbd-re-prive/`. L'autre login est enfermé dans
le dossier public et son SSH tourne en PHP 5.4 : voir docs/comptes.md,
phase 1.

Sous Windows, si `node` ou `php` est introuvable, recharger le PATH :

```powershell
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
```

## Reste à faire

**En attente de l'auteur**

- Le logo et le système de design, pour activer les OpenGraph.
- Google Search Console : la propriété est en cours de validation.

- **Les visites par catégorie, relevées dans Clarity.** Les catégories mises
  en avant sur `/categories/` sont aujourd'hui les plus fournies. Dès que
  l'auteur fournit les visites, changer le critère de `plusFournies()`.
  L'export du 28 décembre 2026 donne au plus trois visites par catégorie
  en soixante jours : trop peu.
- **Les cookies tiers de Clarity.** Accordé, Clarity pose aussi `MUID` sur
  `.bing.com` et `.clarity.ms`, que /confidentialite/ ne nomme pas. Texte
  légal : à trancher par l'auteur (docs/audit-ux-telephone.md).
- **Des définitions pour le lexique** : FA/PL, DC/BP, FFForce, IPF, EPF,
  fédération, invité, médaille, faute de source dans le dépôt.
- **Un essai sur un vrai iPhone** : le zoom des champs, le toucher des termes
  du lexique et la hauteur du menu n'ont été mesurés que dans Chromium.

**Un arbitrage ouvert**, sur lequel l'auteur ne s'est pas prononcé :

1. **Buy Me a Coffee.** Le bouton est fait maison, sans script tiers. L'auteur
   avait fourni le script officiel, écarté pour la même raison que Google Fonts
   en CDN.

Le nom de l'onglet Extérieur est tranché : « Hors de l'île » dans le menu,
choix de l'auteur du 27 octobre 2026. Les médailles aussi : le podium
général aux Dots, le 12 novembre 2026.

**Défauts connus, à reprendre**

- **iCloud refuse les courriels du site**, « [HM08] », malgré DKIM, DMARC et
  SPF valides : Apple bloque les serveurs d'envoi partagés d'OVH.
  L'inscription refuse donc icloud.com, me.com et mac.com, en le disant
  (`DOMAINES_INJOIGNABLES`, `lib/comptes.php`). Voir docs/comptes.md, 6.1.

- La carte de partenaire de `/classement/` tombe en fin de liste, à environ
  55 écrans sur téléphone. Conforme aux règles, peu vue.

**Audit ergonomique iOS : fait le 2 août 2026**

Les skills <https://github.com/quin566/ios-ui-design-skills> sont installés dans
`.claude/skills/`. L'audit a été mené par la mesure dans le navigateur et les
corrections sont livrées. Le détail, chiffres avant et après compris, est dans
[docs/parcours.md](docs/parcours.md), section 7.

**L'esthétique iOS reste explicitement écartée.** Le système de marque
*Modernist* installé le 30 juillet, aplats francs, bordures de 2 px, angles
nets, aucune ombre, reste intact. Douceur, profondeur, ombres multicouches et
matériaux translucides lui sont opposés et ne doivent pas être importés.

Ce qui a été corrigé :

- **Cibles tactiles.** Aucun contrôle du site n'atteignait 44 px. La règle vit
  maintenant dans `tokens.css`, jeton `--cible-min`, avec trois exclusions
  documentées sur place, quatre depuis le lexique souligné.
- **Rayons imbriqués.** Un seul écart réel, les liens du menu déroulant.
- **États vides.** `EtatVide.astro` remplace les trois impasses par un titre,
  une explication, et l'action de sortie quand elle existe.
- **Contraste.** Le lien d'évitement était à 2,78:1 en thème clair. Il passe à
  10,66:1. C'était le seul échec du site.

Deux points du périmètre initial n'appelaient pas de correction, la mesure ayant
démenti le diagnostic :

- **La grille d'espacement était déjà bonne.** Sept jetons `--space-*` sur huit
  sont des multiples de 8, le huitième est un multiple de 4. La grille est
  désormais documentée telle qu'elle est, en 4 points avec le pas de 8 préféré.
- **`/comparer/` avait déjà son état vide**, complet, avec action de sortie.

Les jetons `--succes`, `--alerte` et `--danger`, posés et mesurés pour les
formulaires de la partie communauté, servent déjà aux pages d'accessibilité,
des mises à jour, des partenariats et des actualités. Les niveaux de texte
restent à deux, faute d'un besoin réel pour un troisième.

Hors périmètre : SF Pro, sous licence Apple et inutilisable sur le web, le
retour haptique sans équivalent, et les conventions d'application que sont les
barres d'onglets, les feuilles modales et les piles de navigation.

**Chantier principal**

La **partie communauté**, replanifiée le 6 novembre 2026 dans
[docs/comptes.md](docs/comptes.md) : comptes par pseudo, profils publics et
référencés, performances avec vidéo vérifiées par la communauté (60 %) ou par
l'admin, chat en salons visible 7 jours et conservé 1 an. Ni classement, ni
connexion Google, ni tranches d'âge dans la version 1. Les points ci-dessous
datent du plan de juillet et restent vrais pour l'infrastructure.

**Conception arrêtée le 30 juillet 2026**, à lire dans
[docs/communaute.md](docs/communaute.md). Supabase est écarté au profit d'une
**API PHP devant une base MySQL** sur l'hébergement OVH déjà payé. Le schéma est
prêt dans [db/schema.sql](db/schema.sql).

**Le premier point d'entrée PHP public existe depuis le 10 septembre 2026** :
`public/api/contact.php`, derrière la page `/partenariats/`. Il sert de modèle
aux suivants. Destinataire écrit en dur, aucune donnée du visiteur dans les
en-têtes, champ appât, délai minimal, et trois envois par heure et par adresse
IP comptés avant l'envoi. Le délai court de 4 s à 24 h, au-delà des 20 h du
critère 2.2.1 : un refus de délai porte `raison` (`rapide` ou `expire`) et
`serveur`, l'heure du serveur, dont la page tire l'écart de son horloge pour
renvoyer sans recharger ni perdre la saisie (audit Sumi, n° 10). Même règle
pour les suggestions et l'inscription. Les bibliothèques de `public/api/lib/` restent en 403,
gardées par leur propre `.htaccess` et par `if (!defined('SBDRE_API'))`.

**LES COURRIELS PARTENT PAR `mail()`, SIGNÉS DKIM PAR LE SITE LUI-MÊME**,
depuis le 7 novembre 2026. `mail()` atteint la boîte de loremipsum.re, mais
iCloud refusait ses messages, « 554 5.7.1 [HM08] » : OVH ne signe pas ce qui
part de l'hébergement, et Apple authentifie tout message entrant par SPF et
DKIM. Le SMTP d'OVH, qui signe, est injoignable depuis l'hébergement :
`smtp.mail.ovh.net` et `ssl0.ovh.net` refusent la connexion sur 465 et 587,
mesuré en SSH. `envoyerCourriel()` de `public/api/lib/courriel.php` signe donc
avec PHPMailer et la clé `~/sbd-re-prive/dkim-prive.pem`, publiée dans le DNS
sous `sbdre._domainkey.sbd.re`. `db/dkim.php`, lancé en SSH depuis
`~/sbd-re-prive`, crée la clé sur place et vérifie le DNS. Un enregistrement
DMARC (`_dmarc`) complète. En ligne de commande, `mail()` est refusée par
l'hébergement : l'envoi réel s'éprouve depuis le site.

Chaque refus s'écrit dans `~/sbd-re-prive/courriels-refuses.log`, avec le
seul domaine du destinataire.

Deux conséquences à ne pas perdre de vue. MySQL n'a pas d'équivalent des
politiques RLS : **toute l'autorisation vit dans le code PHP**, et c'est
désormais le seul endroit du projet où une erreur laisserait un inconnu modifier
le classement. Et les bases OVH mutualisées ne sont joignables que depuis
l'hébergement, ce qui impose un MySQL local pour développer.

Elle repose sur une hypothèse jamais vérifiée : que des athlètes veuillent
déclarer leurs performances de salle. Un sondage auprès de quelques
powerlifters avant de construire éviterait peut-être des semaines de travail
dans la mauvaise direction.

**Pistes plus légères**, si la communauté attend : page par année recensant la
saison, comparaison entre deux athlètes, statistiques par commune organisatrice.
Les statistiques par club sont impossibles, le jeu de données d'OpenPowerlifting
ne contenant aucun champ de club.
