/**
 * Le comportement des termes soulignés du lexique, côté navigateur.
 *
 * UN SEUL SCRIPT POUR TOUT LE SITE, injecté par astro.config.mjs sur chaque
 * page, une fois, quel que soit le nombre de termes : 3,7 ko, 1,3 ko
 * compressé, mis en cache d'une page à l'autre. Il n'agit que sur une page
 * qui porte un terme souligné ou le glossaire « Comprendre les termes ». Il
 * n'est posé ni par Terme.astro ni par la page d'article : Astro rend le
 * script d'un composant là où le composant apparaît pour la première fois,
 * et il aurait atterri au milieu d'une phrase.
 *
 * LE CSS FAIT L'ESSENTIEL, voir tokens.css. Il ouvre la bulle au survol d'une
 * souris et au focus du clavier, sans une ligne de script. Ce script ajoute les
 * quatre choses que le CSS ne sait pas faire :
 *
 *   1. GARDER LA BULLE LISIBLE. Elle part sous le mot, calée à sa gauche. Un
 *      mot en fin de ligne la ferait sortir de l'écran à droite, et un mot en
 *      bas d'écran la pousserait sous le pli, ou sur les boutons flottants
 *      qu'elle masquerait. Le script la décale vers la gauche, et la passe
 *      au-dessus du mot quand elle y tient tout entière.
 *   2. L'OUVRIR AU TOUCHER. Un téléphone n'a pas de survol, et un mot touché
 *      n'y prend pas le focus. Toucher le mot ouvre donc la bulle, le toucher
 *      encore ou toucher ailleurs la ferme. Un clic de souris l'épingle de la
 *      même façon.
 *   3. ENTRÉE ET ESPACE, qui épinglent et ferment comme le clic. Le mot est un
 *      `<span role="button">`, voir Terme.astro : le navigateur ne lui donne
 *      pas ces deux touches d'office, comme il le ferait pour un bouton.
 *   4. LA FERMER PAR ÉCHAP, sans déplacer le pointeur ni le focus, comme le
 *      demande le critère 1.4.13 des WCAG 2.2 pour tout contenu qui apparaît
 *      au survol ou au focus. Elle reste close tant que le pointeur ou le
 *      focus reste sur le mot, et revient avec un nouveau survol ou un
 *      nouveau focus, arrivé de l'extérieur du terme.
 *
 * LE GLOSSAIRE « COMPRENDRE LES TERMES » REPREND LE POINT 4 et en ajoute un
 * cinquième (audit Sumi du 18 décembre 2026, n° 9). Ses pastilles sont de
 * vrais boutons, voir Infobulle.astro : le navigateur leur donne le clavier
 * et le toucher, et le CSS pose leur bulle sous la bande entière.
 *
 *   5. LA GARDE. Pour atteindre la bulle, le pointeur quitte la pastille et
 *      traverse la bande : le seul `:hover` la refermait en route, sous le
 *      pointeur qui venait la lire. La dernière pastille survolée garde sa
 *      bulle tant que le pointeur reste dans le glossaire, bulle comprise.
 *      Une autre pastille croisée en route ouvre la sienne, selon la règle
 *      de l'audit. Un clic ailleurs ou un focus parti ailleurs la lâchent.
 *
 *   6. UNE BULLE DU GLOSSAIRE À LA FOIS, ET LE DERNIER GESTE L'EMPORTE
 *      (contre-vérifications du 19 décembre 2026). Le focus qui arrive sur
 *      une autre pastille, ou sur un élément que la bulle survolée couvre
 *      (« Calcul en images », juste dessous sur /classement/), ferme cette
 *      bulle ; ailleurs, il ne fait que lever la garde, et un Échap qui
 *      ferme le chat ne ferme pas la bulle avec lui. Le pointeur qui arrive
 *      sur une pastille fait céder celle qui a le focus (`data-cede`), qui
 *      revient quand le pointeur quitte le glossaire. Un clic simple sur la
 *      bulle la ferme une demi-seconde plus tard, sauf s'il sélectionne du
 *      texte ou devient un double-clic : elle couvre l'élément suivant, que
 *      le pointeur ne pouvait plus atteindre sans faire le tour.
 *
 * Cinq états, en attributs sur le terme, lus par tokens.css pour le
 * lexique et par Infobulle.astro pour le glossaire :
 *   data-ouvert  épinglée par un toucher, un clic, Entrée ou Espace (lexique),
 *   data-survol  gardée tant que le pointeur reste dans le glossaire,
 *   data-cede    cachée, focus gardé, tant qu'un autre survol a la main,
 *   data-ferme   refermée, et le reste tant que le pointeur ou le focus est là,
 *   data-mesure  affichée sans être vue, le temps d'en lire la taille (lexique).
 */

// Un module, et non un script global : ses noms restent les siens.
export {};

/** La gouttière du site, `--space-4` : la bulle ne s'en approche pas plus. */
const MARGE = 16;

/**
 * Les deux sortes de terme à bulle : le mot souligné du lexique, et la
 * pastille du glossaire (Infobulle.astro). Le bloc `.glossaire` en tête écarte
 * les `.terme` de l'infographie des Dots, qui n'ont pas de bulle.
 */
const TERMES = '.lexique, .glossaire .terme';

const estLexique = (terme: HTMLElement) => terme.classList.contains('lexique');

const termeDe = (cible: EventTarget | null) =>
  cible instanceof Element ? cible.closest<HTMLElement>(TERMES) : null;

const bulleDe = (terme: HTMLElement) =>
  terme.querySelector<HTMLElement>(':scope > .lexique-bulle, :scope > .bulle');

/** Vrai si `cible` est hors de `bloc` : le pointeur ou le focus le quitte. */
const hors = (bloc: HTMLElement, cible: EventTarget | null) =>
  !(cible instanceof Node && bloc.contains(cible));

/**
 * Vrai si la bulle se voit. Celle du lexique se masque par `display`, celle
 * du glossaire par `visibility`, qui vaut encore `visible` pendant son fondu :
 * une bulle fermée par Échap compte pour close dès l'appui. Un `<details>`
 * replié cache la sienne sans que son style le dise.
 */
const visible = (terme: HTMLElement) => {
  const bulle = bulleDe(terme);
  if (!bulle || terme.matches('[data-ferme], [data-cede]') || bulle.closest('details:not([open])')) return false;
  const style = getComputedStyle(bulle);
  return style.display !== 'none' && style.visibility !== 'hidden';
};

/**
 * Vrai si un élément fixe occupe ce point de l'écran : un bouton flottant en
 * bas, l'en-tête collante en haut. La bulle se mesure masquée, donc
 * transparente au pointeur : c'est bien ce qu'il y a dessous qui répond.
 */
function couvert(x: number, y: number): boolean {
  for (let el = document.elementFromPoint(x, y); el; el = el.parentElement) {
    const position = getComputedStyle(el).position;
    if (position === 'fixed' || position === 'sticky') return true;
  }
  return false;
}

/**
 * Pose la bulle dans la fenêtre. Le CSS la place sous le mot, calée à sa
 * gauche : le script la décale du strict nécessaire. Tout se passe avant que
 * le navigateur ne dessine : rien ne saute à l'œil.
 *
 * LA BULLE NE DÉBORDE JAMAIS DE L'ÉCRAN, PAS MÊME LE TEMPS D'UNE MESURE. Sous
 * un mot en fin de ligne, à sa place naturelle ou à celle d'une mesure
 * précédente, elle dépasserait à droite. Sur un téléphone, ce débordement d'un
 * instant élargit la page, et près du bas de celle-ci le navigateur la fait
 * remonter. Mesuré le 28 octobre 2026 : 42 px de saut à 375 px, 70 px à
 * 768 px, et le doigt touchait alors la phrase au lieu du mot, si bien que la
 * bulle restait close. D'où deux lectures : la place du terme, bulle retirée,
 * puis la taille de la bulle, posée au bord gauche de l'écran. Sa place se
 * déduit ensuite de celle du terme, dont elle part.
 */
function placer(terme: HTMLElement) {
  // La bulle du glossaire se pose sous la bande entière, par le CSS seul.
  if (!estLexique(terme)) return;
  const bulle = bulleDe(terme);
  if (!bulle) return;

  // Retirée avant toute lecture : chacune fait calculer la page.
  bulle.style.display = 'none';
  const racine = document.documentElement;
  const { clientWidth: largeur, clientHeight: hauteur } = racine;
  const mot = terme.getBoundingClientRect();
  bulle.style.removeProperty('display');

  terme.setAttribute('data-mesure', '');
  bulle.removeAttribute('data-dessus');
  bulle.style.left = `${MARGE - mot.left}px`;
  const cadre = bulle.getBoundingClientRect();

  // Sans décalage, la bulle part du bord gauche du terme : `left: 0`.
  let decalage = 0;
  if (mot.left + cadre.width > largeur - MARGE) decalage = largeur - MARGE - mot.left - cadre.width;
  if (mot.left + decalage < MARGE) decalage = MARGE - mot.left;
  if (decalage !== 0) bulle.style.left = `${Math.round(decalage)}px`;
  else bulle.style.removeProperty('left');

  /*
   * Au-dessus du mot si, dessous, la bulle sort de l'écran ou croise un
   * élément fixe, et seulement si elle tient tout entière au-dessus, sous
   * l'en-tête collante. La hauteur de celle-ci est celle que tokens.css
   * réserve aux ancres, `scroll-padding-top` : la lire là évite de dépendre
   * du gabarit du menu. Un bouton flottant peut mordre sur n'importe quel
   * coin : les quatre sont sondés, et le milieu du bas. Quand les deux places
   * le croisent, la bulle passe devant lui, voir tokens.css.
   */
  const gauche = mot.left + decalage + 4;
  const droite = mot.left + decalage + cadre.width - 4;
  const haut = cadre.top + 4;
  const bas = cadre.bottom - 4;
  const masquee =
    cadre.bottom > hauteur ||
    couvert(gauche, haut) ||
    couvert(droite, haut) ||
    couvert(gauche, bas) ||
    couvert(droite, bas) ||
    couvert((gauche + droite) / 2, bas);
  const plafond = Number.parseFloat(getComputedStyle(racine).scrollPaddingTop) || 0;
  if (masquee && mot.top - cadre.height >= plafond) {
    bulle.setAttribute('data-dessus', '');
  }

  terme.removeAttribute('data-mesure');
}

function fermer(terme: HTMLElement) {
  terme.removeAttribute('data-ouvert');
  terme.removeAttribute('data-survol');
  terme.setAttribute('data-ferme', '');
  // Une pastille qui cédait sa place à celle-ci la reprend.
  if (terme.matches('.glossaire .terme')) {
    for (const autre of document.querySelectorAll<HTMLElement>('.glossaire .terme[data-cede]')) {
      autre.removeAttribute('data-cede');
    }
  }
}

function ouvrir(terme: HTMLElement) {
  for (const autre of document.querySelectorAll<HTMLElement>('.lexique[data-ouvert]')) {
    if (autre !== terme) autre.removeAttribute('data-ouvert');
  }
  terme.removeAttribute('data-ferme');
  terme.setAttribute('data-ouvert', '');
  placer(terme);
}

/** Le clic, Entrée ou Espace sur le mot : épingle la bulle, ou la ferme. */
function basculer(terme: HTMLElement) {
  if (terme.hasAttribute('data-ouvert')) fermer(terme);
  else ouvrir(terme);
}

if (document.querySelector(TERMES)) {
  /*
   * Le pointeur arrive sur le mot : la bulle se place avant de s'afficher.
   * Arriver de l'extérieur du terme est un nouveau survol, qui lève aussi la
   * fermeture par Échap. Sans cela, une bulle épinglée d'un clic puis fermée
   * par Échap, le pointeur déjà parti, restait close au retour suivant :
   * aucune sortie du pointeur n'était venue lever l'état. Mesuré, le premier
   * retour ne montrait rien et seul le deuxième rouvrait la bulle.
   */
  document.addEventListener('pointerover', (e) => {
    const terme = termeDe(e.target);
    if (!terme || !hors(terme, e.relatedTarget)) return;
    terme.removeAttribute('data-ferme');
    terme.removeAttribute('data-cede');
    if (estLexique(terme)) {
      if (!terme.hasAttribute('data-ouvert')) placer(terme);
      return;
    }
    // Une pastille du glossaire, sous une souris ou un stylet : sa bulle
    // devient la bulle gardée. Le doigt n'a pas de trajet à protéger.
    if (e.pointerType === 'touch') return;
    for (const autre of document.querySelectorAll<HTMLElement>('.glossaire .terme')) {
      if (autre === terme) continue;
      autre.removeAttribute('data-survol');
      // Celle qui a le focus cède la place, sans se fermer (point 6).
      if (autre.contains(document.activeElement)) autre.setAttribute('data-cede', '');
    }
    terme.setAttribute('data-survol', '');
  });

  /*
   * LA FERMETURE PAR ÉCHAP TIENT TANT QUE L'UN DES DEUX RESTE, le pointeur ou
   * le focus. Le départ de l'un ne la lève que si l'autre est parti aussi.
   * Mesuré le 28 octobre 2026 à 1 280 px : un mot cliqué, puis Échap, puis le
   * pointeur qui s'en va, et la bulle revenait aussitôt pour rester ouverte,
   * le clavier ayant rendu le focus visible. Et Échap pendant le survol, puis
   * Tab, la rouvrait sous le pointeur resté sur le mot.
   */
  document.addEventListener('pointerout', (e) => {
    const terme = termeDe(e.target);
    if (terme && hors(terme, e.relatedTarget) && !terme.contains(document.activeElement)) {
      terme.removeAttribute('data-ferme');
    }
    // Le pointeur quitte le glossaire, bulle comprise : la garde se lève.
    const glossaire = e.target instanceof Element ? e.target.closest<HTMLElement>('.glossaire') : null;
    if (glossaire && hors(glossaire, e.relatedTarget)) {
      for (const garde of glossaire.querySelectorAll<HTMLElement>('.terme[data-survol]')) {
        garde.removeAttribute('data-survol');
      }
      // Et la pastille qui a le focus retrouve sa bulle.
      for (const cede of glossaire.querySelectorAll<HTMLElement>('.terme[data-cede]')) {
        cede.removeAttribute('data-cede');
      }
    }
  });

  // Un focus arrivé de l'extérieur est un nouveau focus : comme un nouveau
  // survol, il lève la fermeture par Échap.
  document.addEventListener('focusin', (e) => {
    // Le focus qui part ailleurs lâche la bulle gardée du glossaire. Celle
    // que le pointeur survole encore se ferme si elle couvre l'élément qui
    // reçoit le focus, comme « Calcul en images », posé juste dessous sur
    // /classement/ (WCAG 2.4.11), ou si c'est une autre pastille (point 6).
    const cible = e.target instanceof Element ? e.target : null;
    // Le focus sorti des pastilles, aucune n'a plus de raison de céder.
    const versPastille = cible?.closest('.glossaire .terme') != null;
    for (const autre of document.querySelectorAll<HTMLElement>('.glossaire .terme')) {
      if (!hors(autre, e.target)) {
        autre.removeAttribute('data-cede');
        continue;
      }
      if (!versPastille) autre.removeAttribute('data-cede');
      autre.removeAttribute('data-survol');
      if (!autre.matches(':hover') || !cible) continue;
      const bulle = bulleDe(autre)?.getBoundingClientRect();
      const zone = cible.getBoundingClientRect();
      const couvre =
        bulle !== undefined &&
        bulle.left < zone.right &&
        bulle.right > zone.left &&
        bulle.top < zone.bottom &&
        bulle.bottom > zone.top;
      if (couvre || cible.closest('.glossaire .terme')) fermer(autre);
    }
    const terme = termeDe(e.target);
    if (!terme) return;
    if (hors(terme, e.relatedTarget)) terme.removeAttribute('data-ferme');
    placer(terme);
  });

  document.addEventListener('focusout', (e) => {
    const terme = termeDe(e.target);
    if (terme && hors(terme, e.relatedTarget)) {
      terme.removeAttribute('data-ouvert');
      if (!terme.matches(':hover')) terme.removeAttribute('data-ferme');
    }
  });

  /*
   * Le clic vaut pour la souris et le doigt. Il s'écoute sur chaque mot, et
   * non sur le document : Safari sur iPhone ne déclenche le clic d'un élément
   * de texte que si cet élément l'écoute lui-même.
   */
  for (const mot of document.querySelectorAll<HTMLElement>('.lexique-mot')) {
    mot.addEventListener('click', () => {
      const terme = termeDe(mot);
      if (terme) basculer(terme);
    });
  }

  // La pastille du glossaire est un vrai bouton : son clic, qu'Entrée et
  // Espace produisent aussi, rouvre la bulle fermée par Échap. Un clic sur
  // la bulle elle-même la ferme, sauf s'il vient de sélectionner du texte :
  // le clic suivant atteint ce qu'elle couvrait (point 6).
  //
  // La fermeture attend une demi-seconde, le délai d'un double-clic sous
  // Windows : fermée au premier clic, la bulle laissait le second tomber sur
  // « Calcul en images » et l'ouvrir. Un second clic l'annule.
  let fermeture: ReturnType<typeof setTimeout> | undefined;
  document.addEventListener('click', (e) => {
    const terme = termeDe(e.target);
    if (!terme || estLexique(terme)) return;
    const surBulle = e.target instanceof Element && e.target.closest('.bulle') !== null;
    clearTimeout(fermeture);
    if (!surBulle) {
      // Un clic, Entrée ou Espace sur la pastille est le dernier geste : sa
      // bulle reparaît, et celle que le pointeur survole lui cède la place.
      terme.removeAttribute('data-ferme');
      terme.removeAttribute('data-cede');
      for (const autre of document.querySelectorAll<HTMLElement>('.glossaire .terme')) {
        if (autre === terme) continue;
        autre.removeAttribute('data-survol');
        if (autre.matches(':hover')) autre.setAttribute('data-cede', '');
      }
      return;
    }
    if (e.detail > 1) return;
    fermeture = setTimeout(() => {
      if (getSelection()?.isCollapsed !== false) fermer(terme);
    }, 500);
  });

  // Toucher ou cliquer ailleurs referme la bulle épinglée, ou gardée : un
  // clic sur « Comprendre les termes » replie le glossaire et la lâche.
  document.addEventListener('pointerdown', (e) => {
    const ouvertes = '.lexique[data-ouvert], .glossaire .terme[data-survol]';
    for (const terme of document.querySelectorAll<HTMLElement>(ouvertes)) {
      if (!hors(terme, e.target)) continue;
      terme.removeAttribute('data-ouvert');
      terme.removeAttribute('data-survol');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      // Déjà prise par la fenêtre du chat ou le panneau des filtres, qui
      // l'écoutent plus près du focus : un Échap ne ferme qu'une chose.
      if (e.defaultPrevented) return;
      // La touche est prise : le chat ou la carte des nouveautés ne se
      // ferment pas du même appui (lib/couches.ts, echapLibre).
      //
      // UNE SORTE À LA FOIS, LA PLUS PROCHE D'ABORD. Un seul appui fermait
      // une bulle du lexique et une du glossaire, posées à deux endroits.
      // Viennent d'abord celles qui ont le focus ou le pointeur, puis celles
      // qui sont à l'écran : fermer d'abord une bulle hors de l'écran laissait
      // la touche sans effet visible. Entre deux sortes, le lexique passe
      // avant le glossaire.
      const ouvertes = [...document.querySelectorAll<HTMLElement>(TERMES)].filter(visible);
      // Sous l'en-tête collante, une bulle est cachée : le plafond est la
      // hauteur qu'il réserve, commande des records comprise.
      const plafond = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const aLEcran = ouvertes.filter((t) => {
        const r = bulleDe(t)!.getBoundingClientRect();
        return r.bottom > plafond && r.top < innerHeight;
      });
      // Une bulle épinglée garde le focus même défilée hors de l'écran : les
      // bulles proches se cherchent donc parmi celles qu'on voit.
      const proches = aLEcran.filter((t) => t.contains(document.activeElement) || t.matches(':hover'));
      const groupe = proches.length > 0 ? proches : aLEcran.length > 0 ? aLEcran : ouvertes;
      const lexique = groupe.filter(estLexique);
      const aFermer = lexique.length > 0 ? lexique : groupe;
      for (const terme of aFermer) fermer(terme);
      if (aFermer.length > 0) e.preventDefault();
      return;
    }
    // Entrée et Espace sur le mot, comme sur un bouton. Espace ferait sinon
    // défiler la page, et une touche tenue enfoncée ne bascule qu'une fois.
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const mot = e.target instanceof Element ? e.target.closest('.lexique-mot') : null;
    const terme = termeDe(mot);
    if (!terme) return;
    e.preventDefault();
    if (!e.repeat) basculer(terme);
  });

  // Un téléphone qu'on tourne change la largeur : la bulle ouverte se replace.
  addEventListener(
    'resize',
    () => {
      for (const terme of document.querySelectorAll<HTMLElement>('.lexique')) {
        if (visible(terme)) placer(terme);
      }
    },
    { passive: true },
  );
}
