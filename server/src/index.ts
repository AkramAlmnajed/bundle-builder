import express from 'express'

const app = express()
const port = 4000

app.get('/api/catalog', (_req, res) => {
  res.json({})
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`)
})
