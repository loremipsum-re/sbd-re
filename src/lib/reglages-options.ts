/**
 * Les réglages de lecture et leurs valeurs. La PREMIÈRE valeur est le défaut.
 * Lu à la génération par ChoixReglage.astro, et par le script en tête de
 * BaseLayout.astro, qui n'accepte du stockage que ces valeurs-là.
 */
export const REGLAGES = {
  niveau: {
    legende: 'Niveau des explications',
    options: [
      { valeur: 'amateur', libelle: 'Amateur' },
      { valeur: 'pro', libelle: 'Pro' },
    ],
  },
  texte: {
    legende: 'Taille du texte',
    options: [
      { valeur: '100', libelle: '100\u00a0%' },
      { valeur: '115', libelle: '115\u00a0%' },
      { valeur: '130', libelle: '130\u00a0%' },
    ],
  },
  espace: {
    legende: 'Espacement du texte',
    options: [
      { valeur: 'normal', libelle: 'Normal' },
      { valeur: 'large', libelle: 'Plus espacé' },
    ],
  },
} as const;

export type IdReglage = keyof typeof REGLAGES;

/** `{ niveau: ['amateur', 'pro'], … }`, pour le script en tête de page. */
export const VALEURS_REGLAGES = Object.fromEntries(
  Object.entries(REGLAGES).map(([cle, r]) => [cle, r.options.map((o) => o.valeur)]),
);
