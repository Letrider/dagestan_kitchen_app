#!/usr/bin/env bash
set -euo pipefail

: "${DEPLOY_HOST:?Set DEPLOY_HOST, for example 111.88.241.141}"
: "${DEPLOY_USER:=letrider}"
: "${DEPLOY_PATH:=/home/${DEPLOY_USER}/dagestan_kitchen_app}"
: "${DEPLOY_BRANCH:=main}"
: "${COMPOSE_FILE:=deploy/backend.compose.yml}"

SSH_TARGET="${DEPLOY_USER}@${DEPLOY_HOST}"
SSH_OPTS=()

if [[ -n "${DEPLOY_KEY:-}" ]]; then
  SSH_OPTS=(-i "${DEPLOY_KEY}")
fi

ssh "${SSH_OPTS[@]}" "${SSH_TARGET}" "DEPLOY_PATH='${DEPLOY_PATH}' DEPLOY_BRANCH='${DEPLOY_BRANCH}' COMPOSE_FILE='${COMPOSE_FILE}' bash -s" <<'REMOTE'
set -euo pipefail

cd "${DEPLOY_PATH}"

git fetch origin "${DEPLOY_BRANCH}"
git checkout "${DEPLOY_BRANCH}"
git pull --ff-only origin "${DEPLOY_BRANCH}"

test -f deploy/backend.env
set -a
. deploy/backend.env
set +a

docker compose --env-file deploy/backend.env -f "${COMPOSE_FILE}" up -d --build
docker compose --env-file deploy/backend.env -f "${COMPOSE_FILE}" exec -T api npx prisma migrate deploy
docker compose --env-file deploy/backend.env -f "${COMPOSE_FILE}" exec -T api npm run seed:dishes
docker compose --env-file deploy/backend.env -f "${COMPOSE_FILE}" ps
curl --fail --silent --show-error http://localhost:${API_PORT:-3000}/api/health
REMOTE
