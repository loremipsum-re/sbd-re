<!-- Audit mené le 18 décembre 2026 sur sbd.re v1.21, avec les commandes /audit et /a11y du greffon Sumi 4.3.0 : six passes en lecture seule, puis une contre-vérification de chaque constat par la mesure. Les numéros n° 1 à 60 servent de référence aux commits qui les corrigent. -->

## Audit de design Sumi : sbd.re

### Contexte

- **Cible** : sbd.re v1.21 en ligne. Le périmètre couvre 31 adresses : données, outils, communauté, comptes, pages légales et 404. Le code du dépôt `C:/Users/nasuo/Documents/Claude` a aussi été lu.
- **Intention** : publier les classements et records de force athlétique de La Réunion à partir d'OpenPowerlifting. Depuis le 7 novembre 2026, le site porte aussi une communauté : forum, chat, barres déclarées puis vérifiées.
- **Utilisateurs** : athlètes, entraîneurs et curieux de l'île, qui connaissent le vocabulaire (SQ, DC, SDT, Dots). On suppose qu'ils viennent surtout du téléphone. Cette hypothèse n'a pas été vérifiée dans Clarity.
- **Secteur** : sport amateur et données publiques. Les conventions de référence sont celles des classements fédéraux pour les données et de phpBB pour le forum.
- **Plateforme** : web statique (Astro) et API PHP sur MySQL chez OVH. Mesures à 320, 375, 768, 1 024, 1 280 et 1 536 px, dans le thème sombre par défaut et dans le thème clair.
- **Contraintes notées** : aucun script tiers sans consentement, système Modernist sans ombre, une seule police (Archivo), cibles de 44 px. Les décisions de l'auteur sont écrites dans CLAUDE.md et docs/.
- **Méthode** : six passes en lecture seule le 18 décembre 2026 (heuristique, cognitive, parcours, fortification, système, accessibilité). Aucun formulaire n'a été envoyé, aucune connexion faite, et la bannière n'a jamais été acceptée ni refusée. Une seconde passe a revérifié les 80 constats : 78 sont confirmés et 2 réfutés. Les gravités de ce rapport sont celles de la vérification.
- **Règle de tri** : un constat qu'on peut corriger sans toucher à une décision documentée reste dans la feuille de route, avec la mention de cette décision. Un constat qui ne se corrige qu'en revenant sur une décision va dans « Décisions à reconsidérer ».
- **Contexte Sumi antérieur** : aucun. L'audit publié sur /accessibilite/ sert de point de comparaison.

---

### Score global de santé du design : 68/100, Compétent

| Section | Pondération | Note | Contribution | Gravité 3 | Constats confirmés |
|---|---|---|---|---|---|
| A : heuristique | 20 % | 72/100 | 14,4 | 0 | 15 sur 15 |
| B : cognitif | 35 % | 7,0/10 → 70/100 | 24,5 | 1 | 15 sur 15 |
| C : parcours | 15 % | 5,3/10 → 53/100 | 8,0 | 1 | 14 sur 14 |
| D : fortification | 15 % | 7,3/10 → 73/100 | 11,0 | 1 | 15 sur 16 |
| E : cohérence entre sections | 15 % | 65/100 | 9,75 | s.o. | s.o. |
| **Total** | **100 %** | | **67,65 → 68/100** | | |
| D.6 : système (hors note) | s.o. | 6/7, états 7,3/9, slop léger | s.o. | 1 | 10 sur 11 |
| Accessibilité (hors note) | s.o. | voir le complément | s.o. | 2 | 9 sur 9 |

- **B** reprend le Cognitive Health Score composite (moyenne des cinq domaines, 7,0). Avec le score de charge à six dimensions (6,35), le total tombe à 66 et le palier ne change pas.
- **C** est la moyenne des trois parcours : 6,4, 4,8 et 4,8.
- **D** pondère l'éthique (30 %), le contenu (25 %) et les appareils (25 %), ramenés sur 80 % parce que la dimension Confiance IA est sans objet.
- **E, 65/100**, est la seule note de jugement, sans mesure derrière. Les lentilles concordent : douze défauts ont été trouvés indépendamment par au moins deux d'entre elles, et aucune ne contredit une autre. Par exemple, trois lentilles relèvent la connexion sans retour, le comparateur muet et le forum vide, deux relèvent le rang, les 45 athlètes introuvables, 365 contre 320 et le délai des formulaires. Cette convergence rend l'audit fiable. Elle montre aussi trois incohérences du produit lui-même (voir les motifs systémiques). L'écart entre C (53) et les autres sections (70 à 73) montre une partie communauté en retrait sur la partie données.
- **Palier** : Compétent (60 à 74). Le socle est solide, avec des points précis à reprendre.

**Ce qui tient**

- Une seule barre de filtres pour tout le site. Son état s'écrit dans l'adresse, et l'étiquette « Trié par … » signale un ordre modifié.
- La recherche tolère les accents (« rene » trouve Philippe René). Filtrer les 539 lignes de /exterieur/ prend 37 ms.
- La bannière est symétrique : Refuser et Accepter mesurent tous deux 155 × 47 px. Aucune requête tierce ne part avant l'accord, vérifié sur 7 pages.
- L'aide en contexte est de haut niveau (H10 à 9/10), avec le lexique souligné et 21 infographies dont les chiffres viennent des données.
- Aucun contraste en défaut sur 31 pages dans les deux thèmes, un seul h1 par page, aucun débordement à 320 px.
- Les jetons sont documentés, 93 % des espacements passent par un jeton, et le Design System Score atteint 6/7.
- Le récapitulatif est désactivé par défaut, l'effacement du compte est proportionné et les messages d'erreur des comptes sont précis.
- Le forum garde le brouillon 7 jours et le rend.

---

### Section A : audit heuristique

Note d'utilisabilité : **72/100**.

| Heuristique | Note | Justification |
|---|---|---|
| H1 Visibilité de l'état | 7/10 | Compteur « N sur M », filtres actifs comptés, « Trié par… ». Il manque la date du relevé des données et tout retour du comparateur |
| H2 Correspondance avec le monde réel | 6/10 | Vocabulaire juste. Mais les flèches sont calculées sur un autre ordre, les divisions sont invisibles sur téléphone, une barre équipée s'affiche sous Raw et le suffixe « #1 » apparaît |
| H3 Contrôle et liberté | 7/10 | Réinitialiser, Échap, états dans l'adresse. La connexion renvoie toujours vers /compte/ |
| H4 Cohérence et standards | 7/10 | Barre commune, fil « Toutes les … ». Mais « records » par année se compte de deux façons, et l'accueil dit 365 quand le classement dit 320 |
| H5 Prévention des erreurs | 7/10 | Catégories filtrées selon le sexe, refus d'iCloud annoncé d'avance. Le simulateur accepte 1 500 kg |
| H6 Reconnaissance plutôt que rappel | 7/10 | Datalist, lexique. Le sens de ▲ ▼ n'est lisible que par un lecteur d'écran |
| H7 Flexibilité et efficacité | 7/10 | Adresses partageables, comparaison par URL. Aucune recherche ne couvre les 365 fiches |
| H8 Esthétique et minimalisme | 7/10 | Pages denses mais hiérarchisées. Forum aligné en compteurs nuls, une option de tri sans effet |
| H9 Reconnaître et corriger les erreurs | 6/10 | EtatVide avec action, 404 dans le ton du site. Comparateur muet, état vide trompeur pour 45 athlètes |
| H10 Aide et documentation | 9/10 | « Comprendre les termes », « Calcul en images », infographies, lexique |

Les corrections détaillées sont dans la feuille de route, désignée par son numéro.

| # | Heuristique | Gravité | Où | Problème | Principe cognitif | Suite |
|---|---|---|---|---|---|---|
| A1 | H2, H4, H6 | 2 | Accueil, top 10 aux Dots | Flèches calculées sur l'ordre au total : le 2e affiche « ▼ 6 » | Fossé d'évaluation (Norman) | n° 12 |
| A2 | H2, H6 | 2 | Résultats d'une compétition, 375 px | Sept « 1 » de suite sans la division qui les départage | Modèle mental | n° 14 |
| A3 | H2, H4 | 2 | En-tête de fiche | 220 kg en single-ply sous le badge Raw | Modèle mental | n° 15 |
| A4 | H7, H9 | 2 | État vide de /classement/ | 45 athlètes ayant une fiche restent introuvables | Récupération d'erreur | n° 2 |
| A5 | H9, H1 | 2 | /comparer/ | « Ajouter » échoue sans un mot | Récupération d'erreur | n° 16 |
| A6 | H3, H7 | 2 | Liens « Connectez-vous » | Retour toujours vers /compte/ | Impuissance apprise | n° 17 |
| A7 | H4 | 1 | /saisons/ contre /records/ | 3 contre 10 records pour 2017 | Cohérence interne | n° 31 |
| A8 | H5, H9 | 1 | /simulateur/ | Calcul sur des valeurs hors bornes | Charge cognitive | n° 32 |
| A9 | H8, H10 | 1 | /forum/, vitrine de /communaute/ | Compteurs nuls répétés, états vides sans action | Signal sur bruit | D1 et n° 19 |
| A10 | H1 | 1 | Pied de page, /classement/ | Aucune date de relevé | Incertitude | n° 34 |
| A11 | H3, H4 | 1 | Fiche, p.fil | « Retour au classement » fixe | Modèle de navigation | n° 38 |
| A12 | H9 | 1 | 404 | Promet les records sans lien | Récupération d'erreur | n° 37 |
| A13 | H2 | 1 | Listes | « Matéo Lopez #1 » | Modèle mental | n° 36 |
| A14 | H4 | 1 | Accueil, /classement/ | 365 contre 320 athlètes | Cohérence interne | n° 35 |
| A15 | H8 | 1 | /categories/hommes/93/ | Tri par catégorie sans effet | Loi de Hick | n° 39 |

#### Évaluation du modèle mental

- **Modèle conceptuel : clair.** Le site se présente comme les classements et records de l'île. La communauté reste à part (« le classement officiel reste celui des compétitions »).
- **Modèle de navigation : prévisible.** Les familles du menu se lisent bien et le fil « Toutes les … » est cohérent. Seule exception, « Retour au classement » sur la fiche (n° 38).
- **Modèle d'interaction : cohérent pour les listes.** Le comparateur et le simulateur échouent sans le dire (n° 16, 32).
- **Écarts de modèle, gravité haute selon Sumi** :
  - le critère du rang n'est nommé nulle part (n° 1, 12, 13) ;
  - les places par division sont invisibles sur téléphone (n° 14) ;
  - les barres raw et équipé sont mêlées sur la fiche (n° 15) ;
  - les records par année se comptent de deux façons (n° 31) ;
  - 45 athlètes sont introuvables par la recherche (n° 2).

---

### Section B : audit cognitif

#### Notes par domaine

| Domaine | Note | Constat clé |
|---|---|---|
| Architecture de décision | 7/10 | Choix repliés et partageables, filtres dépendants. L'odeur trompe sur « Classement complet » et « Mon espace, ou créer un compte » |
| Cognition visuelle | 7/10 | Régions communes nettes. Mais la place en compétition ressemble au rang, et les boutons flottants rompent figure et fond |
| Charge mémoire | 6/10 | Filtres visibles, lexique. Il faut retenir de mémoire la clé de la place, la tâche interrompue par la connexion et le critère du rang |
| Gestion de l'attention | 6/10 | Au premier passage, la bannière prend 27 % de l'écran puis la carte Nouveautés 34 %. L'aplat jaune va à des actions secondaires |
| Éthique des biais | 9/10 | Refuser et Accepter identiques, aucun défaut piégé, preuve sociale authentique |

**Cognitive Health Score : 7,0/10.** Le score de charge à six dimensions vaut 6,35/10, niveau « gérable » :

| Dimension | Poids | Note |
|---|---|---|
| Densité d'information | 20 % | 6 |
| Complexité des décisions | 20 % | 7 |
| Bruit visuel | 15 % | 7 |
| Cohérence | 15 % | 5 |
| Charge mémoire | 15 % | 6 |
| Courbe d'apprentissage | 15 % | 7 |

#### Lois de l'UX

| Loi | Verdict | Où et preuve |
|---|---|---|
| Hick | Conforme, une violation | Listes : 5 menus et 6 tris derrière « Filtres ». Menu en 7, 2 et 7 liens. Violation : 19 forums pour un sujet (D1) |
| Miller | Violation partielle | Carte de résultat à 18 éléments, 539 lignes d'un bloc (n° 18), chiffres redondants (n° 41) |
| Fitts | Conforme, une réserve | 44 px partout, 24 px décidés pour les listes. Le bouton « Chat » couvre 51 % de « Femmes » (D2) |
| Jakob | Conforme, une violation | Retour perdu après connexion (n° 17) |
| Esthétique et utilisabilité | Conforme | Un seul accent, h1 à 16,18:1 |
| Doherty | Conforme | Filtre en 37 ms, DOMContentLoaded à 671 ms pour 49 Ko |
| Pic et fin | Mixte | 404 et simulateur réussis. Connexion et vitrine vide en échec (n° 17, 19) |
| Von Restorff | Violation légère | Aplat jaune sur Connexion et Chat (n° 42). Pastilles et médailles conformes |
| Zeigarnik | Neutre, une violation | Tâche perdue après connexion |
| Position sérielle | Violation | Note de lecture des résultats en fin de liste (n° 14), divisions par ordre alphabétique (n° 40). Le menu est conforme |
| Tesler | Violation | Deux critères de rang laissés à la mémoire du visiteur (n° 1) |
| Postel | Conforme, une violation | Recherche et simulateur tolérants, /comparer/ intolérant aux accents (n° 16) |

#### Gestalt

- Proximité et région commune solides : cartes encadrées, groupes de chiffres de la fiche.
- Similarité trompeuse : la place en compétition occupe la case et le style du rang général (n° 14).
- Figure et fond rompus par les boutons flottants au haut de page (D2).
- Continuité assurée par la commande collée de /records/.
- Fermeture et destin commun sans objet : aucune animation.

#### Charge cognitive

- **Intrinsèque** : bien gérée, grâce au lexique et aux infographies repliées.
- **Extrinsèque** : elle vient des rangs incohérents, des états vides répétés et des chiffres redondants.
- **Pertinente** : servie par la barre de filtres commune.
- **Mémoire de travail** : elle dépasse 4 éléments sur les résultats d'une compétition. Il faut tenir ensemble la place, la catégorie, la division cachée et la note de lecture placée 20 écrans plus bas.

#### Biais

- Ancrage brouillé par 365 contre 320 (n° 35).
- Défauts sains : la mesure est refusée tant qu'on ne choisit rien, le récapitulatif est désactivé.
- Preuve sociale authentique, même vide. Aucune urgence ni rareté fabriquée.
- Cadrage discutable du titre de la bannière, « Améliorer le site » (n° 25).

#### Cartographie de l'attention

Le h1 est partout le point d'entrée (34 px à 375, 48 px à 1 280), puis viennent les chiffres clés. Sur la fiche, le rang (48 px) égale le h1, ce qui rend le conflit de critère très saillant. Distractions relevées : l'aplat de « Connexion », puis la bannière et la carte Nouveautés qui s'enchaînent.

#### Constats

| # | Constat | Gravité | Principe | Suite |
|---|---|---|---|---|
| B1 | Le rang change de critère entre fiche et classement | 3 | Tesler, H4 | n° 1 |
| B2 | « Classement complet » ouvre l'ordre au total | 2 | Odeur de l'information | n° 13 |
| B3 | Tâche perdue après connexion | 2 | Zeigarnik | n° 17 |
| B4 | Place dans la case du rang, sans libellé | 2 | Similarité | n° 14 |
| B5 | /comparer/ refuse un nom sans accent | 2 | Postel | n° 16 |
| B6 | /exterieur/ sans découpage par année | 2 | Miller | n° 18 |
| B7 | Vitrine en quatre états vides | 2 | Preuve sociale | n° 19 |
| B8 | Boutons flottants sur des cibles | 2 | Fitts | D2 |
| B9 | 19 forums pour un sujet | 1 | Hick | D1 |
| B10 | Divisions par ordre alphabétique | 1 | Position sérielle | n° 40 |
| B11 | Athlètes égale Résultats sur 61 compétitions sur 63 | 1 | Miller | n° 41 |
| B12 | 365 contre 320 | 1 | Ancrage | n° 35 |
| B13 | Aplat jaune sur Connexion et Chat | 1 | Von Restorff | n° 42 |
| B14 | /confidentialite/ sans sommaire | 1 | Miller, H6 | n° 43 |
| B15 | Carte Nouveautés au premier visiteur | 1 | Interruptions | D3 |

---

### Section C : audit des parcours

Les valences émotionnelles des barres ci-dessous sont estimées d'après les observations. Ce ne sont pas des mesures.

#### Parcours 1 : un athlète cherche sa fiche et sa place

- **Type** : recherche puis action. **Criticité** : utilitaire. **Étapes** : 6, dont 3 pour atteindre la fiche. **Temps** : environ 1 minute pour un athlète classé.
- **Schéma** : Accueil → /classement/ → recherche → fiche → /comparer/ (par le menu) → /simulateur/ → place estimée.

| Étape | Écran | Charge | Abandon | Émotion | Problèmes |
|---|---|---|---|---|---|
| E1 | Accueil | 2 | 1 | Curiosité | Aucune recherche d'athlète |
| E2 | /classement/ | 2 | 2 | Neutre | 320 cartes, recherche visible à y 457 |
| E3 | Recherche | 1 | 1 (5 pour les 45 sans full power) | Soulagement | « Aucun athlète ne correspond » pour 12 % des fiches (n° 2) |
| E4 | Fiche | 3 | 1 | Pic, puis confusion | 19e sur la fiche, 3e au classement (n° 1). Aucun lien vers Comparer (n° 45) |
| E5 | /comparer/ | 3 | 4 | Frustration | Nom exact exigé, échec muet (n° 16). **Vallée de la mort** |
| E6 | /simulateur/ | 3 | 2 | Fin positive | « 30e sur 60 en −93 kg raw », voisins en liens. Saisie perdue au retour (n° 33) |

```
E1 Accueil     ███████░░░ Curiosité
E2 Classement  ██████░░░░ Neutre
E3 Recherche   ████████░░ Soulagement (██░░░░░░░░ pour les 45 sans full power)
E4 Fiche       █████████░ Pic « 1er de La Réunion », puis confusion sur le rang
E5 Comparer    ███░░░░░░░ Frustration   ← vallée de la mort
E6 Simulateur  ████████░░ Fin positive
```

#### Parcours 2 : un athlète rejoint la communauté

- **Type** : inscription puis création de contenu. **Criticité** : rétention. **Étapes** : 8, pour environ 5 recommandées par Sumi. **Temps** : 5 à 10 minutes, plus le délai du courriel.
- **Schéma** : /communaute/ → /compte/ (renvoi à la connexion) → /compte/inscription/ → courriel → « Adresse confirmée », puis connexion → /compte/ (formulaire) → publication → vérification (hors d'atteinte).

| Étape | Écran | Charge | Abandon | Émotion | Problèmes |
|---|---|---|---|---|---|
| E1 | /communaute/ | 2 | 2 | Envie | Tuile « Mon espace, ou créer un compte » (n° 44) |
| E2 | /compte/ vers la connexion | 2 | 3 | Détour | L'inscription est le dernier lien de l'écran |
| E3 | /compte/inscription/ | 4 | 4 | Friction | Pseudo annoncé définitif (n° 22). Mot de passe sans affichage (n° 23). Erreurs une à une, 631 px sous le champ (n° 21). **Vallée de la mort** |
| E4 | Attente du courriel | 2 | 4 | Attente | iCloud refusé, mais annoncé d'avance |
| E5 | « Adresse confirmée » | 2 | 2 | Soulagement | Identifiants à retaper |
| E6 | /compte/, formulaire | 4 | 3 | Effort | 17 catégories, 6 groupes de champs |
| E7 | Publication | 1 | 4 | Fin plate | « Non vérifiée, N avis », sans seuil (n° 20) |
| E8 | Vérification | s.o. | s.o. | Hors d'atteinte | 20 avis de membres de 30 jours requis, pour 1 membre confirmé |

```
E1 Communauté        ███████░░░ Envie
E2 Détour connexion  █████░░░░░ Doute
E3 Inscription       ███░░░░░░░ Friction      ← vallée de la mort
E4 Courriel          ████░░░░░░ Attente
E5 Adresse confirmée ███████░░░ Soulagement
E6 Formulaire        █████░░░░░ Effort
E7 Non vérifiée      ████░░░░░░ Fin plate, aucun pic conçu
```

#### Parcours 3 : lire puis répondre au forum

- **Type** : communication. **Criticité** : rétention. **Étapes** : 2 gestes pour un membre connecté. Pour un nouveau venu, il faut 7 étapes plus tout le parcours 2.
- **Schéma** : /forum/ → sujet → « Connectez-vous pour répondre » → (non-membre : parcours 2) → /compte/ → retour au sujet à la main → rédaction → publication.

| Étape | Écran | Charge | Abandon | Émotion | Problèmes |
|---|---|---|---|---|---|
| E1 | /forum/ | 3 | 3 | Curiosité qui retombe | 18 forums vides sur 19, 7,6 écrans (D1) |
| E2 | Sujet | 1 | 1 | Lecture fluide | Rien à signaler |
| E3 | « Connectez-vous » | 2 | 4 | Rupture | Sans adresse de retour ni « créer un compte » (n° 17) |
| E4 | Non-membre : parcours 2 | 5 | 5 | Effort | Voir le parcours 2 |
| E5 | Atterrissage sur /compte/ | 3 | 4 | Perte de contexte | Trois gestes pour retrouver le sujet (n° 17) |
| E6 | Rédaction | 2 | 1 | Maîtrise | BBCode, aperçu, brouillon |
| E7 | Publication | 1 | 1 | Satisfaction | Frein de 15 s expliqué, brouillon conservé |

```
E1 Forum        ████░░░░░░ Curiosité qui retombe
E2 Sujet        ███████░░░ Lecture fluide
E3 Connexion    ███░░░░░░░ Rupture   ← vallée de la mort
E5 /compte/     ███░░░░░░░ Contexte perdu
E6 Rédaction    ███████░░░ Maîtrise
E7 Publication  ████████░░ Satisfaction
```

#### Notes des parcours

| Dimension | Parcours 1 | Parcours 2 | Parcours 3 |
|---|---|---|---|
| Efficacité du flux | 7 | 5 | 4 |
| Progression cognitive | 6 | 5 | 6 |
| Arc émotionnel | 7 | 4 | 4 |
| Reprise après erreur | 5 | 6 | 7 |
| Probabilité d'aboutir | 7 | 4 | 3 |
| **Note de flux** | **6,4** | **4,8** | **4,8** |

**Note globale des parcours : 5,3/10.**

#### Pistes d'optimisation

- **Étapes à retirer** : le détour par la connexion depuis /communaute/ (n° 44), et les trois gestes pour retrouver le sujet après connexion (n° 17).
- **Étapes à rapprocher** : de la fiche vers Comparer et Me situer, par des liens directs (n° 45).
- **Étapes à ajouter** : l'invitation sur la fiche pour un visiteur (n° 24), le seuil de vérification visible (n° 20), « ou créez un compte » à côté de « Connectez-vous » (n° 17).
- **Frictions à lever** : à l'inscription (n° 21, 22, 23), au comparateur (n° 16), pour les 45 athlètes hors classement (n° 2).

#### Constats

| # | Constat | Gravité | Principe | Suite |
|---|---|---|---|---|
| C1 | 45 athlètes introuvables, sans sortie | 3 | H9, parfum d'information | n° 2 |
| C2 | Deux « places à La Réunion » : 3e et 19e | 2 | H4 | n° 1 |
| C3 | Comparer échoue sans rien dire | 2 | H1, H9 | n° 16 |
| C4 | Retour toujours vers /compte/ | 2 | H3 | n° 17 |
| C5 | Barre « Non vérifiée » sans seuil | 2 | Gradient d'objectif | n° 20 |
| C6 | Erreurs d'inscription une à une, loin du champ | 2 | H9 | n° 21 |
| C7 | Pseudo annoncé définitif | 2 | Aversion à la perte | n° 22 |
| C8 | Mot de passe sans bouton d'affichage | 2 | H5 | n° 23 |
| C9 | Aucune invitation sur la fiche pour un visiteur | 2 | Réciprocité | n° 24 |
| C10 | Forum : 18 forums vides sur 19 | 2 | Preuve sociale | D1 |
| C11 | Fiche sans pont vers Comparer et Me situer | 1 | Recherche d'information | n° 45 |
| C12 | Tuile « créer un compte » vers la connexion | 1 | Parfum d'information | n° 44 |
| C13 | Simulateur qui perd sa saisie | 1 | Préserver l'état | n° 33 |
| C14 | Date du jour refusée la nuit | 1 | H5 | n° 46 |

---

### Section D : fortification

#### Recherche de motifs trompeurs (22 catégories)

| Famille | Catégorie | Verdict | Preuve |
|---|---|---|---|
| Coercition | Culpabilisation du refus | Absent | « Refuser » et « Accepter », même graisse |
| Coercition | Continuité forcée | Sans objet | Site gratuit, aucun essai ni paiement |
| Coercition | Nasse (facile d'entrer, dur de sortir) | Absent | Effacement seul ; récapitulatif coupé en un clic, sans connexion |
| Coercition | Action forcée | Absent | Tout se lit sans compte ; un compte ne sert qu'à écrire |
| Dissimulation | Coûts cachés | Sans objet | Aucun achat |
| Dissimulation | Ajout au panier | Sans objet | Aucun achat |
| Dissimulation | Appât et substitution | Promesse inexacte, discutable | Pied de page « aucun script tiers ne vous suit » (n° 47) ; la phrase suivante corrige |
| Dissimulation | Abonnement caché | Sans objet | Aucun abonnement payant |
| Manipulation | Questions pièges | Absent | Aucune case précochée |
| Manipulation | Détournement d'attention | Discutable | Premier niveau de bannière incomplet (n° 25) |
| Manipulation | Publicité déguisée | Absent | « Partenaire » visible, rel=sponsored, aucun partenaire actif |
| Manipulation | Fausse hiérarchie | Absent | Deux boutons de 155 × 47 px identiques |
| Vie privée | Partage maximal par défaut | Discutable | Profil public créé sans information au moment de la collecte (n° 26), RGPD art. 13 |
| Vie privée | Aspiration des contacts | Sans objet | Trois champs et une case à l'inscription |
| Vie privée | Surveillance excessive | Absent | Aucune requête tierce avant accord, sur 7 pages vérifiées |
| Urgence | Fausse urgence | Absent | Aucun compte à rebours |
| Urgence | Fausse rareté | Absent | Aucun stock affiché |
| Urgence | Fausse preuve sociale | Absent | Preuve sociale authentique, même vide |
| Obstruction | Résiliation difficile | Absent | Voir « nasse » |
| Obstruction | Réglage caché | **Risque réglementaire** | Droit d'opposition des athlètes renvoyé à un tiers, sans liste de retrait (n° 3), RGPD art. 12(2) et 21 |
| Obstruction | Comparaison empêchée | Sans objet | Aucune offre |
| Obstruction | Recours absent de la fiche | Réfuté | Le bouton « Proposer » est sur la fiche et préremplit la page |

#### Confiance IA

Sans objet : le site n'a aucune fonction d'IA. La vérification des barres repose sur des votes de membres et des juges humains.

#### Contenu et ton

Le texte rendu de 40 pages, attributs compris, ne contient aucun tiret long ni aucun « 974 » fautif. Les messages d'erreur des comptes sont précis : « Trop d'essais. Patientez un quart d'heure, ou demandez un nouveau mot de passe. » Réécritures proposées :

1. **Pseudo (n° 22)**. Actuel : « Le pseudo ne change plus ensuite. » → Recommandé : « Il se corrige une fois librement, puis une fois par an, dans vos réglages. » Raison : c'est la règle que le serveur applique (comptes.php:163-174).
2. **Bannière (n° 25)**. Actuel : titre « Améliorer le site », texte « Ce site peut analyser la navigation pour repérer ce qui gêne et corriger l'ergonomie. » → Recommandé : titre « Mesure d'audience », texte « Avec votre accord, Microsoft Clarity enregistre vos clics et défilements pour repérer ce qui gêne. Facultatif, et modifiable à tout moment depuis la page Confidentialité. » Raison : le tiers et le retrait sont connus avant le clic. Les deux boutons et le lien restent tels quels.
3. **Pied de page (n° 47)**. Actuel : « aucun script tiers ne vous suit. » → Recommandé : « aucun script tiers ne se charge sans votre accord. » Raison : la phrase reste vraie dans les deux cas et garde « sans régie publicitaire ».
4. **Effacement (n° 27)**. Actuel : « Vos messages du forum restent dans leurs sujets, détachés du compte. » → Recommandé : « Vos messages du forum restent dans leurs sujets, toujours signés de votre pseudo, sans lien vers un profil. »
5. **Opposition (n° 3)**. Actuel : « La demande est à adresser à OpenPowerlifting […] Un retrait fait ici seulement serait annulé le mois suivant. » → Recommandé : « Écrivez à hello@loremipsum.re : votre fiche est retirée de sbd.re à la mise à jour suivante et le reste. Pour corriger la source, vous pouvez aussi écrire à OpenPowerlifting. » Raison : l'opposition se traite chez le responsable du traitement. Cette phrase suppose la liste de retrait, et le texte légal reste à valider par l'auteur.
6. **Inscription (n° 26)**, à ajouter sous le bouton : « Votre pseudo ouvre un profil public. L'adresse reste privée, l'adresse IP est gardée un an. Détails dans la page Confidentialité. »
7. **404 (n° 37)**. Actuel : « Le classement et les records restent accessibles depuis les liens ci-dessous. » → Recommandé : ajouter le lien « Voir les records », ou écrire « Le classement et l'accueil restent à un clic. »
8. **Confidentialité (n° 52)**. Actuel : « Ses deux formulaires sont décrits plus bas. » → Recommandé : « Ses formulaires, du partenariat au compte, sont décrits plus bas. »
9. **Suggestions (n° 51)**. Actuel : « Décrivez votre idée en quelques phrases. » → Recommandé : « Écrivez 20 caractères au moins, par exemple le nom de l'athlète et la compétition. »
10. **Formulaire expiré (n° 10)**. Actuel : « Formulaire expiré. Rechargez la page et réessayez. » → Recommandé, envoi trop rapide : « Envoi trop rapide. Patientez quelques secondes puis renvoyez : votre texte est conservé. » Délai dépassé : « La page est ouverte depuis plus de deux heures. Renvoyez : votre texte est conservé. »
11. **Confirmation (n° 50)**. Actuel : « Confirmer » → Recommandé : « Retirer la performance », « Signaler le message », « Retirer le lien », « Changer de pseudo ».
12. **Rang (n° 1)**. Actuel : « Rang général 6/320 » → Recommandé : « Rang aux Dots 6/320 ».

#### Cas limites par largeur

| Largeur | Ce qui tient | Ce qui cède |
|---|---|---|
| 320 px | Reflow sans débordement sur 31 pages ; espacement du critère 1.4.12 sans coupe sur 19 pages | Bannière de 237 px sur /records/, qui cache 9 arrêts de suite (n° 4) |
| 375 px | Zéro débordement par élément, cibles de 44 px, champs à 16 px au moins | Bannière à 27 %, carte Nouveautés à 34 %, chat à 90 % de la fenêtre (n° 4, 5, 8) |
| 768 px | Zéro débordement, aucune cible sous les seuils | Rien relevé |
| 1 024 px | Idem | Rien relevé |
| 1 280 px | .wrap tenu à 1 088 px | 139 à 142 caractères par ligne sur /comparer/, 82 à 97 sur les pages de texte (n° 48, 49). Zone d'erreur de l'inscription sous la ligne de flottaison (n° 21) |
| 1 536 px | Largeur tenue à 1 088 px | Mêmes longueurs de ligne |
| Paysage 812 × 375 | La bannière (223 px sur les 303 px sous l'en-tête) ne bloque pas la page | Place utile très réduite tant que la bannière est là |
| Impression | s.o. | Aucune feuille d'impression (n° 53) |

#### Microcopie et reprise après erreur

- Ce qui tient : les messages d'erreur des comptes disent la cause et la suite ; l'effacement ne s'arme que sur l'adresse exacte ; EtatVide offre une action de sortie.
- Ce qui cède :
  - simulateur sans message hors bornes (n° 32) ;
  - délais anti-robots qui font recharger la page (n° 10) ;
  - minimum caché des suggestions (n° 51) ;
  - « Confirmer » générique (n° 50) ;
  - conséquence de l'effacement incomplète (n° 27) ;
  - états vides de la communauté sans action (n° 19) ;
  - « Chargement… » du chat qui ne finit jamais (n° 29).

#### Score de fortification

| Dimension | Poids | Note | Justification |
|---|---|---|---|
| Éthique | 30 % | 7/10 | Consentement exemplaire et effacement proportionné. Points perdus : droit d'opposition (gravité 3), premier niveau de bannière, promesse du pied de page, information absente à l'inscription. Un des points perdus, le recours depuis la fiche, a été réfuté : la note est plutôt prudente, elle n'a pas été recalculée |
| Confiance IA | 20 % | Sans objet | Aucune fonction d'IA |
| Contenu | 25 % | 7/10 | Rédaction propre. Mais le pseudo est contradictoire, deux textes sont périmés et « Confirmer » reste générique |
| Appareils | 25 % | 8/10 | Zéro débordement sur 31 pages et 5 largeurs. Mais des lignes trop longues et aucune impression |

**Score de fortification : 7,3/10.**

#### Constats

| # | Constat | Gravité | Principe | Suite |
|---|---|---|---|---|
| D1 | Opposition des athlètes renvoyée à OpenPowerlifting | 3 | RGPD art. 12(2), 21 | n° 3 |
| D2 | Premier niveau de bannière incomplet | 2 | Détournement d'attention | n° 25 |
| D3 | Inscription sans information sur la collecte | 2 | RGPD art. 13 | n° 26 |
| D4 | Effacement : le pseudo reste visible | 2 | Confirmation destructive | n° 27 |
| D5 | Délai anti-robots, « Rechargez la page » | 2 | H9 | n° 10 |
| D6 | Pseudo contradictoire | 1 | H4 | n° 22 |
| D7 | Pied de page « aucun script tiers » | 1 | Promesse exacte | n° 47 |
| D8 | Simulateur hors bornes | 1 | H5 | n° 32 |
| D9 | 142 caractères par ligne sur /comparer/ | 1 | Largeur de lecture | n° 48 |
| D10 | 82 à 97 caractères sur les pages de texte | 1 | WCAG 1.4.8 | n° 49 |
| D11 | « Confirmer » générique | 1 | Le libellé dit le résultat | n° 50 |
| D12 | Minimum des suggestions caché | 1 | H9 | n° 51 |
| D13 | 404 sans le lien promis | 1 | Chemin de sortie | n° 37 |
| D14 | « Deux formulaires » | 1 | Exactitude | n° 52 |
| D15 | Aucune feuille d'impression | 1 | Impression | n° 53 |

---

### Section D.6 : analyse du slop IA

#### Homogénéité visuelle

- **Palette** : propre au projet, tirée du jaune du drapeau réunionnais et posée en jetons dans tokens.css.
- **Syndrome du dégradé violet** : absent. Le seul violet est celui du bouton Buy Me a Coffee, une imitation voulue qui relève de l'arbitrage encore ouvert.
- **Homogénéité des composants** : moyenne. Surface, filet et rayon de 14 px reviennent souvent, mais la courbe du record, la grille des records et les grands chiffres en Archivo resserrée rompent la répétition.
- **Héros** : voulu. Le titre est aligné à gauche, sans dégradé.
- **Monotonie visuelle** : 4/10.

#### Écarts au système de design

| Catégorie | Système ? | Preuve |
|---|---|---|
| Jetons | Oui | Palette puis rôles dans tokens.css, deux thèmes, contrastes commentés |
| Échelle typographique | Oui | Six pas fluides de 1,2 à 1,333. Seule exception, 12 px, documentée |
| Espacements | Oui | 1 053 déclarations sur 1 136 passent par un jeton, soit 93 % |
| Rayons | Oui | --radius 135 fois, --radius-lg 38 fois, pilule 27 fois |
| Élévation | Oui | L'absence d'ombre est un choix écrit, malgré trois écarts (n° 55) |
| Couleurs sémantiques | Oui | --succes, --alerte et --danger existent, mais les formulaires les contournent (n° 54) |
| Paire de polices | Non | Une seule police, Archivo : c'est une décision de l'auteur, compensée par la largeur variable et la graisse 800 |

**Design System Score : 6/7.**

#### Couverture des états

Le tableau est condensé : il donne la couverture et les états manquants tels qu'ils ont été relevés. Le détail colonne par colonne n'a pas été fourni par la passe.

| Composant | Couverture | États manquants |
|---|---|---|
| Bouton principal jaune | 7/9 | Pressé ; survol absent sur certaines copies |
| Liens texte | 8/9 | Pressé |
| Barre de filtres et panneau | 8/9 | Pressé |
| Tri | 8/9 | Pressé |
| Choix du mouvement de /records/ | 8/9 | Pressé |
| Menu | 8/9 | Pressé |
| Bascule de thème | 8/9 | Pressé |
| Chat flottant | 5/9 | Survol (invisible en sombre), pressé, désactivé, erreur |
| Cloche | 8/9 | Pressé |
| Formulaires de compte | 6/9 | Survol, pressé, erreur par champ |
| Formulaire de suggestion | 7/9 | Survol, pressé |
| Lexique souligné | 9/9 | Aucun |
| Pastilles de catégories | 8/9 | Pressé |
| Boutons d'action du forum | 4/9 | Survol, pressé, désactivé, chargement visible, erreur |

**Couverture moyenne : 7,3/9.**

#### Niveau de slop IA

- **Niveau** : léger (1 sur 4).
- **Preuves** : palette et système propres au projet (6/7), couverture élevée (7,3/9). Les écarts se concentrent dans les composants de la communauté écrits page par page, ce qui signale une croissance rapide plutôt qu'une génération non relue.
- **Action recommandée** : aucun passage /fix général. Une classe commune pour le bouton principal (n° 28) règle l'essentiel.

#### Constats

| # | Constat | Gravité | Principe | Suite |
|---|---|---|---|---|
| S1 | « Nouveau sujet » illisible au survol (1,25:1) | 3 | WCAG 1.4.3 | n° 6 |
| S2 | Bouton principal en une quinzaine de copies | 2 | Jakob, H4 | n° 28 |
| S3 | Chat : échec de lecture muet, envoi sans attente | 2 | H1, H9 | n° 29 |
| S4 | Boutons du forum sans survol ni désactivé | 2 | H1 | n° 30 |
| S5 | Survol de « Chat » et de « Se connecter » du menu invisible | 1 | État survol | n° 28 |
| S6 | « Envoi en cours… » en vert de succès | 1 | Couleurs sémantiques | n° 54 |
| S7 | Champs de compte jamais marqués en erreur | 1 | H9 | n° 21 |
| S8 | Trois ombres contraires au Modernist | 1 | Cohérence | n° 55 |
| S9 | Filets de la barre de filtres dépareillés | 1 | Jetons cohérents | n° 56 |
| S10 | Aucun état pressé | 1 | H1 | n° 57 |
| S11 | Anneau de focus des salons rogné | 1 | WCAG 2.4.7 | n° 58 |

---

### Complément : accessibilité (passe /a11y, WCAG 2.2 AA)

Cette passe n'entre pas dans la note sur 100. Elle alimente la feuille de route et le tableau des domaines.

| Dimension | Note |
|---|---|
| Contraste des textes, deux thèmes | 10/10 |
| Structure, titres, repères, noms accessibles | 9/10 |
| Clavier, ordre et focus non masqué | 5/10 |
| Contenu au survol ou au focus (1.4.13) | 6/10 |
| Formulaires et délais | 6/10 |
| Reflow à 320 px et espacement du texte | 10/10 |
| Taille des cibles (2.5.8) | 10/10 |
| Mouvement réduit | 10/10 |

Le socle est très solide, et l'audit publié sur /accessibilite/ tient sur ces points. Il a manqué un défaut récurrent : sur téléphone, les couches fixes ou collées cachent le focus clavier (critère 2.4.11).

| # | Constat | Gravité | Critère | Suite |
|---|---|---|---|---|
| X1 | La bannière cache le focus | 3 | 2.4.11, 2.4.3 | n° 4 |
| X2 | Le chat ouvert laisse le focus passer dessous | 3 | 2.4.11, 2.4.3 | n° 5 |
| X3 | La commande collée de /records/ cache le focus | 2 | 2.4.11 | n° 7 |
| X4 | La carte Nouveautés cache le focus | 2 | 2.4.11 | n° 8 |
| X5 | Bulles du glossaire non masquables ni survolables | 2 | 1.4.13 | n° 9 |
| X6 | Délai de deux heures sans réglage | 2 | 2.2.1 (A) | n° 10 |
| X7 | Focus des marqueurs sous 3:1 en vue zoomée | 1 | 1.4.11, 2.4.7 | n° 11 |
| X8 | Titres identiques entre éditions | 1 | 2.4.2 | n° 59 |
| X9 | Aides et erreurs non reliées aux champs | 1 | 1.3.1 (bonne pratique) | n° 60 |

---

### Feuille de route

Elle ne contient que des constats au verdict « confirmé ». Effort : « rapide » signifie moins d'une demi-journée.

#### À corriger avant tout

| n° | Constat | Section | Gravité | Où | Correction | Principe | Effort |
|---|---|---|---|---|---|---|---|
| 1 | La fiche donne le rang aux Dots, le classement le rang au total, et aucun des deux ne dit son critère : Mathilde Petit est 6e sur sa fiche, 180e au classement | B, C | 3 | `[slug].astro:455`, « Rang général X/320 ». Le bandeau qui nomme les Dots ne paraît que pour le podium et les 10 % de tête (`:366`, `:802`) | Écrire « Rang aux Dots 6/320 » et afficher à côté la place au total, sur le modèle du simulateur. L'en-tête du classement est en sr-only : le libellé visible à corriger est celui de la fiche | Loi de Tesler, H4 | Demi-journée |
| 2 | 45 athlètes sur 365, sans total en full power, sont introuvables par la recherche du classement. L'état vide affirme que « les critères actifs ne laissent rien passer » | C, A | 3 | `InteractiveTable.astro:205-213`, `compte/index.astro:375` | Sur /classement/ seulement, quand la recherche ne donne rien, lire `/api/athletes.json` et proposer la fiche. Corriger la consigne de /compte/. L'invariant du full power reste intact | H9, parfum d'information | Demi-journée |
| 3 | Le droit d'opposition des athlètes est renvoyé vers OpenPowerlifting, et la page dit elle-même qu'un retrait fait ici serait « annulé le mois suivant » | D | 3 | `confidentialite.astro:137-148`, `scripts/update-data.mjs` | Créer `data/athletes-exclude.json` (dans data/, pas dans src/data/), lu avant tout calcul ; réécrire le paragraphe (Section D, réécriture 5). Texte à valider par l'auteur | RGPD art. 12(2) et 21 | Demi-journée |
| 4 | La bannière cache le focus sur téléphone : 4 des 12 premiers arrêts de l'accueil sont cachés à 100 %. Ses boutons ne s'atteignent qu'après tout le contenu, et Échap ne la ferme pas | a11y | 3 | `BanniereConsentement.astro:25-31`, rendue après le pied de page (`BaseLayout.astro:435-436`) | Réserver sa hauteur par scroll-padding-bottom (ResizeObserver) ; role="region" et un vrai h2 ; la rendre juste après le lien d'évitement. Les deux boutons de même poids ne changent pas | WCAG 2.4.11, 2.4.3 | Demi-journée |
| 5 | Sur téléphone, le chat ouvert couvre 90 % de l'écran et laisse le focus passer dessous. Échap ne le ferme que depuis sa propre fenêtre | a11y | 3 | `Chat.astro:313-315`, aucun inert dans src/ | Sous 40rem, rendre header, main et footer inertes tant que le chat est ouvert, ou en faire un dialog ouvert par showModal(). Au minimum, écouter Échap sur document | WCAG 2.4.11, 2.4.3 | Demi-journée |
| 6 | Au survol, en thème sombre, le libellé de « Nouveau sujet », « Répondre » et « Le fil de l'activité » s'efface : 1,25:1 contre 11,05:1 au repos | D.6 | 3 | a.bouton-nouveau (`communaute.css:267-277`). La règle a:hover de `tokens.css:462` l'emporte | Fixer color: var(--on-accent) dans la règle :hover du bouton. Ne jamais passer le fond à --accent-fill-hover sans fixer la couleur, ce qui donnerait 1:1 | WCAG 1.4.3 | Rapide |
| 7 | Sur /records/, l'en-tête et la commande du mouvement font 129 px pour une marge de défilement de 80 px. En remontant au clavier, le focus passe dessous | a11y | 2 | `records.astro:623-631`, `tokens.css:391` | Sous 60rem, porter scroll-padding-top à la hauteur de l'en-tête, plus la commande, plus une marge. La commande reste collée, comme décidé le 14 novembre 2026 | WCAG 2.4.11 | Rapide |
| 8 | La carte « Nouveau sur sbd.re » cache le focus (42 % de l'écran à 375 px), et Échap ne la ferme que si le focus est dedans | a11y | 2 | `Nouveautes.astro:29`, `:98-100`, rendue en fin de body | Réserver sa hauteur par scroll-padding-bottom et la rendre juste après le lien d'évitement. La question de la montrer au premier visiteur est traitée à part (D3) | WCAG 2.4.11 | Demi-journée |
| 9 | Les bulles du glossaire « Comprendre les termes » ne se ferment pas à Échap et disparaissent quand on y amène le pointeur | a11y | 2 | `Infobulle.astro:21`, `:101-131` | Reprendre `lib/bulles-lexique.ts` : Échap pose data-ferme, et la dernière bulle reste ouverte tant que le pointeur est dans .glossaire | WCAG 1.4.13 | Demi-journée |
| 10 | Suggestion, partenariat et inscription expirent deux heures après le chargement de la page, sans avertissement. Recharger efface la saisie, et renvoyer réutilise l'horodatage périmé | a11y, D | 2 | `suggestion.php:63`, `contact.php:67`, `lib/comptes.php:39`, `FormulaireSuggestion.astro:119` | Horodater à la première saisie ; sur un refus de délai, réhorodater et renvoyer sans vider ; distinguer les deux messages (réécriture 10) ; ou porter le délai à 72 000 s | WCAG 2.2.1 (A), H9 | Demi-journée |
| 11 | En vue zoomée, le focus d'un marqueur de la carte des salles ne change qu'un halo à 1,80:1 et un point à 1,25:1, alors que /accessibilite/ promet « un contour de 3 px » partout | a11y | 1 | `CarteSalles.astro:651-661`, `accessibilite.astro:116` | Remplacer le halo par un anneau (stroke --accent de 3, non-scaling-stroke) ; ajouter « flèches pour déplacer » à l'aria-label | WCAG 1.4.11, 2.4.7 | Rapide |

Le n° 11 est ici malgré sa gravité 1 : c'est un échec AA mesuré, et la page d'accessibilité publiée affirme le contraire.

#### Ce sprint

| n° | Constat | Section | Gravité | Où | Correction | Principe | Effort |
|---|---|---|---|---|---|---|---|
| 12 | Les flèches du top 10 aux Dots viennent du classement au total : le 2e affiche « ▼ 6 ». Leur sens n'a aucune légende visible | A | 2 | `rankings.ts:166-180`, `:232-235`, `RankingTable.astro:154-156` | Calculer l'évolution sur l'ordre aux Dots dans topDots(), ou retirer les flèches de ce tableau ; ajouter une légende visible | Fossé d'évaluation, H2 | Demi-journée |
| 13 | « Classement complet → » sous le top Dots ouvre l'ordre au total, où 7 noms sur 10 changent de rang | B | 2 | `index.astro:145` | Viser `/classement/?tri=dots&sens=decroissant`, adresse vérifiée qui reproduit le top 10 | Odeur de l'information | Rapide |
| 14 | Sur téléphone, les places se répètent sans la division qui les départage. La note de lecture est 20 écrans plus bas et parle de catégorie quand la place se calcule par division | A, B | 2 | `[date].astro:411-417`, `:728-744` | Garder la division visible sous 40rem et masquer plutôt sexe et tranche d'âge ; écrire « 1er · Juniors » ; remonter la note sous « Résultats ». La place reste en chiffres, comme décidé le 12 novembre 2026 | Similarité, H6 | Demi-journée |
| 15 | Les meilleures barres de la fiche mêlent raw et équipé : 220 kg en single-ply sous le badge Raw, pour un record raw de 205 kg. 10 fiches sont concernées | A | 2 | `[slug].astro:105-109`, `:308-310` | Calculer les meilleures barres par équipement (raw d'abord), ou suffixer chaque valeur de son équipement | Modèle mental, H2 | Demi-journée |
| 16 | Le comparateur refuse en silence un nom sans accent, un nom partiel ou un doublon | A, B, C | 2 | `comparer.astro:430-451` | Normaliser en NFD comme InteractiveTable ; proposer les noms qui correspondent ; sinon écrire la raison en role="status" et poser aria-invalid | Loi de Postel, H9 | Rapide |
| 17 | Après connexion, le site ramène toujours à /compte/ et perd le sujet, le chat ou la fiche d'origine, deux fois pour un nouvel inscrit. Aucun « créer un compte » à côté de « Connectez-vous » | A, B, C | 2 | `connexion.astro:93`, `forum.php:266`, `:1262`, `Chat.astro:84` | Ajouter `?suite=<chemin>`, n'accepter qu'un chemin qui commence par une seule barre oblique, le garder en sessionStorage jusqu'à « Adresse confirmée » ; ajouter « ou créez un compte » | Zeigarnik, H3 | Demi-journée |
| 18 | /exterieur/ aligne 539 résultats sur 32 saisons d'un seul bloc, plus de 170 écrans à 375 px, sans filtre d'année | B | 2 | Filtres de `exterieur.astro` | Filtre « Saison » (data-annee sur chaque ligne), lu et écrit dans l'adresse | Loi de Miller | Demi-journée |
| 19 | La vitrine de /communaute/ empile quatre états vides, près d'un écran sans donnée. « Vérifier des barres » mène à une file vide | B, A | 2 | `communaute/index.astro:132`, `:194`, `:206` | Un seul EtatVide avec « Publier la première barre » ; masquer « Vérifier des barres » tant que la file est vide | Preuve sociale, H8 | Rapide |
| 20 | Une barre publiée reste « Non vérifiée, N avis » sans seuil ni délai affichés, alors que le site ne compte qu'un membre confirmé | C | 2 | `performances.php:108`, `compte/index.astro:586` | Afficher « N avis sur 20, 60 % favorables requis » à partir des seuils déjà renvoyés par l'API. Les seuils du 6 novembre 2026 ne changent pas | Gradient d'objectif, H1 | Rapide |
| 21 | L'inscription rend une erreur par envoi, sous le bouton (631 px sous le champ pseudo), sans marquer ni focaliser le champ fautif | C, D.6 | 2 | `inscription.astro:34`, `inscription.php:30-76`, `api-compte.ts:60-79` | Valider avant l'envoi ; faire renvoyer le champ fautif par le serveur ; poser aria-invalid, relier le message, y mettre le focus | H9 | Demi-journée |
| 22 | L'inscription dit le pseudo définitif, alors que les réglages permettent de le changer | C, D | 2 | `inscription.astro:50-53` | Réécriture 1 | Aversion à la perte, H2 | Rapide |
| 23 | Aucun des quatre champs de mot de passe n'a de bouton pour afficher la saisie | C | 2 | connexion, inscription, mot-de-passe, réglages | Bouton « Afficher » de 44 px, aria-pressed, bascule password/text | H5 | Rapide |
| 24 | Un visiteur qui trouve sa fiche n'y voit aucune invitation : « C'est votre fiche ? » est réservé aux membres connectés | C | 2 | `FicheMembre.astro:89-102` | Pour un visiteur, garder le même titre avec « Créer un compte » (`?suite=/athlete/<slug>/`) et « Se connecter ». L'emplacement en bas de page, décidé, ne change pas | Réciprocité | Rapide |
| 25 | Le premier niveau de la bannière ne nomme ni Microsoft, ni la relecture de session, ni le retrait | D | 2 | `BanniereConsentement.astro:26-31` | Réécriture 2 | Lignes directrices CNIL | Rapide |
| 26 | L'inscription ouvre un profil public indexé sans mention RGPD ni lien vers la page Confidentialité | D | 2 | form[data-inscription] | Réécriture 6, sur le modèle du formulaire de suggestion | RGPD art. 13 | Rapide |
| 27 | L'avertissement d'effacement tait que le pseudo reste sur les messages du forum | D | 2 | `reglages.astro:203-207` | Réécriture 4. La copie du pseudo, voulue, ne change pas | Confirmation destructive | Rapide |
| 28 | Le bouton principal jaune existe en une quinzaine de copies, avec quatre survols différents, aucun sur « Se connecter » ni sur « Envoyer la suggestion », et un filet de 1 ou 2 px. Les survols de « Chat » et de « Se connecter » du menu ne changent rien en sombre | D.6 | 2 | `compte.css:108-121`, `:203-213`, `FormulaireSuggestion.astro:229-240`, `Chat.astro:386-399`, `:644-654`, `BaseLayout.astro:779-788` | Classe commune .bouton-principal dans tokens.css : filet de 2 px, survol par --accent-fill-hover avec color: var(--on-accent), :disabled à 0,6. Vérifier chaque survol dans les deux thèmes | Loi de Jakob, H4 | Demi-journée |
| 29 | Quand sa lecture échoue, le chat garde « Chargement… » ; « Envoyer » n'a ni attente ni état désactivé | D.6 | 2 | `Chat.astro:240-275`, `:333-348` | Écrire r.message en role="status" en cas d'échec ; désactiver le bouton et poser aria-busy pendant l'envoi | H1, H9 | Rapide |
| 30 | Citer, J'aime et Suivre n'ont ni survol ni état désactivé visible. Les échecs de J'aime, Épingler et Fermer sont muets | D.6 | 2 | `communaute.css:497-518`, `forum/-gabarit.astro:297-338` | Ajouter :hover:not(:disabled) et :disabled ; afficher r.message comme le fait Suivre | H1 | Rapide |

#### Plus tard

| n° | Constat | Section | Gravité | Où | Correction | Principe | Effort |
|---|---|---|---|---|---|---|---|
| 31 | Records par année : 10 en 2017 sur /records/, 3 sur /saisons/ | A | 1 | `saisons.ts:37` | Renommer en « Records battus, toujours en cours » et dire que les premières marques n'y comptent pas | H4 | Rapide |
| 32 | Le simulateur classe des valeurs hors bornes (squat de 2 500 kg, poids de 25 kg) | A, D | 1 | `simulateur.astro:316-318` | Tester validity, suspendre le rang, aria-invalid et « 600 kg au plus » | H5 | Rapide |
| 33 | Le simulateur perd ses valeurs après un aller-retour vers un voisin | C | 1 | `simulateur.astro:176-181` | sessionStorage, jamais l'adresse que Clarity enregistrerait | Préserver l'état | Rapide |
| 34 | Aucune date du dernier relevé des données | A | 1 | Pied de page, /classement/ | Écrire la date à `npm run data:update` et l'afficher | H1 | Rapide |
| 35 | 365 athlètes à l'accueil, 320 au classement, jamais rapprochés | A, B | 1 | `index.astro:71` | « 365 athlètes, dont 320 classés sur les trois mouvements » | H4, ancrage | Rapide |
| 36 | Suffixe « #1 » affiché alors qu'il ne distingue personne | A | 1 | Listes, datalist | Retirer le suffixe à l'affichage, le garder dans le slug | H2 | Demi-journée |
| 37 | La 404 promet les records sans lien vers eux | A, D | 1 | `404.astro:12-19` | Réécriture 7 | H9 | Rapide |
| 38 | « Retour au classement » est un lien fixe, hors de la série « Toutes les … » | A | 1 | `[slug].astro:257` | « Tout le classement » ; un autre retour sur une fiche sans full power | H4 | Rapide |
| 39 | Tri « Catégorie » sur une page de catégorie | A | 1 | /categories/hommes/93/ | Omettre une clé constante de barreDeTri | Loi de Hick | Rapide |
| 40 | Division par ordre alphabétique | B | 1 | `classement.astro:53-55`, `[date].astro:116-118` | Déplacer ORDRE d'InfographieDivisions dans src/lib, Cadet en tête | Position sérielle | Rapide |
| 41 | Athlètes égale Résultats sur 61 compétitions sur 63 | B | 1 | `[date].astro:158-175` | N'afficher Résultats que s'il diffère | Loi de Miller | Rapide |
| 42 | L'aplat jaune du premier écran sert « Connexion » | B | 1 | `BaseLayout.astro:721-742` | Bouton à filet. La présence du bouton, décidée, ne change pas | Von Restorff | Rapide |
| 43 | /confidentialite/ et /accessibilite/ sans sommaire ni ancres | B | 1 | h2 sans id | Un id par h2, un sommaire ; la bannière vise #mesure | Miller, H6 | Rapide |
| 44 | « Mon espace, ou créer un compte » mène à la connexion | C | 1 | `communaute/index.astro:76-81` | Deux tuiles selon html.connecte | Parfum d'information | Rapide |
| 45 | La fiche ne mène ni à Comparer ni à Me situer | C | 1 | `[slug].astro` | Deux liens, dont `/comparer/?a=<slug>` | H7 | Rapide |
| 46 | Une barre datée du jour peut être refusée entre minuit et environ 3 h | C | 1 | `performances.php:143` | Borne calculée en Indian/Reunion, comme `forum.php:108` | H5 | Rapide |
| 47 | « aucun script tiers ne vous suit » | D | 1 | `SiteFooter.astro:116-120` | Réécriture 3 | Promesse exacte | Rapide |
| 48 | 139 à 142 caractères par ligne sur /comparer/ | D | 1 | `comparer.astro:210-227` | max-width de 56ch | Largeur de lecture | Rapide |
| 49 | 82 à 97 caractères par ligne sur les pages de texte | D | 1 | `tokens.css:751` et quatre pages | 56ch et 35rem, puis remesurer. Va dans le sens de « étroite pour la lecture » | WCAG 1.4.8 | Rapide |
| 50 | « Confirmer » générique | D | 1 | `FenetreConfirmation.astro:22` | Paramètre action dans confirmer() | Le libellé dit le résultat | Rapide |
| 51 | Minimum de 20 caractères caché | D | 1 | `FormulaireSuggestion.astro:46-50` | minlength="20" et réécriture 9 | H9 | Rapide |
| 52 | « Deux formulaires » | D | 1 | `confidentialite.astro:80-83` | Réécriture 8 | Exactitude | Rapide |
| 53 | Aucune feuille d'impression | D | 1 | src/ | @media print : couches fixes masquées, rôles du thème clair | Impression | Rapide |
| 54 | « Envoi en cours… » en vert, --positif à la place de --succes | D.6 | 1 | `api-compte.ts:71`, `compte.css:146-153` | État data-ok="attente" en --muted ; remplacer les jetons | Couleurs sémantiques | Rapide |
| 55 | Trois ombres portées contraires au Modernist | D.6 | 1 | `BoutonSuggestion.astro:121`, `BaseLayout.astro:1332` | Retirer les ombres des boutons flottants. Buy Me a Coffee relève de l'arbitrage ouvert | Cohérence | Rapide |
| 56 | « Filtres » et bascules au filet --border (1,37:1) | D.6 | 1 | `filtres.css:268`, `:419` | var(--bord-champ), puis remesurer les onze pages | Jetons cohérents | Rapide |
| 57 | Aucun état pressé | D.6 | 1 | tokens.css | Règle commune :active:not(:disabled), sans ombre | H1 | Rapide |
| 58 | Anneau des salons du chat rogné de 5 px | D.6 | 1 | `Chat.astro:504-509` | Rembourrage de 8 px sur .salons | WCAG 2.4.7 | Rapide |
| 59 | Même titre pour toutes les éditions d'une compétition | a11y | 1 | `[date].astro:132`, `[nom]/index.astro:31` | « Nom, date » et « Nom, toutes les éditions » | WCAG 2.4.2 | Rapide |
| 60 | Aides et erreurs non reliées (suggestion, partenariat) | a11y | 1 | `FormulaireSuggestion.astro:47`, `partenariats.astro:232` | id, aria-describedby, aria-invalid | WCAG 1.3.1 | Demi-journée |

---

### Décisions à reconsidérer

Ces constats sont confirmés, mais on ne peut pas les corriger sans revenir sur un choix documenté de l'auteur. Ils restent hors de la feuille de route.

- **D1. Forum : 19 forums pour un seul sujet** (A, B, C, gravité 1 à 2).
  - Constat : 18 forums affichent « 0 sujet, 0 message, Aucun message ». La page fait 7,6 écrans à 375 px. Elle invite à « créer un forum » alors que créer un forum exige 30 jours d'ancienneté.
  - Décision : catégories et forums ont été arrêtés le 7 novembre 2026, sur le modèle phpBB (docs/forum.md, section 2). Le même document écrit pourtant « Un forum vide donne un forum mort ».
  - Variante compatible : garder tous les forums, mais remplacer les compteurs nuls par une ligne « Pas encore de sujet », ou replier les forums vides d'une catégorie. Remplacer l'invitation par « Créez un compte pour écrire ». « Sujets récents » est déjà le premier titre.
  - Question : veux-tu garder l'affichage phpBB complet pour les forums vides ?
- **D2. Boutons flottants dès le haut de page** (B, gravité 2).
  - Constat : à 375 px, « Chat » couvre 51 % de l'option « Femmes » de /records/, et toucher « Femmes » ouvre le chat. À 1 280 px, « Proposer » couvre 15 % de « Classement complet ».
  - Décision : leur présence dès le haut de page est une demande de l'auteur du 9 novembre 2026.
  - Variante compatible : réduire « Chat » à son icône de 44 px tant qu'un contrôle passe dessous. Masquer le bouton contredirait la décision.
- **D3. Carte « Nouveau sur sbd.re » au premier visiteur** (B, gravité 1).
  - Constat : un visiteur sans historique voit la bannière (27 % de l'écran) puis la carte (34 %) avant toute donnée.
  - Décision : « une fois par visiteur » ; le commit 5b79de5 y inclut volontairement les visiteurs sans clé.
  - Variante compatible : ne pas montrer la carte pendant la visite où la bannière s'est affichée. Le masquage du focus par cette carte (n° 8) se corrige dans tous les cas.

### Constats réfutés et incertains

- **Réfuté**, fortification-fiche-sans-recours (D) : le bouton « Proposer » est sur la fiche et préremplit la page avec la nature « Donnée fausse ou manquante ». Reste vrai : la fiche ne dit rien du droit d'opposition, ce que couvre le n° 3.
- **Réfuté**, systeme-11 (D.6) : le jaune des trois catégories les plus fournies est la décision écrite dans CLAUDE.md, et la légende de la page l'explique.
- **Réfuté en partie**, heuristique-meilleures-barres-melangees : le volet « île et extérieur » tombe, car la fiche ne lit que les résultats de l'île et l'écart 807,5 / 812,5 est expliqué sous la courbe. Le volet raw et équipé est confirmé (n° 15).
- **Incertains** : aucun constat n'a reçu ce verdict. Trois constats confirmés reposent en partie sur une déduction plutôt qu'une mesure :
  - n° 46 : le fuseau du serveur OVH n'est pas mesurable sans écrire ;
  - n° 33 : le cache de retour arrière d'un vrai Chrome ou Safari peut rendre la saisie ;
  - n° 53 : le rendu imprimé n'a pas été vu en aperçu.
- **Ajustements de la vérification à retenir** :
  - n° 6 : la gravité est passée de 1 à 3, et la correction d'origine aurait donné un contraste de 1:1 ;
  - n° 3 : le fichier de retrait va dans data/ ;
  - n° 35 : le critère « sur les trois mouvements » est bien écrit, mais les deux nombres ne sont jamais rapprochés ;
  - plusieurs gravités ont été abaissées : top Dots, connexion, comparateur, vérification des barres, records par année, entre autres.

---

### Motifs systémiques

1. **Des classements à plusieurs critères qu'aucun libellé ne nomme.**
   - Où : A (n° 12, 14, 15, 31, 35), B (n° 1, 13, 14, 35), C (n° 1, 2).
   - Cause supposée : le site calcule plusieurs ordres (total, Dots, division, full power ou toutes épreuves), mais affiche « rang », « place », « records » ou « athlètes » sans dire lequel.
   - Correction : une règle unique, selon laquelle tout rang et tout effectif affiché porte son critère visible. Le simulateur montre déjà le bon modèle (« 100e au total… et 140e aux points Dots »).
2. **Des gestes qui échouent sans le dire, ou qui perdent le contexte.**
   - Où : A (n° 16, 17, 32), B (n° 16, 17), C (n° 2, 17, 21, 33), D (n° 10, 51), D.6 (n° 29, 30), a11y (n° 10).
   - Cause supposée : chaque script interactif a été écrit page par page. Le contrat de brancher() existe pour les formulaires de compte, mais ni le comparateur, ni le simulateur, ni le chat, ni les boutons du forum n'en profitent.
   - Correction : étendre ce contrat. Toute action renvoie une raison, l'écrit dans une zone role="status", marque aria-invalid et garde la saisie. Un seul paramètre `?suite=` pour toute l'authentification.
3. **Les couches posées au-dessus de la page n'ont pas été éprouvées au clavier sur téléphone.**
   - Où : a11y (n° 4, 5, 7, 8), B (D2, D3), D (n° 25), D.6 (n° 55).
   - Cause supposée : bannière, chat, carte Nouveautés, commande collée et boutons flottants ont été ajoutés un à un, chacun avec sa propre logique de position et d'Échap.
   - Correction : un mécanisme commun qui réserve la hauteur de toute couche fixe visible (scroll-padding-top ou bottom), écoute Échap sur document et rend la couche tôt dans le DOM. Le remesurer à 320 et 375 px, au vrai clavier, dans les deux thèmes.

---

### Bilan par domaine

| Domaine | Note | Constat le plus faible |
|---|---|---|
| Utilisabilité et heuristiques | 7/10 | n° 2, 45 athlètes introuvables avec un état vide qui nie leur fiche |
| Charge cognitive et attention | 7/10 | n° 1, un rang de 6 sur la fiche et de 180 au classement |
| Architecture de l'information et parcours | 5/10 | n° 17, retour perdu après connexion, dans une inscription en 8 étapes |
| Design visuel et hiérarchie | 7/10 | n° 42, l'aplat jaune du premier écran sert « Connexion » |
| Interaction et mouvement | 6/10 | n° 6, libellé effacé au survol (1,25:1) |
| Contenu et microcopie | 7/10 | n° 22, pseudo annoncé définitif à tort |
| Accessibilité | 6/10 | n° 4, la bannière cache 4 des 12 premiers arrêts du clavier (socle sans défaut, mais six critères A ou AA échoués) |
| Responsive et multi-appareils | 8/10 | n° 48, 142 caractères par ligne sur /comparer/ |
| Confiance, éthique et motifs trompeurs | 7/10 | n° 3, droit d'opposition renvoyé à un tiers |
| Perception de la performance | 8/10 | n° 29, « Chargement… » sans fin dans le chat |

---

### Prochaines étapes

**Toi**
- Trancher D1, D2 et D3.
- Valider le principe d'une liste de retrait et le nouveau texte du droit d'opposition (n° 3) avant toute publication.
- Si possible, faire l'essai sur un vrai iPhone avec VoiceOver et un clavier, déjà inscrit au reste à faire.

**Moi**
- Livrer « À corriger avant tout » en deux lots de cinq, puis le n° 11 : n° 1 à 5, puis n° 6 à 10. Un test en production par lot, et le troisième chiffre de la version monte à chaque livraison.
- Enchaîner sur « Ce sprint » par familles : rangs et classement (n° 12 à 15), messages et retours (n° 16, 17, 21, 29, 30), comptes et vie privée (n° 20, 22 à 27), système (n° 28).
- Lancer `/qa` pour vérifier les corrections, puis `/a11y` pour remesurer le focus clavier.

---

### Suivi des corrections

- **Lot 1, version 1.21.2** : n° 4, 5, 6, 7 et 8 corrigés et contre-vérifiés cinq fois par la mesure, au vrai clavier. Les contre-vérifications ont fait poser la règle « une couche à la fois » (bannière, carte, chat, menus de l'en-tête) et « un Échap ne ferme qu'une chose », faire suivre le focus d'une couche qui revient, garder la place d'une couche effacée, fermer la bannière quand le navigateur refuse le stockage, reprendre le chat sur téléphone (voile, en-tête utilisable), le bas de page sous la bannière, la carte des nouveautés sur un écran de 320 × 568 et après une rotation. Corrigés en chemin, antérieurs au lot : un chevauchement de l'en-tête de 768 à 863 px, le retour en haut sous la carte, trois contrastes du thème clair (survol de la bannière, lien de la carte, filet de « Se connecter »).
- **Ex aequo au total**, décision de l'auteur du 19 décembre 2026 : le plus ancien d'abord, le plus récent en dernier. Le nom ne départage plus qu'un même jour, et un membre ou un visiteur qui égale un total passe après. 241 athlètes classés sur 320 partagent un total, 133 changent de place.
- **Lot 2, version 1.21.3** : n° 1, 2, 9, 10, 11 et 13 corrigés, avec le n° 12, et contre-vérifiés cinq fois par la mesure, au vrai clavier et au vrai pointeur. La fiche donne trois rangs nommés ; la recherche du classement propose les 45 fiches hors classement, aussi par le nom de famille, et le compteur y mène ; trié aux Dots, le classement fait dominer les Dots et tait ses flèches, retirées aussi du top 10 de l'accueil (n° 12) ; les bulles du glossaire se ferment à Échap, restent sous le pointeur, ne se superposent plus, et Échap vise la plus proche ; les formulaires acceptent 24 h et rattrapent une horloge décalée par l'heure du serveur ; la carte des salles a un anneau de focus de 3 px peint en dernier, le nom recopié au-dessus, et ramène la salle dans la vue et à l'écran. Deux écarts à l'audit : le délai passe à 86 400 s et non à 72 000 s, qui font exactement 20 h quand l'exception du critère 2.2.1 vise plus de 20 h ; l'horodatage à la première saisie est écarté, il resserrait le délai minimal. Chiffres de l'audit corrigés : l'ancien halo des salles tenait 1,82:1 en sombre et 1,41:1 en clair.
- Relevés en chemin sur le lot 2, laissés pour plus tard : sur `/partenariats/` et `/compte/inscription/`, le message de refus peut rester sous l'écran après un Entrée dans un champ ; sur `/suggestions/` à 320 × 568, bannière affichée, l'en-tête et la bannière laissent trop peu de place pour le champ et un refus long, qui reste sous la bannière, et la bannière pourrait s'effacer tant qu'un refus est affiché ; couper le récapitulatif masque le bouton qui avait le focus ; les noms de salle mesurent 5 à 6 px sur téléphone, hors salle au focus ; deux fiches à vérifier, Julio Vendomele et Jean-Julio Vendomèle, peut-être le même athlète.
- Relevés en chemin, laissés pour plus tard, tous antérieurs au lot : après « Refuser », le focus tombe sur body ; sur ordinateur, le chat ouvert recouvre des commandes de la page (Échap depuis la page le ferme désormais sans déplacer le focus) ; l'icône des colonnes SQ, DC et SDT des résultats hors de l'île déborde de 4 px de sa cellule, sans rien rogner.
