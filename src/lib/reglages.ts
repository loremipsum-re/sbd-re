/**
 * Les trois réglages de lecture du visiteur : le niveau des explications
 * (Amateur ou Pro), la taille du texte et son espacement.
 *
 * Demande de l'auteur du 24 décembre 2026. Le mode Amateur est le défaut et
 * montre tout. Le mode Pro retire les définitions et abrège les explications,
 * marquées `data-explication` dans les pages ; les graphes, les chiffres et
 * leurs légendes restent.
 *
 * L'ÉTAT VIT EN ATTRIBUTS SUR <html>, posés avant le premier dessin par le
 * script en tête de BaseLayout.astro, comme le thème. Ce module ne gère que
 * les changements. Les effets sont dans tokens.css.
 */

type Reglage = 'niveau' | 'texte' | 'espace';

const racine = document.documentElement;

/**
 * En Pro, un mot du lexique redevient du texte : sans rôle, hors du parcours
 * du clavier, sans définition annoncée. Le CSS ne sait pas le faire.
 */
function accorderLexique() {
  const pro = racine.dataset.niveau === 'pro';
  for (const mot of document.querySelectorAll<HTMLElement>('.lexique-mot')) {
    const bulle = mot.parentElement?.querySelector('.lexique-bulle');
    if (pro) {
      mot.removeAttribute('role');
      mot.removeAttribute('tabindex');
      mot.removeAttribute('aria-describedby');
    } else {
      mot.setAttribute('role', 'button');
      mot.tabIndex = 0;
      if (bulle) mot.setAttribute('aria-describedby', bulle.id);
    }
  }
}

/** Dit quel choix est actif, sur chaque exemplaire des boutons. */
function accorderBoutons() {
  for (const bouton of document.querySelectorAll<HTMLButtonElement>('[data-reglage]')) {
    const actif = racine.dataset[bouton.dataset.reglage as Reglage] === bouton.dataset.valeur;
    bouton.setAttribute('aria-pressed', String(actif));
  }
}

export function brancherReglages() {
  if (racine.dataset.niveau === 'pro') accorderLexique();
  accorderBoutons();

  for (const bouton of document.querySelectorAll<HTMLButtonElement>('[data-reglage]')) {
    bouton.addEventListener('click', () => {
      const cle = bouton.dataset.reglage as Reglage;
      const valeur = bouton.dataset.valeur ?? '';
      racine.dataset[cle] = valeur;
      try {
        localStorage.setItem(`sbd-${cle}`, valeur);
      } catch {
        // Stockage refusé : le réglage vaut pour la page en cours.
      }
      if (cle === 'niveau') accorderLexique();
      accorderBoutons();
      // Les textes ont changé de taille : ce qui se mesure (boutons
      // flottants, couches du bas, carte des salles) se remesure.
      dispatchEvent(new Event('resize'));
    });
  }
}
