/**
 * RÉCAPITULATIF DES NOUVEAUX SCORES entre deux états du dépôt.
 *
 *   node scripts/recap-scores.mjs --depuis <commit> [--jusqua <commit>] [--json <fichier>]
 *
 * Sans --jusqua, l'état d'arrivée est celui des fichiers sur le disque : c'est
 * ce que fait le robot quotidien, qui rédige le message de son commit AVANT de
 * commiter. Avec --jusqua, les deux états sont lus dans l'historique git : c'est
 * ce que fait le récapitulatif de la semaine.
 *
 * Le script écrit sur la sortie standard le message de commit, et dans le
 * fichier --json un objet { nouveaux, titre, corps } pour l'issue de la semaine.
 *
 * POURQUOI IL REPREND LES FONCTIONS DU SITE. Un record se calcule avec des
 * règles précises : le total en full power seulement, le développé couché de
 * toutes les compétitions, une catégorie de poids obligatoire. Les recopier ici
 * finirait par donner deux définitions du record, et un récapitulatif qui
 * annonce un record que le site n'affiche pas. Le script charge donc
 * src/lib/records.ts lui-même, par runnerImport de Vite, déjà installé avec
 * Astro : aucune dépendance de plus.
 *
 * IL NE PRODUIT AUCUNE DATE DU JOUR dans le message de commit, pour la même
 * raison que scripts/update-data.mjs : deux passages sur les mêmes données
 * doivent écrire le même texte.
 */

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const SITE = 'https://sbd.re';
const FICHIER_ILE = 'src/data/results.json';
const FICHIER_EXTERIEUR = 'src/data/results-exterieur.json';
const FICHIER_CANDIDATS = 'data/meets-candidates.json';

// ---------------------------------------------------------------------------
// Arguments
// ---------------------------------------------------------------------------

function argument(nom) {
  const i = process.argv.indexOf(nom);
  return i === -1 ? null : process.argv[i + 1] ?? null;
}

const depuis = argument('--depuis');
const jusqua = argument('--jusqua');
const sortieJson = argument('--json');

if (!depuis) {
  console.error('Usage : node scripts/recap-scores.mjs --depuis <commit> [--jusqua <commit>] [--json <fichier>]');
  process.exit(2);
}

// ---------------------------------------------------------------------------
// Lecture des deux états
// ---------------------------------------------------------------------------

function git(...args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

/** Contenu JSON d'un fichier à un commit donné, ou sur le disque si commit vaut null. */
function lireJson(fichier, commit) {
  if (commit === null) return JSON.parse(readFileSync(path.join(ROOT, fichier), 'utf8'));
  try {
    return JSON.parse(git('show', commit + ':' + fichier));
  } catch {
    // Le fichier n'existait pas encore à ce commit : results-exterieur.json est
    // plus jeune que results.json. Un état vide est la bonne lecture.
    return null;
  }
}

const avant = {
  ile: lireJson(FICHIER_ILE, depuis) ?? [],
  exterieur: lireJson(FICHIER_EXTERIEUR, depuis) ?? [],
};
const apres = {
  ile: lireJson(FICHIER_ILE, jusqua) ?? [],
  exterieur: lireJson(FICHIER_EXTERIEUR, jusqua) ?? [],
};
const candidats = lireJson(FICHIER_CANDIDATS, jusqua)?.meets ?? [];

// ---------------------------------------------------------------------------
// Fonctions du site
// ---------------------------------------------------------------------------

async function charger(fichier) {
  const { module } = await runnerImport(path.join(ROOT, fichier), {
    root: ROOT,
    configFile: false,
    logLevel: 'error',
  });
  return module;
}

const { recordsPour } = await charger('src/lib/records.ts');
const { athleteSlug, meetPath } = await charger('src/lib/slug.ts');
const { dateLongue } = await charger('src/lib/format.ts');
const { LIFTS, equipmentLabel, sexLabel } = await charger('src/lib/categories.ts');

// ---------------------------------------------------------------------------
// Différences ligne à ligne
// ---------------------------------------------------------------------------

/**
 * Lignes présentes dans « b » et absentes de « a ».
 *
 * La comparaison porte sur la ligne ENTIÈRE, en comptant les doublons : un
 * athlète peut figurer deux fois dans une même compétition, en Open et en
 * Junior, avec les mêmes barres.
 */
function ajouts(a, b) {
  const compte = new Map();
  for (const r of a) {
    const cle = JSON.stringify(r);
    compte.set(cle, (compte.get(cle) ?? 0) + 1);
  }
  const resultat = [];
  for (const r of b) {
    const cle = JSON.stringify(r);
    const n = compte.get(cle) ?? 0;
    if (n > 0) compte.set(cle, n - 1);
    else resultat.push(r);
  }
  return resultat;
}

/** Identité d'une performance, indépendante des corrections de la source. */
const identite = (r) => [r.name, r.date, r.meetName, r.event, r.division].join('|');

/**
 * Sépare les lignes ajoutées en nouveautés et en corrections. Une ligne
 * ajoutée dont l'identité figure aussi parmi les retirées est une correction
 * d'OpenPowerlifting (poids de corps, barre, catégorie), pas un nouveau score.
 */
function comparer(a, b) {
  const ajoutees = ajouts(a, b);
  const retirees = ajouts(b, a);
  const identitesRetirees = new Set(retirees.map(identite));
  const identitesAjoutees = new Set(ajoutees.map(identite));
  return {
    nouvelles: ajoutees.filter((r) => !identitesRetirees.has(identite(r))),
    corrigees: ajoutees.filter((r) => identitesRetirees.has(identite(r))).length,
    retirees: retirees.filter((r) => !identitesAjoutees.has(identite(r))).length,
  };
}

const ile = comparer(avant.ile, apres.ile);
const exterieur = comparer(avant.exterieur, apres.exterieur);

const nomsAvant = new Set(avant.ile.map((r) => r.name));
const nouveauxAthletes = [...new Set(ile.nouvelles.map((r) => r.name))]
  .filter((nom) => !nomsAvant.has(nom))
  .sort((a, b) => a.localeCompare(b, 'fr'));

// ---------------------------------------------------------------------------
// Compétitions
// ---------------------------------------------------------------------------

/** Regroupe des lignes par compétition, la plus récente d'abord. */
function parCompetition(lignes) {
  const groupes = new Map();
  for (const r of lignes) {
    const cle = r.date + '|' + r.meetName;
    if (!groupes.has(cle)) groupes.set(cle, { date: r.date, meetName: r.meetName, meetTown: r.meetTown, meetCountry: r.meetCountry, lignes: [] });
    groupes.get(cle).lignes.push(r);
  }
  return [...groupes.values()].sort((a, b) => b.date.localeCompare(a.date) || a.meetName.localeCompare(b.meetName, 'fr'));
}

const competitionsAvant = new Set(avant.ile.map((r) => r.date + '|' + r.meetName));
const competitionsIle = parCompetition(ile.nouvelles);
const nouvellesCompetitions = competitionsIle.filter((c) => !competitionsAvant.has(c.date + '|' + c.meetName));
const competitionsCompletees = competitionsIle.filter((c) => competitionsAvant.has(c.date + '|' + c.meetName));
const competitionsExterieur = parCompetition(exterieur.nouvelles);

// ---------------------------------------------------------------------------
// Records
// ---------------------------------------------------------------------------

/**
 * Records battus et premières marques, catégorie par catégorie, en comparant
 * les records calculés par le site sur chacun des deux états.
 *
 * Un record dont la valeur BAISSE vient d'une correction de la source : il
 * n'est pas annoncé, le récapitulatif parle de performances.
 */
const recordsBattus = [];
const premieresMarques = [];

for (const { id: lift, label } of LIFTS) {
  const anciens = new Map(recordsPour(lift, avant.ile).map((r) => [r.sex + '|' + r.weightClass.id + '|' + r.equipment, r]));
  for (const rec of recordsPour(lift, apres.ile)) {
    const ancien = anciens.get(rec.sex + '|' + rec.weightClass.id + '|' + rec.equipment);
    const entree = { ...rec, mouvement: label, ancien };
    if (!ancien) premieresMarques.push(entree);
    else if (rec.valueKg > ancien.valueKg) recordsBattus.push(entree);
  }
}

// ---------------------------------------------------------------------------
// Mise en forme
// ---------------------------------------------------------------------------

const kg = (v) => String(v).replace('.', ',') + ' kg';
const lienAthlete = (nom) => '[' + nom + '](' + SITE + '/athlete/' + athleteSlug(nom) + '/)';
const lienCompetition = (c) => '[' + c.meetName + '](' + SITE + '/competitions/' + meetPath(c.date, c.meetName) + '/)';
const categorie = (r) => sexLabel(r.sex) + ' ' + r.weightClass.label + ', ' + equipmentLabel(r.equipment);
const pluriel = (n, un, plusieurs) => n + ' ' + (n > 1 ? plusieurs : un);

/** Meilleure barre d'une ligne, pour la présenter en une valeur. */
function performance(r) {
  if (r.event === 'SBD' && r.totalKg) return kg(r.totalKg) + ' au total';
  if (r.event === 'B' && r.bestBenchKg) return kg(r.bestBenchKg) + ' au développé couché';
  if (r.event === 'S' && r.bestSquatKg) return kg(r.bestSquatKg) + ' au squat';
  if (r.event === 'D' && r.bestDeadliftKg) return kg(r.bestDeadliftKg) + ' au soulevé de terre';
  return 'sans total';
}

const nouveaux = ile.nouvelles.length + exterieur.nouvelles.length;

// --- Message de commit : court, sans lien, lisible dans l'historique --------

const lignesCommit = ['données : mise à jour depuis OpenPowerlifting', ''];
if (ile.nouvelles.length) lignesCommit.push('+' + pluriel(ile.nouvelles.length, 'résultat', 'résultats') + ' à La Réunion');
for (const c of competitionsIle) lignesCommit.push('  ' + c.date + ' ' + c.meetName + ' : ' + pluriel(c.lignes.length, 'ligne', 'lignes'));
if (exterieur.nouvelles.length) lignesCommit.push('+' + pluriel(exterieur.nouvelles.length, 'résultat', 'résultats') + " hors de l'île");
for (const c of competitionsExterieur) lignesCommit.push('  ' + c.date + ' ' + c.meetName + ' : ' + pluriel(c.lignes.length, 'ligne', 'lignes'));
if (nouveauxAthletes.length) lignesCommit.push(pluriel(nouveauxAthletes.length, 'nouvel athlète', 'nouveaux athlètes'));
if (recordsBattus.length) lignesCommit.push(pluriel(recordsBattus.length, 'record battu', 'records battus'));
if (premieresMarques.length) lignesCommit.push(pluriel(premieresMarques.length, 'première marque', 'premières marques'));
const corrections = ile.corrigees + ile.retirees + exterieur.corrigees + exterieur.retirees;
if (corrections) lignesCommit.push(pluriel(corrections, 'ligne corrigée ou retirée', 'lignes corrigées ou retirées') + ' par la source');
if (candidats.length) lignesCommit.push(pluriel(candidats.length, 'compétition à trier', 'compétitions à trier') + ' dans ' + FICHIER_CANDIDATS);
if (lignesCommit.length === 2) lignesCommit.push('Aucun résultat ajouté ni corrigé.');

// --- Corps de l'issue : complet, avec les liens vers le site ----------------

const corps = [];

corps.push(
  nouveaux === 0
    ? 'Aucun nouveau résultat depuis le dernier récapitulatif.'
    : 'OpenPowerlifting a publié ' + pluriel(nouveaux, 'nouveau résultat', 'nouveaux résultats') +
        " d'athlètes du site. Ils sont déjà en ligne sur " + SITE + '.',
);

corps.push('', '## En chiffres', '', '| | |', '|---|---:|');
corps.push('| Résultats à La Réunion | +' + ile.nouvelles.length + ' |');
corps.push("| Résultats hors de l'île | +" + exterieur.nouvelles.length + ' |');
corps.push('| Nouveaux athlètes | ' + nouveauxAthletes.length + ' |');
corps.push('| Records battus | ' + recordsBattus.length + ' |');
corps.push('| Premières marques | ' + premieresMarques.length + ' |');
if (corrections) corps.push('| Lignes corrigées ou retirées par la source | ' + corrections + ' |');

if (nouvellesCompetitions.length || competitionsCompletees.length) {
  corps.push('', '## Compétitions à La Réunion', '');
  for (const c of nouvellesCompetitions) {
    corps.push('- ' + dateLongue(c.date) + ', ' + lienCompetition(c) + ', ' + c.meetTown + ' : ' + pluriel(c.lignes.length, 'résultat', 'résultats'));
  }
  for (const c of competitionsCompletees) {
    corps.push('- ' + dateLongue(c.date) + ', ' + lienCompetition(c) + ' : ' + pluriel(c.lignes.length, 'résultat ajouté', 'résultats ajoutés') + ' à une compétition déjà en ligne');
  }
}

if (recordsBattus.length) {
  corps.push('', '## Records battus', '', '| Mouvement | Catégorie | Nouveau record | Ancien record |', '|---|---|---|---|');
  for (const r of recordsBattus) {
    corps.push('| ' + r.mouvement + ' | ' + categorie(r) + ' | **' + kg(r.valueKg) + '**, ' + lienAthlete(r.holder) + ', ' + dateLongue(r.date) +
      ' | ' + kg(r.ancien.valueKg) + ', ' + r.ancien.holder + ' |');
  }
}

if (premieresMarques.length) {
  corps.push('', '## Premières marques', '', 'Une catégorie qui n\'avait encore aucun résultat reçoit son premier record.', '');
  for (const r of premieresMarques) {
    corps.push('- ' + r.mouvement + ', ' + categorie(r) + ' : ' + kg(r.valueKg) + ', ' + lienAthlete(r.holder));
  }
}

if (nouveauxAthletes.length) {
  corps.push('', '## Nouveaux athlètes', '');
  for (const nom of nouveauxAthletes) corps.push('- ' + lienAthlete(nom));
}

if (competitionsExterieur.length) {
  corps.push('', "## Hors de l'île", '');
  for (const c of competitionsExterieur) {
    corps.push('**' + c.meetName + '**, ' + [c.meetTown, c.meetCountry].filter(Boolean).join(', ') + ', ' + dateLongue(c.date), '');
    for (const r of c.lignes) corps.push('- ' + lienAthlete(r.name) + ' : ' + performance(r));
    corps.push('');
  }
}

if (candidats.length) {
  corps.push('', '## À trier', '', pluriel(candidats.length, 'compétition attend', 'compétitions attendent') +
    ' votre décision dans ' + FICHIER_CANDIDATS + " : elles n'apparaissent pas sur le site tant qu'elles ne sont pas triées. L'issue « Compétitions à trier » donne la marche à suivre.");
}

const titre = 'Nouveaux scores : ' + pluriel(nouveaux, 'résultat', 'résultats') +
  (recordsBattus.length ? ', ' + pluriel(recordsBattus.length, 'record battu', 'records battus') : '');

process.stdout.write(lignesCommit.join('\n') + '\n');

if (sortieJson) {
  let texte = corps.join('\n').replace(/\n{3,}/g, '\n\n');
  // GitHub refuse le corps d'une issue au-delà de 65 536 caractères. Une
  // semaine ordinaire en fait quelques milliers ; une reprise de plusieurs mois
  // pourrait dépasser. On coupe alors proprement, en le disant.
  const LIMITE = 60_000;
  if (texte.length > LIMITE) {
    texte = texte.slice(0, texte.lastIndexOf('\n', LIMITE)) +
      "\n\n_La suite est coupée : GitHub limite la longueur d'une issue. Le détail complet se lit dans les commits de données de la période._";
  }
  writeFileSync(sortieJson, JSON.stringify({ nouveaux, titre, corps: texte }, null, 2) + '\n');
}
