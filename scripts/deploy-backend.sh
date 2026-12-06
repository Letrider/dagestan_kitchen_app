#!/usr/bin/env bash
# Usage: DEPLOY_ENV=stage|prod DEPLOY_HOST=... scripts/deploy-backend.sh
set -euo pipefail

: "${DEPLOY_ENV:=prod}"

# Stage and prod can share one VM: they use separate checkouts, docker compose
# projects (=> separate volumes) and API ports (API_PORT in deploy/backend.env).
# The prod project name stays "deploy" (the old default, derived from the
# deploy/ directory) so existing prod volumes keep being used.
case "${DEPLOY_ENV}" in
  prod)
    DEFAULT_BRANCH=main
    DEFAULT_SUFFIX=
    DEFAULT_PROJECT=deploy
    ;;
  stage)
    DEFAULT_BRANCH=develop
    DEFAULT_SUFFIX=_stage
    DEFAULT_PROJECT=dagestan-stage
    ;;
  *)
    echo "DEPLOY_ENV must be 'stage' or 'prod', got '${DEPLOY_ENV}'" >&2
    exit 1
    ;;
esac

: "${DEPLOY_HOST:?Set DEPLOY_HOST, for example 111.88.241.141}"
: "${DEPLOY_USER:=letrider}"
: "${DEPLOY_PATH:=/home/${DEPLOY_USER}/dagestan_kitchen_app${DEFAULT_SUFFIX}}"
: "${DEPLOY_BRANCH:=${DEFAULT_BRANCH}}"
: "${COMPOSE_PROJECT:=${DEFAULT_PROJECT}}"
: "${COMPOSE_FILE:=deploy/backend.compose.yml}"

SSH_TARGET="${DEPLOY_USER}@${DEPLOY_HOST}"
SSH_OPTS=(-o StrictHostKeyChecking=accept-new)

if [[ -n "${DEPLOY_KEY:-}" ]]; then
  SSH_OPTS+=(-i "${DEPLOY_KEY}")
fi

echo "Deploying ${DEPLOY_BRANCH} to ${DEPLOY_ENV} (${SSH_TARGET}:${DEPLOY_PATH}, project ${COMPOSE_PROJECT})"

ssh "${SSH_OPTS[@]}" "${SSH_TARGET}" \
  "DEPLOY_ENV='${DEPLOY_ENV}' DEPLOY_PATH='${DEPLOY_PATH}' DEPLOY_BRANCH='${DEPLOY_BRANCH}' COMPOSE_PROJECT='${COMPOSE_PROJECT}' COMPOSE_FILE='${COMPOSE_FILE}' bash -s" <<'REMOTE'
set -euo pipefail

cd "${DEPLOY_PATH}"

git fetch origin "${DEPLOY_BRANCH}"
git checkout "${DEPLOY_BRANCH}"
git pull --ff-only origin "${DEPLOY_BRANCH}"

test -f deploy/backend.env
set -a
. deploy/backend.env
set +a

compose() {
  docker compose -p "${COMPOSE_PROJECT}" --env-file deploy/backend.env -f "${COMPOSE_FILE}" "$@"
}

compose up -d --build
compose exec -T api npx prisma migrate deploy
compose exec -T api npm run seed:dishes
compose ps

for attempt in $(seq 1 15); do
  if curl --fail --silent --show-error "http://localhost:${API_PORT:-3000}/api/health"; then
    echo
    echo "[${DEPLOY_ENV}] deployed $(git rev-parse --short HEAD)"
    exit 0
  fi
  sleep 2
done

echo "Health check failed for ${DEPLOY_ENV}" >&2
compose logs --tail 50 api >&2
exit 1
REMOTE
