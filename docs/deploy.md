# Backend Deploy

## Flow: feature → stage → prod

```
feature/* ──PR──▶ develop ──auto──▶ STAGE ──PR──▶ main ──approve──▶ PROD
          (CI)            (CI+deploy)        (CI)        (CI+deploy)
```

1. `git switch develop && git pull && git switch -c feature/my-change`
2. Работаешь, пушишь, открываешь PR **в `develop`** → запускается CI (lint, тесты, build).
3. Merge в `develop` → workflow `Deploy Backend` снова гоняет CI и деплоит на **stage** (env `stage`).
4. Проверяешь на stage (`dev:stage` / `cap:ios:stage` собирают фронт против stage API).
5. Открываешь PR `develop` → `main`, merge → CI, затем деплой на **prod** (env `production`). Merge этого PR и есть «approve». Если подключишь GitHub Pro — включи Required reviewers на `production`, и job будет ждать подтверждения.
6. Hotfix: ветка от `main`, PR в `main`, затем обратно смержить `main` в `develop`.

Прямые пуши в `develop`/`main` не делаем — только через PR с зелёным CI (на текущем тарифе GitHub для приватного репо branch protection недоступна, поэтому это договорённость). Деплой разрешён только из этих двух веток.

### Stage и prod на одной VM

| | stage | prod |
|---|---|---|
| ветка | `develop` | `main` |
| каталог на VM | `~/dagestan_kitchen_app_stage` | `~/dagestan_kitchen_app` |
| compose project | `dagestan-stage` | `deploy` (не менять — иначе потеряются volumes прода) |
| `API_PORT` | `3001` | `3000` |
| env-файл | `deploy/backend.env` в своём каталоге (шаблон `backend.stage.env.example`) | `deploy/backend.env` |
| GitHub Environment | `stage` | `production` |

У stage своя база, Redis, uploads и свой `JWT_SECRET`.

### Настройка stage на VM (один раз)

```bash
ssh letrider@VM
git clone git@github.com:Letrider/dagestan_kitchen_app.git ~/dagestan_kitchen_app_stage
cd ~/dagestan_kitchen_app_stage
git checkout develop
cp deploy/backend.stage.env.example deploy/backend.env
nano deploy/backend.env   # пароли и JWT_SECRET: openssl rand -hex 32
```

Если используешь firewall/Security Group в облаке — открой порт `3001`.

### Настройка GitHub (один раз)

Secrets задаются **на уровне Environment** (Settings → Environments), у каждого окружения свои значения:

| Secret | stage | production |
|---|---|---|
| `DEPLOY_HOST` | IP VM | IP VM |
| `DEPLOY_USER` | `letrider` | `letrider` |
| `DEPLOY_PATH` | `/home/letrider/dagestan_kitchen_app_stage` | `/home/letrider/dagestan_kitchen_app` |
| `DEPLOY_SSH_KEY` | приватный ключ | приватный ключ |

Environments `stage` и `production` уже созданы; deployment branches ограничены (`develop` / `main`).
С GitHub Pro (или публичным репо) дополнительно включи: Required reviewers на `production` и branch protection для `develop`/`main` (require PR + status checks `frontend`, `backend`).

### Ручной деплой

```bash
DEPLOY_HOST=111.88.241.141 DEPLOY_KEY=~/.ssh/yandex_vm npm run deploy:backend:stage
DEPLOY_HOST=111.88.241.141 DEPLOY_KEY=~/.ssh/yandex_vm npm run deploy:backend:prod
```

Или GitHub → Actions → Deploy Backend → Run workflow (выбери ветку `develop` или `main`).

### Фронтенд / iOS

`npm run cap:ios:stage` собирает приложение в режиме `stage` и читает `.env.stage`
(`VITE_API_URL=http://<VM>:3001`). `npm run cap:ios:cloud` — прод (`.env.cloud`).
Фронт публикуется вручную через Xcode; stage-сборку можно ставить через TestFlight/на устройство отдельно от прод-сборки.

---

## Quick Deploy Checklist (ручной, на prod)

Обычный деплой с Mac из корня проекта:

```bash
git add .
git commit -m "Describe changes"
git push
DEPLOY_HOST=111.88.241.141 DEPLOY_KEY=~/.ssh/yandex_vm npm run deploy:backend:prod
```

Скрипт сам зайдет на сервер, сделает `git pull`, пересоберет backend, применит Prisma migrations, запустит seed блюд и проверит `/api/health`.

Проверка с Mac после деплоя:

```bash
curl http://111.88.241.141:3000/api/health
```

Ожидаемый ответ:

```json
{ "status": "ok", "timestamp": "..." }
```

Ручной деплой на сервере:

```bash
ssh -i ~/.ssh/yandex_vm letrider@111.88.241.141
cd ~/dagestan_kitchen_app
git pull
docker compose --env-file deploy/backend.env -f deploy/backend.compose.yml up -d --build
docker compose --env-file deploy/backend.env -f deploy/backend.compose.yml exec api npx prisma migrate deploy
curl http://localhost:3000/api/health
```

Не коммить `deploy/backend.env`: он должен жить только на сервере, потому что там пароль базы, `JWT_SECRET` и ключи.

## One-Time Server Setup

Install Docker and Git on the VM:

```bash
sudo apt update
sudo apt upgrade -y
sudo apt install -y ca-certificates curl git
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"
```

Log out and log in again.

Give the server read access to the private repository:

```bash
ssh-keygen -t ed25519 -C "dagestan-deploy" -f ~/.ssh/dagestan_deploy
cat ~/.ssh/dagestan_deploy.pub
```

Add the printed public key to GitHub as a repository deploy key with read access.

Clone the repository on the VM:

```bash
git clone git@github.com:OWNER/REPO.git ~/dagestan_kitchen_app
cd ~/dagestan_kitchen_app
```

Create production env:

```bash
cp deploy/backend.env.example deploy/backend.env
nano deploy/backend.env
```

Generate values:

```bash
openssl rand -hex 32
```

Set at least `POSTGRES_PASSWORD`, matching `DATABASE_URL`, and `JWT_SECRET`.

## Deploy

From your Mac:

```bash
DEPLOY_HOST=111.88.241.141 DEPLOY_KEY=~/.ssh/yandex_vm npm run deploy:backend
```

Optional variables:

```bash
DEPLOY_USER=letrider
DEPLOY_PATH=/home/letrider/dagestan_kitchen_app
DEPLOY_BRANCH=main
```

The deploy script runs:

- `git pull --ff-only`
- `docker compose up -d --build`
- `prisma migrate deploy`
- `npm run seed:dishes`
- `/api/health` smoke check

## Useful Server Commands

```bash
cd ~/dagestan_kitchen_app
docker compose --env-file deploy/backend.env -f deploy/backend.compose.yml ps
docker compose --env-file deploy/backend.env -f deploy/backend.compose.yml logs -f api
curl http://localhost:3000/api/health
```

## Notes

- Keep `deploy/backend.env` only on the server; do not commit it.
- The compose file does not expose PostgreSQL or Redis to the internet.
- For production iOS builds, prefer HTTPS with a domain and Nginx/Let’s Encrypt, then replace `VITE_API_URL` with `https://api.example.com`.
