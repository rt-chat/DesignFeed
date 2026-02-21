/**
 * Vercel Serverless Function: POST /api/share
 * Принимает тело от плагина Figma и пересылает в WEBHOOK_URL (обход CORS).
 */

const WEBHOOK_URL = process.env.WEBHOOK_URL

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

export default async function handler(req, res) {
  cors(res)
  if (req.method === 'OPTIONS') {
    res.status(200).end()
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  if (!WEBHOOK_URL) {
    res.status(500).json({ error: 'WEBHOOK_URL не настроен. Задайте в Vercel → Settings → Environment Variables.' })
    return
  }

  const body = req.body
  if (!body || typeof body !== 'object') {
    res.status(400).json({ error: 'Ожидается JSON-тело' })
    return
  }

  try {
    const out = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })

    if (!out.ok) {
      const text = await out.text()
      res.status(out.status).send(text)
      return
    }
    res.status(200).json({ ok: true })
  } catch (err) {
    res.status(502).json({ error: err.message })
  }
}
