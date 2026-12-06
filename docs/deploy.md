# Разработка и деплой backend

```text
feature/* → PR → develop → PR → stage → PR → prod
                    ↓              ↓           ↓
                  develop        stage    ручной деплой
```

CI выполняет lint, тесты и сборку для PR и перед деплоем. Обновление `develop`
и `stage` запускает деплой соответствующего окружения после успешного CI.
Обновление `prod` **не** запускает деплой: в Actions → Deploy Backend →
Run workflow необходимо выбрать ветку `prod`. Коммит сначала проходит CI;
затем запускается deploy. Проверяйте stage до запуска prod.

Деплоится именно коммит, прошедший CI. Не пушьте напрямую в защищаемые
по процессу ветки; на текущем тарифе GitHub защита веток и обязательное
согласование деплоя могут быть недоступны для приватного репозитория.

| Окружение | Ветка | Compose project | Порт API |
|---|---|---|---|
| develop | `develop` | `dagestan-develop` | 3002 |
| stage | `stage` | `dagestan-stage` | 3001 |
| prod | `prod` | `dagestan-prod` | 3000 |

Frontend собирается отдельно для каждого API:

| Окружение | Vite env | API | Команда сборки |
|---|---|---|---|
| develop | `.env.develop` | `https://api.dev.dagfish.store` | `npm run build:develop` |
| stage | `.env.stage` | `https://api.stage.dagfish.store` | `npm run build:stage` |
| prod | `.env.prod` | `https://api.dagfish.store` | `npm run build:prod` |

Для iOS используйте `npm run cap:ios:develop`, `npm run cap:ios:stage`
или `npm run cap:ios:prod`. Старые команды `build` и `cap:ios:cloud` не
выбирают эти окружения. `VITE_*` включаются в сборку и не являются секретами.
Перед использованием нужно проверить существующие DNS-записи домена,
затем настроить DNS, HTTPS и reverse proxy к соответствующему backend-порту.
До этого адреса не обязательно доступны. Локальные env-файлы и переменные
окружения процесса могут переопределять адреса сборки Vite.

У каждого окружения должны быть собственные каталог на сервере, база,
Redis, uploads и секреты. Пока на сервере разворачивается только develop;
1 ГБ RAM недостаточно для безопасного размещения всех трёх окружений.
Backend-порты привязаны к localhost и недоступны напрямую извне. Для доступа
настройте HTTPS и reverse proxy на сервере к порту нужного окружения.

## Конфигурация

В `deploy/develop.env`, `deploy/stage.env` и `deploy/prod.env` хранятся
только несекретные настройки. Не записывайте в Git пароли, JWT- или API-ключи:
правил игнорирования env-файлов нет.

Секреты находятся **вне репозитория** в
`~/.config/dagestan-kitchen/<окружение>.env` у пользователя деплоя.
Файл должен иметь права 600. Для каждого окружения нужны отдельные значения:

```dotenv
POSTGRES_PASSWORD=<пароль>
DATABASE_URL=postgresql://postgres:<тот-же-пароль>@db:5432/dagestan_kitchen_develop
JWT_SECRET=<другой-случайный-секрет>
```

В `DATABASE_URL` укажите имя базы из файла конфигурации окружения. Для
паролей удобно использовать `openssl rand -hex 32`, чтобы они не требовали
URL-экранирования. Не присылайте и не коммитьте содержимое секретного файла.
Опциональные секреты, например `DGIS_API_KEY`, также задаются в нём.

## GitHub Actions

Создайте GitHub Environment для каждой ветки (`develop`, `stage`, `prod`).
Ограничьте каждое окружение своей веткой. В каждом окружении задайте secrets:

- `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH` — адрес, пользователь и
  абсолютный путь к отдельному клону репозитория.
- `DEPLOY_SSH_KEY` — отдельный приватный SSH-ключ для GitHub Actions.
- `DEPLOY_KNOWN_HOSTS` — запись публичного host key сервера для SSH.
  До добавления независимо проверьте отпечаток ключа через провайдера.

Серверу также нужен read-only deploy key GitHub для `git fetch`. Это другой
ключ, чем ключ для входа GitHub Actions на сервер.

Для ручного запуска workflow GitHub должен видеть workflow на default branch
репозитория. До настройки `prod` не запускайте его вручную.

## Деплой вручную с компьютера

```bash
DEPLOY_ENV=develop DEPLOY_HOST=<host> DEPLOY_USER=<user> \
  DEPLOY_PATH=<absolute-path> DEPLOY_KEY=<ssh-key> npm run deploy:backend
```

SSH требует заранее проверенный host key в `~/.ssh/known_hosts`. Скрипт
берёт текущую вершину соответствующей ветки; GitHub Actions передаёт точный
SHA проверенного коммита.

## Данные и резервирование

Новые имена Compose-проектов создают новые volumes. Это не перенос данных:
перед первым production-деплоем нужно отдельно спланировать перенос и
восстановление существующих базы и загруженных файлов. Миграции Prisma
применяются при запуске API; после успешной проверки health выполняется seed.
Для базы и uploads нужны резервные копии и проверка восстановления.
