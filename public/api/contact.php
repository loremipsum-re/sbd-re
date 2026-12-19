<?php

declare(strict_types=1);

/**
 * Formulaire de partenariat — PREMIER point d'entrée public du site.
 *
 * -----------------------------------------------------------------------------
 * CE QUI PROTÈGE CE FICHIER, ET POURQUOI
 * -----------------------------------------------------------------------------
 * Jusqu'ici public/api/ ne contenait que des bibliothèques, toutes en 403.
 * Ouvrir une porte change la nature du site : tout ce qui suit existe pour que
 * cette porte ne devienne pas un relais à spam ni une fuite.
 *
 * LE DESTINATAIRE EST ÉCRIT EN DUR. Jamais lu depuis la requête. C'est la seule
 * garantie sérieuse contre l'usage du serveur comme relais : même en trafiquant
 * chaque champ, on ne peut faire partir un message ailleurs que chez nous.
 *
 * AUCUNE DONNÉE DU VISITEUR DANS LES EN-TÊTES. Le sujet est construit à partir
 * d'une liste fermée, l'expéditeur est constant. Tout ce que la personne écrit
 * finit dans le CORPS, jamais dans un en-tête, ce qui ferme l'injection
 * d'en-têtes. La seule exception est Reply-To, et l'adresse y est validée puis
 * débarrassée de tout retour à la ligne.
 *
 * ENVOI PAR LE SERVEUR, sans SMTP authentifié : aucune boîte à créer, aucun mot
 * de passe à déposer. En contrepartie l'expéditeur est une adresse technique du
 * domaine, ce qui est nécessaire pour que le SPF d'OVH reconnaisse l'envoi.
 */

namespace SBDRE;

// -----------------------------------------------------------------------------
// Réglages. Le destinataire et l'expéditeur ne se négocient pas depuis dehors.
// -----------------------------------------------------------------------------

/**
 * Boîte de réception des demandes.
 *
 * Provisoirement chez loremipsum.re : aucune boîte n'existe encore sur sbd.re,
 * et une adresse qui ne reçoit pas est pire qu'un formulaire absent. À basculer
 * vers sbd.re le jour où la boîte y sera créée.
 *
 * Écrite en dur, jamais lue depuis la requête : c'est la seule garantie
 * sérieuse contre l'usage du serveur comme relais à spam.
 */
const DESTINATAIRE = 'hello@loremipsum.re';

// L'expéditeur, les en-têtes et l'encodage vivent dans lib/courriel.php,
// partagés avec la boîte à suggestions et les comptes.
define('SBDRE_API', true);
require_once __DIR__ . '/lib/courriel.php';

/** Sujets proposés. Une liste FERMÉE : rien d'autre n'entre dans l'en-tête. */
const SUJETS = [
    'partenariat'  => 'Proposition de partenariat',
    'produit'      => 'Compléments ou équipement',
    'evenement'    => 'Compétition ou événement',
    'autre'        => 'Autre demande',
];

/** Limites : trois envois par heure et par adresse IP. */
const ENVOIS_MAX = 3;
const FENETRE_SECONDES = 3600;

/**
 * Délais entre l'affichage du formulaire et son envoi : 4 secondes au moins,
 * 24 heures au plus. Une limite de plus de 20 heures satisfait d'office le
 * critère 2.2.1 des WCAG (audit Sumi, n° 10).
 */
const DELAI_MINIMAL = 4;
const DELAI_MAXIMAL = 86400;

const LONGUEURS = [
    'nom'          => 100,
    'organisation' => 120,
    'courriel'     => 190,
    'message'      => 4000,
];

// -----------------------------------------------------------------------------

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

/**
 * Répond en JSON et s'arrête. Le message est TOUJOURS écrit par nous.
 * `$donnees` ajoute des clés que lit le script du formulaire, comme `raison`,
 * sans jamais remplacer `ok` ni `message`.
 *
 * @param array<string, string|int> $donnees
 */
function repondre(int $code, string $message, bool $ok = false, array $donnees = []): never
{
    http_response_code($code);
    echo json_encode(['ok' => $ok, 'message' => $message] + $donnees, JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    repondre(405, 'Méthode non autorisée.');
}

/*
 * Le formulaire vit sur sbd.re et nulle part ailleurs. Ce contrôle n'arrête pas
 * un script déterminé, qui forge ce qu'il veut, mais il écarte les envois
 * automatiques déclenchés depuis une autre page, qui sont le gros du bruit.
 */
$origine = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origine !== '' && !in_array($origine, ['https://sbd.re', 'https://www.sbd.re'], true)) {
    repondre(403, 'Origine non autorisée.');
}

// -----------------------------------------------------------------------------
// Limitation par adresse IP, en fichier.
//
// Dans le dossier temporaire du système et non sous public/ : un compteur
// accessible par le web se lit, et pire, se vide.
//
// Le fichier reste VERROUILLÉ de la lecture jusqu'à l'écriture. Sans verrou,
// des envois simultanés lisaient tous le même état avant que l'un d'eux
// n'écrive : mesuré, une salve de dix envois en faisait passer cinq au lieu
// de trois. Le verrou les met en file, chacun lit l'état laissé par le
// précédent. Il se libère seul à la fin du script, quelle que soit la sortie.
//
// Si le fichier ne s'ouvre pas, le formulaire fonctionne sans limite plutôt
// que de refuser tout le monde : une panne du compteur ne doit pas fermer la
// seule porte de contact du site.
// -----------------------------------------------------------------------------

$ip = (string) ($_SERVER['REMOTE_ADDR'] ?? 'inconnue');
$compteur = @fopen(sys_get_temp_dir() . '/sbdre-contact-' . sha1($ip) . '.txt', 'c+');

if ($compteur !== false && !flock($compteur, LOCK_EX)) {
    fclose($compteur);
    $compteur = false;
}

$horodatages = [];
if ($compteur !== false) {
    $horodatages = array_values(array_filter(
        array_map('intval', explode(',', (string) stream_get_contents($compteur))),
        static fn (int $t): bool => $t > time() - FENETRE_SECONDES,
    ));
}

if (count($horodatages) >= ENVOIS_MAX) {
    repondre(429, 'Trop de messages envoyés. Réessayez dans une heure.');
}

// -----------------------------------------------------------------------------
// Les pièges à robots.
// -----------------------------------------------------------------------------

/*
 * Champ appât, invisible pour un humain et rempli par un robot qui complète
 * tout ce qu'il trouve. Il s'appelle « site » parce que c'est le genre de nom
 * qui attire, et non « piege » qui se contourne d'un coup d'œil.
 */
if (trim((string) ($_POST['site'] ?? '')) !== '') {
    // On répond comme si tout allait bien : signaler le piège l'apprendrait.
    repondre(200, 'Message envoyé.', true);
}

/*
 * Un formulaire rempli en moins de quatre secondes n'a pas été lu. Au-delà de
 * 24 heures, l'horodatage est périmé, comme celui d'un envoi rejoué.
 *
 * Deux refus distincts, et la saisie reste en place dans les deux cas (audit
 * Sumi, n° 10). Un horodatage absent ou périmé porte `raison`, que le script
 * du formulaire lit pour en poser un nouveau : sans cela, chaque renvoi
 * repartait de l'ancien et échouait encore. Les deux refus portent aussi
 * `serveur`, l'heure du serveur : la page en tire l'écart de l'horloge de
 * l'appareil, qui, décalée de quelques heures, faisait échouer chaque renvoi.
 */
$affiche = (int) ($_POST['depuis'] ?? 0);
$ecoule = time() - $affiche;
if ($affiche <= 0 || $ecoule > DELAI_MAXIMAL) {
    repondre(
        422,
        'La page est ouverte depuis plus de ' . intdiv(DELAI_MAXIMAL, 3600)
            . "\u{00A0}heures. Renvoyez dans quelques secondes\u{00A0}: votre saisie est conservée.",
        donnees: ['raison' => 'expire', 'serveur' => time()],
    );
}
if ($ecoule < DELAI_MINIMAL) {
    repondre(
        422,
        "Envoi trop rapide. Patientez quelques secondes puis renvoyez\u{00A0}: votre saisie est conservée.",
        donnees: ['raison' => 'rapide', 'serveur' => time()],
    );
}

// -----------------------------------------------------------------------------
// Validation. Tout est refusé par défaut.
// -----------------------------------------------------------------------------

/** Nettoie une valeur d'une ligne : espaces, caractères de contrôle, longueur. */
function ligne(string $valeur, int $max): string
{
    $valeur = str_replace(["\r", "\n", "\0"], ' ', $valeur);
    $valeur = trim(preg_replace('/\s+/u', ' ', $valeur) ?? '');
    return mb_substr($valeur, 0, $max);
}

$nom = ligne((string) ($_POST['nom'] ?? ''), LONGUEURS['nom']);
$organisation = ligne((string) ($_POST['organisation'] ?? ''), LONGUEURS['organisation']);
$courriel = ligne((string) ($_POST['courriel'] ?? ''), LONGUEURS['courriel']);
$cleSujet = (string) ($_POST['sujet'] ?? '');
$message = mb_substr(trim((string) ($_POST['message'] ?? '')), 0, LONGUEURS['message']);

if ($nom === '' || mb_strlen($nom) < 2) {
    repondre(422, 'Indiquez votre nom.');
}
if (!filter_var($courriel, FILTER_VALIDATE_EMAIL)) {
    repondre(422, 'Cette adresse électronique semble incorrecte.');
}
if (!array_key_exists($cleSujet, SUJETS)) {
    repondre(422, 'Choisissez un objet dans la liste.');
}
if (mb_strlen($message) < 20) {
    repondre(422, 'Détaillez un peu votre demande, en quelques phrases.');
}

// -----------------------------------------------------------------------------
// Envoi.
// -----------------------------------------------------------------------------

$corps = implode("\n", [
    'Demande reçue depuis le formulaire de partenariat de sbd.re.',
    '',
    'Nom          : ' . $nom,
    'Organisation : ' . ($organisation !== '' ? $organisation : '(non renseignée)'),
    'Courriel     : ' . $courriel,
    'Objet        : ' . SUJETS[$cleSujet],
    'Date         : ' . date('d/m/Y à H:i'),
    '',
    '--- Message ---',
    '',
    $message,
    '',
    '---',
    "Répondre à ce courriel écrit directement à l'expéditeur.",
]);

/*
 * L'adresse du visiteur ne va qu'en Reply-To, après FILTER_VALIDATE_EMAIL et le
 * nettoyage de `ligne()`. Le nom reste dans le corps : du texte libre dans un
 * en-tête est une injection en attente.
 *
 * Le corps part en quoted-printable, replié à 76 caractères : un paragraphe
 * tapé d'un bloc faisait 1 619 octets sur une ligne, au-delà des 998 que la
 * norme admet. Le détail est dans lib/courriel.php.
 */

/*
 * Le compteur monte AVANT l'envoi, et non après.
 *
 * Le compter après paraissait logique, pour ne compter que ce qui part, mais
 * laissait une porte ouverte : si l'envoi échoue, par panne du serveur de
 * courriel par exemple, rien n'est retenu et la même requête peut être rejouée
 * sans limite. On compte donc les demandes qui ont PASSÉ LA VALIDATION, ce qui
 * est la ressource à protéger. Les requêtes malformées, elles, sont rejetées
 * avant et ne consomment rien.
 *
 * Le verrou est relâché juste après l'écriture, avant mail() : l'envoi peut
 * prendre une seconde, et rien ne justifie de faire attendre les autres.
 */
if ($compteur !== false) {
    $horodatages[] = time();
    ftruncate($compteur, 0);
    rewind($compteur);
    fwrite($compteur, implode(',', $horodatages));
    fflush($compteur);
    flock($compteur, LOCK_UN);
    fclose($compteur);
}

$envoye = envoyerCourriel(DESTINATAIRE, '[sbd.re] ' . SUJETS[$cleSujet], $corps, $courriel);

if (!$envoye) {
    /*
     * On ne dit pas POURQUOI : le détail renseignerait autant un attaquant
     * qu'un visiteur. L'adresse de repli permet à la personne d'aboutir quand
     * même, ce qui est le seul but.
     */
    repondre(500, "L'envoi a échoué. Écrivez directement à hello@loremipsum.re.");
}

repondre(200, 'Message envoyé. Réponse sous quelques jours.', true);
