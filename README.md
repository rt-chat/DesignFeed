# DesignFeed Proxy

Небольшой сервер, который принимает запросы от плагина Figma (обходя CORS) и пересылает их в ваш Incoming Webhook (Mattermost / Time).

## Запуск

1. Задайте URL вашего webhook и запустите сервер:

   ```bash
   WEBHOOK_URL=https://your-mattermost-server/hooks/xxxx node index.js
   ```
   или
   ```bash
   npm start
   ```
   (предварительно: `export WEBHOOK_URL=https://...`)

2. В плагине DesignFeed в поле Webhook URL введите адрес **проки**, а не Mattermost:
   - локально: `http://localhost:3030/share`
   - если сервер в сети: `https://ваш-сервер/share`

3. Нажмите «Поделиться» — запрос пойдёт в прокси, прокси перешлёт его в Mattermost.

## Порт

По умолчанию `3030`. Свой порт: `PORT=4000 node index.js`.

## Проверка

- `GET http://localhost:3030/health` — ответ `{"ok":true,"webhookConfigured":true}` если всё настроено.

---

## Деплой на Render

Так прокси будет доступен по постоянному URL (Figma в браузере сможет к нему обращаться).

### 1. Репозиторий

- Если у вас один репозиторий с папками `designfeed` (плагин) и `designfeed-proxy`: запушьте его на GitHub.
- Если прокси в отдельном репо — запушьте только папку `designfeed-proxy` как корень репо.

### 2. Создать сервис в Render

1. Зайдите на [dashboard.render.com](https://dashboard.render.com).
2. **New** → **Web Service**.
3. Подключите ваш GitHub-репозиторий (или выберите репо, где лежит прокси).
4. Настройки:
   - **Name:** `designfeed-proxy` (или любое).
   - **Root Directory:** если в репо прокси в папке `designfeed-proxy` — укажите `designfeed-proxy`. Если репо содержит только файлы прокси — оставьте пустым.
   - **Runtime:** Node.
   - **Build Command:** `npm install`.
   - **Start Command:** `npm start`.
   - **Instance Type:** Free (достаточно для плагина).

5. **Environment** (Environment Variables):
   - Добавьте переменную:
     - **Key:** `WEBHOOK_URL`
     - **Value:** URL вашего Incoming Webhook (Mattermost/Time), например  
       `https://your-mattermost.com/hooks/xxxx`  
       Или для теста: `https://webhook.site/ваш-uuid`.

6. Нажмите **Create Web Service**. Render соберёт проект и запустит сервер.

### 3. Узнать URL и вставить в плагин

После деплоя вверху страницы сервиса будет **URL**, например:
```text
https://designfeed-proxy.onrender.com
```

В плагине Figma в поле **Webhook URL** вставьте этот адрес **с путём `/share`**:
```text
https://designfeed-proxy.onrender.com/share
```

Готово. Теперь можно использовать Figma и в браузере, и в приложении — везде указывайте этот URL.

### Проверка на Render

Откройте в браузере:
```text
https://ваш-сервис.onrender.com/health
```
Должен вернуться JSON: `{"ok":true,"webhookConfigured":true}`.

---

## Деплой на Vercel (бесплатно, без кредитной карты)

[Vercel](https://vercel.com) даёт бесплатный лимит на serverless-функции; для плагина его хватает.

### 1. Подключить репо к Vercel

1. Зайдите на [vercel.com](https://vercel.com) и войдите (через GitHub).
2. **Add New…** → **Project**.
3. Импортируйте репозиторий **rt-chat/DesignFeed** (или ваш репо с прокси).
4. **Root Directory:** если прокси лежит в подпапке `designfeed-proxy`, нажмите **Edit** и укажите `designfeed-proxy`. Если в репо в корне только файлы прокси — не меняйте.
5. **Environment Variables:** добавьте переменную:
   - **Name:** `WEBHOOK_URL`
   - **Value:** URL вашего Incoming Webhook (Mattermost/Time или webhook.site для теста).
6. Нажмите **Deploy**.

### 2. URL для плагина

После деплоя Vercel покажет URL проекта, например:
```text
https://designfeed-proxy-xxx.vercel.app
```

В плагине Figma в поле **Webhook URL** вставьте **именно путь к API**:
```text
https://ваш-проект.vercel.app/api/share
```
(обязательно `/api/share`, не просто `/share`).

### 3. Проверка

Откройте в браузере:
```text
https://ваш-проект.vercel.app/api/share
```
С браузера получите 405 (Method Not Allowed) — это нормально, POST от плагина будет обработан.

---

## Деплой на Glitch (бесплатно, без карты)

[Glitch](https://glitch.com) позволяет поднять маленький Node-сервер за пару минут.

### 1. Создать проект

1. Зайдите на [glitch.com](https://glitch.com) и войдите.
2. **New Project** → **Import from GitHub**.
3. Укажите репозиторий: `https://github.com/rt-chat/DesignFeed` (или ваш).
4. Если прокси в подпапке: после импорта в Glitch откройте **Tools** → **Import and Export** → **Import from GitHub** и при необходимости укажите путь к папке с прокси, либо вручную скопируйте в корень проекта файлы: `index.js`, `package.json`, `README.md` (из папки `designfeed-proxy`).

### 2. Указать WEBHOOK_URL

1. В проекте Glitch нажмите **Tools** (слева внизу) → **.env** (или создайте файл `.env`).
2. Добавьте строку (подставьте свой webhook):
   ```text
   WEBHOOK_URL=https://ваш-mattermost-или-time/hooks/xxxx
   ```
3. Сохраните. Glitch перезапустит приложение.

### 3. URL для плагина

Вверху страницы проекта Glitch отображается адрес вида:
```text
https://название-проекта.glitch.me
```

В плагине Figma в поле **Webhook URL** вставьте:
```text
https://название-проекта.glitch.me/share
```

### 4. Важно

- На бесплатном плане Glitch может «засыпать» после неактивности; первый запрос после этого иногда идёт 30–60 секунд.
- Если при импорте в корне репо оказались и плагин, и прокси: в Glitch в корне должны лежать `index.js` и `package.json` прокси. Лишние папки можно не трогать, главное — чтобы при запуске выполнялся `npm start` из папки с прокси. При необходимости в **Settings** укажите **Start Command:** `node index.js` и **Root Directory** оставьте пустым, если `index.js` в корне.
