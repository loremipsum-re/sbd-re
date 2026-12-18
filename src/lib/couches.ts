/**
 * Les couches posées en bas de l'écran, la bannière de consentement et la
 * carte « Nouveau sur sbd.re », recouvrent le contenu. Le navigateur, lui,
 * fait défiler un élément qui reçoit le focus tant qu'il sort de la fenêtre,
 * pas tant qu'il passe sous une couche : au clavier, le focus disparaissait
 * dessous (WCAG 2.4.11). Audit Sumi du 18 décembre 2026, n° 4 et 8 : sur
 * l'accueil à 375 px, la bannière cachait 4 des 12 premiers arrêts.
 *
 * Tant qu'une couche est visible, sa hauteur est réservée deux fois :
 *   - au défilement, par `scroll-padding-bottom` sur la racine : l'élément
 *     qui prend le focus remonte au-dessus d'elle ;
 *   - en fin de document, par le rembourrage du bas de `body` : le pied de
 *     page peut lui aussi remonter au-dessus, la page ayant de quoi défiler.
 * La variable `--reserve-bas` de la racine porte la même valeur : la fenêtre
 * du chat, fixe elle aussi, s'en sert pour se poser au-dessus de la bannière.
 * Une couche masquée rend la place.
 */

const couches = new Set<HTMLElement>();

/** Un peu d'air entre la couche et l'élément qui a le focus. */
const MARGE = 16;

const ajuster = () => {
  let reserve = 0;
  for (const couche of couches) {
    if (couche.hidden || !couche.isConnected) continue;
    const haut = couche.getBoundingClientRect().top;
    if (haut > 0 && haut < innerHeight) reserve = Math.max(reserve, innerHeight - haut + MARGE);
  }
  const valeur = reserve > 0 ? `${Math.ceil(reserve)}px` : '';
  document.documentElement.style.scrollPaddingBottom = valeur;
  document.documentElement.style.setProperty('--reserve-bas', valeur || '0px');
  document.body.style.paddingBottom = valeur;
};

/** Réserve en bas de l'écran la hauteur de `couche` tant qu'elle est visible. */
export const reserverEnBas = (couche: HTMLElement) => {
  couches.add(couche);
  new ResizeObserver(ajuster).observe(couche);
  new MutationObserver(ajuster).observe(couche, { attributes: true, attributeFilter: ['hidden'] });
  addEventListener('resize', ajuster);
  ajuster();
};

/**
 * Vrai si un Échap arrivé au document est libre : aucune autre commande ne
 * l'a pris. Le chat et la carte des nouveautés se ferment alors d'où que
 * vienne la touche, mais un seul Échap ne referme jamais deux choses à la
 * fois. Il appartient d'abord à un champ (il vide la saisie), à un menu de
 * l'en-tête, au panneau des filtres (qui appelle preventDefault) et aux
 * bulles du lexique.
 */
export const echapLibre = (evenement: KeyboardEvent) => {
  if (evenement.key !== 'Escape' || evenement.defaultPrevented) return false;
  const cible = evenement.target;
  if (cible instanceof Element && cible.closest('input, textarea, select, [contenteditable]')) return false;
  if (document.querySelector('header details[open]')) return false;
  for (const bulle of document.querySelectorAll<HTMLElement>('.lexique-bulle')) {
    if (getComputedStyle(bulle).display !== 'none') return false;
  }
  return true;
};
