import express from 'express'
import { readFile } from 'node:fs/promises'

export function createApp(catalogPath: string) {
  const app = express()

  // read on each request so a broken file returns a 500 instead of crashing the server on start
  app.get('/api/catalog', async (_req, res) => {
    try {
      const catalog = JSON.parse(await readFile(catalogPath, 'utf8'))
      res.json(catalog)
    } catch (err) {
      console.error('Could not load the catalog:', err)
      res.status(500).json({ error: 'Could not load the catalog' })
    }
  })

  return app
}
