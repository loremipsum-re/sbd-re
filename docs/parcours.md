# Parcours du projet — décisions, découvertes et pièges

Ce document retrace **pourquoi** le projet est ce qu'il est. Le [README](../README.md)
explique comment il fonctionne ; celui-ci explique comment on y est arrivé, et ce
qui a été appris en chemin.

À lire avant de modifier quoi que ce soit de structurant : plusieurs choix qui
paraissent arbitraires sont en réalité contraints par des faits vérifiés.

---

## 1. Les quatre écarts au brief initial

Le cahier des charges de départ a évolué. Chaque écart a été décidé
explicitement, jamais subi.

| Prévu au départ | Retenu | Pourquoi |
|---|---|---|
| Hébergement GitHub Pages | **OVH mutualisé** | Choix d'hébergeur. GitHub reste utilisé, mais uniquement comme automate. |
| Thème sombre uniquement | **Clair + sombre** | Demande explicite, avec fonds atténués plutôt que noir et blanc purs. |
| Ni comptes ni backend | **Comptes et API PHP prévus** (communauté) | Demande explicite. Limité à la partie non-officielle ; l'officiel reste statique et en lecture seule. |
| Full power (SBD) uniquement | **Tous les formats** | Les chiffres ont montré que la restriction coûtait un tiers des données. |

**Ce qui n'a pas bougé** : aucun compte ni soumission ne peut atteindre le
classement officiel, pas de CMS, pas de scraping de la FFForce, pas de
publicité, et l'interdiction du combo noir + rouge (identité de SBD Apparel).

**Mesure d'audience, ajoutée en juillet 2026.** Microsoft Clarity fournit des
cartes de chaleur et des relectures de session, mais **derrière un consentement
explicite**. Il dépose des cookies et transmet les données à Microsoft : il ne
relève donc pas de l'exemption que la CNIL accorde à la simple mesure
d'audience. Tant que rien n'est accepté, aucune requête ne part vers
clarity.ms. Le refus est aussi accessible que l'acceptation, et révocable à
tout moment depuis `/confidentialite/`.

---

## 2. Ce que les données ont révélé

Toutes ces informations viennent de `scripts/explore-meets.mjs`, écrit et
exécuté **avant** la moindre ligne de filtrage. C'est la décision de méthode la
plus rentable du projet.

### La région n'existe pas dans les données

Le champ `MeetState` est **vide sur la totalité des 45 697 résultats** de la
fédération française. Aucun moyen automatique d'identifier La Réunion. Tout le
mécanisme d'inclusion manuelle découle de ce constat.

### La règle du nom seul rate un quart des compétitions

Filtrer sur « le nom contient Réunion » trouve 47 compétitions sur 61. Les 14
manquantes ne sont pas des cas limites : *Open de la Fournaise* (le volcan),
*Bench Cup 974*, *Fanm Kapab Contest* (créole), *Coupe de l'Étang-Salé*. D'où
`data/meets-include.json`, tenu à la main.

### Le risque des villes homonymes est théorique ici, mais réel ailleurs

Les seules communes réunionnaises présentes dans les données FFForce sont
L'Étang-Salé, Saint-Paul, Sainte-Marie, Saint-Joseph, La Plaine-des-Palmistes,
Saint-Leu et Le Tampon. **Saint-Denis et Saint-Louis n'y figurent pas** — les
deux pièges les plus évidents. Aucun faux positif métropolitain aujourd'hui,
mais rien ne le garantit demain : `meets-exclude.json` existe pour ça, et la
ville ne déclenche **jamais** une inclusion automatique.

### Le développé couché seul n'est pas anecdotique

26 des 61 compétitions réunionnaises sont des compétitions de bench seul. Les
écarter — ce que prévoyait le brief — aurait rendu **10 des 26 records de
développé couché faux**, dont ceux de Gabriel Begue (205 kg) et Thierry Robert
(200 kg). Vérifié après coup, pas supposé.

À l'inverse, l'ajout des compétitions de squat seul et de soulevé de terre seul
(46 résultats) n'a déplacé **aucun** record. Elles complètent les historiques
d'athlètes sans changer le palmarès.

### Le piège principal du jeu de données

Sur une compétition d'un seul mouvement, OpenPowerlifting **renseigne quand même
`totalKg`** — avec la valeur de l'unique barre — et calcule un score Dots dessus.
Sans filtrage explicite, 343 « totaux » de développé couché viendraient se
classer à côté de vrais totaux full power.

D'où la règle absolue du code : **tout classement au total part de
`fullPowerResults`, jamais de `results`.** Voir l'avertissement en tête de
`src/lib/rankings.ts`.

### Les homonymes

OpenPowerlifting distingue les athlètes de même nom par un suffixe : `Lucas
Martin #3`, `Matéo Lopez #1`. Le numéro doit survivre dans l'URL, sinon deux
athlètes fusionnent et un record peut être attribué à la mauvaise personne. Le
build échoue volontairement en cas de collision de slug.

---

## 3. Les pièges techniques rencontrés

Ceux qui coûtent du temps et qu'on ne devine pas.

### Astro supprime l'espace avant une balise inline

`texte\n<a>lien</a>` produit `texteLien`, sans espace. Quatre occurrences
étaient passées inaperçues. Le correctif est `{' '}` explicite. Un script de
détection existe : il compare le HTML généré pour repérer les mots collés à une
balise. **À relancer après toute modification de texte contenant des liens.**

### Oswald ignore `tabular-nums`

La police de titrage n'a pas de chiffres à largeur fixe. Mesuré : en Oswald 700,
« 111 » occupe 18,5 px là où « 888 » en occupe 26,4. Dans une colonne de 266
lignes, les totaux se décalent visiblement.

D'où deux classes CSS distinctes — `.num` (Oswald, chiffre isolé et grand) et
`.num-tab` (Inter, chiffre dans une colonne). **Avant d'employer une police de
titrage dans un tableau, vérifier qu'elle gère `tabular-nums`.**

### Google Fonts en lien direct pose un problème RGPD

Charger une police depuis `fonts.gstatic.com` transmet l'adresse IP de chaque
visiteur à Google. Les polices sont auto-hébergées, en version **variable** :
un fichier par famille couvre toutes les graisses. 170 Ko sur le disque au lieu
de 600 Ko, et environ 68 Ko réellement transférés.

### Le contraste ne se joue pas là où on le croit

Lighthouse signalait l'accent orange comme trop clair. Le fond de page donnait
pourtant 4,16:1 — proche du seuil. Le vrai coupable était **l'onglet de
navigation actif**, qui pose du texte accentué sur un fond teinté du même accent
à 12 % : 3,56:1.

Corollaire : le fond de page seul est trompeusement permissif. Les cinq
contrastes à vérifier sont documentés dans `src/styles/tokens.css`.

Autre enseignement : **changer de teinte ne règle rien**. Le contraste dépend de
la luminosité. Aucune valeur de rouge ne satisfait les deux thèmes à la fois —
`#dc2626` passe en clair et échoue en sombre, `#b91c1c` fait l'inverse.

### Les fins de ligne Windows cassent les workflows

Un bloc `run:` enregistré avec des retours chariot CRLF échoue sous Linux.
`.gitattributes` force le LF dans le dépôt.
### Le rechargement à chaud sert parfois une feuille de style périmée

Trois fois dans la même journée de travail, le serveur de développement a servi
le nouveau balisage avec l'ANCIENNE feuille de style. Les règles existaient dans
la source, elles étaient absentes de `document.styleSheets`. On corrige alors un
défaut qui n'existe plus, et on en invente un autre.

Le symptôme est reconnaissable : une règle écrite dans le fichier n'a aucun
effet, et l'inspecteur montre à sa place une règle supprimée depuis.
**Redémarrer le serveur avant de soupçonner le CSS.**

### `hidden` est inutilisable sur un `<svg>`, pour deux raisons

Le sprite des icônes de mouvement portait l'attribut `hidden`. Il réservait
150 px en haut de chaque fiche d'athlète : la règle par défaut des navigateurs,
`[hidden] { display: none }`, est écrite pour les éléments HTML et n'atteint pas
un élément SVG.

Une règle `svg[hidden]` dans `tokens.css` a d'abord corrigé l'affichage, puis
`astro check` a refusé l'attribut lui-même, `hidden` ne figurant pas dans les
attributs typés d'un SVG. Le sprite porte donc une CLASSE, et c'est elle qui le
masque. Une seule ligne, qui lève les deux obstacles.

**Et la vérification d'intégration a vu ce que la vérification locale avait
laissé passer.** `npm run check` annonçait zéro erreur parce que le cache de
types dans `.astro` datait d'avant la création du composant. Vider `.astro`
reproduit l'échec. **Avant de pousser un composant neuf, lancer le contrôle sur
un cache vide.**

### Le tri réécrivait les en-têtes et jetait leur contenu

`InteractiveTable` remplaçait le contenu de chaque en-tête triable par son seul
TEXTE, pour le poser dans un bouton. Une icône glissée dans un en-tête
disparaissait donc à l'exécution, sans erreur ni avertissement. Le composant
reprend désormais le balisage tel quel. **Un composant qui reconstruit du
balisage doit le recopier, pas le résumer.**

### `overflow: hidden` coupe sans que rien ne le signale

Un conteneur en `overflow: hidden` tronque son contenu sans que le `scrollWidth`
de la page bouge d'un pixel, et sans que l'élément coupé signale quoi que ce
soit. Les deux indicateurs habituels sont donc muets.

La mesure qui fonctionne compare le bord droit de la rangée à celui du cadre qui
la contient. C'est ainsi qu'a été trouvé le « Dots » tronqué du classement sur
téléphone.

### Le robot de données oubliait un fichier et en commitait un autre pour rien

Deux défauts du workflow mensuel, constatés le 24 octobre 2026, tous deux
silencieux puisque le workflow restait au vert.

Le premier : `scripts/update-data.mjs` écrit trois fichiers, mais le workflow
n'en comparait et n'en commitait que deux. `results-exterieur.json` manquait, si
bien que `/exterieur/` et les résultats hors de l'île des fiches restaient figés
à leur dernière régénération à la main.

Le second : `data/meets-candidates.json` portait un champ `genereLe`, la date du
jour. Il changeait à chaque passage, et le workflow commitait puis déployait
chaque mois même sans donnée nouvelle. L'idempotence annoncée ne tenait pas,
et la mesure par empreinte ne l'avait pas révélé : deux exécutions le même jour
donnent la même date. Il a fallu simuler deux jours différents pour voir
l'empreinte changer.

**Un fichier ajouté au script s'ajoute le même jour à la liste du workflow. Et
aucune date du jour n'entre dans un fichier généré** : la date du dernier
changement réel se lit dans l'historique git.


---

## 4. Le déploiement OVH : quatre échecs et ce qu'ils ont appris

Le point le plus laborieux du projet. Chaque échec a livré une information.

| Échec | Cause | Enseignement |
|---|---|---|
| `500 This security scheme is not implemented` | **Le mutualisé OVH n'implémente pas le FTPS** | Le FTP chiffré n'est pas disponible ; il faut passer par SSH. |
| rsync échoue après une connexion SSH réussie | **rsync doit être installé des deux côtés** | Il lance son binaire sur le serveur distant, absent d'un mutualisé. `lftp` parle SFTP nativement. |
| lftp se connecte à un hôte nommé `$SSH_HOST` | **lftp n'interprète pas les variables du shell** | Les échapper les transmet littéralement. C'est à bash de les développer. |
| Hôte SSH | **OVH expose `ssh.clusterXXX`, distinct de `ftp.clusterXXX`** | Deux noms d'hôtes différents pour deux services. |

**Les actions toutes faites du Marketplace ne conviennent pas** : celles pour OVH
clonent le dépôt git *sur le serveur*. Ici le dépôt contient le code source, pas
le site — `dist/` est généré au build et exclu de git.

**Deux exclusions vitales dans la purge** : `.well-known/` porte la validation du
certificat Let's Encrypt, `.ovhconfig` la configuration d'exécution OVH. Les
supprimer casserait le renouvellement HTTPS quelques semaines plus tard — une
panne dont on ne comprendrait pas l'origine.

---

## 5. La méthode qui a fonctionné

Ce qui est transposable à d'autres projets.

**Observer avant de filtrer.** Un script de reconnaissance jetable, exécuté avant
d'écrire la moindre règle, a évité de construire tout le site sur l'hypothèse
fausse que la région était renseignée.

**Vérifier par la mesure, pas à l'œil.** L'idempotence du pipeline est prouvée
par une empreinte SHA-256 identique entre deux exécutions. Le contraste est
calculé, pas estimé. Les mots collés sont détectés par un script. La largeur des
chiffres a été mesurée dans le navigateur.

**Écrire des tests destinés à échouer.** Pour la future partie communauté, les
vérifications prévues consistent à *tenter* de valider sa propre performance ou
de modifier celle d'un autre. Vérifier qu'une sécurité bloque vaut mieux que
vérifier que le site marche.

**Déployer avant de brancher le domaine.** On a confirmé l'arrivée des fichiers
au bon endroit avant d'y diriger `sbd.re` — jamais de site à moitié installé
exposé au public.

**N'activer une opération destructrice qu'après confirmation.** La purge des
fichiers obsolètes (`--delete`) n'a été activée qu'après un premier déploiement
réussi. Combinée à une erreur de chemin, elle aurait vidé l'hébergement.

---

## 6. Ce qui a été ajouté après la mise en ligne

### Les résultats hors de La Réunion

Les athlètes de l'île se déplacent : 436 résultats concernent 73 des 312
athlètes, dans 28 pays, depuis 1993. Ils vivent sur `/exterieur/` et sur les
fiches, **sans jamais entrer au classement ni aux records**, qui récompensent
des barres soulevées sur un plateau réunionnais.

Techniquement, cela impose **deux passes** sur le dump : la liste des athlètes
réunionnais n'est connue qu'après avoir lu tout le fichier.

**Un faux appariement a été trouvé** : des tournois lycéens texans attribués à
un « Kobe Washington » présent à La Réunion en 2023. Deux personnes différentes
qu'OpenPowerlifting n'avait pas distinguées. Le rattachement se faisant par le
nom exact, on hérite de leurs erreurs d'identification.
`data/exterieur-exclude.json` sert à corriger ces cas ; **d'autres existent
probablement**.

### Les pages par catégorie

Dix-sept catégories, chacune avec son classement, ses records et surtout
**l'histoire de son record au total** : qui l'a détenu, de combien il l'a battu,
combien de temps sa marque a tenu. En −93 kg hommes, neuf marques se sont
succédé depuis 2017.

Cette chronologie existait dans les données depuis le début sans être affichée
nulle part. Ces pages répondent aussi à des recherches réelles du type « record
squat 93 kg réunion », là où le site n'avait qu'une seule page de records.

### Affichage en cartes : un arbitrage entre deux demandes

L'auteur a demandé des **en-têtes de colonnes cliquables** pour trier, puis un
**affichage en lignes** de quatre niveaux par athlète. Les deux s'excluent :
sans colonnes visibles, il n'y a plus d'en-tête à cliquer.

Choix retenu : les cartes partout, et une **barre « Trier par »** construite à
partir des mêmes en-têtes, restés présents pour les lecteurs d'écran. Les deux
mécanismes partagent la même logique de tri.

Conséquence importante : les valeurs de tri ont migré des cellules vers la
**ligne**, en attributs `data-`. Plusieurs valeurs cohabitant dans une même
cellule, l'index de colonne ne voulait plus rien dire. Voir le contrat détaillé
dans `CLAUDE.md`.

### Le meilleur total et le meilleur Dots sont deux choses distinctes

Le score Dots affiché était celui du meilleur total, ce qui n'est pas la même
chose que le meilleur Dots. En descendant de catégorie, un athlète obtient un
meilleur Dots avec un total inférieur. Les deux sont désormais calculés
séparément, chacun avec sa date et sa compétition.

Le défaut a été révélé par une demande de l'auteur d'afficher « la date du
Dots », qui supposait implicitement que ce score a sa propre date.

### La mesure d'audience

Microsoft Clarity a été ajouté **derrière un consentement explicite**. Il dépose
des cookies et transmet les données à Microsoft : il ne relève donc pas de
l'exemption que la CNIL accorde à la simple mesure d'audience.

Le script n'est jamais posé directement. Seule la fonction
`window.sbdChargerMesure()` est définie, et elle n'est appelée qu'après
acceptation. Vérifié dans le navigateur : aucune requête vers `clarity.ms` avant
accord, aucune après refus.

Le texte de la bannière reste court et ne nomme pas Microsoft, à la demande de
l'auteur. Ce schéma est valide **à condition que le lien vers
`/confidentialite/` reste visible** : sans lui, le consentement ne serait plus
éclairé.

**Deux interfaces, un seul choix.** La bannière et le bloc de
`/confidentialite/` écrivaient chacune la clé `sbd-mesure` de leur côté, sans
prévenir l'autre. Constaté le 24 octobre 2026 dans le navigateur, sur
`/confidentialite/` : répondre par la bannière laissait la page afficher « pas
encore répondu », et accepter par la page laissait la bannière ouverte. Un
« Refuser » cliqué ensuite enregistrait le refus pendant que Clarity continuait
de tourner jusqu'au rechargement. Le « aucune requête après refus » vérifié plus
haut ne couvrait pas ce chemin.

Tout passe désormais par `enregistrerChoix()`, dans `src/lib/consentement.ts`,
qui émet `sbd:consentement`. Le choix voyage dans l'événement, et non par une
relecture du stockage : sans stockage disponible, relire rendrait `null`.

---

## 7. L'audit ergonomique du 2 août 2026

L'auteur voulait appliquer au site les conventions d'ergonomie d'Apple, à partir
des skills <https://github.com/quin566/ios-ui-design-skills>, installés dans
`.claude/skills/`. Le périmètre était tranché d'avance : **l'usage, pas le
goût**. Le système de marque *Modernist* reste intact, et l'esthétique iOS,
ombres multicouches et matériaux translucides, restait écartée.

L'audit s'est fait par la mesure dans le navigateur, jamais à la relecture.
C'est ce qui l'a rendu utile, parce qu'il a démenti trois choses que le projet
tenait pour acquises.

### Ce que la mesure a démenti

**Le site n'avait aucune cible tactile conforme.** Pas « quelques-unes trop
petites » : à 375 px de large, aucun contrôle n'atteignait les 44 px, du bouton
de tri à 31 px aux liens de pied de page à 15 px. C'est le genre de constat
qu'aucune relecture de code ne produit, parce que le CSS ne dit nulle part
combien de pixels un bouton fait au bout du compte.

**La grille d'espacement était déjà bonne.** `CLAUDE.md` affirmait que les
jetons `--space-*` ne suivaient aucune grille. Sept sur huit sont des multiples
de 8, et le huitième est un multiple de 4. Il n'y avait rien à corriger, juste à
documenter. Une demi-journée de refonte évitée par une addition.

**Les états vides n'étaient pas absents.** `/comparer/` en avait déjà un,
complet, avec son action de sortie. Trois autres existaient mais étaient des
impasses : un constat, aucune issue. Le vrai défaut n'était pas l'absence, il
était la forme.

### Le piège : un jeton d'accent employé comme un aplat

Le seul défaut de contraste du site vivait dans le lien « Aller au contenu »,
le tout premier élément qu'atteint une navigation au clavier. Il posait
`--accent` en fond sous `--on-accent` : en thème clair, du basalte sur le jaune
sombre, soit **2,78:1**.

`tokens.css` documentait pourtant la règle depuis le départ. `--accent` est un
accent de TEXTE, `--accent-fill` est l'aplat, et la paire basalte sur aplat vaut
10,66:1. La distinction était écrite, commentée, expliquée, et employée à
l'envers vingt lignes plus loin.

Deux raisons à sa survie. En thème sombre les deux jetons valent la même
couleur, donc le défaut y était invisible. Et le lien est hors écran tant qu'il
n'a pas le focus, donc invisible tout court à qui navigue à la souris.

**La leçon vaut au-delà de ce cas.** Un audit de contraste qui ne teste que le
thème par défaut, et que les éléments visibles au repos, passe à côté de ce
genre de trou. Il faut parcourir les éléments dans les deux thèmes et les forcer
dans leurs états, focus compris.

### Ce qui a été corrigé

| | Avant | Après |
|---|---|---|
| Boutons de tri | 31 px | 44 px |
| Sélecteurs de filtre | 35 px | 44 px |
| Champ de recherche | 39 px | 44 px |
| Bouton de thème | 40 × 40 px | 44 × 44 px |
| Menu | 41 px | 44 px |
| Onglets de navigation | 39 px | 44 px |
| Liens de pied de page | 15 px | 44 px |
| Lien d'évitement, thème clair | 2,78:1 | 10,66:1 |

La règle des 44 px vit dans `tokens.css`, une seule fois. Les quatre pages de
listes répétaient chacune la même règle `select` sans qu'aucune ne fixe de
hauteur : corriger à la racine valait mieux que corriger quatre fois.

Trois exclusions sont assumées et documentées dans le code. Les cases à cocher
et boutons radio, que le navigateur dessine lui-même. Les boutons d'en-tête de
tableau, qui n'existent qu'au pointeur puisque l'en-tête est masquée en cartes.
Et les liens en ligne dans les cartes, noms d'athlètes et dates, qui sont des
liens de prose dans une carte de 149 px et non des commandes.

### Le second piège : une troncature qui élargit la carte

Signalé par l'auteur après coup, sur une capture d'écran de téléphone : les
cartes de compétition de l'accueil étaient coupées, et l'effectif d'athlètes
avait disparu.

La cause tient en une déclaration. Le nom de la compétition portait
`white-space: nowrap` avec des points de suspension. On perd la fin du nom,
c'est visible et c'était le but. Mais en `nowrap`, la largeur **minimale** de
l'élément devient celle du texte entier. Le `li` qui le contient est un élément
de grille, donc en `min-width: auto`, et il refuse de descendre sous cette
largeur. La carte mesurait 433 px dans une colonne de 343, et sa partie droite
sortait de l'écran.

Une troncature censée faire tenir le contenu le faisait donc déborder.

**Et la mesure de débordement employée jusque-là ne le voyait pas.** Le test
`document.documentElement.scrollWidth > innerWidth` retournait `false`, parce
qu'un conteneur en `overflow: hidden` coupe sans que la page ne s'élargisse.
Ça ne déborde pas, ça disparaît. Il faut mesurer par élément, `scrollWidth`
contre `clientWidth`, et comparer la largeur de chaque boîte à celle de
`.wrap`.

Le balayage ainsi corrigé a trouvé quatre choses : les cartes de l'accueil, les
noms de détenteurs de records sur les deux pages de catégories, le tableau de
comparaison qui cachait 216 px sans le dire, et **une régression introduite le
jour même** dans le pied de page, où un rembourrage compensé par une marge
négative élargissait la liste de 12 px au-delà de sa colonne. Elle était passée
parce que la vérification portait sur la puce de survol, pas sur la boîte.

### Ce qui reste ouvert

Les états d'erreur n'ont pas de cas d'emploi aujourd'hui : le site est statique
et rien n'y échoue. Les jetons `--succes`, `--alerte` et `--danger` sont posés,
mesurés, et attendent les formulaires de la partie communauté.

Les niveaux de texte restent à deux, `--text` et `--muted`, là où la
convention en propose quatre. Rien n'en demande un troisième aujourd'hui, et un
jeton sans usage est un jeton qui dérive.

## 8. Le premier PHP public, et l'envoi de courriel prouvé

Jusqu'au 10 septembre 2026, `public/api/` ne contenait que des bibliothèques,
toutes en 403. Le formulaire de partenariat y a ouvert la première porte.

### Ce qui garde cette porte

Le destinataire est écrit en dur et jamais lu depuis la requête. C'est la seule
garantie sérieuse contre l'usage du serveur comme relais à spam.

Aucune donnée du visiteur n'entre dans un en-tête. Le sujet vient d'une liste
fermée, l'expéditeur est constant, tout le texte libre finit dans le corps.
Seule exception, `Reply-To`, dont l'adresse passe `FILTER_VALIDATE_EMAIL` puis
un nettoyage des retours à la ligne.

Un champ appât hors écran et hors clavier, auquel on répond un faux succès. Un
délai minimal de quatre secondes, l'horodatage étant posé par le script au
chargement. Et trois envois par heure et par adresse IP.

### Un défaut trouvé en testant, pas en relisant

Le compteur d'envois montait APRÈS l'envoi. Un envoi en échec ne retenait donc
rien, et la même requête pouvait être rejouée sans limite. Il monte désormais
après la validation, avant l'envoi.

Chaque garde-fou a été éprouvé par requête directe, injections d'en-tête
comprises, par le courriel et par le nom.

### L'envoi de courriel, sans SMTP

Le serveur poste avec `mail()`, sans SMTP authentifié. Aucune boîte à créer,
aucun mot de passe à déposer. En contrepartie l'expéditeur doit appartenir au
domaine, `no-reply@sbd.re`, pour que le SPF reconnaisse l'envoi.

**Testé en production le 10 septembre 2026 vers un domaine extérieur : le
message arrive.** C'est le point qui débloque la partie communauté, dont
l'inscription repose entièrement sur un courriel de vérification.

Une limite demeure. Le formulaire ne se vérifie de bout en bout qu'en
production : le serveur de développement sert les fichiers `.php` sans les
exécuter. La logique s'éprouve donc séparément, par requêtes directes contre un
`php -S`, et la jonction se prouve en ligne.

### Deux défauts que seul le message brut montrait

La revue du 18 septembre 2026 a exécuté le vrai `contact.php` en local, avec
`mail()` redirigé vers un faux `sendmail`. Ce faux `sendmail` est un script PHP
qui écrit dans un fichier ce qu'il reçoit :

```bash
php -d sendmail_path="php capture.php" harnais.php
```

Le réglage `sendmail_path` fonctionne aussi sous Windows. Le harnais remplit
`$_POST` et `$_SERVER`, puis inclut `contact.php`. On lit alors le courriel
exactement tel qu'il partirait.

**Le sujet n'était pas encodé.** Trois objets sur quatre portent des accents,
qui partaient en octets bruts dans l'en-tête. Un en-tête ne contient que de
l'ASCII : les accents s'y écrivent `=?UTF-8?B?...?=`, ce que fait
`mb_encode_mimeheader`. Le test de production était passé parce que l'objet par
défaut, « Proposition de partenariat », n'a pas d'accent.

**Le corps dépassait la longueur de ligne.** Un paragraphe tapé sans retour à
la ligne donnait 1 619 octets d'un seul tenant, pour une limite de 998. Le
corps part désormais en quoted-printable, replié à 76 caractères. Piège de
`quoted_printable_encode` : il ne reconnaît que CRLF comme fin de ligne, et
code un `\n` seul en `=0A`. On unifie les fins de ligne avant d'encoder.

**Le compteur se contournait par envois simultanés.** Il était lu au début et
écrit plus loin. Une salve de dix envois depuis la même adresse en a fait
passer cinq au lieu de trois. Un `flock` tient désormais le fichier de la
lecture jusqu'à l'écriture. Cinq salves de dix envois donnent chacune trois
acceptés.

## 9. État au 30 juillet 2026

| | |
|---|---|
| En ligne | <https://sbd.re> |
| Dépôt | <https://github.com/loremipsum-re/sbd-re> |
| Données | 61 compétitions, 312 athlètes, 1 135 résultats à La Réunion, plus 436 à l'extérieur |
| Pages | 436 |
| Pipeline | 4 M de lignes en ~10 s par passe, deux passes, mémoire stable à ~115 Mo |
| Poids réseau | Page la plus lourde : 271 Ko bruts, **21,4 Ko** après gzip |
| Lighthouse | 100 partout, mesuré par l'auteur après la refonte |
| Référencement | Plan de site de 433 adresses, datées page par page. Search Console en cours |
| Automatisation | Données le 1er du mois à 8 h (heure de La Réunion), déploiement à chaque envoi |

### Ce qui reste

**En attente de l'auteur** : le logo, pour activer les OpenGraph.

**Trois arbitrages ouverts** : attribution des médailles par catégorie ou sur
le podium général, script Buy Me a Coffee officiel ou bouton maison, nom de
l'onglet Extérieur.

**Chantier principal** : la partie communauté, classement non-officiel, comptes
Google et e-mail, soumissions modérées, tranches de poids et de taille.

Sa conception a été arrêtée le 30 juillet 2026 et vit dans son propre document,
[communaute.md](communaute.md). Le point à retenir ici : **Supabase est écarté**
au profit d'une API PHP devant une base MySQL, sur l'hébergement OVH déjà payé.
La décision est celle de l'auteur, pour rester chez un seul fournisseur dans un
langage qu'il maîtrise.

Elle déplace le risque sans le réduire. MySQL ne connaît pas les politiques
d'accès RLS de PostgreSQL : là où la base aurait refusé elle-même une écriture
interdite même en cas de bug du front-end, **c'est désormais le code PHP qui
doit vérifier chaque droit**. Le « seul endroit du projet où une erreur
permettrait à un inconnu de trafiquer le classement » n'a pas disparu, il a
changé de fichier.

Deux faits vérifiés en chemin, qui contraignent tout le reste : une base de
données ne se parle jamais depuis un navigateur, ce qui rend une couche serveur
obligatoire dès lors que les données quittent le HTML statique ; et les bases
incluses dans un mutualisé OVH ne sont joignables **que depuis l'hébergement**,
le port 3306 n'étant pas exposé. Développer exige donc un MySQL local, et aucune
migration de schéma ne peut être automatisée.

Elle repose aussi sur une hypothèse jamais vérifiée, à savoir que des athlètes
veuillent déclarer leurs performances de salle. Un premier retour d'un
powerlifter a été positif sur la partie officielle ; rien ne dit encore que la
partie communauté trouvera son public.

---

## 10. La série visuelle de septembre 2026

Une dizaine d'allers-retours avec l'auteur, tous partis de la même remarque :
l'information était juste mais mal donnée. Ce qui suit est ce qu'il faut savoir
avant d'y toucher.

### La courbe de progression : deux tracés, un par format

Un SVG à `viewBox` se met à l'échelle EN BLOC. Le texte grandit et rétrécit avec
le dessin, si bien qu'un repère de 640 unités étiré dans une colonne de 343 px
rendait un texte de 11 unités à 5,9 px.

Le composant calcule donc deux fois la même donnée, dans deux repères, et le CSS
n'en montre qu'un : 880 unités pour la colonne large, 340 pour l'étroite, avec
un plafond de 460 px sur celle-ci. Texte rendu entre 10 et 13,6 px d'un côté,
11,1 px mesurés de l'autre.

**Corollaire pour toute icône et tout graphe : la taille rendue ne se devine
pas, elle se calcule à partir du rapport entre le repère et son conteneur.**

### Le placement des étiquettes se compare en deux dimensions

Les étiquettes de valeur cherchaient une place libre au-dessus puis en dessous
de leur point, en ne comparant que les abscisses. Or « au-dessus » se mesure
depuis un point qui monte avec la performance : l'étiquette posée sur un petit
total tombe à la hauteur de celle posée sous un gros. Deux chevauchements sur
trente, mesurés.

Le test compare maintenant des rectangles. Résultat : zéro chevauchement, et 42
étiquettes placées au lieu de 30. **Comparer en deux dimensions place plus
d'étiquettes, pas moins.**

### Les cartes : des colonnes plutôt qu'une liste d'intitulés

Sous 60rem, une liste se replie en cartes, et chaque valeur reprenait son
intitulé À SA GAUCHE. Les intitulés n'ayant ni la même longueur ni la même
place, aucun chiffre ne tombait sous un autre.

La variante `liste-barres` range les six chiffres sur trois colonnes, en deux
rangées qui ont chacune un sens, les trois barres puis les trois valeurs qui les
résument, avec l'intitulé AU-DESSUS de sa valeur. La grille compte six colonnes
et non trois, chaque chiffre en occupant deux : la première rangée peut alors se
partager en deux moitiés, la date à gauche et la pastille à droite.

### Les icônes des trois mouvements : le matériel plutôt que le corps

Tabler n'a ni squat, ni développé couché, ni soulevé de terre. Vérifié en
interrogeant son dépôt : `barbell`, `weight`, `dumbbell`, `stretching`, `yoga`
et `treadmill` répondent 200, les autres 404. Les tracés sont donc maison, sur
la grille du pack, comme `Coupe.astro` et `Medaille.astro` avant eux.

Trois tours de silhouettes ont été dessinés puis écartés. **Une posture est ce
qui demande le plus de traits et ce qui se perd le plus vite en réduisant** : à
16 px, un athlète en squat et un athlète debout sont la même tache. Le mobilier
n'a pas ce défaut, d'où la cage, le banc et la barre au sol, vus de face, avec
la même barre posée à trois hauteurs.

Deux réglages ont été trouvés par le rendu et non par le raisonnement. Les
tracés occupent la boîte de 2 à 22 et non de 3 à 21, sans quoi un quart de
chaque icône est du vide. Et la taille rendue est montée de 14 à 20 px : le site
est bâti sur un trait de 2 px, or une icône de 14 px sur une grille de 24 rend
ce trait à 1,17 px, moitié moins que la bordure d'à côté.

**Une icône se juge à deux tailles, celle où elle servira et une où le tracé se
voit.** Les deux premiers tours ont corrigé à l'aveugle un dessin jamais regardé
en grand.

### Le poids d'une icône répétée

La fiche la plus chargée du site affiche 222 icônes. Recopiées en entier, elles
la faisaient passer de 179 à 290 ko. Un sprite posé une fois par page et
référencé par `<use>` la ramène à 224 ko, soit 21,2 ko compressés contre 20,1
avant les icônes. Les attributs de trait vivent dans la feuille de style et non
sur chaque balise, où ils pesaient plus que les tracés eux-mêmes.

### Les blocs de chiffres : les rangées avant les colonnes

Cinq blocs du site montrent une série d'intitulés courts avec leur valeur. Ils
étaient écrits cinq fois avec cinq réglages différents.

Le défaut d'alignement ne venait pas des colonnes. « Développé couché » tient
sur deux lignes là où « Squat » en tient une : la valeur d'à côté tombait plus
bas, et le bloc paraissait de travers alors que sa grille était juste. Chaque
cellule s'aligne désormais sur les mêmes deux rangées du parent, par `subgrid`.

Les colonnes sont comptées et non devinées. `auto-fit` donnait, à 700 px, trois
colonnes pour quatre barres et quatre colonnes pour cinq statistiques, soit une
dernière rangée incomplète dans les deux cas. Le compte est posé par
`--colonnes` et choisi pour DIVISER le nombre d'éléments ; sur deux colonnes, un
nombre impair laisse un orphelin qui prend la largeur.

**Avant de régler des colonnes, vérifier que les rangées s'alignent.**

### Les unités reviennent sur les charges

Le site écrivait « 105 kg » dans le bloc de tête d'une fiche et « 95 » deux
blocs plus bas. Sur téléphone c'est pire : la liste se replie en cartes, donc
même l'en-tête de colonne disparaît. Quatre pages étaient concernées.

Les Dots et la place n'en reçoivent pas : « Dots » est déjà le nom de l'unité,
et une place est un rang. Sur la courbe, l'unité ne figure que sur la graduation
haute, un axe la portant une fois.

## 11. Les infographies et les liens sortants, octobre 2026

Demande de l'auteur du 24 octobre 2026 : de petites infographies à la charte
pour les articles et les notions qui demandent une explication, et des liens
sortants qui s'ouvrent dans un nouvel onglet en annonçant la sortie.

### Des infographies en HTML, pas en image

Une image SVG figée met ses libellés à l'échelle de sa boîte : dessinée sur
680 px, elle réduit un texte de 14 px à 7 px sur un téléphone de 375 px. Les
cinq infographies sont donc écrites en HTML et en CSS. Elles suivent le thème,
passent à la ligne, se lisent au lecteur d'écran, et la mesure par élément ne
relève aucun débordement à 375 comme à 1 280 px.

Leurs chiffres sont lus dans les données à la génération, comme le reste du
site. Seul l'exemple des neuf essais est construit : les données importées ne
gardent que la meilleure barre de chaque mouvement, aucun résultat réel ne
montre donc un essai manqué. Sa légende le dit.

### Un champ d'article plutôt que du MDX

Un article Markdown ne peut pas appeler un composant. Passer en MDX aurait
ajouté une dépendance et sorti les articles du CMS. Le champ `infographie` du
frontmatter, proposé en menu dans le CMS, nomme l'image, que la page d'article
pose entre le chapeau et le texte. Le catalogue vit dans `lib/infographies.ts`.

### Repliées sur les pages de données

Dépliée au-dessus du classement, une infographie repousserait la liste d'un
écran. Elle se range dans une pastille, celle du glossaire, montée pour
l'occasion dans `tokens.css` sous la classe `.repli`. Les libellés sont courts
pour tenir sur la même ligne que le glossaire : mesuré à 375 px, la liste du
classement et le formulaire du simulateur ne bougent pas d'un pixel. Les
records descendent de 60 px. La page des catégories garde l'infographie
dépliée, sous le sélecteur, qui reste le premier geste.

### Les liens sortants, traités sur le HTML final

La flèche ↗ vivait déjà en CSS pour attraper tous les liens sans y penser. Le
nouvel onglet et l'annonce suivent la même logique : `src/middleware.ts`
réécrit chaque page à la génération. Les liens des articles, du CMS et des
gabarits futurs sont tous traités. L'annonce passe par `aria-describedby` vers
une phrase unique et masquée, ce qui laisse intact le nom accessible des liens
porteurs d'un `aria-label`. Mesuré sur le build : 1 931 liens sortants, tous
marqués, aucun lien interne touché.

### La seconde série : une infographie par page

Même jour, seconde demande de l'auteur : « continue pour toutes les pages ».
Quinze infographies se sont ajoutées, et celle des catégories sait désormais
mettre en avant la catégorie de sa page. Seules les mentions légales, la page
404 et la liste des actualités restent sans image, faute de notion à expliquer.

Chacune a été dessinée dans une copie isolée du dépôt, puis relue par un
second agent chargé d'y trouver des défauts. Mesures communes à toutes :
débordement par élément, contraste calculé (4,93:1 au plus bas, en clair),
captures à 375 et 1 280 px dans les deux thèmes, et chaque chiffre recompté
par un script indépendant du composant. Le contrôle d'ensemble, après
assemblage, a vérifié 160 figures sur 36 pages sans un seul défaut.

Ce que la série a appris :

- **Les infographies ont démenti des textes déjà publiés.** Posée au-dessus de
  l'article sur les titres internationaux, l'image comptait trois titres
  mondiaux là où le chapeau en annonçait un : Alain Cuvelier est champion du
  monde Masters 4 depuis octobre 2025. Quatre articles, la page À propos et la
  note des records ont été corrigés d'après les données. Un chiffre écrit à la
  main dans un article vieillit, celui d'une infographie se recalcule.
- **Le titre se définit par une règle prudente.** Un « titre » est une place 1
  à un championnat d'Europe de l'EPF ou du monde de l'IPF, reconnu à son nom.
  Cinq premières places d'autres fédérations ou d'autres épreuves restent hors
  du compte, et la légende le dit.
- **Le coût vertical se mesure contre la version précédente.** Une pastille
  coûte 44 px plus la marge de sa rangée, soit 60 px, et rien quand elle tient
  sur la ligne du glossaire. Sur les pages de compétition, la pastille passe
  avant les résultats (+44 px) : placé après le tableau, le bloc commençait à
  18 000 px sur le Reunion Island Meet.
- **La source de vérité reste le code qui fait le travail.** L'infographie des
  suggestions lit ses limites dans `suggestion.php` par un import `?raw`, celle
  du consentement a été vérifiée dans le navigateur : aucune requête vers
  clarity.ms avant l'accord.
- **Deux classes globales, `.note` et `.bloc`**, s'appliquent à l'intérieur des
  infographies. Une classe locale du même nom en hérite sa largeur maximale ou
  sa marge, piège rencontré deux fois.
- **Premières requêtes de conteneur du site**, dans les infographies des
  communes et des formats : leur mise en page suit la largeur du cadre, article
  de 68 caractères ou page entière, et non celle de la fenêtre.

## 12. Le site revu de bout en bout, fin octobre 2026

Demande de l'auteur du 27 octobre 2026 : revoir le design system et les
textes, proposer plus de visuels, raccourcir le menu, préparer des places
précises pour des partenaires, préciser la carte de l'île, mettre en avant les
catégories les plus consultées, rendre la page Communauté plus claire,
supprimer le zoom de Safari quand on touche un champ, souligner les termes du
lexique, ouvrir le classement sur la liste et aligner les filtres de toutes
les pages.

Chaque chantier a été mené dans une copie isolée du dépôt, puis relu par un
second agent chargé d'y trouver des défauts et de les corriger. Les décisions
de l'auteur ont été prises en deux fois, le 27 et le 28 octobre.

### Un audit mesuré avant de toucher au code

25 pages, 100 mesures dans le navigateur et 13 défauts classés, D1 à D13, avec
une feuille de route de 26 actions. Le plus grave dormait depuis des mois.
Une règle trop large, `.liste .intitule { display: none }`, masquait les
intitulés squat, développé couché et soulevé de terre des 63 pages de
compétition : 1 238 barres sans leur nom. Elle visait les intitulés doublés
par un en-tête de colonne ; elle ne vise plus que `td[data-libelle]`.

### Le menu en trois familles

Le panneau ouvert mesurait 1 417 px à 375 px de large et défilait sur 679 px :
6 rubriques sur 14 étaient visibles. Il mesure 492 px, sans défilement, les
13 rubriques visibles. Deux colonnes dès 22,5rem, réglées sur les mots les
plus longs. Le pied de page suit le même plan sur deux colonnes, de 1 452 à
1 144 px. Le logo de l'en-tête devient une cible de 44 px.

Piège : une zone de grille nommée absente du gabarit place l'élément dans des
pistes implicites. Les zones se déclarent à chaque point de bascule.

### La carte de l'île d'après l'IGN

La côte passe de 387 à 769 points, et les 24 communes ont leurs limites. La
source est l'Admin Express de l'IGN, édition 2018, servie par france-geojson,
seul hôte joignable depuis l'environnement de travail. La simplification se
fait par arcs partagés entre communes : deux voisines gardent exactement la
même frontière, sans trou ni recouvrement. Le script vérifie les croisements
et les surfaces avant d'écrire, et son résultat est idempotent, vérifié par
empreinte. Les 33 salles tombent dans leur commune déclarée.

La côte OpenStreetMap d'avant était plus longue (226,7 km contre 220,5) :
elle suit les ouvrages portuaires. Une source plus longue n'est pas plus juste.

Le placement des noms de commune se calcule à la génération, sans script, et
ne décale rien au chargement. Découvert en testant : sous Chromium, le clic de
souris sur un marqueur arrivait sur le SVG et non sur le marqueur. Les boutons
de zoom passent sous la carte sur téléphone, où ils cachaient la côte est.

### La page Communauté

Le visiteur s'y perdait. Elle dit maintenant son état en une phrase, propose
trois actions (le classement officiel, Me situer, une suggestion) et décrit le
fonctionnement prévu en six lignes, chacune tirée de docs/communaute.md. Toute
décision qui change dans ce document doit être reportée sur la page.

### Les partenaires : des formats fixes, rien sans partenaire

Trois formats, choisis par l'auteur, lus dans `lib/formats-partenaires.ts`.
Les règles sont appliquées à la génération : une place posée deux fois ou sur
une fiche d'athlète arrête la construction, une image SVG porteuse de script
est refusée. Sans partenaire actif, aucune balise n'est émise, pas même un
cadre vide. Piège local : le magasin de contenu d'Astro ne relit pas une image
de partenaire tant que son fichier `.md` ne change pas. Effacer
`node_modules/.astro/data-store.json` force la relecture ; la CI repart de zéro.

### Les champs à 16 px, et une seule barre de filtres

Safari agrandit la page dès qu'un champ de moins de 16 px reçoit le focus. Le
site en comptait 754 sur 515 pages, à 13,36 px. Le jeton `--police-champ` et
une règle globale les portent à 16 px au moins : 0 champ sous ce seuil sur
3 321 mesurés. Le zoom volontaire reste permis, aucun `maximum-scale`.

La barre de filtres vivait en quatre copies qui divergeaient. Elle tient
désormais dans `src/styles/filtres.css`. Sur `/classement/`, le résumé tient
en une phrase et les filtres passent derrière un bouton qui compte les filtres
actifs : la première carte d'athlète remonte de 1 078 à 570 px à 375 px.

Pièges rencontrés :

- Échap dans un champ de recherche : si le script déplace le focus pendant la
  touche, Chromium vide le champ sans émettre `input`. La liste restait
  filtrée sur une recherche effacée.
- Un état choisi signalé par l'aplat jaune seul ne se détache de son voisin
  qu'à 1,39:1 en thème clair. Le filet d'accent tient 5,34:1. Un contraste se
  mesure sur la couleur réellement composée : une teinte à 8 % posée sur
  `--surface` donne d'autres chiffres que la teinte seule.
- Après une remise à zéro, le focus dans un champ fait surgir le clavier d'un
  téléphone.

### Le lexique souligné

Quatorze termes, une source, `src/lib/glossaire.ts`. Le premier emploi de
chaque terme est souligné en pointillé ; sa définition d'une phrase s'ouvre au
survol, au clavier et au toucher. Le choix du balisage vient de la mesure :

- Un `<button>` ou un `inline-block` est une boîte atomique. La ligne peut se
  couper juste après, et une virgule se retrouvait seule en tête de ligne
  (CSS Text 3, §5.1). Le mot est donc un `span` à `role="button"`.
- La bulle se place avant le mot. Placée après, son ouverture recoupait la
  ligne.
- Un débordement horizontal d'un instant, même en `visibility: hidden`,
  élargit la fenêtre de mise en page d'un téléphone et rabote le défilement :
  42 px de saut à 375 px, et le toucher manquait le mot. La bulle est retirée
  pendant qu'on mesure la place du terme.
- Astro 7 lit le Markdown avec Sätteri : `markdown.rehypePlugins` ne tourne
  plus, les greffons passent par `markdown.processor.options.hastPlugins`.
- Le `<script>` d'un composant est rendu là où le composant apparaît pour la
  première fois, donc au milieu d'une phrase : `injectScript('page')` le sort
  du texte.
- Le cache de contenu ne se vide que si le Markdown change. Une empreinte du
  glossaire, calculée dans `astro.config.mjs`, le force quand une définition
  change.
- Safari sur iOS ne déclenche le clic que sur un élément qui l'écoute
  lui-même : chaque mot a son écouteur.

### Les catégories les plus fournies

L'auteur voulait voir ressortir les catégories les plus consultées. Les
visites par page vivent dans les relevés Clarity, sur sa machine : en
attendant, l'effectif sert de critère. Chaque pastille de `/categories/`
porte son nombre d'athlètes, et les trois plus fournies de chaque sexe passent
en aplat jaune. Le critère vit dans `plusFournies()`, seul endroit à changer.
Le rembourrage des pastilles passe de 16 à 12 px pour garder six rangées à
375 px.

### Les records racontés dans le temps

Quatre visuels lisent la même fonction, `recordsEnCours()`, qui donne pour
chaque record en cours le record de la veille et l'écart. Elle distingue un
record battu d'une première marque : 27 des 101 records en cours ont été
établis dans une catégorie encore vide, et n'ont rien battu.

- Chaque page de catégorie trace l'escalier de son record au total en raw.
  La liste des records successifs se replie dessous et sert de version texte.
  La section passe en moyenne de 828 à 560 px à 375 px, et le classement de
  la catégorie remonte d'autant. L'axe du temps s'arrête au dernier jour où le
  record était en jeu : prolongé jusqu'à la fin des données, le record du
  72 kg femmes aurait tenu des années face à personne.
- L'accueil montre les records battus dans l'année de la compétition la plus
  récente, jamais celle du jour de génération.
- `/records/` donne l'année de chaque record en cours, en colonnes : 33 des
  101 datent de 2026 au 28 octobre.
- Chaque compétition ouvre ses résultats sur les records battus ce jour-là.

Sur l'accueil, le top 10 est trié aux points Dots mais affichait le total en
grand : on lisait 807,5, puis 660, puis 790, et l'ordre paraissait faux. Le
chiffre dominant y devient les Dots, par une option de `RankingTable` que les
autres pages n'emploient pas.

### Deux décisions de l'auteur du 28 octobre

**Le tri se voit.** Rangé dans le panneau des filtres, un tri par nom
renumérotait la liste sans que rien ne le dise. Une étiquette « Trié par … »
apparaît sous le compteur, avec un bouton qui rend l'ordre de la liste. Aucune
page ne déclare son tri par défaut : une colonne monotone dans l'ordre servi,
triée de façon stable, ne déplace aucune ligne, et c'est elle que le script
reconnaît. Vérifié sur 450 listes. Le classement est servi au total et non aux
Dots, d'où « Revenir au tri par Total ».

**Le chapeau des articles est souligné.** Dans 10 articles sur 15, le premier
emploi d'un terme se trouvait dans le chapeau, que le greffon ne lisait pas.
Le chapeau se découpe désormais dans le greffon lui-même, avant le corps, et
la page reçoit ce découpage par le frontmatter. Une seule décision, un seul
cache : découpé par la page, le chapeau aurait suivi le glossaire du jour
pendant que le corps restait en cache, et un terme aurait pu être souligné
deux fois. Un garde-fou arrête la génération si le découpage manque.

Piège rencontré : ajouter un import à une page, même vide, peut faire
regrouper autrement par Vite les blocs `<style>` des composants. Sans effet
quand les portées sont disjointes, mais le diff du HTML le montre.

### Me situer : une population cohérente avec le record

La page dessine désormais les totaux de la catégorie et de l'équipement
choisis, un bloc par athlète, avec le visiteur et le record, et donne l'écart
au record. Le dessin a révélé un défaut de fond : la page comparait le visiteur
au classement général filtré, où chaque athlète compte pour son meilleur total
toutes catégories confondues. Elle annonçait ainsi « 1er » en −66 kg raw avec
492,5 kg, pour un record de catégorie à 562,5 kg. Chaque athlète compte
maintenant pour son meilleur total DANS la catégorie et l'équipement, comme
sur les pages de catégorie : en −93 kg raw, l'effectif passe de 48 à 59.

### Les textes et la typographie

Une douzaine de pages réécrites selon l'audit, le vouvoiement partout, et
quatre défauts mesurés corrigés : « —0 » sur 45 fiches, un `{valeur && …}` qui
affiche 0 quand la valeur vaut 0 ; « 427,5kg » collé sur `/exterieur/` ; cinq
mots collés sur `/a-propos/` ; la ponctuation haute en début de ligne.

Les espaces insécables sont posées par le middleware qui réécrit déjà les
liens sortants. Il convertit l'espace déjà écrite, sans en ajouter : adresses,
heures et rapports de contraste restent intacts sans avoir à les reconnaître.
U+00A0 plutôt que l'espace fine U+202F : même largeur que l'espace remplacée,
aucune ligne ne se resserre, seule la coupure change. Mesuré : 2 305 espaces
converties sur 514 pages, aucun attribut ni script modifié, et plus aucune
ponctuation en tête de ligne sur 1 542 mesures, contre 26 avant.

## 13. La revue du 10 novembre 2026 : lisibilité, lecture, alignements

Demande de l'auteur : un contrôle complet du site sur trois axes,
l'accessibilité visuelle, la logique de lecture et l'alignement des contenus.

### La méthode : 416 mesures, puis les yeux

Cinquante-deux pages, une par gabarit, visiteur et membre : chargées dans un
cadre de même origine à 320, 375, 640, 768, 1 024 et 1 280 px, dans les deux
thèmes. Un script relève le contraste de chaque texte, la taille des
caractères, la longueur des lignes, l'ordre de lecture contre l'ordre
affiché, les noms des tableaux et des liens, les arrêts du clavier, et les
bords gauches des blocs empilés. Vingt pages ont ensuite été relues à
l'écran, à 375 px.

Trois pièges de mesure, à ne pas refaire :

- **Un cadre de 375 px avec sa barre de défilement n'est pas un téléphone.**
  Les requêtes média y lisent 375 px, la mise en page 360. Masquer la barre
  (`scrollbar-width: none`) rend les deux égales. La mesure hybride avait
  pourtant du bon : c'est elle qui a montré le défaut à 360 px.
- **La détection des « presque alignés » est bruyante.** Un texte dans une
  boîte bordée démarre plus loin que son voisin nu, et c'est voulu. Sur 194
  constats, une poignée étaient réels. L'œil reste le bon outil pour les
  alignements, la mesure pour les confirmer.
- **`requestAnimationFrame` ne se déclenche pas dans un onglet masqué.**
  Attendre par `setTimeout`.

### Ce que la mesure a trouvé

- **Une régression de la veille.** La classe globale `.rang`, écrite pour le
  badge des modérateurs, habillait aussi la colonne du rang de tous les
  classements. Corrigée à part, en 1.19.3 : `.badge-rang`. Une classe
  globale porte un nom que rien d'autre n'emploie, à vérifier par une
  recherche.
- **À 360 px, le menu touchait le bord de l'écran** pour un visiteur. La
  barre avait été mesurée à 320 et à 375 px, jamais entre les deux.
- **Le retrait par défaut d'un `dd`**, 40 px, décalait les barres de la
  fiche d'athlète de leur intitulé. Trois pages laissaient leurs listes au
  retrait du navigateur, 40 px, quand les autres en posent 24.
- **Les titres démarraient à 32 ou à 64 px** sous l'en-tête selon la page,
  et quatre pages de texte se centraient. L'auteur a tranché : 32 px
  partout, et la colonne de texte calée à gauche.
- **Six arrêts invisibles du clavier** sur le classement, les en-têtes de
  tri masqués ; vingt-deux tableaux sans nom ; un texte d'invite à 3,92:1.

### Un nombre et son unité

« dès 18 / ans », « 24 / px » : la coupure tombait entre le nombre et l'unité.
Le middleware des espaces insécables reçoit une règle de plus, sur une liste
fermée d'unités. Dix cas éprouvés par un script, dont les faux amis
« 5 hommes » et « 2 annonces », qui gardent leur espace ordinaire. Les pages
rendues en PHP échappent au middleware : `dateHeureFr()` écrit ses
insécables elle-même.

### Ce qui reste

Le tableau d'historique d'une fiche, à 1 280 px, perd de 59 à 69 px quand le
lecteur espace le texte. Le remède est le même que pour le défaut connu
entre 60 et 80rem, et il attend le même choix de l'auteur.

## 14. Saisons, communes et podium, 12 novembre 2026

L'auteur a demandé de « tout faire » parmi les sujets en attente : le tableau
d'historique des fiches, les médailles, et les deux pistes légères.

### L'historique : la mesure a changé le remède

Le remède proposé était de passer l'historique en cartes jusqu'à 80rem. Mesuré
avant d'écrire une ligne, de 960 à 1 440 px : rien n'était coupé en lecture
normale. Le seul défaut visible était la coupe d'un record, qui mordait de 2
à 10 px sur la colonne voisine. Sa cause : `svg { max-width: 100% }` rend une
icône « compressible », et le navigateur l'ignore en dimensionnant une
colonne. Une règle la rend comptée (`.liste .coupe svg`). La colonne demande
alors 11 à 39 px de plus à 960 px : la pastille de format passe sur deux
lignes de 60 à 68rem. Enfin le cadre défile au lieu de couper quand le lecteur
espace le texte.

Les cartes jusqu'à 80rem auraient demandé de dupliquer les 230 lignes du
régime en cartes de `listes.css`, aucune requête média ne pouvant viser une
seule liste. Trois règles ciblées donnent le même résultat mesuré, sur les
cinq listes concernées.

### Le podium général

Choix de l'auteur : trois médailles par compétition, aux trois meilleurs
Dots. Le plateau est le full power, où les Dots ont un sens : une compétition
d'un seul mouvement n'a donc pas de médaille, ce que sa note disait déjà des
Dots. Vérifié sur les 63 pages : les 37 compétitions qui ont des Dots portent
l'or, l'argent et le bronze sur leurs trois meilleurs, et aucune autre
médaille.

### Saisons et communes

Deux rubriques de la famille Classements. Une saison réutilise le classement
aux Dots restreint à son année, sans évolution : comparée au rang d'un an
plus tôt, chaque ligne aurait été marquée « nouveau ». Une commune regroupe
les compétitions par le champ `meetTown`, qui ne sert jamais à en inclure
une. La liste des compétitions devient un composant partagé par les trois
pages qui la montrent.


## 15. L'automatisation GitHub, 28 décembre 2026

La demande de l'auteur : automatiser les nouveaux scores et les pull
requests, « le plus sécurisé et le plus efficient », avec un récapitulatif
hebdomadaire des nouveaux scores.

### Les données chaque jour, par l'empreinte

Mesuré le 28 décembre : OpenPowerlifting avait republié son fichier le 26, et
cinq résultats du Championnat de France Élite du 18 décembre attendaient,
absents du site jusqu'au 1er janvier. La source change presque chaque jour.

Télécharger 170 Mo chaque jour pour rien n'aurait pas été efficient. Le
serveur annonce dans l'en-tête `ETag` une empreinte du fichier, lisible en
une requête de quelques octets. Le workflow la garde dans le cache de GitHub,
une clé par version traitée, et ne régénère que si elle est nouvelle. Un
cache effacé par GitHub coûte au pire une régénération sans commit, grâce à
l'idempotence du script. L'adresse du fichier reste lue dans
`scripts/lib/opl.mjs`, sa seule source.

Deux ajouts au passage :

- **Le site est construit avant le commit de données.** Une donnée inattendue
  qui casserait la génération reste hors de `main`, au lieu d'y bloquer tous
  les déploiements suivants.
- **Le tri des compétitions candidates déclenche la régénération.** L'auteur
  modifie `meets-include.json` sur github.com, et le reste suit. Le résumé du
  workflow, seul signal jusqu'ici, devient une issue qui arrive par courriel.

### Le récapitulatif : une issue plutôt qu'un courriel envoyé

Envoyer un courriel depuis le workflow demandait de confier à GitHub le mot
de passe d'une boîte, en secret. Une issue assignée à l'auteur produit le même
courriel, envoyé par GitHub, sans aucun secret, et reste archivée.

Le récapitulatif reprend `recordsPour()` de `src/lib/records.ts`, chargé par
`runnerImport` de Vite, déjà installé avec Astro. Recopier les règles du
record (total en full power, développé couché de toutes les compétitions,
catégorie obligatoire) aurait fini par donner deux définitions, et un
récapitulatif annonçant un record que le site n'affiche pas. Éprouvé sur
l'historique : du 1er septembre au 24 décembre 2026, il trouve 32 records
battus, dont les 807,5 kg de Gabriel Begue, tels que le site les affiche.

Chaque récapitulatif note, invisible, le commit où il s'arrête, et le suivant
repart de là. Une semaine où la tâche échoue ne perd donc aucun score. Une
correction de la source sans nouveau résultat ne déclenche rien : la demande
portait sur les nouveaux scores.

### Les pull requests : fusion automatique, sauf fichiers sensibles

Fusionner tout ce qui passe `verifier.yml` aurait été efficient, mais
`verifier.yml` ne voit ni une faille d'autorisation dans le PHP, ni une
dépendance douteuse, ni un workflow qui s'accorde des droits. Le compromis
retenu : une liste de fichiers sensibles, `.github/fichiers-sensibles.txt`,
chacun avec sa raison. Une pull request qui en touche un attend l'auteur, et
Claude la relit pour lui.

La liste a été mesurée sur l'historique avant d'être arrêtée :

- **`CLAUDE.md` en est sorti.** 11 des 12 dernières pull requests le
  modifient : sensible, il aurait bloqué presque tout, pour un fichier qui
  ne s'exécute nulle part.
- **`package.json` n'est sensible qu'au-delà de la version.** Chaque
  livraison monte le numéro de version : sensible en entier, il aurait lui
  aussi tout bloqué. Le script compare les deux fichiers sans leurs champs
  `version`. La pull request #67 est bien retenue : elle mettait à jour
  Astro.
- Sur les 30 dernières pull requests, 8 seraient parties seules et 22
  auraient attendu, presque toutes pour l'API PHP de la communauté.

Quatre précautions, éprouvées par un faux `gh` sur dix cas (fork, autre
auteur, brouillon, commit plus récent, étiquette de blocage, conflit,
commentaire déjà posté…) :

- **`workflow_run`, et non `pull_request`.** Le workflow de fusion est
  toujours lu dans `main` : une pull request ne peut pas réécrire les règles
  qui la jugent. Il a le droit d'écrire, donc il ne lance jamais le code de
  la pull request ; il le compare seulement.
- **`--match-head-commit`.** GitHub refuse la fusion si la branche a bougé
  depuis la vérification : c'est exactement le commit vérifié qui part.
- **`--no-renames`** dans la comparaison. Un fichier déplacé hors de
  `public/api/` compte aussi sous son ancien chemin.
- **Seul le propriétaire du dépôt.** Une pull request d'un fork ou d'un autre
  compte n'est jamais fusionnée par le robot.

### Le piège du jeton, une troisième fois

Une fusion ou un push faits avec `GITHUB_TOKEN` ne déclenchent aucun autre
workflow, la règle déjà rencontrée le 10 septembre. Trois conséquences :

- `fusion-auto.yml` lance lui-même `deploy.yml` après une fusion, et
  `update-data.yml` si la pull request a touché le tri des compétitions.
- Les données continuent d'arriver par un **commit direct** sur `main`, et
  non par une pull request. Une pull request ouverte avec ce jeton ne lance
  pas `verifier.yml` : sa fusion automatique attendrait pour toujours, sauf
  à créer un jeton personnel ou une application GitHub, un secret de plus à
  protéger. La construction avant commit donne la même garantie.
- La relecture de Claude passe par le jeton du workflow, et non par
  l'application GitHub de Claude : aucune application tierce à installer, et
  des droits limités à lire le code et commenter.

## 16. Le téléphone d'abord, et Clarity enfin entier, 28 décembre 2026

Le détail, chiffres avant et après, est dans
[docs/audit-ux-telephone.md](audit-ux-telephone.md). Trois leçons.

**Mesurer qui vient avant de choisir l'écran à auditer.** L'audit a commencé
sur tablette. L'export Clarity de soixante jours a répondu ensuite : 90 % de
téléphones, aucune tablette. L'ordre inverse aurait épargné un audit.

**Clarity attendait un signal qu'on ne lui donnait pas.** Depuis le
31 octobre 2025, une visite venue de l'Union européenne, La Réunion
comprise, n'a de cookie que si le site transmet l'accord par
`clarity('consentv2')`. Sans lui, chaque page reçoit un identifiant neuf :
huit pages en une minute faisaient huit visiteurs. Le chargement après
l'accord ne suffisait pas, il fallait aussi le dire. Le piège ne se voit pas
hors d'Europe, où le navigateur d'essai trouvait ses cookies et une session
continue.

**Une règle d'octobre a cédé à la mesure.** Les bascules de /records/
restaient ouvertes, comme navigation de la page. Sur téléphone, elles
prenaient 399 px et repoussaient le premier record sous le premier écran,
sur la page d'où l'on repartait le plus vite. Elles se replient désormais
sous 40rem ; la navigation entre mouvements, elle, reste ouverte et collée.
