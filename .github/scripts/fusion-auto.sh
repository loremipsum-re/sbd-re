#!/usr/bin/env bash
# Fusionne une pull request dont les vérifications viennent de passer, si et
# seulement si toutes les conditions ci-dessous sont réunies. Au moindre doute,
# elle n'est PAS fusionnée : l'erreur dans ce sens coûte un clic, l'autre
# pourrait mettre en ligne une faille.
#
# Variables attendues :
#   GH_TOKEN      jeton du workflow
#   SHA           le commit que verifier.yml vient de valider
#   DEPOT         « propriétaire/dépôt »
#   PROPRIETAIRE  le seul auteur dont les pull requests peuvent partir seules
set -euo pipefail

MARQUEUR='<!-- fusion-auto -->'
ETIQUETTE_RELECTURE=relecture-humaine
ETIQUETTE_BLOCAGE=pas-de-fusion-auto

resume() { echo "$1" | tee -a "$GITHUB_STEP_SUMMARY"; }

# Un seul commentaire du robot par pull request : s'il en a déjà écrit un, il
# se tait, au lieu d'en ajouter un à chaque nouvel envoi sur la branche.
commenter_une_fois() {
  # Une ligne par commentaire marqué. On compte les lignes, et non avec
  # length : --paginate applique le filtre page par page, et un length
  # donnerait un nombre par page de 30 commentaires.
  local deja
  deja=$(gh api "repos/$DEPOT/issues/$PR/comments" --paginate \
         --jq ".[] | select(.body | contains(\"$MARQUEUR\")) | .id" | grep -c . || true)
  if [ "$deja" -eq 0 ]; then
    printf '%s\n\n%s\n' "$MARQUEUR" "$1" | gh pr comment "$PR" --repo "$DEPOT" --body-file - >/dev/null
  fi
}

# --- 1. Retrouver la pull request du commit vérifié -------------------------
# Ouverte, vers main, et depuis CE dépôt : une pull request venue d'un fork
# n'est jamais fusionnée par un robot.
PR=$(gh api "repos/$DEPOT/commits/$SHA/pulls" --jq '
  [ .[] | select(.state == "open" and .base.ref == "main"
                 and .head.sha == env.SHA and .head.repo.full_name == env.DEPOT) ]
  | .[0].number // empty')

if [ -z "$PR" ]; then
  resume "Aucune pull request ouverte vers main ne porte le commit ${SHA:0:7} : rien à fusionner."
  exit 0
fi

INFO=$(gh pr view "$PR" --repo "$DEPOT" --json author,isDraft,headRefOid,isCrossRepository,labels)
AUTEUR=$(jq -r '.author.login' <<<"$INFO")

# --- 2. Les conditions -------------------------------------------------------
if [ "$(jq -r '.isCrossRepository' <<<"$INFO")" = "true" ]; then
  resume "#$PR vient d'un fork : fusion à la main."; exit 0
fi
if [ "$AUTEUR" != "$PROPRIETAIRE" ]; then
  resume "#$PR est proposée par $AUTEUR, et non par $PROPRIETAIRE : fusion à la main."; exit 0
fi
if [ "$(jq -r '.isDraft' <<<"$INFO")" = "true" ]; then
  resume "#$PR est un brouillon : elle partira quand elle sera marquée prête et revérifiée."; exit 0
fi
# Un envoi plus récent est arrivé sur la branche pendant la vérification :
# c'est SA vérification qui décidera.
if [ "$(jq -r '.headRefOid' <<<"$INFO")" != "$SHA" ]; then
  resume "#$PR a reçu un commit plus récent que ${SHA:0:7} : on attend sa propre vérification."; exit 0
fi
if jq -e --arg e "$ETIQUETTE_BLOCAGE" '.labels | any(.name == $e)' <<<"$INFO" >/dev/null; then
  resume "#$PR porte l'étiquette $ETIQUETTE_BLOCAGE : fusion à la main."; exit 0
fi

# --- 3. Les fichiers sensibles -----------------------------------------------
# Le dépôt récupéré est main, et c'est voulu : le script et la liste qui
# jugent la pull request sont ceux de main, qu'elle ne peut pas modifier.
# Son code à elle est seulement téléchargé pour être comparé, jamais exécuté.
git fetch --quiet origin main "refs/pull/$PR/head"
SENSIBLES=$(bash .github/scripts/fichiers-sensibles.sh origin/main "$SHA")

if [ -n "$SENSIBLES" ]; then
  gh label create "$ETIQUETTE_RELECTURE" --color 676700 \
    --description "Touche un fichier sensible : fusion à la main" --force >/dev/null
  gh pr edit "$PR" --repo "$DEPOT" --add-label "$ETIQUETTE_RELECTURE" >/dev/null
  # Le message en Markdown : une puce par fichier, chaque chemin en code.
  {
    echo "**Pas de fusion automatique** : cette pull request touche des fichiers sensibles, listés dans \`.github/fichiers-sensibles.txt\`. Les vérifications sont au vert, mais elles ne voient pas tout dans ces fichiers."
    echo
    BT='`'
    while IFS= read -r fichier; do printf -- "- ${BT}%s${BT}\n" "$fichier"; done <<<"$SENSIBLES"
    echo
    echo "Lisez la relecture de Claude, puis fusionnez à la main si tout vous convient."
  } > /tmp/message-relecture.md
  commenter_une_fois "$(cat /tmp/message-relecture.md)"
  resume "#$PR touche des fichiers sensibles : relecture humaine demandée."
  printf '%s\n' "$SENSIBLES" >> "$GITHUB_STEP_SUMMARY"
  exit 0
fi

# Un tri des compétitions candidates arrivé par cette pull request ? Noté
# avant la fusion, tant que la comparaison avec main a encore un sens.
TRI=$(git diff --name-only "origin/main...$SHA" -- \
  data/meets-include.json data/meets-exclude.json data/exterieur-exclude.json)

# --- 4. La fusion --------------------------------------------------------------
# --match-head-commit : GitHub refuse la fusion si la branche a bougé depuis
# la vérification, même d'une seconde. C'est exactement le commit vérifié qui
# part, et lui seul.
#
# --merge : un commit de fusion, comme les fusions faites à la main jusqu'ici.
if ! gh pr merge "$PR" --repo "$DEPOT" --merge --delete-branch --match-head-commit "$SHA"; then
  commenter_une_fois "**Fusion automatique impossible**, le plus souvent à cause d'un conflit avec main. Mettez la branche à jour (bouton « Update branch » ou Claude Code) : la nouvelle vérification retentera la fusion."
  resume "#$PR : la fusion a échoué."
  exit 1
fi
resume "#$PR fusionnée automatiquement : vérifications au vert, aucun fichier sensible."

# --- 5. Le déploiement ------------------------------------------------------
# Une fusion faite avec le jeton du workflow ne déclenche AUCUN autre workflow,
# comme le push de update-data.yml : on lance donc le déploiement nous-mêmes.
gh workflow run deploy.yml --repo "$DEPOT" --ref main
resume "Déploiement demandé sur main."

# Même raison pour les données : update-data.yml se déclenche seul sur un
# tri poussé à la main, mais pas sur une fusion faite par ce workflow.
if [ -n "$TRI" ]; then
  gh workflow run update-data.yml --repo "$DEPOT" --ref main
  resume "Tri des compétitions modifié : régénération des données demandée."
fi
