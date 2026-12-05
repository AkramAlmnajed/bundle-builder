import express from 'express'
import { readFileSync } from 'node:fs'

const app = express()
const port = 4000

const catalog = JSON.parse(readFileSync(new URL('../../data/catalog.json', import.meta.url), 'utf8'))

app.get('/api/catalog', (_req, res) => {
  res.json(catalog)
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`)
})
