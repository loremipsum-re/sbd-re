#!/usr/bin/env bash
# Publie le récapitulatif de la semaine sous forme d'issue, s'il y a de
# nouveaux scores. Sinon, ne fait rien : pas de courriel pour dire « rien ».
#
# POURQUOI UNE ISSUE ET NON UN COURRIEL ENVOYÉ PAR LE WORKFLOW. GitHub envoie
# lui-même un courriel à la personne assignée à une issue. Aucun mot de passe
# de messagerie n'a donc à être confié à GitHub, et le récapitulatif reste
# archivé, lisible et lié au site. Envoyer depuis le workflow aurait demandé
# les identifiants SMTP d'une boîte en secret, pour le même résultat.
#
# Variables attendues : GH_TOKEN, PROPRIETAIRE (le compte à prévenir).
set -euo pipefail

ETIQUETTE=recap-hebdo
DONNEES=(src/data/results.json src/data/results-exterieur.json)

gh label create "$ETIQUETTE" --color d6d600 \
  --description "Récapitulatif hebdomadaire des nouveaux scores" --force >/dev/null

# --- Point de départ ---------------------------------------------------------
#
# Le récapitulatif précédent note dans son corps le commit où il s'arrêtait.
# Repartir de là plutôt que d'« il y a 7 jours » garantit qu'aucun score ne
# tombe entre deux récapitulatifs, même si une semaine a échoué ou si GitHub a
# retardé la tâche. Le marqueur est un commentaire HTML, invisible à l'écran.
PRECEDENT=$(gh issue list --label "$ETIQUETTE" --state all --limit 1 --json body --jq '.[0].body // ""' \
  | grep -oE 'recap-jusqua:[0-9a-f]{40}' | cut -d: -f2 || true)

if [ -n "$PRECEDENT" ] && git merge-base --is-ancestor "$PRECEDENT" HEAD 2>/dev/null; then
  DEPUIS="$PRECEDENT"
  echo "Départ : le récapitulatif précédent, commit ${DEPUIS:0:7}."
else
  DEPUIS=$(git rev-list -1 --before="7 days ago" HEAD)
  # Un dépôt plus jeune qu'une semaine n'a pas de commit si ancien.
  [ -n "$DEPUIS" ] || DEPUIS=$(git rev-list --max-parents=0 HEAD | tail -1)
  echo "Départ : il y a sept jours, commit ${DEPUIS:0:7}."
fi
JUSQUA=$(git rev-parse HEAD)

# --- Y a-t-il du nouveau ? ---------------------------------------------------
if git diff --quiet "$DEPUIS" "$JUSQUA" -- "${DONNEES[@]}"; then
  echo "Aucune donnée n'a changé depuis : pas de récapitulatif." | tee -a "$GITHUB_STEP_SUMMARY"
  exit 0
fi

node scripts/recap-scores.mjs --depuis "$DEPUIS" --jusqua "$JUSQUA" --json /tmp/recap.json > /dev/null

# Des corrections de la source sans aucun nouveau résultat ne font pas un
# récapitulatif : la demande est d'être prévenu des nouveaux scores.
if [ "$(jq '.nouveaux' /tmp/recap.json)" -eq 0 ]; then
  echo "Des corrections, mais aucun nouveau score : pas de récapitulatif." | tee -a "$GITHUB_STEP_SUMMARY"
  exit 0
fi

{
  echo "@$PROPRIETAIRE, voici les nouveaux scores de la semaine."
  echo
  jq -r '.corps' /tmp/recap.json
  echo
  echo "---"
  echo "<sub>Comparaison des commits ${DEPUIS:0:7} à ${JUSQUA:0:7}. Le récapitulatif précédent est fermé automatiquement.</sub>"
  echo "<!-- recap-jusqua:$JUSQUA -->"
} > /tmp/corps-recap.md

# Le précédent est fermé : un seul récapitulatif ouvert à la fois, le dernier.
for n in $(gh issue list --label "$ETIQUETTE" --state open --json number --jq '.[].number'); do
  gh issue close "$n" --reason completed >/dev/null
done

TITRE=$(jq -r '.titre' /tmp/recap.json)
gh issue create --title "$TITRE" --label "$ETIQUETTE" --assignee "$PROPRIETAIRE" --body-file /tmp/corps-recap.md
jq -r '.corps' /tmp/recap.json >> "$GITHUB_STEP_SUMMARY"
