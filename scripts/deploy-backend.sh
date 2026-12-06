#!/usr/bin/env bash
set -euo pipefail

: "${DEPLOY_ENV:?Set DEPLOY_ENV to develop, stage or prod}"
: "${DEPLOY_HOST:?Set DEPLOY_HOST}"
: "${DEPLOY_USER:?Set DEPLOY_USER}"
: "${DEPLOY_PATH:?Set DEPLOY_PATH}"

case "${DEPLOY_ENV}" in
  develop|stage|prod) ;;
  *) echo "Invalid DEPLOY_ENV: ${DEPLOY_ENV}" >&2; exit 1 ;;
esac

DEPLOY_BRANCH="${DEPLOY_ENV}"
DEPLOY_SHA="${DEPLOY_SHA:-}"
SSH_OPTS=(-o StrictHostKeyChecking=yes)
if [[ -n "${DEPLOY_KEY:-}" ]]; then
  SSH_OPTS+=(-i "${DEPLOY_KEY}" -o IdentitiesOnly=yes)
fi

printf -v REMOTE_ARGS '%q ' "${DEPLOY_ENV}" "${DEPLOY_PATH}" "${DEPLOY_BRANCH}" "${DEPLOY_SHA}"
ssh "${SSH_OPTS[@]}" "${DEPLOY_USER}@${DEPLOY_HOST}" "bash -s -- ${REMOTE_ARGS}" <<'REMOTE'
set -euo pipefail
DEPLOY_ENV="$1"
DEPLOY_PATH="$2"
DEPLOY_BRANCH="$3"
DEPLOY_SHA="$4"

cd "${DEPLOY_PATH}"
git fetch origin "${DEPLOY_BRANCH}"
if [[ -n "${DEPLOY_SHA}" ]]; then
  [[ "${DEPLOY_SHA}" =~ ^[0-9a-f]{40}$ ]] || { echo "Invalid deploy SHA" >&2; exit 1; }
  git merge-base --is-ancestor "${DEPLOY_SHA}" FETCH_HEAD
  git checkout --detach "${DEPLOY_SHA}"
else
  git checkout --detach FETCH_HEAD
fi

export BACKEND_CONFIG_FILE="${DEPLOY_PATH}/deploy/${DEPLOY_ENV}.env"
export BACKEND_ENV_FILE="${HOME}/.config/dagestan-kitchen/${DEPLOY_ENV}.env"
test -f "${BACKEND_CONFIG_FILE}"
test -f "${BACKEND_ENV_FILE}"
set -a
. "${BACKEND_CONFIG_FILE}"
. "${BACKEND_ENV_FILE}"
set +a
: "${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD in the secret env file}"
: "${DATABASE_URL:?Set DATABASE_URL in the secret env file}"
: "${JWT_SECRET:?Set JWT_SECRET in the secret env file}"

compose() {
  docker compose -p "dagestan-${DEPLOY_ENV}" \
    --env-file "${BACKEND_CONFIG_FILE}" --env-file "${BACKEND_ENV_FILE}" \
    -f deploy/backend.compose.yml "$@"
}

compose up -d --build
for attempt in $(seq 1 60); do
  if curl --fail --silent "http://localhost:${API_PORT}/api/health"; then
    echo
    compose exec -T api npm run seed:dishes
    compose ps
    echo "[${DEPLOY_ENV}] deployed $(git rev-parse --short HEAD)"
    exit 0
  fi
  sleep 2
done

echo "Health check failed for ${DEPLOY_ENV}" >&2
compose logs --tail 50 api >&2
exit 1
REMOTE
