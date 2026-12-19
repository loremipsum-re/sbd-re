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
 * Une couche masquée rend la place. Une couche seulement effacée pour en
 * laisser passer une autre, qui porte `data-retour`, garde sa place en bas
 * du document : sans quoi la page, défilée jusqu'en bas, remontait de toute
 * sa hauteur à chaque menu ouvert, et ne redescendait pas.
 *
 * Quand une couche paraît ou grandit par-dessus l'élément qui a le focus
 * clavier, celui-ci remonte au-dessus d'elle : quitter le menu au Tab faisait
 * revenir la bannière sur le lien atteint.
 */

const couches = new Set<HTMLElement>();

/** Un peu d'air entre la couche et l'élément qui a le focus. */
const MARGE = 16;

/** Dernière réserve mesurée de chaque couche, oubliée quand l'écran change. */
const mesures = new Map<HTMLElement, number>();

/**
 * La place en fin de page grandit tout de suite, et se rend avec un temps de
 * retard : une couche qui en remplace une autre, la carte des nouveautés
 * après « Refuser », a le temps de prendre la sienne. Rendue d'un coup, en
 * bas de page, la lecture remontait de 245 px puis la carte couvrait le pied.
 */
let retrait: ReturnType<typeof setTimeout> | undefined;
const placer = (voulu: string, suivre: boolean) => {
  clearTimeout(retrait);
  const actuel = parseFloat(document.body.style.paddingBottom) || 0;
  if ((parseFloat(voulu) || 0) >= actuel) {
    // Un lecteur arrivé en bas y reste : la carte, plus haute que la
    // bannière qu'elle remplace, recouvrait sinon le pied de page.
    const page = document.documentElement;
    const enBas = scrollY > 0 && scrollY + innerHeight >= page.scrollHeight - 1;
    document.body.style.paddingBottom = voulu;
    // Seulement pour une couche affichée, jamais pour une place gardée.
    if (enBas && suivre) scrollTo({ top: page.scrollHeight, behavior: 'instant' });
  } else retrait = setTimeout(() => (document.body.style.paddingBottom = voulu), 300);
};

const ajuster = () => {
  let reserve = 0;
  let garde = 0;
  for (const couche of couches) {
    if (!couche.isConnected) continue;
    if (couche.hidden) {
      if (couche.hasAttribute('data-retour')) garde = Math.max(garde, mesures.get(couche) ?? 0);
      continue;
    }
    const haut = couche.getBoundingClientRect().top;
    if (haut > 0 && haut < innerHeight) {
      mesures.set(couche, innerHeight - haut + MARGE);
      reserve = Math.max(reserve, innerHeight - haut + MARGE);
    }
  }
  const px = (n: number) => (n > 0 ? `${Math.ceil(n)}px` : '');
  document.documentElement.style.scrollPaddingBottom = px(reserve);
  placer(px(Math.max(reserve, garde)), reserve >= garde);

  const actif = document.activeElement;
  if (reserve === 0 || !(actif instanceof HTMLElement) || actif === document.body) return;
  if (!actif.matches(':focus-visible') || [...couches].some((couche) => couche.contains(actif))) return;
  const boite = actif.getBoundingClientRect();
  // `nearest` tient compte du scroll-padding posé juste au-dessus.
  if (boite.top < innerHeight && boite.bottom > innerHeight - reserve) actif.scrollIntoView({ block: 'nearest' });
};

let ecoute = false;

/** Réserve en bas de l'écran la hauteur de `couche` tant qu'elle est visible. */
export const reserverEnBas = (couche: HTMLElement) => {
  couches.add(couche);
  new ResizeObserver(ajuster).observe(couche);
  new MutationObserver(ajuster).observe(couche, { attributes: true, attributeFilter: ['hidden'] });
  if (!ecoute) {
    ecoute = true;
    addEventListener('resize', () => {
      mesures.clear();
      ajuster();
    });
  }
  ajuster();
};

/**
 * Vrai si un Échap arrivé au document est libre : aucune autre commande ne
 * l'a pris. Le chat et la carte des nouveautés se ferment alors d'où que
 * vienne la touche, mais un seul Échap ne referme jamais deux choses à la
 * fois. Il appartient d'abord à un champ (il vide la saisie), à un menu de
 * l'en-tête, au panneau des filtres (qui appelle preventDefault), aux
 * bulles du lexique et du glossaire, et à une fenêtre de dialogue ouverte
 * (« Proposer »).
 */
export const echapLibre = (evenement: KeyboardEvent) => {
  if (evenement.key !== 'Escape' || evenement.defaultPrevented) return false;
  const cible = evenement.target;
  if (cible instanceof Element && cible.closest('input, textarea, select, [contenteditable]')) return false;
  if (document.querySelector('header details[open], dialog[open]')) return false;
  // Celle du lexique se masque par `display`, celle du glossaire par
  // `visibility`. Fermée par Échap ou dans un bloc replié, elle compte pour
  // close, même pendant son fondu.
  for (const bulle of document.querySelectorAll<HTMLElement>('.lexique-bulle, .glossaire .bulle')) {
    if (bulle.closest('[data-ferme], [data-cede], details:not([open])')) continue;
    const style = getComputedStyle(bulle);
    if (style.display !== 'none' && style.visibility !== 'hidden') return false;
  }
  return true;
};
