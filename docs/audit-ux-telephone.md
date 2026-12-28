# Audit UX sur téléphone et tablette, et ce que dit Clarity

Mené le 28 décembre 2026, sur la version 1.23 en ligne. Il complète
l'audit Sumi du 18 décembre (docs/audit-sumi.md) ; un constat déjà relevé
par Sumi cite son numéro.

## Pourquoi le téléphone

L'audit a d'abord été mené sur **tablette** (820 × 1 180 px, contrôles à
768 et 1 024). L'export Clarity de soixante jours, du 30 octobre au
28 décembre 2026, a changé la cible :

| Appareil | Sessions | Part |
|---|---|---|
| Téléphone | 113 | 90 % |
| Ordinateur | 13 | 10 % |
| Tablette | 0 | 0 % |

iOS 61, Android 52. La Réunion 74, France 43. Les constats de la tablette
restent vrais, mais ils visent un public qui n'existe pas encore : le
travail s'est reporté sur un téléphone de **390 × 844 px**.

## Méthode, et sa limite

Un navigateur automatique (Chromium par Playwright) visite le site comme un
visiteur : il refuse la bannière, ferme la carte des nouveautés, ouvre les
pages d'arrivée que Clarity a relevées. Sur chaque premier écran,
**un œil simulé** prédit l'ordre des sept premières fixations. Il combine
la saillance visuelle (OpenCV : contraste, couleur, masses), l'habitude de
lecture (entrée en haut à gauche, descente en F), l'attrait des grands
textes et des aplats jaunes, et l'inhibition de retour par bloc du DOM.

**Ce n'est pas de l'oculométrie.** Le modèle donne un ordre plausible, à
confronter aux cartes de chaleur de Clarity, qu'aucune API n'exporte :
captures d'écran seulement (CLAUDE.md, « Clarity ne s'exporte pas »).

## Ce que dit Clarity

**Les arrivées.** Google amène 58 sessions sur 126, l'accès direct 18.
**ChatGPT en amène 7** (`utm_source=chatgpt.com`), sur des adresses déjà
filtrées (`/classement/?categorie=74`, `?categorie=93&division=Juniors`) ;
deux d'entre elles comptent parmi les plus longues, 12 et 15 pages.

**Par page d'arrivée, sur téléphone :**

| Arrivée | Sessions | Durée médiane | Sans un clic |
|---|---|---|---|
| Accueil | 22 | 24 s | 23 % |
| /classement/ | 18 | 35 s | 33 % |
| /records/ | 17 | **4 s** | **65 %** |
| Fiches d'athlète | 11 | 28 s | 36 % |

**/records/ a deux publics.** Une même personne y arrive onze fois par
Google en trois semaines, et repart neuf fois en 1 à 11 secondes sans un
clic. Ceux qui restent **se servent beaucoup des filtres** : 14, 33 et
42 clics, pour finir sur `?categorie=66` ou
`?sexe=M&equipement=raw&categorie=66&mouvement=bench`.

**Une mesure en miettes.** Le 19 novembre à 18 h 25, huit sessions en une
minute, huit identifiants, une page chacune, toutes « venues du site ».
37 des 49 sessions à provenance interne n'avaient qu'une page. En
regroupant les sessions d'un même appareil à moins de trois minutes
d'écart, 124 sessions deviennent **environ 86 visites**. La cause est
documentée par Microsoft : depuis le 31 octobre 2025, pour une visite
venue de l'Union européenne, Clarity attend un signal de consentement ;
sans lui, il ne pose aucun cookie et donne **un identifiant neuf à chaque
page vue**. Le site chargeait Clarity après l'accord, sans le lui dire.

## Les constats, et ce qui est fait

Gravité de 1 à 3. « Fait » : corrigé dans la version 1.23.1.

| | Constat | Gravité | Statut |
|---|---|---|---|
| T1 | /records/ : aucun record dans le premier écran. Le premier tombait à **1 159 px** sur un téléphone de 844, après l'âge des records (145 px) et des filtres ouverts (399 px). | 3 | **Fait** : filtres repliés sous 40rem, âge des records sous les grilles sur téléphone. Premier record à **754 px** ; 824 sur `?categorie=66`, où l'étiquette « −66 kg » dit le filtre actif. |
| T2 | « Connexion » parmi les trois premières fixations sur 9 pages sur 10, « Chat » fixé sur 9 sur 10 (Sumi n° 42). | 2 | **Fait** : les deux au filet, sans aplat, l'aplat au survol et au focus. Connexion ou Chat dans les trois premières fixations : **9 pages sur 10, puis 1**. |
| T3 | Courbe de progression étroite sur tablette (460 px sur 788 à 820 px). | 2 | Ouvert. Sans visite sur tablette, non prioritaire. |
| T4 | « Me situer », le parcours qui aboutit le mieux, absent de l'accueil. | 2 | **Fait** : deuxième action de l'accueil, sur la ligne de « Voir le classement » à 390 px, sans hauteur de plus. |
| T5 | Le titre de l'accueil promet les records, l'action principale mène au classement. | 1 | Ouvert : le titre porte le référencement, décision de l'auteur. |
| T6 | Fiche : un développé couché de 220 kg, soulevé en équipé en 2018, sous le badge « Raw » (Sumi n° 15). « Meilleure marque 812,5 » sous la courbe, à côté de « Meilleur total 807,5 ». | 2 | **Fait** : la barre dit « en équipé » quand ce n'est pas l'équipement du badge (10 fiches, 25 barres) ; la légende de la courbe dit « hors de La Réunion » (37 fiches). Les chiffres ne changent pas. |
| T7 | La carte « Nouveau sur sbd.re » suit le visiteur de page en page tant qu'il ne la ferme pas. | 2 | **Fait** : montrée une fois, elle est vue. |
| T8 | Les boutons flottants couvrent « Dots » sur l'accueil et « 57 kg » sur /categories/ (Sumi D2). | 1 | Ouvert. |
| T9 | Le jaune porte six sens ; sur /categories/, les pastilles jaunes prennent toutes les fixations. | 1 | À discuter. |
| T10 | Compétition : « Athlètes 86 / Résultats 86 » redondant. | 1 | Ouvert. |
| T11 | « Soutenir ce projet » en violet, hors charte. | 1 | Lié à l'arbitrage Buy Me a Coffee. |
| C1 | Clarity coupe chaque visite européenne en autant de sessions que de pages. | 2 | **Fait** : `clarity('consentv2')` après « Accepter », mesure accordée, stockage publicitaire refusé. Un refus après coup efface `_clck` et `_clsk`. |

## Mesures avant et après, téléphone 390 × 844

| Mesure | Avant (en ligne) | Après (build local) |
|---|---|---|
| Premier record, /records/ | 1 159 px | 754 px |
| Premier record, /records/?categorie=66 | 1 229 px | 824 px |
| Barre de filtres, /records/ | 399 px | 154 px |
| Connexion dans les 3 premières fixations | 9 pages sur 10 | 0 |
| Chat dans les 7 fixations | 9 pages sur 10 | 2 |
| Débordement horizontal à 320 et 390 px | aucun | aucun |

Contrastes du filet et du texte des deux boutons, calculés : 11,05:1 en
sombre, 5,34:1 en clair sur le fond, 4,93:1 sur la surface.

Le consentement a été éprouvé dans le navigateur, l'envoi des
enregistrements vers Clarity coupé pour ne rien polluer : aucune requête
avant l'accord ; après, l'appel `consentv2` est consommé par Clarity et
`_clck` posé ; après un refus depuis /confidentialite/, `_clck` a disparu.

## Ce qui reste

- **Les cookies tiers de Microsoft.** Une fois l'accord donné, Clarity pose
  aussi `MUID` sur `.bing.com` et `.clarity.ms`, même avec le stockage
  publicitaire refusé (mesuré hors d'Europe, où le mode de consentement ne
  s'applique pas). /confidentialite/ ne nomme que `_clck` et `_clsk`.
  Texte légal : à trancher par l'auteur.
- **Remesurer dans Clarity** d'ici quelques semaines : le nombre de pages
  par session doit monter, les sessions d'une page « venues du site »
  tomber, et la durée sur /records/ s'allonger.
- **Regarder trois enregistrements** (liens dans l'export) : le 24/11 à
  13 h 00 (/records/, 11 s, aucun clic), le 02/12 à 17 h 01 (/records/,
  42 clics), le 24/11 à 21 h 35 (/classement/, 23 pages).
- **Les catégories mises en avant** (`plusFournies()`, CLAUDE.md) : soixante
  jours donnent au plus trois visites par catégorie, trop peu pour changer
  le critère.
