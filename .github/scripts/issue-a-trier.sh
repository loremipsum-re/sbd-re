#!/usr/bin/env bash
# Ouvre, tient à jour ou ferme l'issue « Compétitions à trier », d'après
# data/meets-candidates.json.
#
# Une seule issue à la fois, reconnue à son étiquette : la tâche passe chaque
# jour, et une issue par passage noierait la boîte de réception.
#
# Variables attendues : GH_TOKEN, PROPRIETAIRE (le compte à prévenir), et
# celles que GitHub pose toujours, GITHUB_SERVER_URL et GITHUB_REPOSITORY.
set -euo pipefail

FICHIER=data/meets-candidates.json
# Adresse du dépôt, fournie par GitHub sur chaque machine d'Actions.
DEPOT="$GITHUB_SERVER_URL/$GITHUB_REPOSITORY"
ETIQUETTE=donnees-a-trier

gh label create "$ETIQUETTE" --color d6d600 \
  --description "Compétitions que le robot n'a pas su classer" --force >/dev/null

NOMBRE=$(jq '.meets | length' "$FICHIER")
OUVERTE=$(gh issue list --label "$ETIQUETTE" --state open --limit 1 --json number --jq '.[0].number // empty')

if [ "$NOMBRE" -eq 0 ]; then
  if [ -n "$OUVERTE" ]; then
    gh issue close "$OUVERTE" --reason completed \
      --comment "Plus aucune compétition à trier : la liste est vide depuis la mise à jour du jour."
    echo "Issue #$OUVERTE fermée : plus rien à trier."
  else
    echo "Aucune compétition à trier."
  fi
  exit 0
fi

{
  echo "@$PROPRIETAIRE, $NOMBRE compétition(s) se sont tenues dans une commune qui porte un nom réunionnais, mais leur nom ne dit pas La Réunion. Elles ne sont **pas** publiées tant que vous n'avez pas tranché."
  echo
  echo "| Date | Compétition | Commune |"
  echo "|---|---|---|"
  jq -r '.meets[] | "| \(.date) | \(.meetName) | \(.meetTown) |"' "$FICHIER"
  echo
  echo "## Que faire"
  echo
  echo "Pour chacune, depuis GitHub, sans rien installer :"
  echo
  echo "- **réunionnaise** : recopiez son entrée dans [\`data/meets-include.json\`]($DEPOT/blob/main/data/meets-include.json) ;"
  echo "- **métropolitaine** : recopiez-la dans [\`data/meets-exclude.json\`]($DEPOT/blob/main/data/meets-exclude.json), pour ne plus la revoir ;"
  echo "- **doute** : ne faites rien, elle reste hors du site."
  echo
  echo "Dès que l'un de ces deux fichiers arrive dans main, les données se régénèrent et le site se redéploie tout seuls. Cette issue se ferme d'elle-même quand la liste est vide."
} > /tmp/corps-a-trier.md

if [ -n "$OUVERTE" ]; then
  gh issue edit "$OUVERTE" --body-file /tmp/corps-a-trier.md >/dev/null
  echo "Issue #$OUVERTE mise à jour : $NOMBRE compétition(s) à trier."
else
  gh issue create --title "Compétitions à trier" --label "$ETIQUETTE" \
    --assignee "$PROPRIETAIRE" --body-file /tmp/corps-a-trier.md
fi
