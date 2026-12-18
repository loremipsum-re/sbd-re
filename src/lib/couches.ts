/**
 * Les couches posées en bas de l'écran, la bannière de consentement et la
 * carte « Nouveau sur sbd.re », recouvrent le contenu. Le navigateur, lui,
 * fait défiler un élément qui reçoit le focus tant qu'il sort de la fenêtre,
 * pas tant qu'il passe sous une couche : au clavier, le focus disparaissait
 * dessous (WCAG 2.4.11). Audit Sumi du 18 décembre 2026, n° 4 et 8 : sur
 * l'accueil à 375 px, la bannière cachait 4 des 12 premiers arrêts.
 *
 * Tant qu'une couche est visible, sa hauteur est réservée au défilement par
 * `scroll-padding-bottom` sur la racine : l'élément qui prend le focus remonte
 * au-dessus d'elle. Une couche masquée rend la place.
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
  document.documentElement.style.scrollPaddingBottom = reserve > 0 ? `${Math.ceil(reserve)}px` : '';
};

/** Réserve en bas de l'écran la hauteur de `couche` tant qu'elle est visible. */
export const reserverEnBas = (couche: HTMLElement) => {
  couches.add(couche);
  new ResizeObserver(ajuster).observe(couche);
  new MutationObserver(ajuster).observe(couche, { attributes: true, attributeFilter: ['hidden'] });
  addEventListener('resize', ajuster);
  ajuster();
};
