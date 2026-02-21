/**
 * DesignFeed Proxy — обходит CORS.
 * Плагин в Figma шлёт POST сюда; сервер пересылает тело в Mattermost/Time webhook (серверу CORS не мешает).
 *
 * Запуск: WEBHOOK_URL=https://your-mattermost/webhook/... node index.js
 * В плагине вводите: http://localhost:3030/share (или URL этого сервера в сети).
 */

const express = require('express')
const cors = require('cors')

const app = express()
const PORT = process.env.PORT || 3030

// URL вашего Incoming Webhook (Mattermost/Time). Задаётся через переменную окружения.
const WEBHOOK_URL = process.env.WEBHOOK_URL
if (!WEBHOOK_URL) {
  console.warn('Предупреждение: WEBHOOK_URL не задан. Задайте его перед запуском, например:')
  console.warn('  WEBHOOK_URL=https://your-server/hooks/xxx node index.js')
}

// Разрешаем запросы с любого origin (в т.ч. из iframe Figma)
app.use(cors())
app.use(express.json({ limit: '20mb' }))

// Единственный маршрут: принять тело и переслать в webhook
app.post('/share', async (req, res) => {
  if (!WEBHOOK_URL) {
    return res.status(500).json({ error: 'WEBHOOK_URL не настроен на сервере' })
  }

  const body = req.body
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Ожидается JSON-тело (Mattermost payload)' })
  }

  try {
    const out = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })

    if (!out.ok) {
      const text = await out.text()
      console.error('Webhook ответил с ошибкой:', out.status, text)
      return res.status(out.status).send(text)
    }

    res.status(200).json({ ok: true })
  } catch (err) {
    console.error('Ошибка при запросе к webhook:', err.message)
    res.status(502).json({ error: err.message })
  }
})

// Для проверки, что сервер поднят
app.get('/health', (req, res) => {
  res.json({ ok: true, webhookConfigured: !!WEBHOOK_URL })
})

app.listen(PORT, () => {
  console.log(`DesignFeed Proxy: http://localhost:${PORT}`)
  console.log(`  POST /share → пересылает в WEBHOOK_URL`)
  console.log(`  GET  /health → проверка работы`)
})
