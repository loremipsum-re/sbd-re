#!/usr/bin/env bash
# Liste les fichiers sensibles qu'une pull request modifie.
#
#   .github/scripts/fichiers-sensibles.sh <commit de base> <commit proposé>
#
# Écrit un fichier sensible par ligne, rien s'il n'y en a aucun. Le code de
# sortie vaut 0 dans les deux cas : c'est la sortie qui porte la réponse.
# Un autre code signale une vraie erreur, et l'appelant doit alors refuser.
#
# Les règles vivent dans .github/fichiers-sensibles.txt. Seules les
# dépendances sont traitées ici, parce qu'elles demandent de lire le contenu.
set -euo pipefail

BASE="$1"
TETE="$2"
LISTE="$(dirname "$0")/../fichiers-sensibles.txt"

# Les fichiers modifiés depuis le point où la branche a quitté main : les
# trois points comparent à l'ancêtre commun, ce que montre la pull request.
#
# --no-renames : un fichier déplacé compte sous son ANCIEN et son NOUVEAU
# chemin. Sans lui, sortir public/api/forum.php de public/api/ le ferait
# passer pour un simple fichier ailleurs.
FICHIERS=$(git diff --name-only --no-renames "$BASE...$TETE")

# On retire commentaires et lignes vides : grep prendrait une ligne vide pour
# un motif qui correspond à tout.
MOTIFS=$(grep -vE '^[[:space:]]*(#|$)' "$LISTE" | paste -sd '|' -)

printf '%s\n' "$FICHIERS" | grep -E -- "$MOTIFS" || true

# Les dépendances : sensibles dès que le changement dépasse le numéro de
# version. git show lit chaque fichier tel qu'il est dans chacun des deux
# commits, et jq retire les champs de version avant de comparer.
ANCETRE=$(git merge-base "$BASE" "$TETE")
sans_version() {
  # $1 : commit, $2 : fichier. Un fichier absent vaut « null ».
  git show "$1:$2" 2>/dev/null \
    | jq -S 'del(.version) | if .packages then .packages[""] |= del(.version) else . end' \
    || echo null
}
for f in package.json package-lock.json; do
  grep -qx "$f" <<<"$FICHIERS" || continue
  if [ "$(sans_version "$ANCETRE" "$f")" != "$(sans_version "$TETE" "$f")" ]; then
    echo "$f"
  fi
done
