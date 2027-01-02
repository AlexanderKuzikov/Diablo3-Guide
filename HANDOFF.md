# HANDOFF — Diablo3-Guide

> Создан: 2027-01-02 21:36
> Причина: переключение сессии (по запросу пользователя)

## Старт новой сессии

1. Прочитать HANDOFF и нужные файлы: `AGENTS.md`, `docs/CONTEXT.md`, `docs/DECISIONS.md`, `README.md` и ключевые файлы из раздела ниже.
2. Удалить HANDOFF (коммит удаления).
3. Ждать команды пользователя. Самостоятельно ничего не начинать.

## Текущая задача

Гайд-дневник прокачки Diablo III актуален и задеплоен. Пользователь играет **Aruna (Чародейка, 37, Акт II)**. Ждём очередных уровней/актов и вопросов по билдам, рунам и шмоту.

## Что сделано в этой сессии

- Собран и задеплоен на Sat статический гайд: https://diablo3.135.106.192.125.nip.io/ (репо `AlexanderKuzikov/Diablo3-Guide`, ветка `main`).
- Реализованы уровни/акты с миграцией localStorage (сейчас `version 21`) и автосохранением заметок/экспортом JSON.
- Актуальные герои: **Aruna 37 / Акт II (активная)**, Светлячок 36 / Акт II; Mirage 48, Mudra 47, Bella 43, Satander 52, Сатан 49 — Акт III.
- Синхронизированы билды: Сатан — «Сейсмический удар — Грохотание» + «Ярость исчезнувшей вершины» 48 ур. (470,6 DPS, +500% к удару); Satander — рейндж через «Правосудие — Молот преследования» + щит «Последний свидетель» + «Часовой перелива» + «Божественная мощь»; Aruna — Архонт с «Возгоранием», «Свами» и стандартные руны.
- Создана иконка проекта: `assets/logo.svg` (вектор), `assets/icon-256.png`, `assets/icon-256.jpg`; favicon встраивается в `showcase/index.html` при сборке.
- Создан этот HANDOFF.

## Что осталось сделать

- [ ] Играть Aruna по Акту II; по завершении Акта II — перевести её в Акт III и переключиться на Светлячка (36, Акт II) или на выбор пользователя.
- [ ] На 39-м у Aruna — «Энтропия» на «Расщепление»; на 46-м — «Ледяная гидра»; на 60-м — «Улучшенная форма архонта»; на 70-м — четвёртая пассивка.
- [ ] При новых уровнях/актах: `src/data.js` (level/act) + поднять версию и миграцию в `src/app.js`, обновить `docs/CONTEXT.md`, затем `node scripts/build.mjs` и `powershell -ExecutionPolicy Bypass -File scripts\deploy.ps1`.
- [ ] При переходе Сатана на 70: извлечь силу «Ярости исчезнувшей вершины» в Куб Канаи (нужен режим приключений, Акт III, Руины Сешерона) и перейти на хороший 70-й двуручник.
- [ ] В OpenCode Desktop проекта `D:\GitHub\Diablo3-Guide` пока нет в списке `/api/project` (сессия открыта в `D:\GitHub`); когда проект появится в Desktop — применить `assets/icon-256.jpg` как `icon.override` через `PATCH /api/project/{id}` или через Edit project.

## Ключевые файлы

- `src/data.js` — герои, классы, цепочки билдов, пассивки, соратник, подсказки; активная Aruna 37 / Акт II, Сатан 49 / Акт III.
- `src/app.js` — localStorage (`sanctuary-guide-v1`), миграции до version 21, рендер, заметки, экспорт/импорт.
- `src/styles.css`, `src/index.template.html` — оформление и каркас; favicon через `/*__FAVICON__*/`.
- `scripts/build.mjs` — инлайн в `showcase/index.html` + `version.txt`; `scripts/deploy.ps1` — деплой на Sat.
- `assets/logo.svg`, `assets/icon-256.png`, `assets/icon-256.jpg` — иконка проекта.
- `README.md`, `AGENTS.md`, `docs/CONTEXT.md`, `docs/DECISIONS.md`.

## Контекст

- Деплой: Sat, `/home/deploy/showcase/diablo3/`, Caddy `/etc/caddy/sites.d/diablo3.caddy`, хост `diablo3.135.106.192.125.nip.io`, `X-Robots-Tag: noindex, nofollow`.
- Если `git push` падает с `schannel: failed to receive handshake` — повторить `git push` или `git -c http.version=HTTP/1.1 push`.
- Миграции: при изменении уровня/акта в `src/data.js` обязательно поднимать `version` в `makeDefaultState()` и добавлять блок в `loadState()`, иначе у пользователя в localStorage останется старый уровень/акт.
- `showcase/` в git не коммитится (в `.gitignore`), пересобирается из исходников.
- Факты по игре: Кормак не носит двуручки и mighty-оружие; Emanate-эффекты работают только у нанятого соратника; варвар может носить обычные щиты (не Crusader Shields) только с 1H; Куб Канаи — в «Руинах Сешерона» (Акт III, режим приключений, открывается после кампании).
- Состояние в браузере пользователя хранится в localStorage `sanctuary-guide-v1`; при деплое новые дефолты подхватываются миграцией.

## Команды для проверки

```powershell
node --check src/data.js
node --check src/app.js
node scripts/build.mjs
powershell -ExecutionPolicy Bypass -File scripts\deploy.ps1
curl.exe -sS https://diablo3.135.106.192.125.nip.io/version.txt
```

## Следующий шаг

Дождаться команды пользователя (следующий уровень/акт Aruna или вопрос по билду/шмоту), обновить `src/data.js` + миграцию, собрать и задеплоить; при необходимости — удалить HANDOFF после старта новой сессии.
