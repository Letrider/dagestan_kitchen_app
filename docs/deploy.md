# Backend Deploy

Лаконичная схема для одной VM: приватный репозиторий клонируется на сервер, backend запускается через Docker Compose, данные живут в Docker volumes.

## Quick Deploy Checklist

Обычный деплой с Mac из корня проекта:

```bash
git add .
git commit -m "Describe changes"
git push
DEPLOY_HOST=111.88.241.141 DEPLOY_KEY=~/.ssh/yandex_vm npm run deploy:backend
```

Скрипт сам зайдет на сервер, сделает `git pull`, пересоберет backend, применит Prisma migrations, запустит seed блюд и проверит `/api/health`.

Проверка с Mac после деплоя:

```bash
curl http://111.88.241.141:3000/api/health
```

Ожидаемый ответ:

```json
{"status":"ok","timestamp":"..."}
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
