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
